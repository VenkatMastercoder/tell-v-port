/**
 * Simulated passengers. A passenger walks a route on the graph at a personal preferred speed,
 * slowed by the local crowd (Weidmann), slower on stairs, waits for lifts, and sometimes pauses.
 * With probability `detourProb` the passenger does not follow the planned route exactly: they walk
 * via a random intermediate point first (wrong turn, a stop at a stall), which tests whether a
 * route prior in the localizer becomes harmful when the passenger deviates.
 */
import type { NavGraph } from "../graph";
import { type Route, findRoute, weidmannSpeed } from "../routing";
import type { Rng } from "../rng";
import type { CrowdField } from "./crowd";

export interface TruthSample {
  t: number;
  x: number;
  y: number;
  level: number;
  heading: number | null;
  /** Distance travelled along the TRUE path. */
  along: number;
  /** Is the passenger on the planned route (within 2 m)? */
  onRoute: boolean;
}

export interface Trajectory {
  originNode: number;
  destNode: number;
  /** Route the app planned and displays. */
  planned: Route;
  /** Path the passenger actually walked. */
  walked: Route;
  detour: boolean;
  samples: TruthSample[];
  /** Seconds the passenger stood at the origin before walking (kiosk hand-off). */
  dwell: number;
  startTime: number;
}

export interface WalkOptions {
  t0: number;
  dt?: number;
  dwell?: number;
  detourProb?: number;
  maxDuration?: number;
}

function concatRoutes(a: Route, b: Route): Route {
  const points = [...a.points, ...b.points.slice(1)];
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  return {
    nodes: [...a.nodes, ...b.nodes.slice(1)],
    edges: [...a.edges, ...b.edges],
    points,
    cum,
    distance: cum[cum.length - 1],
    time: a.time + b.time,
    instructions: [],
    accessible: a.accessible,
  };
}

export function simulateWalk(g: NavGraph, crowd: CrowdField, rng: Rng, originNode: number, destNode: number, opts: WalkOptions): Trajectory | null {
  const dt = opts.dt ?? 1;
  const planned = findRoute(g, { node: originNode }, destNode);
  if (!planned || planned.distance < 20) return null;
  let walked = planned;
  let detour = false;
  if (rng.next() < (opts.detourProb ?? 0.25)) {
    // detour via a random node within ~40 m of the route's middle
    const mid = planned.points[Math.floor(planned.points.length / 2)];
    const cands = g.nodes.filter((n) => Number.isInteger(n.level) && g.adj[n.id].length > 0 && Math.hypot(n.x - mid.x, n.y - mid.y) < 45 && !planned.nodes.includes(n.id));
    if (cands.length) {
      const via = rng.pick(cands).id;
      const r1 = findRoute(g, { node: originNode }, via);
      const r2 = findRoute(g, { node: via }, destNode);
      if (r1 && r2) {
        walked = concatRoutes(r1, r2);
        detour = true;
      }
    }
  }

  const vPref = Math.max(0.7, Math.min(1.7, rng.normal(1.3, 0.18)));
  const dwell = opts.dwell ?? 0;
  const samples: TruthSample[] = [];
  const P = walked.points;
  let seg = 0;
  let along = 0;
  let t = opts.t0;
  let pause = 0;
  let liftWait = 0;
  const plannedSet = planned.points;
  const onPlanned = (x: number, y: number, level: number) => {
    for (let i = 0; i + 1 < plannedSet.length; i++) {
      const A = plannedSet[i];
      const B = plannedSet[i + 1];
      if (Math.round(A.level) !== Math.round(level) && Math.round(B.level) !== Math.round(level)) continue;
      const dx = B.x - A.x;
      const dy = B.y - A.y;
      const l2 = dx * dx + dy * dy;
      const u = l2 ? Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / l2)) : 0;
      if (Math.hypot(x - (A.x + u * dx), y - (A.y + u * dy)) < 2) return true;
    }
    return false;
  };
  const posAt = (a: number) => {
    while (seg < P.length - 2 && walked.cum[seg + 1] < a) seg++;
    const A = P[seg];
    const B = P[seg + 1];
    const L = walked.cum[seg + 1] - walked.cum[seg];
    const u = L > 0 ? Math.max(0, Math.min(1, (a - walked.cum[seg]) / L)) : 0;
    return { x: A.x + u * (B.x - A.x), y: A.y + u * (B.y - A.y), level: A.level + u * (B.level - A.level), heading: Math.atan2(B.y - A.y, B.x - A.x) };
  };

  // dwell at the origin (kiosk hand-off: the phone is at the kiosk)
  for (let k = 0; k < dwell; k += dt) {
    const p = posAt(0);
    samples.push({ t, x: p.x, y: p.y, level: p.level, heading: null, along: 0, onRoute: true });
    t += dt;
  }
  const maxT = opts.t0 + (opts.maxDuration ?? 900);
  while (along < walked.distance && t < maxT) {
    const p = posAt(along);
    samples.push({ t, x: p.x, y: p.y, level: p.level, heading: pause > 0 || liftWait > 0 ? null : p.heading, along, onRoute: onPlanned(p.x, p.y, p.level) });
    t += dt;
    if (pause > 0) {
      pause -= dt;
      continue;
    }
    const e = g.edges[walked.edges[Math.min(seg, walked.edges.length - 1)]];
    if (e && (e.pathType === "lift" || e.pathType === "elevator")) {
      if (liftWait === 0) liftWait = rng.uniform(15, 45);
      if (liftWait > dt) {
        liftWait -= dt;
        if (liftWait <= dt) {
          // lift arrives and travels: jump across the lift edge
          along = walked.cum[seg + 1] + 0.01;
          liftWait = 0;
        }
        continue;
      }
    }
    if (rng.next() < 0.008 * dt) {
      pause = rng.uniform(3, 12);
      continue;
    }
    const rho = crowd.density(p.x, p.y, p.level, t);
    let v = (weidmannSpeed(rho) / 1.34) * vPref;
    if (e && (e.pathType === "staircase" || e.pathType === "stairs")) v *= 0.55;
    v = Math.max(0.15, v * (1 + rng.normal(0, 0.08)));
    along += v * dt;
  }
  if (along >= walked.distance) {
    const p = posAt(walked.distance);
    samples.push({ t, x: p.x, y: p.y, level: p.level, heading: null, along: walked.distance, onRoute: true });
  }
  return { originNode, destNode, planned, walked, detour, samples, dwell, startTime: opts.t0 };
}
