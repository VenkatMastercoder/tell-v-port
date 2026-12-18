/** Statistics used by the experiments: error summaries, bootstrap CIs, paired permutation tests. */
import { Rng } from "./rng";

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);

export function quantile(xs: number[], q: number): number {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export const median = (xs: number[]) => quantile(xs, 0.5);
export const rmse = (xs: number[]) => Math.sqrt(mean(xs.map((x) => x * x)));
export const sd = (xs: number[]) => {
  const m = mean(xs);
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
};

/** Percentile bootstrap CI of the mean over units (e.g. trajectories). */
export function bootstrapCI(xs: number[], iters = 2000, alpha = 0.05, seed = 7): [number, number] {
  if (xs.length < 2) return [NaN, NaN];
  const rng = new Rng(seed);
  const ms: number[] = [];
  for (let i = 0; i < iters; i++) {
    let s = 0;
    for (let j = 0; j < xs.length; j++) s += xs[rng.int(xs.length)];
    ms.push(s / xs.length);
  }
  return [quantile(ms, alpha / 2), quantile(ms, 1 - alpha / 2)];
}

/** Two-sided paired randomisation (sign-flip) test on per-unit differences a - b. */
export function pairedPermutationTest(a: number[], b: number[], iters = 10000, seed = 11): number {
  const d = a.map((v, i) => v - b[i]).filter((v) => Number.isFinite(v));
  if (d.length < 2) return NaN;
  const obs = Math.abs(mean(d));
  const rng = new Rng(seed);
  let hits = 0;
  for (let i = 0; i < iters; i++) {
    let s = 0;
    for (const v of d) s += rng.next() < 0.5 ? v : -v;
    if (Math.abs(s / d.length) >= obs - 1e-12) hits++;
  }
  return (hits + 1) / (iters + 1);
}

export function pearson(x: number[], y: number[]): number {
  const mx = mean(x);
  const my = mean(y);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < x.length; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

export function spearman(x: number[], y: number[]): number {
  const rank = (v: number[]) => {
    const idx = v.map((val, i) => [val, i] as const).sort((a, b) => a[0] - b[0]);
    const r = new Array(v.length);
    for (let i = 0; i < idx.length; ) {
      let j = i;
      while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2;
      i = j + 1;
    }
    return r;
  };
  return pearson(rank(x), rank(y));
}

export const fmtP = (p: number) => (!Number.isFinite(p) ? "–" : p < 0.001 ? "<0.001" : p.toFixed(3));
