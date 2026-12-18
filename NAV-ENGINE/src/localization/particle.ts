/**
 * Particle filters for BLE localization.
 *
 * GraphParticleFilter (ours): every particle lives ON the station's walkway graph (edge + offset +
 * direction + speed). Motion follows walkways, so particles cannot cross tracks or walls, and they
 * can only reach the foot-over-bridge through a staircase or lift edge. This removes the classic
 * failure of 2D BLE methods in stations: a passenger on the bridge is reported on the platform
 * beneath it (or vice versa). Optional extras:
 *  - route prior: at junctions particles prefer the edge of the planned route (the app knows it),
 *  - kiosk-anchored start: particles start at the kiosk where the passenger scanned the QR code,
 *  - kiosk-referenced calibration: the radio model includes live crowd attenuation and offsets.
 *
 * FreeParticleFilter: the same filter in unconstrained 2D (+ a discrete level), as an ablation.
 */
import { dist3 } from "../geo";
import { type GraphPos, type NavGraph, nearestOnGraph, posToXY } from "../graph";
import { Rng } from "../rng";
import type { RadioModel, Scan } from "../rssi";
import type { Route } from "../routing";
import type { Estimate, InitHint, Localizer } from "./types";

export interface ParticleFilterOptions {
  particles?: number;
  /** RSSI residual scale (dB) of the Student-t likelihood. */
  sigma?: number;
  /** Degrees of freedom of the Student-t likelihood (robust to multipath outliers). */
  nu?: number;
  /** Likelihood tempering exponent (readings within a window are correlated). */
  temper?: number;
  /** Mean walking speed (m/s) and its spread. */
  speed?: number;
  speedSd?: number;
  /** Probability per second that a particle turns around. */
  uTurnRate?: number;
  /** Probability of following the planned route at a junction when a route prior is set. */
  routeFollow?: number;
  /** Fraction of particles re-seeded near the strongest beacon at every update (recovery). */
  injection?: number;
  /** Penalise beacons predicted to be strong but not heard. */
  negativeInfo?: boolean;
  seed?: number;
  name?: string;
}

const DEFAULTS: Required<Omit<ParticleFilterOptions, "name">> = {
  particles: 600,
  sigma: 6,
  nu: 4,
  temper: 0.6,
  speed: 1.2,
  speedSd: 0.35,
  uTurnRate: 0.02,
  routeFollow: 0.8,
  injection: 0.02,
  negativeInfo: true,
  seed: 1,
};

function studentLogLik(res: number, sigma: number, nu: number): number {
  return -0.5 * (nu + 1) * Math.log(1 + (res * res) / (nu * sigma * sigma));
}

export class GraphParticleFilter implements Localizer {
  readonly name: string;
  private readonly g: NavGraph;
  private readonly o: Required<Omit<ParticleFilterOptions, "name">>;
  private rng: Rng;
  private edge: Int32Array;
  private s: Float64Array;
  private dir: Int8Array;
  private v: Float64Array;
  private w: Float64Array;
  private cumLen: Float64Array;
  private routeEdges: Set<number> | null = null;
  private routeNext: Map<string, number> | null = null;
  model: RadioModel;

  constructor(g: NavGraph, model: RadioModel, opts: ParticleFilterOptions = {}) {
    this.g = g;
    this.model = model;
    this.o = { ...DEFAULTS, ...opts };
    this.name = opts.name ?? "Graph particle filter";
    const N = this.o.particles;
    this.rng = new Rng(this.o.seed);
    this.edge = new Int32Array(N);
    this.s = new Float64Array(N);
    this.dir = new Int8Array(N);
    this.v = new Float64Array(N);
    this.w = new Float64Array(N).fill(1 / N);
    this.cumLen = new Float64Array(g.edges.length);
    let c = 0;
    g.edges.forEach((e, i) => {
      c += e.length;
      this.cumLen[i] = c;
    });
    this.reset();
  }

