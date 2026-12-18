/**
 * Development-only comparison of design variants of "Ours" on DEV seeds (201+). Used to choose
 * how the kiosk crowd estimate is applied, before the single run on test seeds. Kept in the
 * repository so the choice is auditable: results/dev_variants.md.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fmtP, mean, pairedPermutationTest } from "../src/metrics";
import type { Scenario } from "../src/sim/crowd";
import { type MethodSpec, World, evaluate } from "../src/sim/world";
import { RESULTS_DIR, fmt, mdTable, parseArgs, progress, writeResults } from "./lib/io";
import { OURS } from "./lib/methods";

const args = parseArgs();
const PER_SEED = Number(args.trajectories ?? 12);
const SEEDS = (args.seeds ?? "201,202").split(",").map(Number);
const SCENARIOS: Scenario[] = ["offpeak", "peak", "surge"];
const base = { ...OURS };
const VARIANTS: MethodSpec[] = [
  { ...base, key: "static_beta", label: "static model + hand-off beta", calib: "none" },
  { ...base, key: "commission_beta", label: "commissioning (n, delta) + beta", calib: "commission", fitN: true },
  { ...base, key: "commission_fixn", label: "commissioning (delta only, n = 2) + beta", calib: "commission" },
  { ...base, key: "full_mean", label: "full, alpha as mean correction", calib: "full", alphaUse: "mean", fitN: true },
  { ...base, key: "full_both", label: "full, alpha half mean + sigma", calib: "full", alphaUse: "both", fitN: true },
  { ...base, key: "full_sigma", label: "full, alpha widens sigma", calib: "full", alphaUse: "sigma", fitN: true },
  { ...base, key: "full_sigma_fixn", label: "full, alpha widens sigma, n = 2 (chosen)", calib: "full", alphaUse: "sigma" },
];
const PART = path.join(RESULTS_DIR, "partial");

function run(sc: Scenario) {
  const per: Record<string, number[]> = Object.fromEntries(VARIANTS.map((v) => [v.key, []]));
  const t0 = Date.now();
  let done = 0;
  for (const seed of SEEDS) {
    const w = new World({ scenario: sc, seed });
    w.trajectories(PER_SEED, "kiosk").forEach((tr, i) => {
      for (const v of VARIANTS) per[v.key].push(evaluate(w, tr, v, seed * 1000 + i).meanError);
      progress(sc, ++done, SEEDS.length * PER_SEED, t0);
    });
  }
  return per;
}

async function main() {
  mkdirSync(PART, { recursive: true });
  if (args.scenario) {
    writeFileSync(path.join(PART, `dev_${args.scenario}.json`), JSON.stringify(run(args.scenario as Scenario)));
    return;
  }
  await Promise.all(SCENARIOS.map((sc) => new Promise<void>((res, rej) => {
    const c = spawn(process.execPath, [...process.execArgv, process.argv[1], "--scenario", sc, "--trajectories", String(PER_SEED), "--seeds", SEEDS.join(",")], { stdio: "inherit" });
    c.on("exit", (code) => (code === 0 ? res() : rej(new Error(String(code)))));
  })));
  const per = Object.fromEntries(SCENARIOS.map((sc) => [sc, JSON.parse(readFileSync(path.join(PART, `dev_${sc}.json`), "utf-8"))]));
  const ref = "static_beta";
  const rows = VARIANTS.map((v) => [v.label, ...SCENARIOS.map((sc) => fmt(mean(per[sc][v.key]))), fmt(mean(SCENARIOS.map((sc) => mean(per[sc][v.key])))), v.key === ref ? "—" : fmtP(pairedPermutationTest(SCENARIOS.flatMap((sc) => per[sc][v.key]), SCENARIOS.flatMap((sc) => per[sc][ref])))]);
  const md = `# Development run: how to use the kiosk calibration (DEV seeds ${SEEDS.join(", ")}, ${PER_SEED} journeys each)

Mean localization error (m) of Ours with different calibration variants. p = paired test vs "static model + hand-off beta", pooled over scenarios.
These seeds are not used for the reported results.

${mdTable(["Variant", "Off-peak", "Peak", "Surge", "Mean", "p vs static+beta"], rows)}
`;
  writeResults("dev_variants", { seeds: SEEDS, perSeed: PER_SEED, per }, md);
}
main().catch((e) => { console.error(e); process.exit(1); });
