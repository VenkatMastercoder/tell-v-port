/**
 * A simulated station "world" for one scenario and seed, and a uniform evaluation loop: every
 * localizer receives exactly the same scans, is post-processed the same way (snapped to walkways)
 * and is scored with the same metrics.
 */
import { type Commissioning, KioskCalibrator, type KioskObservation, commission, estimatePhoneOffset } from "../calibration";
import { type NavGraph, buildNavGraph, nearestOnGraph } from "../graph";
import { FingerprintLocalizer, type Fingerprint, ProximityLocalizer, TrilaterationKalmanLocalizer, TrilaterationLocalizer, WeightedCentroidLocalizer } from "../localization/baselines";
import { FreeParticleFilter, GraphParticleFilter, type ParticleFilterOptions } from "../localization/particle";
import type { Localizer } from "../localization/types";
import { Rng, hashSeed } from "../rng";
import { type Calibration, DEFAULT_PATH_LOSS, NO_CALIBRATION, RadioModel, type Scan } from "../rssi";
import { routeProgress } from "../routing";
import type { Beacon } from "../graph";
import { CrowdField, type Scenario } from "./crowd";
import { Channel, type ChannelParams } from "./radio";
import { STATION_ORIGIN, type StationSpec, makeStation } from "./station";
import { type Trajectory, simulateWalk } from "./walker";

export interface WorldOptions {
  scenario: Scenario;
  seed: number;
  station?: StationSpec;
  channel?: Partial<ChannelParams>;
  /** Kiosk ids used as reference receivers (default: all). [] = no kiosk calibration possible. */
  referenceKiosks?: string[];
}

export class World {
  readonly g: NavGraph;
  readonly crowd: CrowdField;
  readonly channel: Channel;
  readonly com: Commissioning;
  readonly opts: WorldOptions;
  private calibrator: KioskCalibrator;
  private timeline: Calibration[] = [];
  private fingerprints: Fingerprint[] | null = null;
  static readonly TICK = 10;

  constructor(opts: WorldOptions) {
    this.opts = opts;
    // the crowd field and walker use the station's design coordinates: same origin as makeStation
    this.g = buildNavGraph(makeStation(opts.station), { origin: STATION_ORIGIN });
    this.crowd = new CrowdField(opts.scenario);
    this.channel = new Channel(this.g, this.crowd, opts.seed, opts.channel);
    // Commissioning is done once, off-peak (e.g. at night), whatever the scenario.
    const offpeak = new Channel(this.g, new CrowdField("offpeak"), opts.seed, opts.channel);
    const kiosks = this.referenceKiosks();
    const acc = new Map<string, { k: string; b: string; s: number; c: number }>();
    for (let w = 0; w < 60; w++) {
      for (const k of kiosks)
        for (const o of offpeak.kioskScan(k, 30 + w * 10)) {
          const key = `${o.kioskId}|${o.beaconId}`;
          const a = acc.get(key) ?? { k: o.kioskId, b: o.beaconId, s: 0, c: 0 };
          a.s += o.rssi;
          a.c++;
          acc.set(key, a);
        }
    }
    const obs: KioskObservation[] = [...acc.values()].filter((a) => a.c >= 30).map((a) => ({ kioskId: a.k, beaconId: a.b, rssi: a.s / a.c }));
    this.com = commission(this.g, obs, DEFAULT_PATH_LOSS);
    this.calibrator = new KioskCalibrator(this.g, this.com);
  }

  referenceKiosks() {
    const ids = this.opts.referenceKiosks;
    return ids ? this.g.kiosks.filter((k) => ids.includes(k.id)) : this.g.kiosks;
  }

  /** Live calibration published at time t (kiosks report every TICK seconds). */
  calibrationAt(t: number, beta = 0): Calibration {
    const tick = Math.max(0, Math.floor(t / World.TICK));
    while (this.timeline.length <= tick) {
      const tt = this.timeline.length * World.TICK;
      const obs = this.referenceKiosks().flatMap((k) => this.channel.kioskScan(k, tt, World.TICK));
      this.calibrator.update(obs, tt);
      this.timeline.push(this.calibrator.calibration(0));
    }
    return { ...this.timeline[tick], beta };
  }

  /** Kiosk calibrator state is sequential; exposed for the crowd-estimation experiment. */
  get liveCalibrator() {
    return this.calibrator;
  }