  /** Planned route (from routing): biases junction choices towards it. null to clear. */
  setRoute(route: Route | null) {
    if (!route) {
      this.routeEdges = null;
      this.routeNext = null;
      return;
    }
    this.routeEdges = new Set(route.edges);
    // for each route node, the route edge that leaves it in the travel direction
    this.routeNext = new Map();
    const offset = route.points.length - route.nodes.length;
    for (let i = 0; i < route.nodes.length; i++) {
      const e = route.edges[i + offset];
      if (e !== undefined) this.routeNext.set(String(route.nodes[i]), e);
    }
  }

  private randomEdgeByLength(): number {
    const total = this.cumLen[this.cumLen.length - 1];
    const r = this.rng.next() * total;
    let lo = 0;
    let hi = this.cumLen.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.cumLen[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private placeNear(i: number, x: number, y: number, level: number | undefined, sigma: number) {
    const px = x + this.rng.normal(0, sigma);
    const py = y + this.rng.normal(0, sigma);
    const near = nearestOnGraph(this.g, { x: px, y: py }, level);
    this.edge[i] = near.edge;
    this.s[i] = near.s;
    this.dir[i] = this.rng.next() < 0.5 ? 1 : -1;
    this.v[i] = Math.max(0, this.rng.normal(this.o.speed * 0.6, this.o.speedSd));
  }

  reset(init?: InitHint) {
    const N = this.o.particles;
    for (let i = 0; i < N; i++) {
      if (init) this.placeNear(i, init.x, init.y, init.level, init.sigma);
      else {
        const e = this.randomEdgeByLength();
        this.edge[i] = e;
        this.s[i] = this.rng.next() * this.g.edges[e].length;
        this.dir[i] = this.rng.next() < 0.5 ? 1 : -1;
        this.v[i] = Math.max(0, this.rng.normal(this.o.speed, this.o.speedSd));
      }
      this.w[i] = 1 / N;
    }
    if (init && this.routeNext) {
      // start facing along the planned route
      for (let i = 0; i < N; i++) this.alignWithRoute(i);
    }
  }

  private alignWithRoute(i: number) {
    if (!this.routeEdges || !this.routeNext) return;
    const e = this.g.edges[this.edge[i]];
    if (this.routeNext.get(String(e.a)) === e.id) this.dir[i] = 1;
    else if (this.routeNext.get(String(e.b)) === e.id) this.dir[i] = -1;
  }

  private chooseNext(node: number, fromEdge: number): number {
    const adj = this.g.adj[node];
    const options = adj.filter((a) => a.edge !== fromEdge);
    if (options.length === 0) return fromEdge; // dead end: turn around
    if (this.routeNext && this.rng.next() < this.o.routeFollow) {
      const re = this.routeNext.get(String(node));
      if (re !== undefined && re !== fromEdge && options.some((a) => a.edge === re)) return re;
    }
    return options[this.rng.int(options.length)].edge;
  }

  private speedFactor(edgeId: number): number {
    const t = this.g.edges[edgeId].pathType;
    if (t === "staircase" || t === "stairs") return 0.55;
    if (t === "escalator") return 0.7;
    return 1;
  }

  private predict(dt: number) {
    const { speed, speedSd, uTurnRate } = this.o;
    const N = this.o.particles;
    const decay = 1 - Math.exp(-dt / 5);
    for (let i = 0; i < N; i++) {
      // Ornstein-Uhlenbeck speed (walking, slowing, stopping)
      let v = this.v[i] + decay * (speed - this.v[i]) + this.rng.normal(0, speedSd * Math.sqrt(dt));
      v = Math.max(0, Math.min(2.2, v));
      this.v[i] = v;
      if (this.rng.next() < uTurnRate * dt) this.dir[i] = (-this.dir[i]) as 1 | -1;
      let remaining = v * dt * this.speedFactor(this.edge[i]);
      let guard = 0;
      while (remaining > 0 && guard++ < 20) {
        const e = this.g.edges[this.edge[i]];
        const room = this.dir[i] > 0 ? e.length - this.s[i] : this.s[i];
        if (remaining <= room) {
          this.s[i] += this.dir[i] * remaining;
          remaining = 0;
          break;
        }
        remaining -= room;
        const node = this.dir[i] > 0 ? e.b : e.a;
        const next = this.chooseNext(node, e.id);
        const ne = this.g.edges[next];
        this.edge[i] = next;
        if (ne.a === node) {
          this.s[i] = 0;
          this.dir[i] = 1;
        } else {
          this.s[i] = ne.length;
          this.dir[i] = -1;
        }
      }
    }
  }

  private inject(readings: { id: string; rssi: number }[]) {
    const N = this.o.particles;
    const k = Math.floor(N * this.o.injection);
    if (k === 0 || readings.length === 0) return;
    const best = readings.reduce((a, b) => (b.rssi > a.rssi ? b : a));
    const b = this.g.beacons.find((bb) => bb.id === best.id);
    if (!b) return;
    const meanW = 1 / N;
    for (let j = 0; j < k; j++) {
      const i = this.rng.int(N);
      this.placeNear(i, b.x, b.y, undefined, 6);
      this.v[i] = Math.max(0, this.rng.normal(this.o.speed, this.o.speedSd));
      this.w[i] = meanW;
    }
  }

  private weigh(readings: { id: string; rssi: number }[]) {
    const { sigma, nu, temper, negativeInfo } = this.o;
    const N = this.o.particles;
    const heard = new Map(readings.map((r) => [r.id, r.rssi]));
    const beacons = this.g.beacons;
    const ll = new Float64Array(N);
    let maxLl = -Infinity;
    for (let i = 0; i < N; i++) {
      const p = posToXY(this.g, { edge: this.edge[i], s: this.s[i] });
      let l = 0;
      for (const b of beacons) {
        const r = heard.get(b.id);
        // quick reject of far beacons that were not heard
        if (r === undefined && !negativeInfo) continue;
        if (r === undefined && Math.abs(b.x - p.x) + Math.abs(b.y - p.y) > 40) continue;
        const exp = this.model.expected(b, p.x, p.y, p.level);
        if (r !== undefined) {
          const sg = Math.hypot(sigma, this.model.extraSigma(b, p.x, p.y));
          l += studentLogLik(r - exp, sg, nu) - Math.log(sg / sigma);
        } else if (exp > -80) l += Math.max(-4, (-80 - exp) / 4); // strong beacon missing: unlikely here
      }
      ll[i] = l * temper;
      if (ll[i] > maxLl) maxLl = ll[i];
    }
    let sum = 0;
    for (let i = 0; i < N; i++) {
      this.w[i] *= Math.exp(ll[i] - maxLl);
      sum += this.w[i];
    }
    if (!(sum > 0)) this.w.fill(1 / N);
    else for (let i = 0; i < N; i++) this.w[i] /= sum;
  }

  private resampleIfNeeded() {
    const N = this.o.particles;
    let s2 = 0;
    for (let i = 0; i < N; i++) s2 += this.w[i] * this.w[i];
    const ess = 1 / s2;
    if (ess > N / 2) return;
    // systematic resampling
    const ne = new Int32Array(N);
    const ns = new Float64Array(N);
    const nd = new Int8Array(N);
    const nv = new Float64Array(N);
    const step = 1 / N;
    let u = this.rng.next() * step;
    let c = this.w[0];
    let j = 0;
    for (let i = 0; i < N; i++) {
      while (u > c && j < N - 1) c += this.w[++j];
      ne[i] = this.edge[j];
      const len = this.g.edges[ne[i]].length;
      ns[i] = Math.max(0, Math.min(len, this.s[j] + this.rng.normal(0, 0.3)));
      nd[i] = this.dir[j];
      nv[i] = this.v[j];
      u += step;
    }
    this.edge = ne;
    this.s = ns;
    this.dir = nd;
    this.v = nv;
    this.w.fill(1 / N);
  }

  update(scan: Scan, dt: number): Estimate | null {
    this.predict(Math.max(0, dt));
    if (scan.readings.length) {
      this.weigh(scan.readings);
      this.resampleIfNeeded();
      this.inject(scan.readings);
    }
    return this.estimate();
  }

  estimate(): Estimate {
    const N = this.o.particles;
    const mass = new Map<number, number>();
    const pts: { x: number; y: number; level: number }[] = new Array(N);
    for (let i = 0; i < N; i++) {
      const p = posToXY(this.g, { edge: this.edge[i], s: this.s[i] });
      pts[i] = p;
      const L = Math.round(p.level);
      mass.set(L, (mass.get(L) ?? 0) + this.w[i]);
    }
    const level = [...mass.entries()].sort((a, b) => b[1] - a[1])[0][0];
    let sw = 0;
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < N; i++) {
      if (Math.round(pts[i].level) !== level) continue;
      sw += this.w[i];
      sx += this.w[i] * pts[i].x;
      sy += this.w[i] * pts[i].y;
    }
    const mx = sx / sw;
    const my = sy / sw;
    let spread = 0;
    for (let i = 0; i < N; i++) if (Math.round(pts[i].level) === level) spread += this.w[i] * ((pts[i].x - mx) ** 2 + (pts[i].y - my) ** 2);
    const snap = nearestOnGraph(this.g, { x: mx, y: my }, level);
    const pos: GraphPos = { edge: snap.edge, s: snap.s };
    return { x: snap.point.x, y: snap.point.y, level, pos, spread: Math.sqrt(spread / sw) };
  }
}

/** Unconstrained 2D particle filter with a discrete level (ablation of the graph constraint). */
export class FreeParticleFilter implements Localizer {
  readonly name: string;
  private readonly g: NavGraph;
  private readonly o: Required<Omit<ParticleFilterOptions, "name">>;
  private rng: Rng;
  private x: Float64Array;
  private y: Float64Array;
  private vx: Float64Array;
  private vy: Float64Array;
  private lv: Int8Array;
  private w: Float64Array;
  private levels: number[];
  model: RadioModel;

