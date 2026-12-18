/**
 * Table VIII: computation time. Particle filter update vs particle count (with accuracy),
 * routing queries, graph construction, commissioning and live calibration updates.
 *
 *   npm run exp:latency
 */
import { KioskCalibrator, commission } from "../src/calibration";
import { buildNavGraph } from "../src/graph";
import { mean } from "../src/metrics";
import { Rng } from "../src/rng";
import { findRoute } from "../src/routing";
import { World, evaluate } from "../src/sim/world";
import { STATION_ORIGIN, makeStation } from "../src/sim/station";
import { fmt, machine, mdTable, writeResults } from "./lib/io";
import { OURS } from "./lib/methods";

const timeit = (fn: () => void, reps: number) => {
  fn();
  const t = performance.now();
  for (let i = 0; i < reps; i++) fn();
  return (performance.now() - t) / reps;
};

const station = makeStation();
const buildMs = timeit(() => buildNavGraph(station, { origin: STATION_ORIGIN }), 50);
const w = new World({ scenario: "peak", seed: 101 });
const g = w.g;
const rng = new Rng(5);
const pairs = Array.from({ length: 500 }, () => [rng.pick(g.facilities).nodeId, rng.pick(g.facilities).nodeId]);
let pi = 0;
const routeMs = timeit(() => {
  const [a, b] = pairs[pi++ % pairs.length];
  findRoute(g, { node: a }, b, { crowd: () => 0.5 });
}, 500);
const obs = g.kiosks.flatMap((k) => w.channel.kioskScan(k, 30, 10));
const commissionMs = timeit(() => commission(g, obs), 20);
const cal = new KioskCalibrator(g, w.com);
const calMs = timeit(() => cal.update(obs, 0), 200);

const trajs = w.trajectories(8, "kiosk", 21);
const counts = [150, 300, 600, 1000];
const pfRows = counts.map((n) => {
  const spec = { ...OURS, pf: { particles: n } };
  let steps = 0;
  const errs: number[] = [];
  const t = performance.now();
  trajs.forEach((tr, i) => {
    const r = evaluate(w, tr, spec, 101000 + i);
    errs.push(r.meanError);
    steps += tr.samples.length;
  });
  const total = performance.now() - t;
  return { particles: n, msPerUpdate: total / steps, meanError: mean(errs) };
});

const md = `# Computation time

${machine()}. One CPU thread; no GPU. The station graph has ${g.nodes.length} nodes, ${g.edges.length} edges, ${g.beacons.length} beacons, ${g.kiosks.length} kiosks.

## Table VIII. Time per operation

${mdTable(["Operation", "Time"], [
  ["Build navigation graph from the admin GeoJSON", `${fmt(buildMs, 2)} ms`],
  ["Route query (crowd-aware Dijkstra + instructions)", `${fmt(routeMs, 3)} ms`],
  ["Commissioning fit (all kiosk-beacon pairs)", `${fmt(commissionMs, 2)} ms`],
  ["Live calibration update (one 10 s kiosk window)", `${fmt(calMs, 3)} ms`],
])}

## Particle filter: time per 1 s update (includes scan simulation and scoring) and accuracy

${mdTable(["Particles", "ms per update", "Mean error (m)"], pfRows.map((r) => [r.particles, fmt(r.msPerUpdate, 2), fmt(r.meanError)]))}

Phones are roughly 3–6× slower than this laptop CPU for single-threaded JavaScript; even then 600 particles fit easily in a 1 s scan period.
`;
writeResults("latency", { buildMs, routeMs, commissionMs, calMs, pf: pfRows }, md);
