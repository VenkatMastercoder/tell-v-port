/**
 * Phone-side navigation session: what the Tell-V-Port app runs after the passenger scans the
 * hand-off QR code at a kiosk.
 *
 *   1. hand-off phase (a few seconds next to the kiosk): scans are collected and the phone's
 *      RSSI offset beta is estimated against the kiosk's calibrated model;
 *   2. tracking phase: graph particle filter (anchored at the kiosk, route prior on), next
 *      instruction from route progress, re-routing when the passenger stays off the route.
 *
 * Pure TypeScript with no platform APIs, so the same code is unit-tested in Node and runs in the
 * app's WebView via the IIFE bundle (global NavEngine.NavigationSession).
 */
import { buildNavGraph, nearestOnGraph, type NavGraph } from "./graph";
import { findRoute, routeProgress, routeToGeoJSON, type Route } from "./routing";
import { DEFAULT_PATH_LOSS, NO_CALIBRATION, RadioModel, type Calibration, type Scan } from "./rssi";
import { estimatePhoneOffset } from "./calibration";
import { GraphParticleFilter } from "./localization/particle";

export interface SessionOptions {
  kioskId: string;
  /** Destination facility id (as in the hand-off QR code). Facility name is accepted too. */
  destination: string;
  accessible?: boolean;
  /** Latest calibration from the backend (GET /v1/app/nav/calibration); omitted = static model. */
  calibration?: Calibration;
  /** Seconds of hand-off scans needed before beta is trusted. */
  handoffSeconds?: number;
  /** Metres from the route that count as "off route", and seconds before re-routing. */
  offRouteMetres?: number;
  rerouteAfter?: number;
  seed?: number;
}

export interface SessionUpdate {
  phase: "handoff" | "tracking" | "arrived";
  lng: number;
  lat: number;
  level: number;
  x: number;
  y: number;
  spread: number;
  instruction: string;
  /** Metres left to the destination. */
  remaining: number;
  offRoute: boolean;
  rerouted: boolean;
  beta: number;
}

export class NavigationSession {
  readonly graph: NavGraph;
  readonly kiosk: NavGraph["kiosks"][number];
  readonly targetNode: number;
  readonly destinationName: string;
  route: Route;
  beta = 0;
  phase: "handoff" | "tracking" | "arrived" = "handoff";
  private calib: Calibration;
  private handoffScans: Scan[] = [];
  private pf: GraphParticleFilter | null = null;
  private lastT: number | null = null;
  private offSince: number | null = null;
  private opts: Required<Omit<SessionOptions, "calibration">>;

  constructor(geojson: any, opts: SessionOptions) {
    this.opts = { accessible: false, handoffSeconds: 4, offRouteMetres: 8, rerouteAfter: 6, seed: Date.now() % 100000, ...opts };
    this.graph = buildNavGraph(geojson);
    const kiosk = this.graph.kiosks.find((k) => k.id === opts.kioskId) ?? this.graph.kiosks.find((k) => k.name === opts.kioskId);
    if (!kiosk) throw new Error(`Kiosk ${opts.kioskId} is not on this station map`);
    const d = opts.destination.toLowerCase();
    const fac =
      this.graph.facilities.find((f) => f.id === opts.destination) ??
      this.graph.facilities.find((f) => f.name.toLowerCase() === d);
    if (!fac) throw new Error(`Destination ${opts.destination} is not on this station map`);
    this.kiosk = kiosk;
    this.targetNode = fac.nodeId;
    this.destinationName = fac.name;
    this.calib = opts.calibration ?? NO_CALIBRATION;
    const r = findRoute(this.graph, { node: kiosk.nodeId }, fac.nodeId, { accessible: this.opts.accessible });
    if (!r) throw new Error(this.opts.accessible ? "No step-free route to the destination" : "Destination not reachable");
    this.route = r;
  }

  /** Route as GeoJSON (LineStrings with a level property) for drawing. */
  routeGeoJSON() {
    return routeToGeoJSON(this.graph, this.route);
  }