  constructor(g: NavGraph, model: RadioModel, opts: ParticleFilterOptions = {}) {
    this.g = g;
    this.model = model;
    this.o = { ...DEFAULTS, ...opts };
    this.name = opts.name ?? "Free-space particle filter";
    const N = this.o.particles;
    this.rng = new Rng(this.o.seed);
    this.x = new Float64Array(N);
    this.y = new Float64Array(N);
    this.vx = new Float64Array(N);
    this.vy = new Float64Array(N);
    this.lv = new Int8Array(N);
    this.w = new Float64Array(N);
    this.levels = [...new Set(g.nodes.map((n) => Math.round(n.level)))].sort();
    this.reset();
  }

  reset(init?: InitHint) {
    const N = this.o.particles;
    const b = this.g.bounds;
    for (let i = 0; i < N; i++) {
      if (init) {
        this.x[i] = init.x + this.rng.normal(0, init.sigma);
        this.y[i] = init.y + this.rng.normal(0, init.sigma);
        this.lv[i] = init.level;
      } else {
        this.x[i] = this.rng.uniform(b.minX, b.maxX);
        this.y[i] = this.rng.uniform(b.minY, b.maxY);
        this.lv[i] = this.rng.pick(this.levels);
      }
      const h = this.rng.uniform(0, 2 * Math.PI);
      const sp = Math.max(0, this.rng.normal(this.o.speed, this.o.speedSd));
      this.vx[i] = sp * Math.cos(h);
      this.vy[i] = sp * Math.sin(h);
      this.w[i] = 1 / N;
    }
  }