  /** Radio map for the fingerprinting baseline: every 2 m along walkways, surveyed off-peak. */
  fingerprintMap(spacing = 2, samples = 10): Fingerprint[] {
    if (this.fingerprints) return this.fingerprints;
    const survey = new Channel(this.g, new CrowdField("offpeak"), this.opts.seed, this.opts.channel);
    const out: Fingerprint[] = [];
    for (const e of this.g.edges) {
      if (e.vertical || e.pathType === "connector") continue;
      const A = this.g.nodes[e.a];
      const B = this.g.nodes[e.b];
      const n = Math.max(1, Math.round(e.length / spacing));
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x = A.x + u * (B.x - A.x);
        const y = A.y + u * (B.y - A.y);
        const acc = new Map<string, [number, number]>();
        for (let s = 0; s < samples; s++)
          for (const r of survey.phoneScan(x, y, A.level, 20 + s, null, 0).readings) {
            const a = acc.get(r.id) ?? [0, 0];
            acc.set(r.id, [a[0] + r.rssi, a[1] + 1]);
          }
        const rssi: Record<string, number> = {};
        for (const [id, [s, c]] of acc) if (c >= samples / 2) rssi[id] = s / c;
        out.push({ x, y, level: A.level, rssi });
      }
    }
    this.fingerprints = out;
    return out;
  }

  /** Random journeys. origin "kiosk": starts at a kiosk with a hand-off dwell; "any": any facility. */
  trajectories(count: number, origin: "kiosk" | "any", seedSalt = 0, detourProb = 0.25): Trajectory[] {
    const rng = new Rng(hashSeed(`${this.opts.seed}:${this.opts.scenario}:${origin}:${seedSalt}`));
    const dests = this.g.facilities.filter((f) => f.facilityType !== "kiosk");
    const out: Trajectory[] = [];
    let guard = 0;
    while (out.length < count && guard++ < count * 20) {
      const o = origin === "kiosk" ? rng.pick(this.g.kiosks).nodeId : rng.pick(dests).nodeId;
      // platforms are the most common destination
      const pf = dests.filter((d) => d.facilityType === "platform");
      const d = (rng.next() < 0.5 ? rng.pick(pf) : rng.pick(dests)).nodeId;
      if (o === d) continue;
      const tr = simulateWalk(this.g, this.crowd, rng, o, d, {
        t0: rng.uniform(60, 1200),
        dwell: origin === "kiosk" ? 5 : 0,
        detourProb,
      });
      if (tr) out.push(tr);
    }
    return out;
  }
}

/** Oracle radio model: knows the true mean channel (crowd, shadowing, offsets), only noise unknown. */
class OracleModel extends RadioModel {
  private cache = new Map<string, number>();
  private cacheT = NaN;
  constructor(
    private ch: Channel,
    private phoneBias: number,
    public t = 0,
  ) {
    super(DEFAULT_PATH_LOSS, NO_CALIBRATION);
  }
  override expected(b: Beacon, x: number, y: number, level: number): number {
    // the true channel is smooth at the 0.5 m scale: cache per time step on a 0.5 m lattice
    if (this.t !== this.cacheT) {
      this.cache.clear();
      this.cacheT = this.t;
    }
    const k = `${b.id}:${Math.round(x * 2)}:${Math.round(y * 2)}:${Math.round(level * 4)}`;
    let v = this.cache.get(k);
    if (v === undefined) {
      v = this.ch.meanRssi(b, Math.round(x * 2) / 2, Math.round(y * 2) / 2, level, 1.2, this.t, this.phoneBias);
      this.cache.set(k, v);
    }
    return v;
  }
}

export type CalibMode = "none" | "commission" | "full" | "oracle";

export interface MethodSpec {
  key: string;
  label: string;
  kind: "proximity" | "centroid" | "trilat" | "trilat_kf" | "fingerprint" | "free_pf" | "graph_pf";
  calib?: CalibMode;
  /** Particle filters: start at the kiosk (QR hand-off). */
  anchored?: boolean;
  /** Use the phone offset estimated during the hand-off dwell. */
  phoneOffset?: boolean;
  /** Graph PF: bias junction choices towards the planned route. */
  routePrior?: boolean;
  pf?: ParticleFilterOptions;
  /** How the live crowd estimate is used (see Calibration.alphaUse). */
  alphaUse?: "mean" | "sigma" | "both";
  /** Use the commissioning-fitted path-loss exponent (default false, see KioskCalibrator). */
  fitN?: boolean;
}

export interface StepRecord {
  t: number;
  error: number;
  levelCorrect: boolean | null;
  instrCorrect: boolean | null;
  falseOffRoute: boolean | null;
}

export interface TrajectoryResult {
  meanError: number;
  errors: number[];
  levelAcc: number;
  instrAcc: number;
  falseOffRoute: number;
  /** Seconds after walking starts until the error first stays < 5 m for 5 s. */
  convergence: number;
  steps: StepRecord[];
}

export function makeLocalizer(world: World, spec: MethodSpec, model: RadioModel, seed: number): Localizer {
  const g = world.g;
  switch (spec.kind) {
    case "proximity":
      return new ProximityLocalizer(g);
    case "centroid":
      return new WeightedCentroidLocalizer(g, model);
    case "trilat":
      return new TrilaterationLocalizer(g, model);
    case "trilat_kf":
      return new TrilaterationKalmanLocalizer(g, model);
    case "fingerprint":
      return new FingerprintLocalizer(world.fingerprintMap());
    case "free_pf":
      return new FreeParticleFilter(g, model, { seed, ...spec.pf });
    case "graph_pf":
      return new GraphParticleFilter(g, model, { seed, ...spec.pf });
  }
}

/** Run one method on one trajectory. */
export interface EvalOptions {
  /** Force the phone's receiver offset (dB) instead of drawing it from N(0, 4). */
  phoneBias?: number;
  /** Also score the seconds spent at the origin (from the moment navigation starts). */
  scoreDwell?: boolean;
}

