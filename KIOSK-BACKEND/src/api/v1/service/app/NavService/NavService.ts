/**
 * Indoor navigation service: builds the walkway graph from the admin's station map, plans routes,
 * and runs the kiosk-referenced BLE calibration (kiosks report the beacon RSSI they hear; phones
 * download the corrections; the router uses the crowd estimate).
 *
 * State (graph cache, live calibration) is kept in memory: it is valid for minutes. The one-time
 * commissioning result is persisted in Map.map_full_kisok_json so it survives restarts.
 */
import fs from "fs";
import path from "path";
import {
  type Commissioning,
  type GeoJSONCollection,
  type KioskObservation,
  KioskCalibrator,
  type NavGraph,
  NO_CALIBRATION,
  buildNavGraph,
  checkDeadline,
  commission,
  findRoute,
  graphToGeoJSON,
  hashSeed,
  nearestOnGraph,
  placementReport,
  routeToGeoJSON,
  routeToNearest,
} from "nav-engine";
import prisma from "../../../../../../prisma/client/prismaClient";
import { AppError } from "../../../middleware/errorHanding";

interface State {
  key: string;
  source: "database" | "demo";
  graph: NavGraph;
  commissioning: Commissioning | null;
  calibrator: KioskCalibrator | null;
  buffer: Map<string, { sum: number; n: number }>;
}

let state: State | null = null;

export function loadDemoMap(): GeoJSONCollection {
  const file = path.join(path.dirname(require.resolve("nav-engine")), "../data/station_demo.geojson");
  return JSON.parse(fs.readFileSync(file, "utf-8"));
}

async function loadStationMap(): Promise<{ geojson: GeoJSONCollection; source: "database" | "demo"; saved: any }> {
  try {
    const map = await prisma.map.findFirst({ where: { map_type: "MAP2D" } });
    const fc = map?.map_full_json as any;
    if (fc && Array.isArray(fc.features) && fc.features.length) return { geojson: fc, source: "database", saved: map?.map_full_kisok_json };
  } catch {
    /* no database configured: fall back to the demo station */
  }
  return { geojson: loadDemoMap(), source: "demo", saved: null };
}

export async function getState(): Promise<State> {
  const { geojson, source, saved } = await loadStationMap();
  const key = `${source}:${hashSeed(JSON.stringify(geojson))}`;
  if (state && state.key === key) return state;
  const graph = buildNavGraph(geojson);
  const commissioning: Commissioning | null = saved?.commissioning ?? null;
  state = { key, source, graph, commissioning, calibrator: commissioning ? new KioskCalibrator(graph, commissioning) : null, buffer: new Map() };
  return state;
}

export async function getGraphSummary() {
  const s = await getState();
  const g = s.graph;
  const toLngLat = (x: number, y: number) => g.frame.toLngLat(x, y);
  return {
    source: s.source,
    nodes: g.nodes.length,
    edges: g.edges.length,
    warnings: g.warnings,
    facilities: g.facilities.map((f) => ({ id: f.id, name: f.name, facilityType: f.facilityType, level: f.level, coordinates: toLngLat(f.x, f.y) })),
    kiosks: g.kiosks.map((k) => ({ id: k.id, name: k.name, level: k.level, coordinates: toLngLat(k.x, k.y) })),
    beacons: g.beacons.map((b) => ({ id: b.id, level: b.level, txPower: b.txPower, coordinates: toLngLat(b.x, b.y) })),
    placement: (() => {
      const r = placementReport(g);
      return {
        coverage: r.coverage,
        uncoveredDecisionPoints: r.uncoveredDecisionPoints.map((p) => ({ ...p, coordinates: toLngLat(p.x, p.y) })),
        suggestions: r.suggestions.map((p) => ({ ...p, coordinates: toLngLat(p.x, p.y) })),
      };
    })(),
    commissioned: !!s.commissioning,
    graph: graphToGeoJSON(g),
  };
}

export interface RouteRequest {
  from: { kioskId?: string; facilityId?: string; lng?: number; lat?: number; level?: number };
  to: { facilityId?: string; facilityName?: string; facilityType?: string };
  accessible?: boolean;
  departureInSeconds?: number;
}

