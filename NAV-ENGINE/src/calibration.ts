/**
 * Kiosk-referenced ("differential") BLE calibration.
 *
 * Idea: digital kiosks are already installed at fixed, surveyed positions in the station, are mains
 * powered and networked. Fitted with a BLE receiver they become *reference stations* — the indoor
 * analogue of differential-GPS base stations. Because a kiosk knows its own position and every
 * beacon's position, any change in the RSSI it measures is a change in the radio channel, not in
 * position. Three uses:
 *
 *  1. Commissioning (once, off-peak, ~10 minutes): fit the path-loss exponent n, each beacon's
 *     transmit offset delta_b and each kiosk's receiver gain from kiosk-beacon pairs, and store the
 *     baseline RSSI of every pair.
 *  2. Live crowd estimate (continuously): the drop of a pair's RSSI below its baseline is excess
 *     attenuation, mostly crowd bodies. Modelled as alpha_b dB per metre around beacon b, fitted by
 *     least squares over the kiosks that hear b (pairs that vanish below sensitivity count as
 *     censored), interpolated to beacons no kiosk hears, and published to phones, which use it to
 *     trust crowd-attenuated beacons less (wider likelihood) rather than to shift the predicted
 *     RSSI — the latter was worse on the development seeds. alpha also gives a crowd-density
 *     estimate for routing.
 *  3. Hand-off (per passenger): a phone that scans the kiosk's QR code is, for a few seconds, at a
 *     known position. Its residuals against the calibrated model give its receiver offset beta.
 */
import { dist3 } from "./geo";
import type { Beacon, Kiosk, NavGraph } from "./graph";
import { type Calibration, DEFAULT_PATH_LOSS, type PathLossParams, RadioModel, type Scan } from "./rssi";
import { CrowdTomography } from "./tomography";

/** Kiosk receiver antenna height above its floor, metres. */
export const KIOSK_HEIGHT = 1.6;

export interface KioskObservation {
  kioskId: string;
  beaconId: string;
  /** Mean RSSI over the observation window (dBm). */
  rssi: number;
  /** Number of advertising packets averaged (for weighting). */
  count?: number;
  t?: number;
}

export interface Commissioning {
  n: number;
  delta: Record<string, number>;
  kioskGain: Record<string, number>;
  /** Baseline mean RSSI per kiosk|beacon pair. */
  baseline: Record<string, number>;
  /** RMS residual of the fit (dB): how well the log-distance model explains the station. */
  rmsResidual: number;
  pairs: number;
}

const pairKey = (kioskId: string, beaconId: string) => `${kioskId}|${beaconId}`;

function kioskBeaconDistance(k: Kiosk, b: Beacon): number {
  return Math.max(0.5, dist3(k, k.level, KIOSK_HEIGHT, b, b.level, b.height));
}

/**
 * Fit n, delta_b and kiosk gains by (exact, ridge-regularised) least squares on the additive model
 *   r_kb = txPower_b + delta_b + G_k - 10 n log10 d_kb - L_floor * floors_kb + e.
 * delta is shrunk towards 0 (ridge, lambda) and centred (mean 0): the remaining common offset is
 * absorbed by the kiosk gains and, on phones, by the hand-off offset beta.
 */
