/**
 * Table IV: kiosk-referenced calibration.
 *  A. How well do 4 kiosks estimate the crowd? (estimated vs true density per walkway, over time)
 *  B. Does the benefit grow with how strongly crowds attenuate BLE (kappa)?
 *  C. How many reference kiosks are needed?
 *
 *   npm run exp:calibration
 */
import { fmtP, mean, pairedPermutationTest, spearman } from "../src/metrics";
import type { Scenario } from "../src/sim/crowd";
import { type MethodSpec, World, evaluate } from "../src/sim/world";
import { fmt, mdTable, parseArgs, progress, writeResults } from "./lib/io";
import { BASELINES, OURS } from "./lib/methods";

const args = parseArgs();
const SEEDS = (args.seeds ?? "101,102").split(",").map(Number);
const PER_SEED = Number(args.trajectories ?? 10);

// ---------- A. crowd estimation
function crowdEstimation(scenario: Scenario) {
  const est: number[] = [];
  const tru: number[] = [];
  const near: { e: number; t: number }[] = [];
  const far: { e: number; t: number }[] = [];
  const series: { t: number; trueDensity: number; estimated: number }[] = [];
  for (const seed of SEEDS) {
    const w = new World({ scenario, seed });
    const g = w.g;
    const mids = g.edges
      .filter((e) => !e.vertical && e.pathType !== "connector")
      .map((e) => {
        const A = g.nodes[e.a];
        const B = g.nodes[e.b];
        const x = (A.x + B.x) / 2;
        const y = (A.y + B.y) / 2;
        const dk = Math.min(...g.kiosks.map((k) => Math.hypot(k.x - x, k.y - y) + (k.level !== A.level ? 30 : 0)));
        return { x, y, level: Math.round(A.level), dk };
      });
    for (let t = 0; t <= 1200; t += 10) {
      w.calibrationAt(t);
      const cal = w.liveCalibrator;
      for (const m of mids) {
        const e = cal.crowdAt(m.x, m.y, m.level);
        const tr = w.crowd.density(m.x, m.y, m.level, t);
        est.push(e);
        tru.push(tr);
        (m.dk <= 35 ? near : far).push({ e, t: tr });
      }
      if (seed === SEEDS[0]) series.push({ t, trueDensity: w.crowd.density(100, 31, 0, t), estimated: cal.crowdAt(100, 31, 0) });
    }
  }
  const sp = (xs: { e: number; t: number }[]) => spearman(xs.map((p) => p.e), xs.map((p) => p.t));
  const mae = (xs: { e: number; t: number }[]) => mean(xs.map((p) => Math.abs(p.e - p.t)));
  return {
    spearman: spearman(est, tru),
    mae: mean(est.map((e, i) => Math.abs(e - tru[i]))),
    meanTrue: mean(tru),
    meanEst: mean(est),
    near: { n: near.length, spearman: sp(near), mae: mae(near) },
    far: { n: far.length, spearman: sp(far), mae: mae(far) },
    series,
  };
}

function compare(worldOpts: (seed: number) => ConstructorParameters<typeof World>[0], methods: MethodSpec[]) {
  const per: Record<string, number[]> = Object.fromEntries(methods.map((m) => [m.key, []]));
  for (const seed of SEEDS) {
    const w = new World(worldOpts(seed));
    w.trajectories(PER_SEED, "kiosk").forEach((tr, i) => {
      for (const m of methods) per[m.key].push(evaluate(w, tr, m, seed * 1000 + i).meanError);
    });
  }
  return per;
}

const STATIC_BETA: MethodSpec = { ...OURS, key: "static_beta", label: "Ours without kiosk calibration (static model + hand-off)", calib: "none" };
const COMMISSION: MethodSpec = { ...OURS, key: "commission", label: "Ours with commissioning offsets only", calib: "commission" };
const CENTROID = BASELINES.find((b) => b.key === "centroid")!;
const PROX = BASELINES.find((b) => b.key === "proximity")!;

