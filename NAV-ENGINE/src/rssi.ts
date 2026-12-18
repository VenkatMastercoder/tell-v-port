/**
 * BLE received-signal-strength model used by the phone-side localizers.
 *
 *   RSSI(p, b) = txPower_b + delta_b + beta - 10 n log10(d) - alpha_b d - L_floor * floors
 *
 * - txPower_b: the beacon's calibrated RSSI at 1 m (iBeacon "measured power"),
 * - delta_b:   per-beacon transmit offset (manufacturing spread, battery), estimated at kiosk commissioning,
 * - beta:      the phone's receiver offset (phones differ by several dB), estimated at kiosk hand-off,
 * - n:         path-loss exponent (fitted at commissioning, default 2.0 for large halls),
 * - alpha_b:   live excess attenuation in dB per metre around beacon b, caused mainly by the crowd
 *              (human bodies absorb 2.4 GHz), estimated continuously by the kiosks,
 * - d:         3D distance (beacons are mounted ~3 m high, phones held at ~1.2 m),
 * - floors:    number of levels between phone and beacon (foot-over-bridge vs platform).
 *
 * With delta = beta = alpha = 0 this is the classical log-distance model that static BLE systems use.
 */
import { dist3 } from "./geo";
import type { Beacon } from "./graph";

export interface PathLossParams {
  n: number;
  floorLoss: number;
  phoneHeight: number;
}

export const DEFAULT_PATH_LOSS: PathLossParams = { n: 2.0, floorLoss: 12, phoneHeight: 1.2 };

/** Live corrections. Missing entries mean "no correction". */
export interface Calibration {
  n?: number;
  delta: Record<string, number>;
  alpha: Record<string, number>;
  beta: number;
  /** Seconds since epoch of the last kiosk update (for staleness checks in the app). */
  updatedAt?: number;
  /**
   * How the crowd estimate alpha is used by the phone:
   *  - "mean":  subtract alpha_b * d from the expected RSSI (bias correction),
   *  - "sigma": keep the mean, widen the residual scale by alpha_b * d (trust crowded links less),
   *  - "both":  half the correction in the mean, and the widening.
   * Default "sigma" (chosen on development seeds, see docs).
   */
  alphaUse?: "mean" | "sigma" | "both";
}

export const NO_CALIBRATION: Calibration = { delta: {}, alpha: {}, beta: 0 };

export class RadioModel {
  constructor(
    public params: PathLossParams = DEFAULT_PATH_LOSS,
    public calib: Calibration = NO_CALIBRATION,
  ) {}

  get n() {
    return this.calib.n ?? this.params.n;
  }

  private alphaMeanFactor() {
    const u = this.calib.alphaUse ?? "sigma";
    return u === "mean" ? 1 : u === "both" ? 0.5 : 0;
  }

  /** Expected RSSI (dBm) of beacon b at a position (x, y, level). */
  expected(b: Beacon, x: number, y: number, level: number): number {
    const d = Math.max(0.5, dist3({ x, y }, level, this.params.phoneHeight, b, b.level, b.height));
    const floors = Math.abs(Math.round(level) - b.level);
    return (
      b.txPower +
      (this.calib.delta[b.id] ?? 0) +
      this.calib.beta -
      10 * this.n * Math.log10(d) -
      this.alphaMeanFactor() * (this.calib.alpha[b.id] ?? 0) * d -
      this.params.floorLoss * floors
    );
  }

  /**
   * Extra residual scale (dB) for beacon b at distance d: crowd-attenuated links are less
   * predictable, so the localizer should trust them less. 0 without calibration.
   */
  extraSigma(b: Beacon, x: number, y: number): number {
    const u = this.calib.alphaUse ?? "sigma";
    if (u === "mean") return 0;
    const a = this.calib.alpha[b.id] ?? 0;
    if (a <= 0) return 0;
    return a * Math.hypot(b.x - x, b.y - y);
  }

  /**
   * Distance (m) implied by an RSSI reading, inverting the model (same level assumed). With a
   * crowd term alpha the inversion has no closed form, so it is solved by bisection.
   */
  distance(b: Beacon, rssi: number): number {
    const base = b.txPower + (this.calib.delta[b.id] ?? 0) + this.calib.beta;
    const a = this.alphaMeanFactor() * (this.calib.alpha[b.id] ?? 0);
    const n = this.n;
    const f = (d: number) => base - 10 * n * Math.log10(d) - a * d - rssi;
    let lo = 0.3;
    let hi = 200;
    if (f(lo) <= 0) return lo;
    if (f(hi) >= 0) return hi;
    for (let i = 0; i < 40; i++) {
      const mid = Math.sqrt(lo * hi);
      if (f(mid) > 0) lo = mid;
      else hi = mid;
    }
    const d3 = Math.sqrt(lo * hi);
    const dz = b.height - this.params.phoneHeight;
    return Math.sqrt(Math.max(0.09, d3 * d3 - dz * dz));
  }
}

/** One scan window from the phone: mean RSSI per beacon heard. */
export interface Scan {
  t: number;
  readings: { id: string; rssi: number }[];
}

/** Per-beacon exponential smoothing with expiry, as used by typical BLE apps. */
export class RssiSmoother {
  private state = new Map<string, { v: number; t: number }>();
  constructor(
    private readonly gain = 0.45,
    private readonly expiry = 3,
  ) {}

  update(scan: Scan): { id: string; rssi: number }[] {
    for (const r of scan.readings) {
      const s = this.state.get(r.id);
      if (!s || scan.t - s.t > this.expiry) this.state.set(r.id, { v: r.rssi, t: scan.t });
      else this.state.set(r.id, { v: s.v + this.gain * (r.rssi - s.v), t: scan.t });
    }
    const out: { id: string; rssi: number }[] = [];
    for (const [id, s] of this.state) if (scan.t - s.t <= this.expiry) out.push({ id, rssi: s.v });
    return out;
  }

  reset() {
    this.state.clear();
  }
}
