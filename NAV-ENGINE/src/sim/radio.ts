/**
 * BLE channel simulator. The ground truth deliberately differs from the model the localizers assume
 * (as it does in reality), so calibration has something real to correct:
 *
 *   packet RSSI = txPower + delta_b + G_rx - 10 n_true log10(d) - L_floor,true * floors
 *                 - kappa * (crowd density integrated along the link)       (crowd bodies)
 *                 - body loss (receiver's own body between phone and beacon)
 *                 + S_b(x, y)                                               (static shadowing, spatially correlated)
 *                 + N(0, sigma_fast(rho))                                   (fast fading, grows with crowd)
 *
 * Packets are received if above the receiver sensitivity and not lost to collisions. Parameter
 * values are typical of published BLE measurements (see docs/PAPER_GUIDE.md, simulation section).
 */
import { dist3 } from "../geo";
import type { Beacon, Kiosk, NavGraph } from "../graph";
import { KIOSK_HEIGHT, type KioskObservation } from "../calibration";
import { Rng } from "../rng";
import type { Scan } from "../rssi";
import type { CrowdField } from "./crowd";

export interface ChannelParams {
  nTrue: number;
  floorLossTrue: number;
  /** dB per (person/m² · m) of link through the crowd. */
  kappa: number;
  shadowSigma: number;
  shadowCorrLen: number;
  fastSigma: number;
  /** Extra fast-fading sd per person/m² near the receiver. */
  fastSigmaCrowd: number;
  /** Spread of per-beacon transmit offsets, dB. */
  txSpread: number;
  /** Receiver's own body loss when the beacon is behind the user, dB. */
  bodyLoss: number;
  packetRate: number;
  phoneSensitivity: number;
  kioskSensitivity: number;
  /** Base packet loss (collisions), plus per person/m². */
  lossBase: number;
  lossCrowd: number;
  /** Mean / spread of kiosk receiver gains (external antenna), dB. */
  kioskGain: number;
  kioskGainSpread: number;
}

export const DEFAULT_CHANNEL: ChannelParams = {
  nTrue: 2.2,
  floorLossTrue: 14,
  kappa: 0.3,
  shadowSigma: 4,
  shadowCorrLen: 4,
  fastSigma: 4,
  fastSigmaCrowd: 0.8,
  txSpread: 2.5,
  bodyLoss: 5,
  packetRate: 5,
  phoneSensitivity: -98,
  kioskSensitivity: -100,
  lossBase: 0.1,
  lossCrowd: 0.04,
  kioskGain: 4,
  kioskGainSpread: 1,
};

/** Spatially correlated Gaussian field via random Fourier features. */
class ShadowField {
  private kx: Float64Array;
  private ky: Float64Array;
  private ph: Float64Array;
  private scale: number;
  constructor(rng: Rng, sigma: number, corrLen: number, m = 48) {
    this.kx = new Float64Array(m);
    this.ky = new Float64Array(m);
    this.ph = new Float64Array(m);
    for (let i = 0; i < m; i++) {
      this.kx[i] = rng.normal(0, 1 / corrLen);
      this.ky[i] = rng.normal(0, 1 / corrLen);
      this.ph[i] = rng.uniform(0, 2 * Math.PI);
    }
    this.scale = sigma * Math.sqrt(2 / m);
  }
  at(x: number, y: number): number {
    let s = 0;
    for (let i = 0; i < this.kx.length; i++) s += Math.cos(this.kx[i] * x + this.ky[i] * y + this.ph[i]);
    return this.scale * s;
  }
}

export class Channel {
  readonly g: NavGraph;
  readonly p: ChannelParams;
  readonly crowd: CrowdField;
  readonly txDelta = new Map<string, number>();
  readonly kioskGain = new Map<string, number>();
  private shadow = new Map<string, ShadowField>();
  private rng: Rng;

