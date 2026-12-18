/**
 * Table VI: crowd-, accessibility- and deadline-aware routing (surge scenario).
 * For origin-destination pairs and departure times across the train-arrival wave, routes are chosen
 * by (a) shortest distance (crowd-agnostic: what a static map gives), (b) travel time with the crowd
 * estimated by the kiosks at departure, (c) travel time with the true crowd at departure (oracle).
 * Each route is then "walked" through the TRUE time-varying crowd to get its real travel time.
 *
 *   npm run exp:routing
 */
import type { NavGraph } from "../src/graph";
import { fmtP, mean, pairedPermutationTest, quantile } from "../src/metrics";
import { Rng } from "../src/rng";
import { type Route, edgeTime, findRoute } from "../src/routing";
import type { CrowdField } from "../src/sim/crowd";
import { World } from "../src/sim/world";
import { fmt, mdTable, parseArgs, pct, writeResults } from "./lib/io";

const args = parseArgs();
const SEEDS = (args.seeds ?? "101,102,103").split(",").map(Number);

/** True travel time of a route walked from time t0 through the time-varying crowd. */
function walkTime(g: NavGraph, crowd: CrowdField, r: Route, t0: number, accessible: boolean): number {
  let t = t0;
  for (const eid of r.edges) {
    const e = g.edges[eid];
    const A = g.nodes[e.a];
    const B = g.nodes[e.b];
    const steps = Math.max(1, Math.ceil(e.length / 5));
    // traverse in 5 m pieces, re-reading the crowd as time passes
    for (let i = 0; i < steps; i++) {
      const u = (i + 0.5) / steps;
      const rho = crowd.density(A.x + u * (B.x - A.x), A.y + u * (B.y - A.y), Math.round(A.level + u * (B.level - A.level)), t);
      t += edgeTime(g, eid, { crowd: () => rho, accessible }) / steps;
    }
  }
  return t - t0;
}

interface Trip {
  shortest: number;
  estimated: number;
  oracle: number;
  freeFlow: number;
  usesStairsAccessible: boolean;
  differs: boolean;
}

const trips: Trip[] = [];
const accTrips: Trip[] = [];
for (const seed of SEEDS) {
  const w = new World({ scenario: "surge", seed });
  const g = w.g;
  const rng = new Rng(seed * 7);
  const origins = [...g.kiosks.map((k) => k.nodeId), ...g.facilities.filter((f) => ["entrance", "parking", "exit", "ticket_counter"].includes(f.facilityType)).map((f) => f.nodeId)];
  const dests = g.facilities.filter((f) => f.facilityType === "platform").map((f) => f.nodeId);
  // ascending departure times so the sequential kiosk calibrator is at the right state
  for (let t = 600; t < 1200; t += 20) {
    w.calibrationAt(t);
    const est = w.liveCalibrator.edgeCrowd();
    const truthAt = (eid: number) => {
      const e = g.edges[eid];
      const A = g.nodes[e.a];
      const B = g.nodes[e.b];
      return w.crowd.density((A.x + B.x) / 2, (A.y + B.y) / 2, Math.round((A.level + B.level) / 2), t);
    };
    for (let k = 0; k < 4; k++) {
      const o = rng.pick(origins);
      const d = rng.pick(dests);
      if (o === d) continue;
      for (const accessible of [false, true]) {
        const rs = findRoute(g, { node: o }, d, { accessible });
        const re = findRoute(g, { node: o }, d, { accessible, crowd: (e) => est[e] });
        const ro = findRoute(g, { node: o }, d, { accessible, crowd: truthAt });
        if (!rs || !re || !ro) continue;
        const trip: Trip = {
          shortest: walkTime(g, w.crowd, rs, t, accessible),
          estimated: walkTime(g, w.crowd, re, t, accessible),
          oracle: walkTime(g, w.crowd, ro, t, accessible),
          freeFlow: rs.time,
          usesStairsAccessible: accessible && [rs, re, ro].some((r) => r.edges.some((e) => g.edges[e].pathType === "staircase" || g.edges[e].pathType === "escalator")),
          differs: re.edges.join() !== rs.edges.join(),
        };
        (accessible ? accTrips : trips).push(trip);
      }
    }
  }
}

