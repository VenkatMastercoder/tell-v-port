/**
 * Crowd tomography from kiosk-beacon links (radio tomographic imaging, after Wilson & Patwari 2010,
 * adapted to a walkway graph).
 *
 * Each kiosk-beacon link that is weaker than its off-peak baseline crosses people. The excess loss
 * of link l is modelled as  y_l = kappa * sum_c W_lc rho_c,  where rho_c is the excess crowd density
 * of walkway cell c (pieces of walkway of at most `cellLength` metres) and W_lc the length of the
 * link that passes over cell c. Densities are recovered jointly from all links by non-negative,
 * smoothness-regularised least squares, so a localized crowd is not diluted over the whole link as a
 * per-beacon average would be.
 */
import type { Beacon, Kiosk, NavGraph } from "./graph";

export interface TomographyOptions {
  cellLength?: number;
  /** A link sample is attributed to the nearest cell within this distance (m). */
  corridor?: number;
  kappa?: number;
  /** Smoothness between neighbouring cells. */
  lambdaSmooth?: number;
  /** Pull towards zero excess density (unobserved cells stay at the off-peak level). */
  lambdaZero?: number;
  iterations?: number;
}

export interface Cell {
  id: number;
  x: number;
  y: number;
  level: number;
  edge: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

export class CrowdTomography {
  readonly cells: Cell[] = [];
  private neighbours: number[][] = [];
  private links = new Map<string, { idx: number[]; w: number[] }>();
  private rho: Float64Array;
  private readonly o: Required<TomographyOptions>;
  private readonly g: NavGraph;
  /** cells of each edge (for edgeCrowd) */
  private edgeCells: number[][];

  constructor(g: NavGraph, pairs: { kiosk: Kiosk; beacon: Beacon }[], opts: TomographyOptions = {}) {
    this.g = g;
    this.o = { cellLength: 10, corridor: 7, kappa: 0.25, lambdaSmooth: 2, lambdaZero: 0.05, iterations: 150, ...opts };
    this.edgeCells = g.edges.map(() => []);
    // cells along flat walkways
    const nodeCells = new Map<number, number[]>();
    for (const e of g.edges) {
      if (e.vertical || e.pathType === "connector") continue;
      const A = g.nodes[e.a];
      const B = g.nodes[e.b];
      const n = Math.max(1, Math.ceil(e.length / this.o.cellLength));
      let prev = -1;
      for (let i = 0; i < n; i++) {
        const u0 = i / n;
        const u1 = (i + 1) / n;
        const c: Cell = {
          id: this.cells.length,
          ax: A.x + u0 * (B.x - A.x),
          ay: A.y + u0 * (B.y - A.y),
          bx: A.x + u1 * (B.x - A.x),
          by: A.y + u1 * (B.y - A.y),
          x: A.x + ((u0 + u1) / 2) * (B.x - A.x),
          y: A.y + ((u0 + u1) / 2) * (B.y - A.y),
          level: Math.round(A.level),
          edge: e.id,
        };
        this.cells.push(c);
        this.neighbours.push([]);
        this.edgeCells[e.id].push(c.id);
        if (prev >= 0) {
          this.neighbours[prev].push(c.id);
          this.neighbours[c.id].push(prev);
        }
        prev = c.id;
        if (i === 0) nodeCells.set(e.a, [...(nodeCells.get(e.a) ?? []), c.id]);
        if (i === n - 1) nodeCells.set(e.b, [...(nodeCells.get(e.b) ?? []), c.id]);
      }
    }
    // cells meeting at a junction are neighbours
    for (const ids of nodeCells.values())
      for (const a of ids) for (const b of ids) if (a !== b && !this.neighbours[a].includes(b)) this.neighbours[a].push(b);
    this.rho = new Float64Array(this.cells.length);

    // link weights: sample each link every metre, attribute to the nearest cell on the sample's level
    for (const { kiosk: k, beacon: b } of pairs) {
      const len = Math.hypot(b.x - k.x, b.y - k.y);
      const steps = Math.max(1, Math.ceil(len));
      const acc = new Map<number, number>();
      for (let s = 0; s < steps; s++) {
        const u = (s + 0.5) / steps;
        const x = k.x + u * (b.x - k.x);
        const y = k.y + u * (b.y - k.y);
        const level = Math.round(k.level + u * (b.level - k.level));
        const c = this.nearestCell(x, y, level);
        if (c >= 0) acc.set(c, (acc.get(c) ?? 0) + len / steps);
      }
      this.links.set(`${k.id}|${b.id}`, { idx: [...acc.keys()], w: [...acc.values()] });
    }
  }

