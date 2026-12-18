/**
 * Time-varying crowd density field rho(x, y, level, t) in persons/m², for three scenarios:
 *  - offpeak: light, uniform crowd,
 *  - peak:    busy station with standing crowds at the ticket counter, Platform 1 and FOB-A stairs,
 *  - surge:   peak + periodic train-arrival waves that flood island platform 2/3 and FOB-A
 *             (rising in ~60 s, dissipating over ~3 min, every 5 min).
 * Densities follow pedestrian-flow practice: 0.1-0.3 free flow, ~1-2 busy, 3-4+ congested.
 */

export type Scenario = "offpeak" | "peak" | "surge";

interface Hotspot {
  x: number;
  y: number;
  level: number;
  sx: number;
  sy: number;
  amp: number;
  /** Optional time modulation in [0, 1]. */
  pulse?: (t: number) => number;
}

const trainWave = (period: number, phase: number) => (t: number) => {
  const u = (((t + phase) % period) + period) % period;
  if (u < 60) return u / 60;
  return Math.exp(-(u - 60) / 70);
};

export class CrowdField {
  readonly scenario: Scenario;
  private base: number;
  private spots: Hotspot[];

  constructor(scenario: Scenario) {
    this.scenario = scenario;
    if (scenario === "offpeak") {
      this.base = 0.15;
      this.spots = [{ x: 35, y: -17, level: 0, sx: 8, sy: 4, amp: 0.4 }];
    } else {
      this.base = 0.6;
      this.spots = [
        { x: 35, y: -17, level: 0, sx: 10, sy: 5, amp: 2.2 }, // ticket counter queue
        { x: 90, y: 5, level: 0, sx: 35, sy: 4, amp: 1.2 }, // Platform 1, middle
        { x: 44, y: 5, level: 0, sx: 7, sy: 4, amp: 1.8 }, // FOB-A stairs PF1
        { x: 50, y: 40, level: 1, sx: 3, sy: 30, amp: 0.8 }, // FOB-A deck
      ];
      if (scenario === "surge") {
        const w = trainWave(300, 0);
        this.spots.push(
          { x: 100, y: 31, level: 0, sx: 60, sy: 4, amp: 2.6, pulse: w }, // island PF2/3 fills
          { x: 50, y: 31, level: 1, sx: 3, sy: 28, amp: 2.8, pulse: w }, // everyone takes FOB-A
          { x: 44, y: 31, level: 0, sx: 7, sy: 4, amp: 2.5, pulse: w }, // FOB-A stairs PF2/3
          { x: 44, y: 5, level: 0, sx: 7, sy: 4, amp: 1.5, pulse: w },
        );
      }
    }
  }

  /** No people stand on the tracks. */
  private walkable(y: number, level: number): number {
    if (level !== 0) return 1;
    if ((y > 11 && y < 25) || (y > 37 && y < 52) || (y > 64 && y < 82)) return 0;
    return 1;
  }

  density(x: number, y: number, level: number, t: number): number {
    const L = Math.round(level);
    let r = this.base * (L === 1 ? 0.7 : 1);
    for (const h of this.spots) {
      if (h.level !== L) continue;
      const a = h.amp * (h.pulse ? h.pulse(t) : 1);
      if (a <= 0) continue;
      r += a * Math.exp(-0.5 * (((x - h.x) / h.sx) ** 2 + ((y - h.y) / h.sy) ** 2));
    }
    return Math.min(5, r * this.walkable(y, L));
  }

  /**
   * Line integral of density along a radio link (persons/m² × m), sampled every ~1.5 m.
   * The level along the link is interpolated between its endpoints.
   */
  linkIntegral(x0: number, y0: number, l0: number, x1: number, y1: number, l1: number, t: number): number {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(2, Math.ceil(len / 1.5));
    let s = 0;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      s += this.density(x0 + u * (x1 - x0), y0 + u * (y1 - y0), Math.round(l0 + u * (l1 - l0)), t);
    }
    return (s * len) / n;
  }
}