export async function planRoute(req: RouteRequest) {
  const s = await getState();
  const g = s.graph;
  let src: { node: number } | { pos: { edge: number; s: number } };
  if (req.from.kioskId) {
    const k = g.kiosks.find((kk) => kk.id === req.from.kioskId);
    if (!k) throw new AppError(`Unknown kiosk ${req.from.kioskId}`, 404);
    src = { node: k.nodeId };
  } else if (req.from.facilityId) {
    const f = g.facilities.find((ff) => ff.id === req.from.facilityId);
    if (!f) throw new AppError(`Unknown facility ${req.from.facilityId}`, 404);
    src = { node: f.nodeId };
  } else if (req.from.lng !== undefined && req.from.lat !== undefined) {
    const p = g.frame.toXY(req.from.lng, req.from.lat);
    const near = nearestOnGraph(g, p, req.from.level);
    src = { pos: { edge: near.edge, s: near.s } };
  } else throw new AppError("from: give kioskId, facilityId or lng/lat", 400);

  const fresh = s.calibrator && Date.now() / 1000 - s.calibrator.updatedAt < 120;
  const crowd = fresh ? s.calibrator!.edgeCrowd() : null;
  const opts = { accessible: !!req.accessible, crowd: crowd ? (e: number) => crowd[e] : undefined };

  let route;
  let facility;
  if (req.to.facilityType) {
    const r = routeToNearest(g, src, req.to.facilityType, opts);
    if (!r) throw new AppError(`No reachable ${req.to.facilityType}`, 404);
    route = r.route;
    facility = r.facility;
  } else {
    facility = g.facilities.find((f) => f.id === req.to.facilityId) ?? g.facilities.find((f) => req.to.facilityName && f.name.toLowerCase() === req.to.facilityName.toLowerCase());
    if (!facility) throw new AppError("Unknown destination", 404);
    route = findRoute(g, src, facility.nodeId, opts);
    if (!route) throw new AppError(req.accessible ? "No step-free route to this destination" : "Destination not reachable on the drawn walkways", 404);
  }
  return {
    destination: { id: facility.id, name: facility.name, facilityType: facility.facilityType },
    distance: route.distance,
    etaSeconds: route.time,
    crowdAware: !!crowd,
    accessible: route.accessible,
    instructions: route.instructions.map((i) => ({ ...i, coordinates: g.frame.toLngLat(g.nodes[i.nodeId]?.x ?? 0, g.nodes[i.nodeId]?.y ?? 0) })),
    deadline: req.departureInSeconds !== undefined ? checkDeadline(route, req.departureInSeconds) : undefined,
    geojson: routeToGeoJSON(g, route),
  };
}

/** A kiosk reports one observation window (mean RSSI per beacon heard). */
export async function addKioskObservations(kioskId: string, observations: { beaconId: string; rssi: number; count?: number }[], commissioningMode: boolean) {
  const s = await getState();
  if (!s.graph.kiosks.some((k) => k.id === kioskId)) throw new AppError(`Kiosk ${kioskId} is not on the station map`, 404);
  const obs: KioskObservation[] = observations.map((o) => ({ kioskId, ...o }));
  if (commissioningMode) {
    for (const o of obs) {
      const key = `${o.kioskId}|${o.beaconId}`;
      const a = s.buffer.get(key) ?? { sum: 0, n: 0 };
      s.buffer.set(key, { sum: a.sum + o.rssi, n: a.n + 1 });
    }
    return { mode: "commissioning", pairsCollected: s.buffer.size };
  }
  if (!s.calibrator) return { mode: "live", accepted: false, message: "Run commissioning first (off-peak, ~10 minutes)." };
  s.calibrator.update(obs, Date.now() / 1000);
  return { mode: "live", accepted: true };
}

export async function finishCommissioning(minWindows = 10) {
  const s = await getState();
  const obs: KioskObservation[] = [...s.buffer.entries()]
    .filter(([, v]) => v.n >= minWindows)
    .map(([key, v]) => {
      const [kioskId, beaconId] = key.split("|");
      return { kioskId, beaconId, rssi: v.sum / v.n };
    });
  if (obs.length < 5) throw new AppError(`Only ${obs.length} kiosk-beacon pairs with >= ${minWindows} windows; keep the kiosks reporting longer.`, 400);
  s.commissioning = commission(s.graph, obs);
  s.calibrator = new KioskCalibrator(s.graph, s.commissioning);
  s.buffer.clear();
  if (s.source === "database") {
    try {
      await prisma.map.update({ where: { map_type: "MAP2D" }, data: { map_full_kisok_json: { commissioning: s.commissioning, commissionedAt: new Date().toISOString() } as any } });
    } catch {
      /* persistence is best effort */
    }
  }
  const { n, rmsResidual, pairs } = s.commissioning;
  return { pairs, fittedPathLossExponent: n, rmsResidualDb: rmsResidual };
}

/** What phones download every ~10 s. */
export async function getCalibration() {
  const s = await getState();
  return { commissioned: !!s.calibrator, calibration: s.calibrator ? s.calibrator.calibration() : NO_CALIBRATION, mapKey: s.key };
}

export async function getCrowd() {
  const s = await getState();
  if (!s.calibrator) return { commissioned: false, cells: [] };
  return {
    commissioned: true,
    updatedAt: s.calibrator.updatedAt,
    cells: s.calibrator.crowdCells().map((c) => ({ coordinates: s.graph.frame.toLngLat(c.x, c.y), level: c.level, density: Number(c.density.toFixed(2)) })),
  };
}
