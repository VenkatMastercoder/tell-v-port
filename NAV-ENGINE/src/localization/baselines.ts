/**
 * Baseline BLE localizers from the literature, implemented with the same radio model and the same
 * per-beacon RSSI smoothing, so that differences come from the method, not from tuning:
 *  - proximity (strongest beacon), as in most deployed beacon apps,
 *  - weighted centroid of the strongest beacons,
 *  - trilateration (weighted non-linear least squares, Gauss-Newton / Levenberg-Marquardt),
 *  - trilateration + constant-velocity Kalman filter,
 *  - fingerprinting (k nearest neighbours in a radio map surveyed off-peak).
 */
import type { Beacon, NavGraph } from "../graph";
import { type RadioModel, RssiSmoother, type Scan } from "../rssi";
import type { Estimate, InitHint, Localizer } from "./types";

function strongest(readings: { id: string; rssi: number }[], beacons: Map<string, Beacon>, k: number) {
  return readings
    .filter((r) => beacons.has(r.id))
    .sort((a, b) => b.rssi - a.rssi)
    .slice(0, k)
    .map((r) => ({ ...r, b: beacons.get(r.id)! }));
}

export class ProximityLocalizer implements Localizer {
  readonly name = "Proximity (strongest beacon)";
  private smoother = new RssiSmoother();
  private beacons: Map<string, Beacon>;
  constructor(g: NavGraph) {
    this.beacons = new Map(g.beacons.map((b) => [b.id, b]));
  }
  reset() {
    this.smoother.reset();
  }
  update(scan: Scan): Estimate | null {
    const top = strongest(this.smoother.update(scan), this.beacons, 1)[0];
    return top ? { x: top.b.x, y: top.b.y } : null;
  }
}

export class WeightedCentroidLocalizer implements Localizer {
  readonly name = "Weighted centroid";
  private smoother = new RssiSmoother();
  private beacons: Map<string, Beacon>;
  constructor(
    g: NavGraph,
    private model: RadioModel,
    private k = 4,
  ) {
    this.beacons = new Map(g.beacons.map((b) => [b.id, b]));
  }
  reset() {
    this.smoother.reset();
  }
  update(scan: Scan): Estimate | null {
    const top = strongest(this.smoother.update(scan), this.beacons, this.k);
    if (!top.length) return null;
    let sw = 0;
    let sx = 0;
    let sy = 0;
    for (const t of top) {
      const d = this.model.distance(t.b, t.rssi);
      const w = 1 / Math.max(1, d) ** 2;
      sw += w;
      sx += w * t.b.x;
      sy += w * t.b.y;
    }
    return { x: sx / sw, y: sy / sw };
  }
}

/** Weighted least-squares multilateration (2D, beacons' heights accounted in the range inversion). */
export function multilaterate(anchors: { x: number; y: number; d: number }[], init: { x: number; y: number }): { x: number; y: number } {
  let x = init.x;
  let y = init.y;
  let lambda = 1;
  const cost = (px: number, py: number) =>
    anchors.reduce((s, a) => s + ((Math.hypot(px - a.x, py - a.y) - a.d) ** 2) / Math.max(1, a.d) ** 2, 0);
  let c = cost(x, y);
  for (let it = 0; it < 25; it++) {
    let h11 = 0;
    let h12 = 0;
    let h22 = 0;
    let g1 = 0;
    let g2 = 0;
    for (const a of anchors) {
      const r = Math.max(1e-3, Math.hypot(x - a.x, y - a.y));
      const w = 1 / Math.max(1, a.d) ** 2;
      const jx = (x - a.x) / r;
      const jy = (y - a.y) / r;
      const e = r - a.d;
      h11 += w * jx * jx;
      h12 += w * jx * jy;
      h22 += w * jy * jy;
      g1 += w * jx * e;
      g2 += w * jy * e;
    }
    const a11 = h11 * (1 + lambda) + 1e-9;
    const a22 = h22 * (1 + lambda) + 1e-9;
    const det = a11 * a22 - h12 * h12;
    if (Math.abs(det) < 1e-12) break;
    const dx = -(a22 * g1 - h12 * g2) / det;
    const dy = -(-h12 * g1 + a11 * g2) / det;
    const nc = cost(x + dx, y + dy);
    if (nc < c) {
      x += dx;
      y += dy;
      c = nc;
      lambda *= 0.3;
      if (Math.hypot(dx, dy) < 1e-3) break;
    } else lambda *= 4;
  }
  return { x, y };
}

export class TrilaterationLocalizer implements Localizer {
  readonly name: string = "Trilateration (least squares)";
  private smoother = new RssiSmoother();
  protected beacons: Map<string, Beacon>;
  private centroid: WeightedCentroidLocalizer;
  constructor(
    g: NavGraph,
    protected model: RadioModel,
    private k = 6,
  ) {
    this.beacons = new Map(g.beacons.map((b) => [b.id, b]));
    this.centroid = new WeightedCentroidLocalizer(g, model, 4);
  }
  reset() {
    this.smoother.reset();
    this.centroid.reset();
  }
  update(scan: Scan, _dt?: number): Estimate | null {
    const init = this.centroid.update(scan);
    const top = strongest(this.smoother.update(scan), this.beacons, this.k);
    if (!init || top.length === 0) return null;
    if (top.length < 3) return init;
    const p = multilaterate(
      top.map((t) => ({ x: t.b.x, y: t.b.y, d: this.model.distance(t.b, t.rssi) })),
      init,
    );
    return { x: p.x, y: p.y };
  }
}