  update(scan: Scan, dt: number): Estimate | null {
    const N = this.o.particles;
    const b = this.g.bounds;
    const decay = Math.exp(-dt / 5);
    for (let i = 0; i < N; i++) {
      this.vx[i] = this.vx[i] * decay + this.rng.normal(0, 0.6 * Math.sqrt(dt));
      this.vy[i] = this.vy[i] * decay + this.rng.normal(0, 0.6 * Math.sqrt(dt));
      const sp = Math.hypot(this.vx[i], this.vy[i]);
      if (sp > 2.2) {
        this.vx[i] *= 2.2 / sp;
        this.vy[i] *= 2.2 / sp;
      }
      this.x[i] = Math.max(b.minX, Math.min(b.maxX, this.x[i] + this.vx[i] * dt));
      this.y[i] = Math.max(b.minY, Math.min(b.maxY, this.y[i] + this.vy[i] * dt));
      if (this.levels.length > 1 && this.rng.next() < 0.01 * dt) this.lv[i] = this.rng.pick(this.levels);
    }
    if (scan.readings.length) {
      const heard = new Map(scan.readings.map((r) => [r.id, r.rssi]));
      const ll = new Float64Array(N);
      let maxLl = -Infinity;
      for (let i = 0; i < N; i++) {
        let l = 0;
        for (const bc of this.g.beacons) {
          const r = heard.get(bc.id);
          if (r === undefined && Math.abs(bc.x - this.x[i]) + Math.abs(bc.y - this.y[i]) > 40) continue;
          const exp = this.model.expected(bc, this.x[i], this.y[i], this.lv[i]);
          if (r !== undefined) {
            const sg = Math.hypot(this.o.sigma, this.model.extraSigma(bc, this.x[i], this.y[i]));
            l += studentLogLik(r - exp, sg, this.o.nu) - Math.log(sg / this.o.sigma);
          }
          else if (this.o.negativeInfo && exp > -80) l += Math.max(-4, (-80 - exp) / 4);
        }
        ll[i] = l * this.o.temper;
        if (ll[i] > maxLl) maxLl = ll[i];
      }
      let sum = 0;
      for (let i = 0; i < N; i++) {
        this.w[i] *= Math.exp(ll[i] - maxLl);
        sum += this.w[i];
      }
      if (sum > 0) for (let i = 0; i < N; i++) this.w[i] /= sum;
      else this.w.fill(1 / N);
      let s2 = 0;
      for (let i = 0; i < N; i++) s2 += this.w[i] ** 2;
      if (1 / s2 < N / 2) this.resample();
      // recovery injection near the strongest beacon
      const best = scan.readings.reduce((a, c) => (c.rssi > a.rssi ? c : a));
      const bb = this.g.beacons.find((q) => q.id === best.id);
      if (bb) {
        const k = Math.floor(N * this.o.injection);
        for (let j = 0; j < k; j++) {
          const i = this.rng.int(N);
          this.x[i] = bb.x + this.rng.normal(0, 6);
          this.y[i] = bb.y + this.rng.normal(0, 6);
          this.lv[i] = bb.level;
          this.w[i] = 1 / N;
        }
      }
    }
    const mass = new Map<number, number>();
    for (let i = 0; i < N; i++) mass.set(this.lv[i], (mass.get(this.lv[i]) ?? 0) + this.w[i]);
    const level = [...mass.entries()].sort((a, c) => c[1] - a[1])[0][0];
    let sw = 0;
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < N; i++) {
      if (this.lv[i] !== level) continue;
      sw += this.w[i];
      sx += this.w[i] * this.x[i];
      sy += this.w[i] * this.y[i];
    }
    return { x: sx / sw, y: sy / sw, level };
  }

  private resample() {
    const N = this.o.particles;
    const idx = new Int32Array(N);
    const step = 1 / N;
    let u = this.rng.next() * step;
    let c = this.w[0];
    let j = 0;
    for (let i = 0; i < N; i++) {
      while (u > c && j < N - 1) c += this.w[++j];
      idx[i] = j;
      u += step;
    }
    const cp = (a: Float64Array | Int8Array) => {
      const old = a.slice();
      for (let i = 0; i < N; i++) a[i] = old[idx[i]];
    };
    cp(this.x);
    cp(this.y);
    cp(this.vx);
    cp(this.vy);
    cp(this.lv);
    for (let i = 0; i < N; i++) {
      this.x[i] += this.rng.normal(0, 0.3);
      this.y[i] += this.rng.normal(0, 0.3);
    }
    this.w.fill(1 / N);
  }
}

export { dist3 };
