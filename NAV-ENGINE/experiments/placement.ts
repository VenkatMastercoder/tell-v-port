/**
 * Table VII: where to put the beacons. Decision-point placement (junctions, stair/lift landings,
 * kiosks, then fill gaps) vs a uniform grid, at three spacings. Peak scenario.
 *
 *   npm run exp:placement
 */
import { buildNavGraph } from "../src/graph";
import { mean } from "../src/metrics";
import { placementReport } from "../src/placement";
import { World, evaluate } from "../src/sim/world";
import { STATION_ORIGIN, makeStation } from "../src/sim/station";
import { fmt, mdTable, parseArgs, pct, progress, writeResults } from "./lib/io";
import { BASELINES, OURS } from "./lib/methods";

const args = parseArgs();
const SEEDS = (args.seeds ?? "101,102").split(",").map(Number);
const PER_SEED = Number(args.trajectories ?? 10);
const configs = (["decision", "grid"] as const).flatMap((mode) => [15, 20, 30].map((spacing) => ({ mode, spacing })));
const CENTROID = BASELINES.find((b) => b.key === "centroid")!;

const rows: any[] = [];
const t0 = Date.now();
configs.forEach((c, ci) => {
  const g = buildNavGraph(makeStation({ beacons: c.mode, spacing: c.spacing }), { origin: STATION_ORIGIN });
  const rep = placementReport(g, 20, 8);
  const ours: number[] = [];
  const instr: number[] = [];
  const level: number[] = [];
  const cen: number[] = [];
  for (const seed of SEEDS) {
    const w = new World({ scenario: "peak", seed, station: { beacons: c.mode, spacing: c.spacing } });
    w.trajectories(PER_SEED, "kiosk", 3).forEach((tr, i) => {
      const r = evaluate(w, tr, OURS, seed * 1000 + i);
      ours.push(r.meanError);
      instr.push(r.instrAcc);
      level.push(r.levelAcc);
      cen.push(evaluate(w, tr, CENTROID, seed * 1000 + i).meanError);
    });
  }
  rows.push({ ...c, beacons: g.beacons.length, uncovered: rep.uncoveredDecisionPoints.length, decisionPoints: rep.uncoveredDecisionPoints.length, ours: mean(ours), instr: mean(instr.filter(Number.isFinite)), level: mean(level.filter(Number.isFinite)), centroid: mean(cen) });
  progress("placement", ci + 1, configs.length, t0);
});

const md = `# Beacon placement (peak scenario)

Seeds ${SEEDS.join(", ")} × ${PER_SEED} journeys per layout. "Decision points" = junctions, stair/lift landings and kiosks; uncovered = no beacon within 8 m on the same level.

## Table VII. Placement strategy vs accuracy

${mdTable(
  ["Strategy", "Spacing (m)", "Beacons", "Uncovered decision points", "Ours: mean error (m)", "Ours: next instruction correct", "Ours: floor correct", "Weighted centroid: mean error (m)"],
  rows.map((r) => [r.mode === "decision" ? "Decision-point" : "Uniform grid", r.spacing, r.beacons, r.uncovered, fmt(r.ours), pct(r.instr), pct(r.level), fmt(r.centroid)]),
)}
`;
writeResults("placement", { seeds: SEEDS, perSeed: PER_SEED, rows }, md);