  constructor(g: NavGraph, crowd: CrowdField, seed: number, params: Partial<ChannelParams> = {}) {
    this.g = g;
    this.crowd = crowd;
    this.p = { ...DEFAULT_CHANNEL, ...params };
    const setup = new Rng(seed ^ 0x5eed);
    for (const b of g.beacons) {
      this.txDelta.set(b.id, setup.normal(0, this.p.txSpread));
      for (const lvl of [0, 1]) this.shadow.set(`${b.id}:${lvl}`, new ShadowField(setup.fork(b.id.length * 131 + lvl + this.shadow.size * 7919), this.p.shadowSigma, this.p.shadowCorrLen));
    }
    for (const k of g.kiosks) this.kioskGain.set(k.id, setup.normal(this.p.kioskGain, this.p.kioskGainSpread));
    this.rng = new Rng(seed);
  }

  /** Mean RSSI before fast fading and body loss (also used by the oracle localizer). */
  meanRssi(b: Beacon, x: number, y: number, level: number, rxHeight: number, t: number, rxGain = 0): number {
    const d = Math.max(0.5, dist3({ x, y }, level, rxHeight, b, b.level, b.height));
    const floors = Math.abs(Math.round(level) - b.level);
    const crowd = this.crowd.linkIntegral(x, y, level, b.x, b.y, b.level, t);
    const sh = this.shadow.get(`${b.id}:${Math.round(level) === 1 ? 1 : 0}`)!.at(x, y);
    return b.txPower + (this.txDelta.get(b.id) ?? 0) + rxGain - 10 * this.p.nTrue * Math.log10(d) - this.p.floorLossTrue * floors - this.p.kappa * crowd + sh;
  }

  private receive(mean: number, rho: number, sensitivity: number, window: number): number[] {
    const n = Math.max(1, Math.round(this.p.packetRate * window));
    const sd = this.p.fastSigma + this.p.fastSigmaCrowd * rho;
    const loss = Math.min(0.9, this.p.lossBase + this.p.lossCrowd * rho);
    const out: number[] = [];
    for (let i = 0; i < n; i++) {
      const r = mean + this.rng.normal(0, sd);
      if (r < sensitivity || this.rng.next() < loss) continue;
      out.push(Math.max(-110, Math.min(-20, Math.round(r))));
    }
    return out;
  }

  /** One phone scan window at a true position. heading in radians (direction of walking). */
  phoneScan(x: number, y: number, level: number, t: number, heading: number | null, phoneBias: number, window = 1): Scan {
    const readings: { id: string; rssi: number }[] = [];
    const rho = this.crowd.density(x, y, level, t);
    for (const b of this.g.beacons) {
      if (Math.abs(b.x - x) + Math.abs(b.y - y) > 110) continue;
      let m = this.meanRssi(b, x, y, level, 1.2, t, phoneBias);
      if (heading !== null) {
        const toB = Math.atan2(b.y - y, b.x - x);
        m -= (this.p.bodyLoss * (1 - Math.cos(toB - heading))) / 2;
      }
      const pk = this.receive(m, rho, this.p.phoneSensitivity, window);
      if (pk.length) readings.push({ id: b.id, rssi: pk.reduce((a, c) => a + c, 0) / pk.length });
    }
    return { t, readings };
  }

  /** One kiosk observation window (all beacons it hears), mean RSSI per beacon. */
  kioskScan(k: Kiosk, t: number, window = 10): KioskObservation[] {
    const out: KioskObservation[] = [];
    const rho = this.crowd.density(k.x, k.y, k.level, t);
    const gain = this.kioskGain.get(k.id) ?? this.p.kioskGain;
    for (const b of this.g.beacons) {
      const m = this.meanRssi(b, k.x, k.y, k.level, KIOSK_HEIGHT, t, gain);
      const pk = this.receive(m, rho, this.p.kioskSensitivity, window);
      // a kiosk only reports pairs with enough packets for a stable mean
      if (pk.length >= Math.max(5, 0.3 * this.p.packetRate * window)) out.push({ kioskId: k.id, beaconId: b.id, rssi: pk.reduce((a, c) => a + c, 0) / pk.length, count: pk.length, t });
    }
    return out;
  }
}
