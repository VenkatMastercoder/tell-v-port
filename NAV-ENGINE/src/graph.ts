/**
 * Navigation graph built automatically from the station map that the admin draws (GeoJSON).
 *
 * The original Tell-V-Port kiosk only drew a pre-drawn polyline whose `endPoint` text matched the
 * destination, from one hard-coded kiosk position. Here every drawn walkway becomes part of one
 * routable, multi-level graph: endpoints are snapped, crossings and T-junctions are split, stairs /
 * lifts / escalators connect levels, and every facility, kiosk and beacon is attached to it. Any
 * position (a kiosk, or the passenger's BLE estimate) can then be routed to any facility.
 *
 * GeoJSON conventions (backwards compatible with the existing admin panel):
 *  - walkway: LineString, properties { type: "path", pathType, level?, isAccessible?, zone? }
 *  - level change: LineString with pathType "staircase" | "lift" | "escalator" | "ramp" and
 *    properties { level: <level at first vertex>, levelTo: <level at last vertex> }
 *  - facility: Point/Polygon, properties { type: "facility", name, facilityType, level? }
 *  - BLE beacon: Point, facilityType "ble_beacon", { beaconId, txPower? (RSSI at 1 m), level?, height? }
 *  - kiosk: Point, facilityType "kiosk", { kioskId, name, level? }
 */
import { LocalFrame, type LatLng, type XY, dist2, projectOnSegment, segmentIntersection } from "./geo";

export interface NavNode {
  id: number;
  x: number;
  y: number;
  /** Floor level (fractional only for intermediate vertices of a stair/lift drawing). */
  level: number;
}

export type PathType =
  | "main_walkway"
  | "platform_access"
  | "service_path"
  | "emergency_route"
  | "foot_over_bridge"
  | "subway"
  | "accessible_route"
  | "staircase"
  | "lift"
  | "escalator"
  | "ramp"
  | "connector"
  | string;

export interface NavEdge {
  id: number;
  a: number;
  b: number;
  /** Horizontal length in metres. */
  length: number;
  pathType: PathType;
  accessible: boolean;
  /** True for staircase/lift/escalator/ramp edges that join two levels. */
  vertical: boolean;
  zone: string;
}

export interface Facility {
  id: string;
  name: string;
  facilityType: string;
  description: string;
  x: number;
  y: number;
  level: number;
  /** Graph node where the facility is reached. */
  nodeId: number;
  /** Distance from the facility point to the walkway it was attached to (large = drawing problem). */
  attachDistance: number;
}

export interface Beacon {
  id: string;
  x: number;
  y: number;
  level: number;
  /** Mounting height above the floor, metres. */
  height: number;
  /** Calibrated RSSI at 1 m (iBeacon "measured power"), dBm. */
  txPower: number;
}

export interface Kiosk {
  id: string;
  name: string;
  x: number;
  y: number;
  level: number;
  nodeId: number;
}

export interface NavGraph {
  frame: LocalFrame;
  nodes: NavNode[];
  edges: NavEdge[];
  /** adjacency: for each node, the incident edges and the node at their other end. */
  adj: { edge: number; to: number }[][];
  facilities: Facility[];
  beacons: Beacon[];
  kiosks: Kiosk[];
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  warnings: string[];
}

export interface BuildOptions {
  /** Vertices of the same level closer than this are merged (metres). */
  snapTolerance?: number;
  /** Origin of the local frame; default: centroid of all coordinates. */
  origin?: LatLng;
}

const VERTICAL_TYPES = new Set(["staircase", "stairs", "lift", "elevator", "escalator", "ramp"]);
const INACCESSIBLE_BY_DEFAULT = new Set(["staircase", "stairs", "escalator", "service_path"]);

interface GeoFeature {
  type: "Feature";
  properties?: Record<string, any> | null;
  geometry: { type: string; coordinates: any } | null;
}

export interface GeoJSONCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