  /** Swap in a newer calibration (the app polls the backend every ~30 s). Keeps the phone offset. */
  setCalibration(c: Calibration) {
    this.calib = c;
    if (this.pf) this.pf = this.makeFilter(this.pf.estimate());
  }

  private makeFilter(start?: { x: number; y: number; level?: number }) {
    const model = new RadioModel(DEFAULT_PATH_LOSS, { ...this.calib, n: undefined, beta: this.beta });
    const pf = new GraphParticleFilter(this.graph, model, { seed: this.opts.seed });
    const s = start ?? this.kiosk;
    pf.reset({ x: s.x, y: s.y, level: s.level ?? this.kiosk.level, sigma: start ? 4 : 2 });
    pf.setRoute(this.route);
    return pf;
  }

  private startTracking() {
    const est = estimatePhoneOffset(this.graph, this.kiosk, this.handoffScans, this.calib);
    this.beta = est.readings >= 5 ? est.beta : 0;
    this.pf = this.makeFilter();
    this.phase = "tracking";
  }

  /** Skip the hand-off (passenger walked away early): track with beta = 0. */
  skipHandoff() {
    if (this.phase === "handoff") {
      this.handoffScans = [];
      this.startTracking();
    }
  }

  /** Feed one scan window (about 1 s of advertisements, mean RSSI per beacon). t in seconds. */
  update(scan: Scan): SessionUpdate {
    const t = scan.t;
    let rerouted = false;
    if (this.phase === "handoff") {
      this.handoffScans.push(scan);
      const span = t - this.handoffScans[0].t;
      if (span >= this.opts.handoffSeconds) this.startTracking();
      this.lastT = t;
      return this.report(this.kiosk.x, this.kiosk.y, this.kiosk.level, 1, false, false);
    }
    const dt = this.lastT === null ? 1 : Math.max(0.05, Math.min(5, t - this.lastT));
    this.lastT = t;
    const est = this.pf!.update(scan, dt) ?? this.pf!.estimate();
    const level = est.level ?? this.kiosk.level;
    const prog = routeProgress(this.route, est, level);
    const off = prog.offRoute > this.opts.offRouteMetres;
    if (off) {
      this.offSince ??= t;
      if (t - this.offSince >= this.opts.rerouteAfter) {
        const at = nearestOnGraph(this.graph, est, level);
        const r = findRoute(this.graph, { pos: { edge: at.edge, s: at.s } }, this.targetNode, { accessible: this.opts.accessible });
        if (r) {
          this.route = r;
          this.pf!.setRoute(r);
          rerouted = true;
        }
        this.offSince = null;
      }
    } else this.offSince = null;
    const remaining = Math.max(0, this.route.distance - (rerouted ? 0 : prog.along));
    if (remaining < 5 && !off) this.phase = "arrived";
    return this.report(est.x, est.y, level, est.spread ?? 3, off, rerouted, rerouted ? undefined : prog.nextInstruction, remaining);
  }

  private report(x: number, y: number, level: number, spread: number, off: boolean, rerouted: boolean, next?: number, remaining?: number): SessionUpdate {
    const [lng, lat] = this.graph.frame.toLngLat(x, y);
    let instruction: string;
    if (this.phase === "handoff") instruction = "Hold your phone and stay next to the kiosk for a few seconds…";
    else if (this.phase === "arrived") instruction = `You have arrived at ${this.destinationName}.`;
    else if (rerouted) instruction = `New route. ${this.route.instructions[0]?.text ?? ""}`.trim();
    else if (off) instruction = "You seem to be off the route. Head back towards the highlighted path.";
    else instruction = this.route.instructions[Math.min(next ?? 0, this.route.instructions.length - 1)]?.text ?? "";
    return {
      phase: this.phase,
      lng,
      lat,
      level,
      x,
      y,
      spread,
      instruction,
      remaining: remaining ?? this.route.distance,
      offRoute: off,
      rerouted,
      beta: this.beta,
    };
  }
}