function summary(ts: Trip[]) {
  const rng = new Rng(99);
  // deadline: a train leaving 1.1-1.6x the crowd-free walking time after departure
  const deadlines = ts.map((tr) => tr.freeFlow * rng.uniform(1.1, 1.6) + 30);
  const ok = (k: keyof Trip) => ts.filter((tr, i) => (tr[k] as number) <= deadlines[i]).length / ts.length;
  return {
    n: ts.length,
    mean: { shortest: mean(ts.map((t) => t.shortest)), estimated: mean(ts.map((t) => t.estimated)), oracle: mean(ts.map((t) => t.oracle)) },
    p90: { shortest: quantile(ts.map((t) => t.shortest), 0.9), estimated: quantile(ts.map((t) => t.estimated), 0.9), oracle: quantile(ts.map((t) => t.oracle), 0.9) },
    deadline: { shortest: ok("shortest"), estimated: ok("estimated"), oracle: ok("oracle") },
    faster10: ts.filter((t) => t.estimated < 0.9 * t.shortest).length / ts.length,
    slower10: ts.filter((t) => t.estimated > 1.1 * t.shortest).length / ts.length,
    rerouted: ts.filter((t) => t.differs).length / ts.length,
    savedWhenRerouted: mean(ts.filter((t) => t.differs).map((t) => t.shortest - t.estimated)),
    p: pairedPermutationTest(ts.map((t) => t.estimated), ts.map((t) => t.shortest)),
    stairsInAccessible: ts.filter((t) => t.usesStairsAccessible).length,
  };
}

const s = summary(trips);
const a = summary(accTrips);
const row = (label: string, x: ReturnType<typeof summary>, k: "shortest" | "estimated" | "oracle") => [label, fmt(x.mean[k], 0), fmt(x.p90[k], 0), pct(x.deadline[k])];
const md = `# Crowd-aware routing (surge scenario)

${s.n} trips (seeds ${SEEDS.join(", ")}; origins: kiosks, entrance, parking, exit, ticket counter; destinations: platforms; departures every 20 s over two train-arrival waves).
Travel time = the chosen route walked through the true, time-varying crowd (Weidmann speed-density, stairs at half speed, lift waiting grows with the crowd).
Deadline = a train leaving 1.1–1.6× the crowd-free walking time (+30 s) after departure.

## Table VI. Travel time (s) and trains caught

${mdTable(["Route choice", "Mean time (s)", "P90 (s)", "Train caught"], [row("Shortest distance (static map)", s, "shortest"), row("**Crowd-aware, kiosk-estimated crowd (Ours)**", s, "estimated"), row("Crowd-aware, true crowd at departure (oracle snapshot)", s, "oracle")])}

- Ours chose a different route than the shortest in ${pct(s.rerouted)} of trips, saving ${fmt(s.savedWhenRerouted, 0)} s on average when it did; ${pct(s.faster10)} of all trips were > 10% faster and ${pct(s.slower10)} were > 10% slower than the shortest route. Paired test on travel time: p = ${fmtP(s.p)}.

### Accessible (wheelchair / heavy luggage) mode

${mdTable(["Route choice", "Mean time (s)", "P90 (s)", "Train caught"], [row("Shortest accessible", a, "shortest"), row("**Crowd-aware accessible (Ours)**", a, "estimated"), row("Crowd-aware accessible, true crowd at departure", a, "oracle")])}

- Routes using a staircase or escalator in accessible mode: ${a.stairsInAccessible} of ${a.n} (must be 0).
- Crowd-aware accessible routing changed the route in ${pct(a.rerouted)} of trips (p = ${fmtP(a.p)}). In this layout only foot-over-bridge A has lifts, so a wheelchair user usually has no alternative; the value of the crowd estimate there is the realistic travel time and deadline warning, not a different route.
- The oracle snapshot knows the true crowd at departure but not how it evolves during the walk, so it can be beaten by an estimate that lags the train-arrival wave.
`;
writeResults("routing", { seeds: SEEDS, normal: s, accessible: a }, md);