const t0 = Date.now();
const crowd = { peak: crowdEstimation("peak"), surge: crowdEstimation("surge") };
progress("crowd estimation", 1, 1, t0);

const kappas = [0, 0.15, 0.3, 0.45];
const kappaRes: Record<string, Record<string, number[]>> = {};
kappas.forEach((k, i) => {
  kappaRes[k] = compare((seed) => ({ scenario: "surge", seed, channel: { kappa: k } }), [PROX, CENTROID, STATIC_BETA, COMMISSION, OURS]);
  progress("kappa sweep", i + 1, kappas.length, t0);
});

const kioskSets: { label: string; ids: string[] }[] = [
  { label: "0 (no reference kiosks)", ids: [] },
  { label: "1 (concourse)", ids: ["K1"] },
  { label: "2 (concourse, PF2/3)", ids: ["K1", "K3"] },
  { label: "4 (ground level only)", ids: ["K1", "K2", "K3", "K4"] },
  { label: "6 (all, incl. one per bridge)", ids: ["K1", "K2", "K3", "K4", "K5", "K6"] },
];
const kioskRes: Record<string, number[]> = {};
kioskSets.forEach((ks, i) => {
  kioskRes[ks.label] = compare((seed) => ({ scenario: "surge", seed, referenceKiosks: ks.ids }), [OURS]).ours;
  progress("kiosk count", i + 1, kioskSets.length, t0);
});

const md = `# Kiosk-referenced calibration

Seeds ${SEEDS.join(", ")}; ${PER_SEED} journeys per seed for B and C (surge scenario).

## Table IV-A. Crowd estimation from 6 kiosks (link tomography) (estimated vs true density at walkway midpoints, every 10 s for 20 min)

${mdTable(
  ["Scenario", "Spearman ρ (all)", "MAE (persons/m²)", "Mean true / estimated", "Within 35 m of a kiosk: ρ, MAE", "Farther: ρ, MAE"],
  (["peak", "surge"] as const).map((s) => {
    const c = crowd[s];
    return [s, fmt(c.spearman), fmt(c.mae), `${fmt(c.meanTrue)} / ${fmt(c.meanEst)}`, `${fmt(c.near.spearman)}, ${fmt(c.near.mae)} (n=${c.near.n})`, `${fmt(c.far.spearman)}, ${fmt(c.far.mae)} (n=${c.far.n})`];
  }),
)}

## Table IV-B. Mean error (m) vs strength of crowd attenuation kappa (dB per person/m² per metre), surge

${mdTable(
  ["kappa", "Proximity", "Weighted centroid", "Ours w/o kiosk calibration", "Ours, commissioning only", "**Ours**", "p (Ours vs w/o calibration)"],
  kappas.map((k) => [String(k), fmt(mean(kappaRes[k].proximity)), fmt(mean(kappaRes[k].centroid)), fmt(mean(kappaRes[k].static_beta)), fmt(mean(kappaRes[k].commission)), fmt(mean(kappaRes[k].ours)), fmtP(pairedPermutationTest(kappaRes[k].ours, kappaRes[k].static_beta))]),
)}

## Table IV-C. Number of kiosks used as reference receivers (surge, Ours)

${mdTable(["Reference kiosks", "Mean error (m)", "p vs 6 kiosks"], kioskSets.map((ks) => [ks.label, fmt(mean(kioskRes[ks.label])), ks.ids.length === 6 ? "—" : fmtP(pairedPermutationTest(kioskRes[ks.label], kioskRes["6 (all, incl. one per bridge)"]))]))}

Notes: the simulator's true kappa is 0.3; the estimator assumes 0.25 to convert attenuation into density (mismatch on purpose).
With 0 reference kiosks the hand-off (anchored start and phone offset at the kiosk) still works; only the radio corrections are missing.
`;
writeResults("calibration", { seeds: SEEDS, perSeed: PER_SEED, crowd, kappa: kappaRes, kiosks: kioskRes }, md);
