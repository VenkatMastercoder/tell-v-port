/**
 * Table V: the kiosk hand-off. A passenger who starts navigation at a kiosk (scans its QR code)
 * gives the phone a known start and a few seconds at a known position (phone offset beta).
 *  A. Cold start vs kiosk start: convergence time and early error.
 *  B. Sensitivity to the phone's receiver offset, with and without the hand-off estimate.
 *
 *   npm run exp:handoff
 */
import { mean, median, quantile } from "../src/metrics";
import { type MethodSpec, World, evaluate } from "../src/sim/world";
import { fmt, mdTable, parseArgs, pct, progress, writeResults } from "./lib/io";
import { OURS } from "./lib/methods";

const args = parseArgs();
const SEEDS = (args.seeds ?? "101,102").split(",").map(Number);
const PER_SEED = Number(args.trajectories ?? 12);
const SCEN = "peak" as const;

const KIOSK_START: MethodSpec = OURS;
const COLD: MethodSpec = { ...OURS, key: "cold", label: "phone-only start (no anchor, no phone offset)", anchored: false, phoneOffset: false };
const ANCHOR_ONLY: MethodSpec = { ...OURS, key: "anchor_only", label: "anchored start, no phone offset", phoneOffset: false };
const BETA_ONLY: MethodSpec = { ...OURS, key: "beta_only", label: "phone offset, no anchored start", anchored: false };

interface Row {
  conv: number[];
  early: number[];
  all: number[];
  betaErr: number[];
}
const empty = (): Row => ({ conv: [], early: [], all: [], betaErr: [] });
const res: Record<string, Row> = { ours: empty(), anchor_only: empty(), beta_only: empty(), cold: empty() };
const t0 = Date.now();
let done = 0;
for (const seed of SEEDS) {
  const w = new World({ scenario: SCEN, seed });
  w.trajectories(PER_SEED, "kiosk", 7).forEach((tr, i) => {
    for (const m of [KIOSK_START, ANCHOR_ONLY, BETA_ONLY, COLD]) {
      const r = evaluate(w, tr, m, seed * 1000 + i, { scoreDwell: true });
      const row = res[m.key];
      row.conv.push(Number.isFinite(r.convergence) ? r.convergence : 120);
      row.early.push(mean(r.errors.slice(0, 20)));
      row.all.push(r.meanError);
      if (m.phoneOffset) row.betaErr.push(r.beta - r.phoneBias);
    }
    progress("hand-off A", ++done, SEEDS.length * PER_SEED, t0);
  });
}

const biases = [-10, -5, 0, 5, 10];
const sens: Record<number, { with: number[]; without: number[] }> = {};
done = 0;
for (const b of biases) {
  sens[b] = { with: [], without: [] };
  for (const seed of SEEDS) {
    const w = new World({ scenario: SCEN, seed });
    w.trajectories(Math.ceil(PER_SEED / 2), "kiosk", 11).forEach((tr, i) => {
      sens[b].with.push(evaluate(w, tr, OURS, seed * 1000 + i, { phoneBias: b }).meanError);
      sens[b].without.push(evaluate(w, tr, ANCHOR_ONLY, seed * 1000 + i, { phoneBias: b }).meanError);
    });
  }
  progress("hand-off B", ++done, biases.length, t0);
}

const labels: Record<string, string> = { ours: "**Kiosk hand-off (Ours)**: anchored start + phone offset", anchor_only: ANCHOR_ONLY.label, beta_only: BETA_ONLY.label, cold: COLD.label };
const md = `# Kiosk hand-off

Scenario ${SCEN}; seeds ${SEEDS.join(", ")} × ${PER_SEED} journeys starting at a kiosk (5 s at the kiosk, then walking). Phone offsets drawn from N(0, 4 dB).
Scored from the moment navigation starts (including the seconds at the kiosk). Convergence = seconds until the error stays below 5 m for 5 s (120 s if never).

## Table V-A. Start of navigation

${mdTable(
  ["Start", "Median convergence (s)", "Converged within 10 s", "Mean error first 20 s (m)", "Mean error whole journey (m)"],
  Object.keys(res).map((k) => [labels[k], fmt(median(res[k].conv), 0), pct(res[k].conv.filter((c) => c <= 10).length / res[k].conv.length), fmt(mean(res[k].early)), fmt(mean(res[k].all))]),
)}

Phone offset estimated at the kiosk: error (estimate − true) mean ${fmt(mean(res.ours.betaErr))} dB, median |error| ${fmt(median(res.ours.betaErr.map(Math.abs)))} dB, 90th percentile |error| ${fmt(quantile(res.ours.betaErr.map(Math.abs), 0.9))} dB.
(beta is an effective offset: it also absorbs the difference between the assumed and true path-loss exponent.)

## Table V-B. Mean error (m) vs the phone's receiver offset

${mdTable(["Phone offset (dB)", "Without hand-off offset", "With hand-off offset (Ours)"], biases.map((b) => [String(b), fmt(mean(sens[b].without)), fmt(mean(sens[b].with))]))}
`;
writeResults("handoff", { seeds: SEEDS, perSeed: PER_SEED, scenario: SCEN, start: res, sensitivity: sens }, md);