const num = (v: unknown, d: number) => {
  const n = typeof v === "string" ? parseFloat(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : d;
};

function centroidOf(coords: number[][]): [number, number] {
  let sx = 0;
  let sy = 0;
  for (const c of coords) {
    sx += c[0];
    sy += c[1];
  }
  return [sx / coords.length, sy / coords.length];
}

function pointOf(f: GeoFeature): [number, number] | null {
  const g = f.geometry;
  if (!g) return null;
  if (g.type === "Point") return g.coordinates as [number, number];
  if (g.type === "Polygon") return centroidOf((g.coordinates as number[][][])[0]);
  if (g.type === "LineString") return centroidOf(g.coordinates as number[][]);
  return null;
}

export function buildNavGraph(geojson: GeoJSONCollection, opts: BuildOptions = {}): NavGraph {
  const tol = opts.snapTolerance ?? 1.5;
  const warnings: string[] = [];
  const features = (geojson?.features ?? []).filter((f) => f && f.geometry);

  // ---- local frame
  let origin = opts.origin;
  if (!origin) {
    const all: number[][] = [];
    for (const f of features) {
      const g = f.geometry!;
      if (g.type === "Point") all.push(g.coordinates);
      else if (g.type === "LineString") all.push(...g.coordinates);
      else if (g.type === "Polygon") all.push(...g.coordinates[0]);
    }
    const [lng, lat] = all.length ? centroidOf(all) : [0, 0];
    origin = { lat, lng };
  }
  const frame = new LocalFrame(origin);

  // ---- nodes with snapping (grid hash per level)
  const nodes: NavNode[] = [];
  const buckets = new Map<string, number[]>();
  const bkey = (lvl: number, ix: number, iy: number) => `${lvl}:${ix}:${iy}`;
  const addToBucket = (n: NavNode) => {
    const k = bkey(n.level, Math.floor(n.x / tol), Math.floor(n.y / tol));
    const arr = buckets.get(k);
    if (arr) arr.push(n.id);
    else buckets.set(k, [n.id]);
  };
  const newNode = (x: number, y: number, level: number, snappable = true): number => {
    const n = { id: nodes.length, x, y, level };
    nodes.push(n);
    if (snappable) addToBucket(n);
    return n.id;
  };
  const getNode = (x: number, y: number, level: number): number => {
    const ix = Math.floor(x / tol);
    const iy = Math.floor(y / tol);
    let best = -1;
    let bestD = tol;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (const id of buckets.get(bkey(level, ix + dx, iy + dy)) ?? []) {
          const d = Math.hypot(nodes[id].x - x, nodes[id].y - y);
          if (d <= bestD) {
            bestD = d;
            best = id;
          }
        }
    return best >= 0 ? best : newNode(x, y, level);
  };

  // ---- raw segments from walkways
  interface Seg {
    a: number;
    b: number;
    pathType: string;
    accessible: boolean;
    vertical: boolean;
    zone: string;
    splits: { t: number; node: number }[];
  }
  const segs: Seg[] = [];
  let pathCount = 0;
  for (const f of features) {
    const p = f.properties ?? {};
    if (f.geometry!.type !== "LineString") continue;
    if (p.type !== "path" && !p.pathType) continue;
    const coords = f.geometry!.coordinates as number[][];
    if (coords.length < 2) continue;
    pathCount++;
    const pathType = String(p.pathType || "main_walkway");
    const vertical = VERTICAL_TYPES.has(pathType) && p.levelTo !== undefined && num(p.levelTo, 0) !== num(p.level, 0);
    const level = num(p.level, 0);
    const levelTo = vertical ? num(p.levelTo, level) : level;
    const accessible =
      typeof p.isAccessible === "boolean" ? p.isAccessible : !INACCESSIBLE_BY_DEFAULT.has(pathType);
    const zone = String(p.zone || p.name || (p.startPoint && p.endPoint ? `${p.startPoint} - ${p.endPoint}` : pathType));
    const ids: number[] = coords.map((c, i) => {
      const { x, y } = frame.toXY(c[0], c[1]);
      if (!vertical) return getNode(x, y, level);
      if (i === 0) return getNode(x, y, level);
      if (i === coords.length - 1) return getNode(x, y, levelTo);
      // intermediate vertices of a stair drawing: unique, never snapped to other paths
      return newNode(x, y, level + ((levelTo - level) * i) / (coords.length - 1), false);
    });
    for (let i = 0; i + 1 < ids.length; i++) {
      if (ids[i] === ids[i + 1]) continue;
      segs.push({ a: ids[i], b: ids[i + 1], pathType, accessible, vertical, zone, splits: [] });
    }
  }
  if (pathCount === 0) warnings.push("The map has no walkways (paths): routing is impossible until paths are drawn.");

  // ---- split at crossings and T-junctions (same integer level, flat segments only)
  const isFlatLevel = (s: Seg) => !s.vertical && Number.isInteger(nodes[s.a].level);
  for (let i = 0; i < segs.length; i++) {
    const si = segs[i];
    if (!isFlatLevel(si)) continue;
    for (let j = i + 1; j < segs.length; j++) {
      const sj = segs[j];
      if (!isFlatLevel(sj) || nodes[si.a].level !== nodes[sj.a].level) continue;
      const A = nodes[si.a];
      const B = nodes[si.b];
      const C = nodes[sj.a];
      const D = nodes[sj.b];
      // T-junctions within tolerance: an endpoint of one segment near the interior of the other
      const tee = (s: Seg, P: NavNode, Q: NavNode, end: NavNode) => {
        if (end.id === P.id || end.id === Q.id) return;
        const pr = projectOnSegment(end, P, Q);
        const len = dist2(P, Q);
        if (pr.distance <= tol && pr.t * len > tol * 0.5 && (1 - pr.t) * len > tol * 0.5) s.splits.push({ t: pr.t, node: end.id });
      };
      tee(sj, C, D, A);
      tee(sj, C, D, B);
      tee(si, A, B, C);
      tee(si, A, B, D);
      // proper crossings
      if (si.a === sj.a || si.a === sj.b || si.b === sj.a || si.b === sj.b) continue;
      const x = segmentIntersection(A, B, C, D);
      if (!x) continue;
      const inI = x.t > 1e-6 && x.t < 1 - 1e-6;
      const inJ = x.u > 1e-6 && x.u < 1 - 1e-6;
      if (!inI && !inJ) continue;
      const nid = getNode(x.point.x, x.point.y, A.level);
      if (inI) si.splits.push({ t: x.t, node: nid });
      if (inJ) sj.splits.push({ t: x.u, node: nid });
    }
  }

  // ---- stairs / lifts that land in the middle of a walkway split it there
  for (const v of segs) {
    if (!v.vertical) continue;
    for (const endId of [v.a, v.b]) {
      const end = nodes[endId];
      if (!Number.isInteger(end.level)) continue;
      for (const s of segs) {
        if (!isFlatLevel(s) || nodes[s.a].level !== end.level || s.a === endId || s.b === endId) continue;
        const P = nodes[s.a];
        const Q = nodes[s.b];
        const pr = projectOnSegment(end, P, Q);
        const len = dist2(P, Q);
        if (pr.distance <= tol && pr.t * len > tol * 0.5 && (1 - pr.t) * len > tol * 0.5) s.splits.push({ t: pr.t, node: endId });
      }
    }
  }

  // ---- edges
  interface E {
    a: number;
    b: number;
    pathType: string;
    accessible: boolean;
    vertical: boolean;
    zone: string;
    dead?: boolean;
  }
  const edges: E[] = [];
  const seen = new Set<string>();
  const pushEdge = (e: E) => {
    if (e.a === e.b) return;
    const k = `${Math.min(e.a, e.b)}-${Math.max(e.a, e.b)}-${e.pathType}`;
    if (seen.has(k)) return;
    seen.add(k);
    edges.push(e);
  };
  for (const s of segs) {
    const chain = [{ t: 0, node: s.a }, ...s.splits.sort((p, q) => p.t - q.t), { t: 1, node: s.b }];
    for (let i = 0; i + 1 < chain.length; i++) {
      if (chain[i].node === chain[i + 1].node) continue;
      pushEdge({ a: chain[i].node, b: chain[i + 1].node, pathType: s.pathType, accessible: s.accessible, vertical: s.vertical, zone: s.zone });
    }
  }

  // ---- attach points (facilities, kiosks) to the nearest flat edge of their level
  const attach = (x: number, y: number, level: number): { node: number; distance: number } => {
    let best = -1;
    let bestPr: ReturnType<typeof projectOnSegment> | null = null;
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (e.dead || e.vertical) continue;
      if (nodes[e.a].level !== level) continue;
      const pr = projectOnSegment({ x, y }, nodes[e.a], nodes[e.b]);
      if (!bestPr || pr.distance < bestPr.distance) {
        bestPr = pr;
        best = i;
      }
    }
    if (best < 0 || !bestPr) return { node: -1, distance: Infinity };
    const e = edges[best];
    const len = dist2(nodes[e.a], nodes[e.b]);
    let nid: number;
    if (bestPr.t * len < 0.5) nid = e.a;
    else if ((1 - bestPr.t) * len < 0.5) nid = e.b;
    else {
      nid = newNode(bestPr.point.x, bestPr.point.y, level);
      e.dead = true;
      edges.push({ ...e, b: nid, dead: false });
      edges.push({ ...e, a: nid, dead: false });
    }
    if (bestPr.distance > 0.5) {
      const fid = newNode(x, y, level, false);
      edges.push({ a: nid, b: fid, pathType: "connector", accessible: true, vertical: false, zone: e.zone });
      return { node: fid, distance: bestPr.distance };
    }
    return { node: nid, distance: bestPr.distance };
  };

  const facilities: Facility[] = [];
  const beacons: Beacon[] = [];
  const kiosks: Kiosk[] = [];
  let anon = 0;
  for (const f of features) {
    const p = f.properties ?? {};
    if (f.geometry!.type === "LineString" && (p.type === "path" || p.pathType)) continue;
    const pt = pointOf(f);
    if (!pt) continue;
    const { x, y } = frame.toXY(pt[0], pt[1]);
    const level = num(p.level, 0);
    const type = String(p.facilityType || "");
    if (type === "ble_beacon" || type === "beacon") {
      beacons.push({
        id: String(p.beaconId || p.name || `B${beacons.length + 1}`),
        x,
        y,
        level,
        height: num(p.height, 3),
        txPower: num(p.txPower, -59),
      });
      continue;
    }
    const at = attach(x, y, level);
    if (at.node < 0) {
      warnings.push(`"${p.name || type}" has no walkway on level ${level} to attach to.`);
      continue;
    }
    if (at.distance > 25) warnings.push(`"${p.name || type}" is ${at.distance.toFixed(0)} m from the nearest walkway: check the drawing.`);
    if (type === "kiosk") {
      kiosks.push({ id: String(p.kioskId || p.name || `K${kiosks.length + 1}`), name: String(p.name || "Kiosk"), x, y, level, nodeId: at.node });
    }
    facilities.push({
      id: String(p.id ?? `f${++anon}`),
      name: String(p.name || type || "Facility"),
      facilityType: type || "facility",
      description: String(p.description || ""),
      x,
      y,
      level,
      nodeId: at.node,
      attachDistance: at.distance,
    });
  }

  // ---- compact
  const live = edges.filter((e) => !e.dead);
  const navEdges: NavEdge[] = live.map((e, id) => ({
    id,
    a: e.a,
    b: e.b,
    length: Math.max(0.01, dist2(nodes[e.a], nodes[e.b])),
    pathType: e.pathType,
    accessible: e.accessible,
    vertical: e.vertical,
    zone: e.zone,
  }));
  const adj: { edge: number; to: number }[][] = nodes.map(() => []);
  for (const e of navEdges) {
    adj[e.a].push({ edge: e.id, to: e.b });
    adj[e.b].push({ edge: e.id, to: e.a });
  }
  const xs = nodes.map((n) => n.x).concat(beacons.map((b) => b.x));
  const ys = nodes.map((n) => n.y).concat(beacons.map((b) => b.y));
  const bounds = xs.length
    ? { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) }
    : { minX: 0, minY: 0, maxX: 0, maxY: 0 };

  const g: NavGraph = { frame, nodes, edges: navEdges, adj, facilities, beacons, kiosks, bounds, warnings };
  const comps = connectedComponents(g);
  if (comps.count > 1) {
    const sizes = comps.sizes.slice().sort((a, b) => b - a);
    warnings.push(`The walkway network has ${comps.count} disconnected parts (sizes ${sizes.slice(0, 5).join(", ")} nodes): some destinations cannot be reached.`);
  }
  if (beacons.length === 0) warnings.push("No BLE beacons on the map: phones cannot be located (kiosk-only navigation).");
  return g;
}

