import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GraphParticleFilter,
  KioskCalibrator,
  RadioModel,
  buildNavGraph,
  checkDeadline,
  commission,
  connectedComponents,
  estimatePhoneOffset,
  findRoute,
  makeStation,
  multilaterate,
  nearestOnGraph,
  placementReport,
  routeProgress,
  routeToNearest,
  weidmannSpeed,
} from "../src/index";
import { LocalFrame } from "../src/geo";
import { NavigationSession as NavSession } from "../src/session";
import { CrowdField } from "../src/sim/crowd";
import { Channel } from "../src/sim/radio";
import { World, evaluate } from "../src/sim/world";

const station = makeStation();
const g = buildNavGraph(station);
const fac = (name: string) => g.facilities.find((f) => f.name === name)!;

test("local frame round-trips coordinates to < 1 mm", () => {
  const f = new LocalFrame({ lat: 16.654, lng: 74.264 });
  const p = f.toXY(74.2651, 16.6548);
  const [lng, lat] = f.toLngLat(p.x, p.y);
  assert.ok(Math.abs(lng - 74.2651) < 1e-8 && Math.abs(lat - 16.6548) < 1e-8);
});

test("station map builds into one connected multi-level graph", () => {
  assert.deepEqual(g.warnings, []);
  assert.equal(connectedComponents(g).count, 1);
  assert.equal(g.kiosks.length, 6);
  assert.ok(g.beacons.length > 30);
  assert.ok(g.nodes.some((n) => n.level === 1), "foot-over-bridge level present");
  assert.ok(g.edges.some((e) => e.vertical && e.pathType === "lift"));
});

test("drawn crossings and T-junctions are split into graph nodes", () => {
  const fc = {
    type: "FeatureCollection" as const,
    features: [
      { type: "Feature" as const, properties: { type: "path" }, geometry: { type: "LineString", coordinates: [[74.0, 16.0], [74.001, 16.0]] } },
      { type: "Feature" as const, properties: { type: "path" }, geometry: { type: "LineString", coordinates: [[74.0005, 15.9995], [74.0005, 16.0005]] } },
      { type: "Feature" as const, properties: { type: "facility", name: "A", facilityType: "restroom" }, geometry: { type: "Point", coordinates: [74.0005, 16.0004] } },
      { type: "Feature" as const, properties: { type: "facility", name: "B", facilityType: "exit" }, geometry: { type: "Point", coordinates: [74.001, 16.0] } },
    ],
  };
  const gg = buildNavGraph(fc);
  assert.equal(connectedComponents(gg).count, 1);
  const r = findRoute(gg, { node: gg.facilities[0].nodeId }, gg.facilities[1].nodeId)!;
  assert.ok(r, "route across the crossing exists");
  assert.ok(r.distance > 90 && r.distance < 105, `distance ${r.distance}`); // ~44 m north + ~53 m east
});

test("stairs route vs accessible route: no staircase in wheelchair mode", () => {
  const from = g.kiosks[0].nodeId;
  const to = fac("Platform 5").nodeId;
  const normal = findRoute(g, { node: from }, to)!;
  const acc = findRoute(g, { node: from }, to, { accessible: true })!;
  assert.ok(normal.edges.some((e) => g.edges[e].pathType === "staircase"));
  assert.ok(!acc.edges.some((e) => g.edges[e].pathType === "staircase"));
  assert.ok(acc.instructions.some((i) => i.kind === "lift_up"));
  assert.equal(acc.instructions[acc.instructions.length - 1].kind, "arrive");
});

test("crowd on a bridge diverts the route to the other bridge", () => {
  const from = fac("Ticket Counter").nodeId;
  const to = fac("Platform 3").nodeId;
  const calm = findRoute(g, { node: from }, to)!;
  const usesA = (r: typeof calm) => r.edges.some((e) => g.edges[e].zone === "FOB-A");
  const usesB = (r: typeof calm) => r.edges.some((e) => g.edges[e].zone === "FOB-B");
  assert.ok(usesA(calm));
  const crowded = findRoute(g, { node: from }, to, { crowd: (e) => (g.edges[e].zone.startsWith("FOB-A") ? 4.5 : 0.2) })!;
  assert.ok(usesB(crowded) && !usesA(crowded));
});

test("Weidmann speed decreases with density", () => {
  assert.equal(weidmannSpeed(0), 1.34);
  assert.ok(weidmannSpeed(1) < 1.34 && weidmannSpeed(3) < weidmannSpeed(1) && weidmannSpeed(5) < 0.2);
});

test("nearest restroom and deadline check", () => {
  const r = routeToNearest(g, { node: fac("Platform 1").nodeId }, "restroom")!;
  assert.equal(r.facility.facilityType, "restroom");
  const ok = checkDeadline(r.route, 600);
  const late = checkDeadline(r.route, 10);
  assert.ok(ok.feasible && !late.feasible);
});

test("route progress tells the next instruction", () => {
  const r = findRoute(g, { node: g.kiosks[0].nodeId }, fac("Platform 5").nodeId)!;
  const start = routeProgress(r, r.points[0], 0);
  assert.equal(start.nextInstruction, 1);
  const end = routeProgress(r, r.points[r.points.length - 1], 0);
  assert.equal(r.instructions[end.nextInstruction].kind, "arrive");
});

test("multilateration recovers a point from exact ranges", () => {
  const anchors = [
    { x: 0, y: 0 },
    { x: 20, y: 0 },
    { x: 0, y: 20 },
    { x: 20, y: 20 },
  ].map((a) => ({ ...a, d: Math.hypot(a.x - 7, a.y - 12) }));
  const p = multilaterate(anchors, { x: 10, y: 10 });
  assert.ok(Math.hypot(p.x - 7, p.y - 12) < 0.05);
});