export function evaluate(world: World, traj: Trajectory, spec: MethodSpec, runSeed: number, evalOpts: EvalOptions = {}): TrajectoryResult & { beta: number; phoneBias: number } {
  const phoneBiasOverride = evalOpts.phoneBias;
  const g = world.g;
  const rng = new Rng(hashSeed(`scan:${runSeed}:${traj.startTime}`));
  const drawn = rng.normal(0, 4);
  const phoneBias = phoneBiasOverride ?? drawn;
  // identical scans for every method: the scan RNG depends only on the trajectory and run seed
  const scanChannel = new Channel(g, world.crowd, world.opts.seed, world.opts.channel);
  (scanChannel as any).rng = rng;
  const scans: Scan[] = traj.samples.map((s) => scanChannel.phoneScan(s.x, s.y, s.level, s.t, s.heading, phoneBias));

  const mode = spec.calib ?? "none";
  const t0 = traj.samples[0].t;
  const tweak = (c: Calibration): Calibration => ({ ...c, n: spec.fitN ? world.com.n : undefined, alphaUse: spec.alphaUse ?? c.alphaUse });
  const baseCalib = (t: number): Calibration =>
    tweak(mode === "none" ? NO_CALIBRATION : mode === "commission" ? { delta: world.com.delta, alpha: {}, beta: 0 } : world.calibrationAt(t));
  const model: RadioModel = mode === "oracle" ? new OracleModel(world.channel, phoneBias) : new RadioModel(DEFAULT_PATH_LOSS, baseCalib(t0));

  // hand-off: phone offset from the dwell at the kiosk
  let beta = 0;
  if (spec.phoneOffset && traj.dwell > 0 && mode !== "oracle") {
    const k = g.kiosks.find((kk) => kk.nodeId === traj.originNode);
    if (k) beta = estimatePhoneOffset(g, k, scans.slice(0, traj.dwell), baseCalib(t0)).beta;
  }
  if (mode !== "oracle") model.calib = { ...model.calib, beta };

  const loc = makeLocalizer(world, spec, model, runSeed);
  if (loc instanceof GraphParticleFilter && spec.routePrior) loc.setRoute(traj.planned);
  const origin = g.nodes[traj.originNode];
  const anchor = spec.anchored ? { x: origin.x, y: origin.y, level: Math.round(origin.level), sigma: 1.5 } : undefined;
  loc.reset(anchor);

  const steps: StepRecord[] = [];
  let prevT = t0;
  for (let i = 0; i < traj.samples.length; i++) {
    const s = traj.samples[i];
    if (mode === "full") model.calib = { ...baseCalib(s.t), beta };
    if (mode === "oracle") (model as OracleModel).t = s.t;
    const est = loc.update(scans[i], s.t - prevT || 1);
    prevT = s.t;
    if (i < traj.dwell && !evalOpts.scoreDwell) continue; // score only while walking
    if (!est) {
      steps.push({ t: s.t, error: 50, levelCorrect: false, instrCorrect: s.onRoute ? false : null, falseOffRoute: s.onRoute ? true : null });
      continue;
    }
    const snap = est.level !== undefined ? nearestOnGraph(g, est, est.level) : nearestOnGraph(g, est);
    const estLevel = est.level ?? Math.round(snap.level);
    const err = Math.hypot(snap.point.x - s.x, snap.point.y - s.y);
    const trueLevelInt = Math.abs(s.level - Math.round(s.level)) < 0.25 ? Math.round(s.level) : null;
    let instr: boolean | null = null;
    let off: boolean | null = null;
    if (s.onRoute) {
      const tp = routeProgress(traj.planned, s, trueLevelInt ?? undefined);
      const ep = routeProgress(traj.planned, snap.point, estLevel);
      instr = tp.nextInstruction === ep.nextInstruction;
      off = ep.offRoute > 8;
    }
    steps.push({ t: s.t, error: err, levelCorrect: trueLevelInt === null ? null : estLevel === trueLevelInt, instrCorrect: instr, falseOffRoute: off });
  }
  const errors = steps.map((r) => r.error);
  const frac = (xs: (boolean | null)[]) => {
    const v = xs.filter((x): x is boolean => x !== null);
    return v.length ? v.filter(Boolean).length / v.length : NaN;
  };
  let convergence = NaN;
  for (let i = 0; i + 4 < steps.length; i++) {
    if (steps.slice(i, i + 5).every((r) => r.error < 5)) {
      convergence = steps[i].t - (evalOpts.scoreDwell ? t0 : t0 + traj.dwell);
      break;
    }
  }
  return {
    beta,
    phoneBias,
    meanError: errors.reduce((a, b) => a + b, 0) / Math.max(1, errors.length),
    errors,
    levelAcc: frac(steps.map((r) => r.levelCorrect)),
    instrAcc: frac(steps.map((r) => r.instrCorrect)),
    falseOffRoute: frac(steps.map((r) => r.falseOffRoute)),
    convergence,
    steps,
  };
}