/** Position along an edge: s metres from node a. */
export interface GraphPos {
  edge: number;
  s: number;
}

export function posToXY(g: NavGraph, p: GraphPos): { x: number; y: number; level: number } {
  const e = g.edges[p.edge];
  const A = g.nodes[e.a];
  const B = g.nodes[e.b];
  const t = Math.max(0, Math.min(1, p.s / e.length));
  return { x: A.x + t * (B.x - A.x), y: A.y + t * (B.y - A.y), level: A.level + t * (B.level - A.level) };
}

/**
 * Nearest point of the graph to (x, y). With `level` given, only edges touching that level are
 * considered; otherwise all edges (this is how a 2D position estimate is "snapped" by baselines,
 * which cannot tell a foot-over-bridge from the platform beneath it).
 */
export function nearestOnGraph(g: NavGraph, p: XY, level?: number): GraphPos & { distance: number; point: XY; level: number } {
  let best: (GraphPos & { distance: number; point: XY; level: number }) | null = null;
  for (const e of g.edges) {
    const A = g.nodes[e.a];
    const B = g.nodes[e.b];
    if (level !== undefined && Math.round(A.level) !== level && Math.round(B.level) !== level) continue;
    const pr = projectOnSegment(p, A, B);
    if (!best || pr.distance < best.distance - 1e-9) {
      best = { edge: e.id, s: pr.t * e.length, distance: pr.distance, point: pr.point, level: A.level + pr.t * (B.level - A.level) };
    }
  }
  if (!best) return { edge: 0, s: 0, distance: Infinity, point: p, level: 0 };
  return best;
}