test("radio model distance inverts expected RSSI", () => {
  const m = new RadioModel();
  const b = g.beacons[0];
  const r = m.expected(b, b.x + 9, b.y, b.level);
  assert.ok(Math.abs(m.distance(b, r) - 9) < 0.2);
});

test("commissioning recovers the true path-loss exponent and offsets", () => {
  const ch = new Channel(g, new CrowdField("offpeak"), 3, { shadowSigma: 0, fastSigma: 1, fastSigmaCrowd: 0 });
  const obs = g.kiosks.flatMap((k) => ch.kioskScan(k, 10, 60));
  const com = commission(g, obs);
  assert.ok(Math.abs(com.n - 2.2) < 0.15, `n = ${com.n}`);
  assert.ok(com.rmsResidual < 2.5, `rms ${com.rmsResidual}`);
});

test("kiosk calibrator sees the crowd surge", () => {
  const w = new World({ scenario: "surge", seed: 5 });
  // wave peaks at t = 60 s of each 300 s cycle; calm at t ~ 280 s
  const calm = w.calibrationAt(280);
  const peak = w.calibrationAt(360);
  const mean = (c: typeof calm) => Object.values(c.alpha).reduce((a, b) => a + b, 0) / Object.keys(c.alpha).length;
  assert.ok(mean(peak) > mean(calm), `alpha peak ${mean(peak)} vs calm ${mean(calm)}`);
});

test("hand-off phone offset removes most of a large receiver bias", () => {
  // beta is an *effective* offset (it also absorbs commissioning error in n), so we check that it
  // removes most of a large bias on average over kiosks and seeds, not exact recovery.
  const errs: number[] = [];
  for (const seed of [9, 10, 11]) {
    const w = new World({ scenario: "offpeak", seed });
    const ch = new Channel(w.g, w.crowd, seed);
    for (const k of w.g.kiosks) {
      const scans = [0, 1, 2, 3, 4].map((i) => ch.phoneScan(k.x, k.y, k.level, 100 + i, null, 10));
      errs.push(Math.abs(estimatePhoneOffset(w.g, k, scans, w.calibrationAt(100)).beta - 10));
    }
  }
  const meanErr = errs.reduce((a, b) => a + b, 0) / errs.length;
  assert.ok(meanErr < 5, `mean |beta - 10| = ${meanErr}`);
});

test("particle filter is deterministic for a seed and stays on the graph", () => {
  const w = new World({ scenario: "peak", seed: 2 });
  const tr = w.trajectories(1, "kiosk")[0];
  const spec = { key: "ours", label: "ours", kind: "graph_pf" as const, calib: "full" as const, anchored: true, phoneOffset: true, routePrior: true, pf: { particles: 300 } };
  const a = evaluate(w, tr, spec, 1);
  const b = evaluate(w, tr, spec, 1);
  assert.deepEqual(a.errors, b.errors);
  assert.ok(a.meanError < 6, `mean error ${a.meanError}`);
  const pf = new GraphParticleFilter(w.g, new RadioModel(), { particles: 100, seed: 3 });
  const est = pf.estimate();
  assert.ok(nearestOnGraph(w.g, est).distance < 1e-6);
});

test("placement report flags uncovered decision points", () => {
  const bare = buildNavGraph(makeStation({ beacons: "none" }));
  const rep = placementReport(bare);
  assert.ok(rep.uncoveredDecisionPoints.length > 10);
  assert.equal(rep.coverage, 0);
  const full = placementReport(g);
  assert.ok(full.coverage > 0.9, `coverage ${full.coverage}`);
});

test("kiosk calibrator interpolates alpha to beacons no kiosk hears", () => {
  const com = commission(g, []);
  const cal = new KioskCalibrator(g, com);
  cal.update([]);
  const c = cal.calibration();
  assert.equal(Object.keys(c.alpha).length, g.beacons.length);
});

test("phone navigation session: hand-off estimates phone offset, tracks the walk and arrives", () => {
  const plat5 = buildNavGraph(station).facilities.find((f) => f.name === "Platform 5")!;
  const s = new NavSession(station, { kioskId: "K1", destination: plat5.id, seed: 5 });
  const ch = new Channel(s.graph, new CrowdField("offpeak"), 11);
  const pts = s.route.points;
  const truth: { x: number; y: number; level: number }[] = [];
  for (let i = 0; i < 5; i++) truth.push({ x: s.kiosk.x, y: s.kiosk.y, level: s.kiosk.level });
  // walk the planned route at 1.2 m/s
  for (let d = 0; d <= s.route.distance; d += 1.2) {
    let k = 0;
    while (k + 1 < s.route.cum.length - 1 && s.route.cum[k + 1] < d) k++;
    const u = Math.min(1, (d - s.route.cum[k]) / Math.max(1e-9, s.route.cum[k + 1] - s.route.cum[k]));
    const A = pts[k];
    const B = pts[k + 1];
    truth.push({ x: A.x + u * (B.x - A.x), y: A.y + u * (B.y - A.y), level: u < 0.5 ? A.level : B.level });
  }
  for (let i = 0; i < 4; i++) truth.push(truth[truth.length - 1]);
  const errs: number[] = [];
  let last: any = null;
  truth.forEach((p, t) => {
    last = s.update(ch.phoneScan(p.x, p.y, p.level, t, null, 6));
    if (last.phase === "tracking" && Number.isInteger(p.level)) errs.push(Math.hypot(last.x - p.x, last.y - p.y));
  });
  const mean = errs.reduce((a, b) => a + b, 0) / errs.length;
  assert.ok(Math.abs(s.beta - 6) < 6, `beta ${s.beta}`);
  assert.ok(mean < 6, `mean error ${mean}`);
  assert.equal(last.phase, "arrived");
});