/** Constant-velocity Kalman filter over trilateration fixes (a common smoothing baseline). */
export class TrilaterationKalmanLocalizer extends TrilaterationLocalizer {
  override readonly name = "Trilateration + Kalman filter";
  private s: number[] | null = null; // [x, y, vx, vy]
  private P: number[][] = [];
  override reset() {
    super.reset();
    this.s = null;
  }
  override update(scan: Scan, dt = 1): Estimate | null {
    const z = super.update(scan, dt);
    if (!z) return this.s ? { x: this.s[0], y: this.s[1] } : null;
    const R = 16; // (4 m)^2 measurement variance
    const q = 0.6; // acceleration noise (m/s^2)^2
    if (!this.s) {
      this.s = [z.x, z.y, 0, 0];
      this.P = [
        [R, 0, 0, 0],
        [0, R, 0, 0],
        [0, 0, 2, 0],
        [0, 0, 0, 2],
      ];
      return { x: z.x, y: z.y };
    }
    // predict
    const [x, y, vx, vy] = this.s;
    this.s = [x + vx * dt, y + vy * dt, vx * 0.9, vy * 0.9];
    const F = [
      [1, 0, dt, 0],
      [0, 1, 0, dt],
      [0, 0, 0.9, 0],
      [0, 0, 0, 0.9],
    ];
    const Q = [
      [(q * dt ** 4) / 4, 0, (q * dt ** 3) / 2, 0],
      [0, (q * dt ** 4) / 4, 0, (q * dt ** 3) / 2],
      [(q * dt ** 3) / 2, 0, q * dt * dt, 0],
      [0, (q * dt ** 3) / 2, 0, q * dt * dt],
    ];
    const FP = mul(F, this.P);
    this.P = add(mul(FP, transpose(F)), Q);
    // update with H = [I 0]
    const S = [
      [this.P[0][0] + R, this.P[0][1]],
      [this.P[1][0], this.P[1][1] + R],
    ];
    const det = S[0][0] * S[1][1] - S[0][1] * S[1][0];
    const Si = [
      [S[1][1] / det, -S[0][1] / det],
      [-S[1][0] / det, S[0][0] / det],
    ];
    const K = this.P.map((row) => [row[0] * Si[0][0] + row[1] * Si[1][0], row[0] * Si[0][1] + row[1] * Si[1][1]]);
    const ex = z.x - this.s[0];
    const ey = z.y - this.s[1];
    this.s = this.s.map((v, i) => v + K[i][0] * ex + K[i][1] * ey);
    const KH = K.map((k) => [k[0], k[1], 0, 0]);
    this.P = mul(sub(identity(4), KH), this.P);
    return { x: this.s[0], y: this.s[1] };
  }
}

/** Radio-map point for fingerprinting. */
export interface Fingerprint {
  x: number;
  y: number;
  level: number;
  rssi: Record<string, number>;
}

export class FingerprintLocalizer implements Localizer {
  readonly name = "Fingerprinting (kNN, off-peak survey)";
  private smoother = new RssiSmoother();
  constructor(
    private map: Fingerprint[],
    private k = 4,
    private missing = -100,
  ) {}
  reset() {
    this.smoother.reset();
  }
  update(scan: Scan): Estimate | null {
    const rd = this.smoother.update(scan);
    if (!rd.length) return null;
    const obs = new Map(rd.map((r) => [r.id, r.rssi]));
    const scored: { fp: Fingerprint; d: number }[] = [];
    for (const fp of this.map) {
      let s = 0;
      const ids = new Set([...Object.keys(fp.rssi), ...obs.keys()]);
      for (const id of ids) {
        const a = obs.get(id) ?? this.missing;
        const b = fp.rssi[id] ?? this.missing;
        s += (a - b) ** 2;
      }
      scored.push({ fp, d: Math.sqrt(s) });
    }
    scored.sort((a, b) => a.d - b.d);
    const top = scored.slice(0, this.k);
    const votes = new Map<number, number>();
    let sw = 0;
    let sx = 0;
    let sy = 0;
    for (const t of top) {
      const w = 1 / (t.d + 1e-3);
      votes.set(t.fp.level, (votes.get(t.fp.level) ?? 0) + w);
      sw += w;
      sx += w * t.fp.x;
      sy += w * t.fp.y;
    }
    const level = [...votes.entries()].sort((a, b) => b[1] - a[1])[0][0];
    return { x: sx / sw, y: sy / sw, level };
  }
}

// --- tiny matrix helpers
const mul = (A: number[][], B: number[][]) => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const transpose = (A: number[][]) => A[0].map((_, j) => A.map((r) => r[j]));
const add = (A: number[][], B: number[][]) => A.map((r, i) => r.map((v, j) => v + B[i][j]));
const sub = (A: number[][], B: number[][]) => A.map((r, i) => r.map((v, j) => v - B[i][j]));
const identity = (n: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));

export type { InitHint };