  private nearestCell(x: number, y: number, level: number): number {
    let best = -1;
    let bd = this.o.corridor;
    for (const c of this.cells) {
      if (c.level !== level) continue;
      const dx = c.bx - c.ax;
      const dy = c.by - c.ay;
      const l2 = dx * dx + dy * dy;
      const t = l2 ? Math.max(0, Math.min(1, ((x - c.ax) * dx + (y - c.ay) * dy) / l2)) : 0;
      const d = Math.hypot(x - (c.ax + t * dx), y - (c.ay + t * dy));
      if (d < bd) {
        bd = d;
        best = c.id;
      }
    }
    return best;
  }

  /**
   * Solve for excess densities from the current link excess losses (dB), warm-starting.
   * Censored links (no longer heard, or too few packets) are lower bounds: they only penalise a
   * prediction that is smaller than the bound (one-sided residual).
   */
  solve(excess: Map<string, { y: number; censored: boolean }>): void {
    const rows: { idx: number[]; w: number[]; y: number; censored: boolean }[] = [];
    for (const [key, v] of excess) {
      const l = this.links.get(key);
      if (l && l.idx.length) rows.push({ ...l, y: v.y, censored: v.censored });
    }
    if (!rows.length) return;
    const { kappa, lambdaSmooth, lambdaZero, iterations } = this.o;
    const n = this.cells.length;
    // Lipschitz constant of the gradient: lambda_max(W'W) <= ||W||_1 ||W||_inf (Schur bound),
    // graph Laplacian eigenvalues <= 2 * max degree
    let maxRow = 0;
    const colSum = new Float64Array(n);
    for (const r of rows) {
      maxRow = Math.max(maxRow, r.w.reduce((a, b) => a + b, 0));
      r.idx.forEach((c, j) => (colSum[c] += r.w[j]));
    }
    const maxCol = Math.max(...colSum);
    const maxDeg = Math.max(1, ...this.neighbours.map((nb) => nb.length));
    const L = 2 * (kappa * kappa * maxRow * maxCol + lambdaSmooth * 2 * maxDeg + lambdaZero);
    const step = 1 / L;
    const grad = new Float64Array(n);
    const rho = this.rho;
    for (let it = 0; it < iterations; it++) {
      grad.fill(0);
      for (const r of rows) {
        let pred = 0;
        for (let j = 0; j < r.idx.length; j++) pred += r.w[j] * rho[r.idx[j]];
        let res = kappa * pred - r.y;
        if (r.censored && res > 0) res = 0; // a lower bound that is already satisfied
        if (res === 0) continue;
        for (let j = 0; j < r.idx.length; j++) grad[r.idx[j]] += 2 * kappa * r.w[j] * res;
      }
      for (let c = 0; c < n; c++) {
        let gs = 0;
        for (const nb of this.neighbours[c]) gs += rho[c] - rho[nb];
        grad[c] += 2 * lambdaSmooth * gs + 2 * lambdaZero * rho[c];
      }
      for (let c = 0; c < n; c++) rho[c] = Math.max(0, Math.min(6, rho[c] - step * grad[c]));
    }
  }

  /** Excess density at a point (nearest cell on that level; 0 if none nearby). */
  densityAt(x: number, y: number, level: number): number {
    const c = this.nearestCell(x, y, Math.round(level));
    return c >= 0 ? this.rho[c] : 0;
  }

  /** Mean excess density per graph edge; level-change edges take their landings' cells. */
  edgeDensity(): Float64Array {
    const g = this.g;
    const out = new Float64Array(g.edges.length);
    for (const e of g.edges) {
      const cs = this.edgeCells[e.id];
      if (cs.length) out[e.id] = cs.reduce((a, c) => a + this.rho[c], 0) / cs.length;
      else {
        const A = g.nodes[e.a];
        const B = g.nodes[e.b];
        out[e.id] = Math.max(this.densityAt(A.x, A.y, A.level), this.densityAt(B.x, B.y, B.level));
      }
    }
    return out;
  }
}