export function connectedComponents(g: NavGraph): { count: number; of: number[]; sizes: number[] } {
  const of = new Array(g.nodes.length).fill(-1);
  const sizes: number[] = [];
  for (let i = 0; i < g.nodes.length; i++) {
    if (of[i] >= 0 || g.adj[i].length === 0) continue;
    const c = sizes.length;
    sizes.push(0);
    const stack = [i];
    of[i] = c;
    while (stack.length) {
      const u = stack.pop()!;
      sizes[c]++;
      for (const { to } of g.adj[u]) if (of[to] < 0) {
        of[to] = c;
        stack.push(to);
      }
    }
  }
  return { count: sizes.length, of, sizes };
}

/** Lines of the graph as GeoJSON (for drawing / validating it in the admin panel). */
export function graphToGeoJSON(g: NavGraph): GeoJSONCollection {
  const comps = connectedComponents(g);
  return {
    type: "FeatureCollection",
    features: g.edges.map((e) => ({
      type: "Feature" as const,
      properties: { edge: e.id, pathType: e.pathType, accessible: e.accessible, vertical: e.vertical, component: comps.of[e.a], level: g.nodes[e.a].level },
      geometry: {
        type: "LineString",
        coordinates: [g.frame.toLngLat(g.nodes[e.a].x, g.nodes[e.a].y), g.frame.toLngLat(g.nodes[e.b].x, g.nodes[e.b].y)],
      },
    })),
  };
}