export function commission(g: NavGraph, obs: KioskObservation[], params: PathLossParams = DEFAULT_PATH_LOSS, lambda = 4, maxLinkDistance = 50): Commissioning {
  const beacons = new Map(g.beacons.map((b) => [b.id, b]));
  const kiosks = new Map(g.kiosks.map((k) => [k.id, k]));
  let rows = obs
    .filter((o) => beacons.has(o.beaconId) && kiosks.has(o.kioskId) && Number.isFinite(o.rssi))
    .map((o) => {
      const b = beacons.get(o.beaconId)!;
      const k = kiosks.get(o.kioskId)!;
      return { o, b, k, d: kioskBeaconDistance(k, b), L: 10 * Math.log10(kioskBeaconDistance(k, b)), floors: Math.abs(k.level - b.level) };
    });
  // Every pair gets a baseline (long links matter for crowd estimation), but the model fit uses
  // links up to maxLinkDistance: long links are only heard when shadowing happens to be favourable
  // (selection bias that flattens the fitted slope).
  const allRows = rows;
  rows = rows.filter((r) => r.d <= maxLinkDistance);
  let n = params.n;
  const delta: Record<string, number> = {};
  const gain: Record<string, number> = {};
  for (const b of g.beacons) delta[b.id] = 0;
  for (const k of g.kiosks) gain[k.id] = 0;
  if (rows.length === 0) return { n, delta, kioskGain: gain, baseline: {}, rmsResidual: NaN, pairs: 0 };

  const resid = (r: (typeof rows)[number]) => r.o.rssi - (r.b.txPower + delta[r.b.id] + gain[r.k.id] - n * r.L - params.floorLoss * r.floors);

  // Joint least squares, solved exactly from the normal equations. (Alternating updates converge
  // very slowly here because the kiosk gains act as intercepts that are nearly collinear with
  // n * log-distance.) Unknowns: [n, G_1..G_K, delta_1..delta_B]; ridge `lambda` on delta also
  // removes the G/delta degeneracy (a constant can move between them).
  const kIds = [...new Set(rows.map((r) => r.k.id))];
  const bIds = [...new Set(rows.map((r) => r.b.id))];
  const P = 1 + kIds.length + bIds.length;
  const kIx = new Map(kIds.map((id, i) => [id, 1 + i]));
  const bIx = new Map(bIds.map((id, i) => [id, 1 + kIds.length + i]));
  const A = Array.from({ length: P }, () => new Float64Array(P));
  const rhs = new Float64Array(P);
  for (const r of rows) {
    const y = r.o.rssi - r.b.txPower + params.floorLoss * r.floors;
    const cols: [number, number][] = [
      [0, -r.L],
      [kIx.get(r.k.id)!, 1],
      [bIx.get(r.b.id)!, 1],
    ];
    for (const [i, vi] of cols) {
      rhs[i] += vi * y;
      for (const [j, vj] of cols) A[i][j] += vi * vj;
    }
  }
  for (const id of bIds) A[bIx.get(id)!][bIx.get(id)!] += lambda;
  const theta = solveSymmetric(A, rhs);
  if (theta) {
    n = Math.max(1.5, Math.min(4, theta[0]));
    for (const id of kIds) gain[id] = theta[kIx.get(id)!];
    for (const id of bIds) delta[id] = theta[bIx.get(id)!];
    if (n !== theta[0]) {
      // n hit a bound: refit the offsets with n fixed
      for (const id of kIds) gain[id] = mean(rows.filter((r) => r.k.id === id).map((r) => resid(r) + gain[id]));
    }
    const m = mean(bIds.map((id) => delta[id]));
    for (const id of bIds) delta[id] -= m;
    for (const id of kIds) gain[id] += m;
  }
  const baseline: Record<string, number> = {};
  for (const r of allRows) baseline[pairKey(r.k.id, r.b.id)] = r.o.rssi;
  let ss = 0;
  for (const r of rows) ss += resid(r) ** 2;
  return { n, delta, kioskGain: gain, baseline, rmsResidual: Math.sqrt(ss / rows.length), pairs: rows.length };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Solve A x = b for a small symmetric positive-definite A (Gaussian elimination, partial pivoting). */
function solveSymmetric(A: Float64Array[], b: Float64Array): Float64Array | null {
  const n = b.length;
  const M = A.map((row, i) => {
    const r = new Float64Array(n + 1);
    r.set(row);
    r[n] = b[i];
    return r;
  });
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      if (f === 0) continue;
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = M[i][n] / M[i][i];
  return x;
}

export interface LiveCalibrationOptions {
  /** Ridge weight pulling alpha towards 0 (dB/m units, weighted by distance²). */
  ridge?: number;
  /** Max distance for interpolating alpha to beacons no kiosk hears (m). */
  interpRadius?: number;
  /** Attenuation per (person/m²) per metre, dB — converts alpha into a crowd density. */
  kappa?: number;
  /** Smoothing of alpha between updates (0..1, 1 = no smoothing). */
  gain?: number;
  /**
   * Effective kiosk sensitivity (dBm). A commissioned pair that a reporting kiosk no longer hears
   * is censored, not uninformative: its excess loss is at least baseline - sensitivity.
   */
  sensitivity?: number;
  /**
   * Publish the commissioning-fitted path-loss exponent to phones. Default false: with the few
   * kiosk-beacon links of one station the fitted n is too noisy and hurt localization on the
   * development seeds (results/dev_variants.md); phones keep the literature value n = 2.
   */
  useFittedN?: boolean;
  /** How phones apply alpha (see Calibration.alphaUse). Default "sigma". */
  alphaUse?: "mean" | "sigma" | "both";
  /** Crowd density at commissioning time (persons/m²), added to the tomographic excess. */
  baseDensity?: number;
  /**
   * Packets a kiosk expects per beacon per window (advertising rate x window). An observation with
   * fewer than `minReception` of them is truncated by the receiver sensitivity (only the luckiest
   * packets arrive) and is treated as a censored lower bound.
   */
  expectedPackets?: number;
  minReception?: number;
}

/**
 * Online estimator run on the server: kiosks push their windowed observations, phones pull
 * `calibration()` and routing pulls `crowdAt()`.
 */
export class KioskCalibrator {
  readonly g: NavGraph;
  readonly com: Commissioning;
  private alphaHeard: Record<string, number> = {};
  private alpha: Record<string, number> = {};
  private readonly opts: Required<LiveCalibrationOptions>;
  private tomo: CrowdTomography;
  private linkExcess = new Map<string, { y: number; censored: boolean }>();
  updatedAt = 0;

  constructor(g: NavGraph, com: Commissioning, opts: LiveCalibrationOptions = {}) {
    this.g = g;
    this.com = com;
    this.opts = { ridge: 2, interpRadius: 45, kappa: 0.25, gain: 0.6, sensitivity: -97, useFittedN: false, alphaUse: "sigma", baseDensity: 0.15, expectedPackets: 50, minReception: 0.6, ...opts };
    const kiosks = new Map(g.kiosks.map((k) => [k.id, k]));
    const beacons = new Map(g.beacons.map((b) => [b.id, b]));
    const pairs = Object.keys(com.baseline)
      .map((key) => key.split("|"))
      .filter(([k, b]) => kiosks.has(k) && beacons.has(b))
      .map(([k, b]) => ({ kiosk: kiosks.get(k)!, beacon: beacons.get(b)! }));
    this.tomo = new CrowdTomography(g, pairs, { kappa: this.opts.kappa });
  }

  /** Update with one window of kiosk observations (all kiosks, same time window). */
  update(obs: KioskObservation[], t = 0): void {
    const beacons = new Map(this.g.beacons.map((b) => [b.id, b]));
    const kiosks = new Map(this.g.kiosks.map((k) => [k.id, k]));
    const acc = new Map<string, [number, number]>(); // beacon -> [sum L*d, sum d²]
    const add = (k: Kiosk, b: Beacon, excess: number, censored: boolean) => {
      const d = kioskBeaconDistance(k, b);
      const a = acc.get(b.id) ?? [0, 0];
      acc.set(b.id, [a[0] + excess * d, a[1] + d * d]);
      const key = pairKey(k.id, b.id);
      const prev = this.linkExcess.get(key);
      // smooth uncensored values over time; a censored window keeps the larger of bound and past value
      const y = prev === undefined ? excess : censored ? Math.max(excess, prev.y) : prev.censored ? excess : prev.y + this.opts.gain * (excess - prev.y);
      this.linkExcess.set(key, { y, censored });
    };
    const seen = new Set<string>();
    const reporting = new Set<string>();
    for (const o of obs) {
      const base = this.com.baseline[pairKey(o.kioskId, o.beaconId)];
      const b = beacons.get(o.beaconId);
      const k = kiosks.get(o.kioskId);
      reporting.add(o.kioskId);
      if (base === undefined || !b || !k || !Number.isFinite(o.rssi)) continue;
      seen.add(pairKey(o.kioskId, o.beaconId));
      const truncated = o.count !== undefined && o.count < this.opts.minReception * this.opts.expectedPackets;
      const excess = base - o.rssi; // dB of extra loss vs the off-peak baseline
      add(k, b, truncated ? Math.max(excess, base - this.opts.sensitivity) : excess, truncated);
    }
    // censored pairs: commissioned, kiosk is reporting, but the beacon is no longer heard
    for (const key of Object.keys(this.com.baseline)) {
      if (seen.has(key)) continue;
      const [kid, bid] = key.split("|");
      const k = kiosks.get(kid);
      const b = beacons.get(bid);
      if (!k || !b || !reporting.has(kid)) continue;
      add(k, b, Math.max(0, this.com.baseline[key] - this.opts.sensitivity), true);
    }
    const fresh: Record<string, number> = {};
    for (const [id, [sld, sdd]] of acc) {
      const raw = Math.max(0, sld / (sdd + this.opts.ridge));
      const prev = this.alphaHeard[id];
      fresh[id] = prev === undefined ? raw : prev + this.opts.gain * (raw - prev);
    }
    this.alphaHeard = { ...this.alphaHeard, ...fresh };
    // beacons not heard in this window keep their last value; interpolate the never-heard ones
    const out: Record<string, number> = {};
    const known = this.g.beacons.filter((b) => this.alphaHeard[b.id] !== undefined);
    for (const b of this.g.beacons) {
      if (this.alphaHeard[b.id] !== undefined) {
        out[b.id] = this.alphaHeard[b.id];
        continue;
      }
      let sw = 0;
      let sv = 0;
      for (const k of known) {
        const d = dist3(b, b.level, b.height, k, k.level, k.height) + (b.level !== k.level ? 20 : 0);
        if (d > this.opts.interpRadius) continue;
        const w = 1 / (d * d + 1);
        sw += w;
        sv += w * this.alphaHeard[k.id];
      }
      out[b.id] = sw > 0 ? sv / sw : 0;
    }
    this.alpha = out;
    this.updatedAt = t;
    this.tomo.solve(this.linkExcess);
  }

  /** What phones download. */
  calibration(beta = 0): Calibration {
    return {
      n: this.opts.useFittedN ? this.com.n : undefined,
      delta: { ...this.com.delta },
      alpha: { ...this.alpha },
      beta,
      updatedAt: this.updatedAt,
      alphaUse: this.opts.alphaUse,
    };
  }

  /** Estimated excess attenuation (dB/m) at a point: inverse-distance mix of nearby beacons. */
  alphaAt(x: number, y: number, level: number): number {
    let sw = 0;
    let sv = 0;
    for (const b of this.g.beacons) {
      if (b.level !== Math.round(level)) continue;
      const d = Math.hypot(b.x - x, b.y - y);
      if (d > this.opts.interpRadius) continue;
      const w = 1 / (d * d + 4);
      sw += w;
      sv += w * (this.alpha[b.id] ?? 0);
    }
    return sw > 0 ? sv / sw : 0;
  }

  /** Crowd density estimate (persons/m²) at a point, from the link tomography. */
  crowdAt(x: number, y: number, level: number): number {
    return this.opts.baseDensity + this.tomo.densityAt(x, y, level);
  }

  /** Crowd density per edge, for the router. */
  edgeCrowd(): Float64Array {
    return this.tomo.edgeDensity().map((v) => v + this.opts.baseDensity);
  }

  /** Walkway cells with their estimated density (for the admin / kiosk crowd overlay). */
  crowdCells(): { x: number; y: number; level: number; density: number }[] {
    return this.tomo.cells.map((c) => ({ x: c.x, y: c.y, level: c.level, density: this.opts.baseDensity + this.tomo.densityAt(c.x, c.y, c.level) }));
  }
}

/**
 * Hand-off calibration: the phone scanned the kiosk QR code and stood at the kiosk for a few
 * seconds. Its offset beta is the median residual of its readings against the calibrated model at
 * the kiosk position. Robust to a few bad readings; needs at least 2 readings.
 */
export function estimatePhoneOffset(
  g: NavGraph,
  kiosk: { x: number; y: number; level: number },
  scans: Scan[],
  calib: Calibration,
  params: PathLossParams = DEFAULT_PATH_LOSS,
): { beta: number; readings: number } {
  const model = new RadioModel(params, { ...calib, beta: 0 });
  const beacons = new Map(g.beacons.map((b) => [b.id, b]));
  const res: number[] = [];
  for (const s of scans)
    for (const r of s.readings) {
      const b = beacons.get(r.id);
      if (!b) continue;
      const exp = model.expected(b, kiosk.x, kiosk.y, kiosk.level);
      if (exp < -92) continue; // too weak: biased by packets lost below sensitivity
      res.push(r.rssi - exp);
    }
  if (res.length < 2) return { beta: 0, readings: res.length };
  res.sort((a, b) => a - b);
  const m = res.length >> 1;
  const med = res.length % 2 ? res[m] : (res[m - 1] + res[m]) / 2;
  return { beta: med, readings: res.length };
}
