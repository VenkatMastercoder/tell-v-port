/**
 * Tables I-III: localization and guidance accuracy of all methods in three crowd scenarios.
 *
 *   npm run exp:localization                     # all scenarios (in parallel), 3 seeds x 20 journeys each
 *   npm run exp:localization -- --trajectories 10  # quicker
 *
 * Journeys start at a kiosk (the passenger asks the kiosk, scans the hand-off QR code, stands
 * there ~5 s, then walks). Every method gets identical scans. Test seeds 101-103; nothing was
 * tuned on them (parameters were set a priori or on dev seeds 201+).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { bootstrapCI, fmtP, mean, pairedPermutationTest, quantile } from "../src/metrics";
import type { Scenario } from "../src/sim/crowd";
import { type MethodSpec, World, evaluate } from "../src/sim/world";
import { RESULTS_DIR, fmt, mdTable, parseArgs, pct, progress, writeResults } from "./lib/io";
import { ABLATIONS, BASELINES, CALIBRATED_BASELINE, ORACLE, OURS } from "./lib/methods";

const args = parseArgs();
const PER_SEED = Number(args.trajectories ?? 20);
const SEEDS = (args.seeds ?? "101,102,103").split(",").map(Number);
const SCENARIOS: Scenario[] = ["offpeak", "peak", "surge"];
const METHODS: MethodSpec[] = [...BASELINES, CALIBRATED_BASELINE, OURS, ...ABLATIONS, ORACLE];
const PART_DIR = path.join(RESULTS_DIR, "partial");

interface PerTraj {
  meanError: number;
  levelAcc: number;
  instrAcc: number;
  falseOffRoute: number;
  convergence: number;
  detour: boolean;
  length: number;
}

function runScenario(scenario: Scenario) {
  const per: Record<string, PerTraj[]> = {};
  const pooled: Record<string, number[]> = {};
  for (const m of METHODS) {
    per[m.key] = [];
    pooled[m.key] = [];
  }
  const t0 = Date.now();
  const total = SEEDS.length * PER_SEED;
  let done = 0;
  for (const seed of SEEDS) {
    const world = new World({ scenario, seed });
    const trajs = world.trajectories(PER_SEED, "kiosk");
    trajs.forEach((tr, i) => {
      for (const m of METHODS) {
        const r = evaluate(world, tr, m, seed * 1000 + i);
        per[m.key].push({ meanError: r.meanError, levelAcc: r.levelAcc, instrAcc: r.instrAcc, falseOffRoute: r.falseOffRoute, convergence: r.convergence, detour: tr.detour, length: tr.walked.distance });
        for (const e of r.errors) pooled[m.key].push(e);
      }
      progress(`${scenario}`, ++done, total, t0);
    });
  }
  const summary: Record<string, any> = {};
  const oursErr = per.ours.map((r) => r.meanError);
  for (const m of METHODS) {
    const errs = per[m.key].map((r) => r.meanError);
    summary[m.key] = {
      label: m.label,
      meanError: mean(errs),
      ci: bootstrapCI(errs),
      median: quantile(pooled[m.key], 0.5),
      p90: quantile(pooled[m.key], 0.9),
      levelAcc: mean(per[m.key].map((r) => r.levelAcc).filter(Number.isFinite)),
      instrAcc: mean(per[m.key].map((r) => r.instrAcc).filter(Number.isFinite)),
      falseOffRoute: mean(per[m.key].map((r) => r.falseOffRoute).filter(Number.isFinite)),
      meanErrorDetour: mean(per[m.key].filter((r) => r.detour).map((r) => r.meanError)),
      meanErrorNoDetour: mean(per[m.key].filter((r) => !r.detour).map((r) => r.meanError)),
      pVsOurs: m.key === "ours" ? NaN : pairedPermutationTest(errs, oursErr),
      cdf: Array.from({ length: 101 }, (_, q) => Number(quantile(pooled[m.key], q / 100).toFixed(2))),
      perTrajectory: errs.map((e) => Number(e.toFixed(3))),
    };
  }
  return { scenario, trajectories: total, detours: per.ours.filter((r) => r.detour).length, steps: pooled.ours.length, summary };
}

function runChild(scenario: Scenario): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [...process.execArgv, process.argv[1], "--scenario", scenario, "--trajectories", String(PER_SEED), "--seeds", SEEDS.join(",")], { stdio: "inherit" });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${scenario} exited with ${code}`))));
  });
}

async function main() {
  mkdirSync(PART_DIR, { recursive: true });
  if (args.scenario) {
    const res = runScenario(args.scenario as Scenario);
    writeFileSync(path.join(PART_DIR, `localization_${args.scenario}.json`), JSON.stringify(res));
    return;
  }
  if (!args.merge) await Promise.all(SCENARIOS.map(runChild));
  const parts = SCENARIOS.map((s) => {
    const f = path.join(PART_DIR, `localization_${s}.json`);
    if (!existsSync(f)) throw new Error(`missing ${f}`);
    return JSON.parse(readFileSync(f, "utf-8"));
  });
  const by = Object.fromEntries(parts.map((p) => [p.scenario, p]));
  const S = (sc: string, k: string) => by[sc].summary[k];
  const cell = (sc: string, k: string) => {
    const s = S(sc, k);
    return `${fmt(s.meanError)} [${fmt(s.ci[0], 1)}, ${fmt(s.ci[1], 1)}]`;
  };

  const main = [...BASELINES, CALIBRATED_BASELINE, OURS, ORACLE];
  const t1 = mdTable(
    ["Method", "Off-peak", "Peak", "Surge", "p vs Ours (surge)"],
    main.map((m) => [m.key === "ours" ? m.label : m.label, cell("offpeak", m.key), cell("peak", m.key), cell("surge", m.key), m.key === "ours" ? "—" : fmtP(S("surge", m.key).pVsOurs)]),
  );
  const detail = (sc: string) =>
    mdTable(
      ["Method", "Mean (m)", "Median", "P90", "Floor correct", "Next instruction correct", "False off-route", "p vs Ours"],
      main.map((m) => {
        const s = S(sc, m.key);
        return [m.label, fmt(s.meanError), fmt(s.median), fmt(s.p90), pct(s.levelAcc), pct(s.instrAcc), pct(s.falseOffRoute), m.key === "ours" ? "—" : fmtP(s.pVsOurs)];
      }),
    );
  const abl = mdTable(
    ["Variant", "Off-peak", "Peak", "Surge", "Δ surge vs Ours", "p (surge)"],
    [OURS, ...ABLATIONS].map((m) => [
      m.label,
      fmt(S("offpeak", m.key).meanError),
      fmt(S("peak", m.key).meanError),
      fmt(S("surge", m.key).meanError),
      m.key === "ours" ? "—" : `${S("surge", m.key).meanError - S("surge", "ours").meanError >= 0 ? "+" : ""}${fmt(S("surge", m.key).meanError - S("surge", "ours").meanError)}`,
      m.key === "ours" ? "—" : fmtP(S("surge", m.key).pVsOurs),
    ]),
  );
  const detourRow = mdTable(
    ["Method", "Followed the route", "Deviated (detour)"],
    [OURS, ABLATIONS.find((a) => a.key === "abl_no_route")!, BASELINES[0]].map((m) => [m.label, fmt(S("surge", m.key).meanErrorNoDetour), fmt(S("surge", m.key).meanErrorDetour)]),
  );

  const md = `# Localization and guidance accuracy

Simulated station (${parts[0].trajectories} journeys per scenario: seeds ${SEEDS.join(", ")} × ${PER_SEED}; ${parts.map((p) => `${p.scenario} ${p.steps} scored seconds`).join(", ")}).
Journeys start at a kiosk hand-off and ${parts.map((p) => `${p.detours}`).join("/")} of them (off-peak/peak/surge) deviate from the planned route.
Error = horizontal distance (m) between the estimate, snapped to the nearest walkway, and the true position, scored every second while walking.
CI = 95% bootstrap over journeys; p = paired randomisation test on per-journey mean error.

## Table I. Mean localization error (m) [95% CI] by crowd scenario

${t1}

## Table II. Surge scenario in detail

${detail("surge")}

### Peak scenario in detail

${detail("peak")}

### Off-peak scenario in detail

${detail("offpeak")}

## Table III. Ablation: Ours with one component removed (mean error, m)

${abl}

### Route prior when the passenger deviates (surge, mean error m)

${detourRow}

Notes:
- Floor correct: share of seconds on a level (not on stairs) where the estimated floor (platform level vs foot-over-bridge) is right. Level-less methods get the floor of the nearest walkway.
- Next instruction correct: share of on-route seconds where the instruction the app would show (from the estimate) equals the one for the true position.
- False off-route: share of on-route seconds where the estimate is > 8 m from the route (the app would wrongly announce "you left the route").
- The oracle knows the true mean channel (crowd, shadowing, all offsets); it shows how much error is left from noise alone.
`;
  writeResults("localization", { perSeed: PER_SEED, seeds: SEEDS, scenarios: by }, md);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
