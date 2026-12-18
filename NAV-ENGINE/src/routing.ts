/**
 * Routing on the navigation graph: travel-time Dijkstra whose edge costs depend on
 *  - crowd density per edge (pedestrian fundamental diagram, Weidmann 1993),
 *  - accessibility (wheelchair / luggage: no stairs or escalators),
 *  - level changes (stair climbing speed, lift waiting time),
 * plus turn-by-turn instructions and a train-departure deadline check.
 */
import { type XY, dist2, projectOnSegment, turnAngle } from "./geo";
import type { GraphPos, NavGraph } from "./graph";

export interface RouteOptions {
  /** Wheelchair / heavy-luggage mode: staircases and escalators are not used. */
  accessible?: boolean;
  /** Crowd density on each edge, persons per m² (from kiosk observations or a simulation). */
  crowd?: (edgeId: number) => number;
  /** Free walking speed, m/s (Weidmann: 1.34). */
  walkSpeed?: number;
  /** Mean waiting time for a lift, s. */
  liftWait?: number;
}

/** Walking speed at crowd density rho (persons/m²), Weidmann (1993) fundamental diagram. */
export function weidmannSpeed(rho: number, v0 = 1.34): number {
  if (!(rho > 0.05)) return v0;
  const rhoMax = 5.4;
  if (rho >= rhoMax - 0.05) return 0.05;
  const v = v0 * (1 - Math.exp(-1.913 * (1 / rho - 1 / rhoMax)));
  return Math.max(0.05, Math.min(v0, v));
}

/** Seconds to traverse an edge (Infinity if the edge is not allowed). */
export function edgeTime(g: NavGraph, edgeId: number, opts: RouteOptions = {}): number {
  const e = g.edges[edgeId];
  if (opts.accessible && !e.accessible) return Infinity;
  const rho = opts.crowd ? Math.max(0, opts.crowd(edgeId)) : 0;
  const v = weidmannSpeed(rho, opts.walkSpeed ?? 1.34);
  switch (e.pathType) {
    case "lift":
    case "elevator":
      // waiting grows with the crowd queuing for it
      return (opts.liftWait ?? 30) * (1 + rho) + 12;
    case "staircase":
    case "stairs":
      // stair climbing ~0.5 of level walking speed (horizontal projection of the flight)
      return e.length / (0.5 * v) + 4;
    case "escalator":
      return e.length / (0.5 + 0.3 * v) + 2;
    case "ramp":
      return e.length / (0.8 * v);
    default:
      return e.length / v;
  }
}

export type InstructionKind =
  | "start"
  | "straight"
  | "slight_left"
  | "left"
  | "sharp_left"
  | "slight_right"
  | "right"
  | "sharp_right"
  | "u_turn"
  | "stairs_up"
  | "stairs_down"
  | "lift_up"
  | "lift_down"
  | "escalator_up"
  | "escalator_down"
  | "arrive";

export interface Instruction {
  kind: InstructionKind;
  text: string;
  /** Node at which the instruction applies. */
  nodeId: number;
  /** Distance along the route from its start, metres. */
  at: number;
  level: number;
}

export interface Route {
  nodes: number[];
  edges: number[];
  /** Polyline in local metres with level per vertex. */
  points: { x: number; y: number; level: number }[];
  /** Cumulative distance at each point. */
  cum: number[];
  distance: number;
  /** Estimated travel time with the options used, seconds. */
  time: number;
  instructions: Instruction[];
  accessible: boolean;
}

export type RouteSource = { node: number } | { pos: GraphPos };

class MinHeap {
  private a: [number, number][] = [];
  push(k: number, v: number) {
    const a = this.a;
    a.push([k, v]);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop(): [number, number] | undefined {
    const a = this.a;
    if (!a.length) return undefined;
    const top = a[0];
    const last = a.pop()!;
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
  get size() {
    return this.a.length;
  }
}

/** Single-source travel times to every node (used for routing and for "nearest restroom"). */
export function travelTimes(g: NavGraph, src: RouteSource, opts: RouteOptions = {}): { time: Float64Array; prev: Int32Array; prevEdge: Int32Array } {
  const n = g.nodes.length;
  const time = new Float64Array(n).fill(Infinity);
  const prev = new Int32Array(n).fill(-1);
  const prevEdge = new Int32Array(n).fill(-1);
  const heap = new MinHeap();
  if ("node" in src) {
    time[src.node] = 0;
    heap.push(0, src.node);
  } else {
    const e = g.edges[src.pos.edge];
    const full = edgeTime(g, e.id, opts);
    if (Number.isFinite(full)) {
      const fa = Math.max(0, Math.min(1, src.pos.s / e.length));
      time[e.a] = full * fa;
      time[e.b] = full * (1 - fa);
      prevEdge[e.a] = e.id;
      prevEdge[e.b] = e.id;
      heap.push(time[e.a], e.a);
      heap.push(time[e.b], e.b);
    }
  }
  const settled = new Uint8Array(n);
  while (heap.size) {
    const [t, u] = heap.pop()!;
    if (settled[u]) continue;
    settled[u] = 1;
    for (const { edge, to } of g.adj[u]) {
      const w = edgeTime(g, edge, opts);
      if (!Number.isFinite(w)) continue;
      const nt = t + w;
      if (nt < time[to] - 1e-9) {
        time[to] = nt;
        prev[to] = u;
        prevEdge[to] = edge;
        heap.push(nt, to);
      }
    }
  }
  return { time, prev, prevEdge };
}

export function findRoute(g: NavGraph, src: RouteSource, targetNode: number, opts: RouteOptions = {}): Route | null {
  const { time, prev, prevEdge } = travelTimes(g, src, opts);
  if (!Number.isFinite(time[targetNode])) return null;
  const nodes: number[] = [];
  const edges: number[] = [];
  for (let u = targetNode; u >= 0; u = prev[u]) {
    nodes.push(u);
    if (prev[u] >= 0) edges.push(prevEdge[u]);
  }
  nodes.reverse();
  edges.reverse();

  const points: { x: number; y: number; level: number }[] = [];
  if ("pos" in src) {
    const e = g.edges[src.pos.edge];
    const A = g.nodes[e.a];
    const B = g.nodes[e.b];
    const t = Math.max(0, Math.min(1, src.pos.s / e.length));
    points.push({ x: A.x + t * (B.x - A.x), y: A.y + t * (B.y - A.y), level: A.level + t * (B.level - A.level) });
    // the first graph edge is the start edge itself, already represented by the start point
    if (nodes.length && edges.length === 0) edges.push(e.id);
    else if (edges.length) edges.unshift(e.id);
  }
  for (const id of nodes) points.push({ x: g.nodes[id].x, y: g.nodes[id].y, level: g.nodes[id].level });
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + dist2(points[i - 1], points[i]));

  const route: Route = {
    nodes,
    edges,
    points,
    cum,
    distance: cum[cum.length - 1],
    time: time[targetNode],
    instructions: [],
    accessible: !!opts.accessible,
  };
  route.instructions = buildInstructions(g, route);
  return route;
}

/** Route to the facility of a given type with the smallest travel time (e.g. nearest restroom). */
export function routeToNearest(g: NavGraph, src: RouteSource, facilityType: string, opts: RouteOptions = {}) {
  const { time } = travelTimes(g, src, opts);
  let best: { facility: (typeof g.facilities)[number]; time: number } | null = null;
  for (const f of g.facilities) {
    if (f.facilityType !== facilityType) continue;
    if (!best || time[f.nodeId] < best.time) best = { facility: f, time: time[f.nodeId] };
  }
  if (!best || !Number.isFinite(best.time)) return null;
  const route = findRoute(g, src, best.facility.nodeId, opts);
  return route ? { facility: best.facility, route } : null;
}

const LEVEL_NAME = (l: number) => (l <= 0 ? "ground level" : l === 1 ? "the foot-over-bridge" : `level ${l}`);

function landmarkNear(g: NavGraph, p: XY, level: number): string | null {
  let best: string | null = null;
  let bestD = 12;
  for (const f of g.facilities) {
    if (f.level !== Math.round(level) || f.facilityType === "kiosk") continue;
    const d = dist2(f, p);
    if (d < bestD) {
      bestD = d;
      best = f.name;
    }
  }
  return best;
}

function buildInstructions(g: NavGraph, r: Route): Instruction[] {
  const out: Instruction[] = [];
  const P = r.points;
  if (P.length === 0) return out;
  const destName = g.facilities.find((f) => f.nodeId === r.nodes[r.nodes.length - 1])?.name ?? "your destination";
  out.push({ kind: "start", text: `Head towards ${destName} (${Math.round(r.distance)} m)`, nodeId: r.nodes[0], at: 0, level: P[0].level });

  // vertices that are graph nodes, aligned with points (points may have a leading start point)
  const offset = P.length - r.nodes.length;
  for (let i = 1; i + 1 < P.length; i++) {
    const nodeId = r.nodes[i - offset] ?? -1;
    const edgeIn = r.edges[i - 1];
    const edgeOut = r.edges[i];
    const eOut = edgeOut !== undefined ? g.edges[edgeOut] : undefined;
    const eIn = edgeIn !== undefined ? g.edges[edgeIn] : undefined;
    // entering a level change
    if (eOut && eOut.vertical && !(eIn && eIn.vertical)) {
      // find where the vertical part ends
      let j = i + 1;
      while (j < P.length - 1 && r.edges[j] !== undefined && g.edges[r.edges[j]].vertical) j++;
      const up = P[j].level > P[i].level;
      const kind = (eOut.pathType === "lift" || eOut.pathType === "elevator" ? (up ? "lift_up" : "lift_down") : eOut.pathType === "escalator" ? (up ? "escalator_up" : "escalator_down") : up ? "stairs_up" : "stairs_down") as InstructionKind;
      const how = kind.startsWith("lift") ? "Take the lift" : kind.startsWith("escalator") ? "Take the escalator" : "Take the stairs";
      out.push({ kind, text: `${how} ${up ? "up" : "down"} to ${LEVEL_NAME(Math.round(P[j].level))}`, nodeId, at: r.cum[i], level: P[i].level });
      continue;
    }
    if (eOut && eOut.vertical) continue;
    // leaving a staircase/lift: compare with the direction of the flight (or lift entry)
    const leavingVertical = !!(eIn && eIn.vertical);
    let back = i - 1;
    if (leavingVertical) while (back > 0 && r.edges[back - 1] !== undefined && g.edges[r.edges[back - 1]].vertical) back--;
    const from = P[back];
    if (leavingVertical && dist2(from, P[i]) < 1) continue;
    const deg = nodeId >= 0 ? g.adj[nodeId].length : 2;
    const ang = turnAngle(from, P[i], P[i + 1]);
    const a = Math.abs(ang);
    // only announce real decisions: a junction, a clear bend, or the way to go after stairs/lift
    if (a < 25 || (!leavingVertical && deg <= 2 && a < 60)) continue;
    let kind: InstructionKind;
    if (a < 45) kind = ang > 0 ? "slight_left" : "slight_right";
    else if (a < 135) kind = ang > 0 ? "left" : "right";
    else if (a < 170) kind = ang > 0 ? "sharp_left" : "sharp_right";
    else kind = "u_turn";
    const word: Record<string, string> = {
      slight_left: "Bear left",
      slight_right: "Bear right",
      left: "Turn left",
      right: "Turn right",
      sharp_left: "Turn sharp left",
      sharp_right: "Turn sharp right",
      u_turn: "Turn around",
    };
    const lm = landmarkNear(g, P[i], P[i].level);
    const prefix = leavingVertical ? (g.edges[eIn!.id].pathType === "lift" ? "Leaving the lift" : "At the end of the stairs") : "";
    const verb = prefix ? `${prefix}, ${word[kind][0].toLowerCase()}${word[kind].slice(1)}` : word[kind];
    out.push({ kind, text: `${verb}${lm && !prefix ? ` at ${lm}` : ""}`, nodeId, at: r.cum[i], level: P[i].level });
  }
  out.push({ kind: "arrive", text: `Arrive at ${destName}`, nodeId: r.nodes[r.nodes.length - 1], at: r.distance, level: P[P.length - 1].level });
  return out;
}

/**
 * Where on the route is a position estimate? Projects onto the route polyline (restricted to the
 * estimate's level when it has one) and returns the distance travelled, the off-route distance and
 * the next instruction the app would display.
 */
export function routeProgress(r: Route, p: XY, level?: number): { along: number; offRoute: number; nextInstruction: number } {
  let best = { along: 0, d: Infinity };
  for (let i = 0; i + 1 < r.points.length; i++) {
    const A = r.points[i];
    const B = r.points[i + 1];
    if (level !== undefined && Math.round(A.level) !== level && Math.round(B.level) !== level) continue;
    const pr = projectOnSegment(p, A, B);
    if (pr.distance < best.d - 1e-9) best = { along: r.cum[i] + pr.t * (r.cum[i + 1] - r.cum[i]), d: pr.distance };
  }
  if (!Number.isFinite(best.d)) {
    // level not on the route at all: fall back to 2D
    return routeProgress(r, p);
  }
  let next = r.instructions.findIndex((ins) => ins.at > best.along + 1e-6);
  if (next < 0) next = r.instructions.length - 1;
  return { along: best.along, offRoute: best.d, nextInstruction: next };
}

export interface DeadlineCheck {
  etaSeconds: number;
  slackSeconds: number;
  feasible: boolean;
  message: string;
}

/** Can the passenger reach the platform before the train departs? */
export function checkDeadline(route: Route, secondsUntilDeparture: number, bufferSeconds = 60): DeadlineCheck {
  const slack = secondsUntilDeparture - route.time;
  const feasible = slack >= bufferSeconds;
  const mins = (s: number) => Math.max(0, Math.round(s / 60));
  const message = feasible
    ? `About ${mins(route.time)} min walk; you have ${mins(slack)} min to spare.`
    : slack >= 0
      ? `Hurry: about ${mins(route.time)} min walk and the train leaves in ${mins(secondsUntilDeparture)} min.`
      : `This route takes about ${mins(route.time)} min but the train leaves in ${mins(secondsUntilDeparture)} min. Ask staff for help.`;
  return { etaSeconds: route.time, slackSeconds: slack, feasible, message };
}

/** Route polyline as GeoJSON (one feature per level stretch, for styling FOB vs ground). */
export function routeToGeoJSON(g: NavGraph, r: Route) {
  const features: any[] = [];
  let cur: number[][] = [];
  let curLevel = Math.round(r.points[0]?.level ?? 0);
  r.points.forEach((p, i) => {
    const lvl = Math.round(p.level);
    const c = g.frame.toLngLat(p.x, p.y);
    if (lvl !== curLevel && cur.length) {
      cur.push(c);
      features.push({ type: "Feature", properties: { type: "route", level: curLevel }, geometry: { type: "LineString", coordinates: cur } });
      cur = [];
      curLevel = lvl;
    }
    cur.push(c);
    if (i === r.points.length - 1 && cur.length > 1) features.push({ type: "Feature", properties: { type: "route", level: curLevel }, geometry: { type: "LineString", coordinates: cur } });
  });
  return { type: "FeatureCollection", features };
}
