/**
 * Evaluate on REAL recordings (docs/DATA_COLLECTION.md describes how to record them).
 *
 *   npx tsx experiments/field_eval.ts --dir field/<session> [--out field]   evaluate a recorded session
 *   npx tsx experiments/field_eval.ts --make-sample field/sample    write a simulated session in the
 *                                                                   same format (pipeline check only)
 *
 * Session folder:
 *   map.geojson   station map exported from the admin panel (walkways, kiosks, ble_beacon points)
 *   meta.csv      walk_id,kiosk_id,destination,phone            (destination = facility id or name)
 *   phone.csv     walk_id,t,beacon_id,rssi                      (t in seconds; raw packets or 1 s means)
 *   truth.csv     walk_id,t,lng,lat,level  or  walk_id,t,checkpoint   (checkpoint passages, logged at every
 *                                                                 turn; checkpoint = name of a point on the map;
 *                                                                 first row = standing at the kiosk)
 *   kiosk.csv     kiosk_id,t,beacon_id,rssi,count,commissioning (optional; commissioning = 1 for the
 *                                                                 empty-station recording, 0 for live)
 * Ground truth between two checkpoints is interpolated linearly in time, so record a checkpoint at
 * every turn and stair landing. The first `--dwell` seconds (default 5) are the hand-off at the kiosk.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import {
  buildNavGraph,
  commission,
  estimatePhoneOffset,
  findRoute,
  GraphParticleFilter,
  KioskCalibrator,
  type KioskObservation,
  type Localizer,
  NO_CALIBRATION,
  nearestOnGraph,
  ProximityLocalizer,
  RadioModel,
  routeProgress,
  type Calibration,
  type NavGraph,
  type Scan,
  WeightedCentroidLocalizer,
  DEFAULT_PATH_LOSS,
  bootstrapCI,
  mean,
  median,
  quantile,
  pairedPermutationTest,
  fmtP,
} from "../src/index";
import { World } from "../src/sim/world";
import { Channel } from "../src/sim/radio";
import { CrowdField } from "../src/sim/crowd";
import { makeStation } from "../src/sim/station";
import { Rng } from "../src/rng";
import { mdTable, parseArgs, writeResults } from "./lib/io";

type Row = Record<string, string>;

function readCsv(file: string): Row[] {
  if (!existsSync(file)) return [];
  const lines = readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
  const head = lines[0].split(",").map((h) => h.trim());
  return lines.slice(1).map((l) => {
    const c = l.split(",");
    return Object.fromEntries(head.map((h, i) => [h, (c[i] ?? "").trim()]));
  });
}

function writeCsv(file: string, header: string[], rows: (string | number)[][]) {
  writeFileSync(file, [header.join(","), ...rows.map((r) => r.join(","))].join("\n") + "\n");
}

/** Group raw rows into 1 s scan windows (mean RSSI per beacon). */
function windows(rows: Row[], t0: number): Scan[] {
  const by = new Map<number, Map<string, number[]>>();
  for (const r of rows) {
    const s = Math.floor(Number(r.t) - t0);
    if (s < 0) continue;
    const m = by.get(s) ?? new Map<string, number[]>();
    const v = m.get(r.beacon_id) ?? [];
    v.push(Number(r.rssi));
    m.set(r.beacon_id, v);
    by.set(s, m);
  }
  const last = Math.max(-1, ...by.keys());
  const out: Scan[] = [];
  for (let s = 0; s <= last; s++) {
    const m = by.get(s) ?? new Map();
    out.push({ t: t0 + s, readings: [...m.entries()].map(([id, v]) => ({ id, rssi: mean(v) })) });
  }
  return out;
}

function truthAt(g: NavGraph, cps: Row[], t: number) {
  const pts = cps.map((r) => {
    const { x, y } = g.frame.toXY(Number(r.lng), Number(r.lat));
    return { t: Number(r.t), x, y, level: Number(r.level || 0) };
  });
  if (t <= pts[0].t) return pts[0];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (t <= b.t) {
      const u = (t - a.t) / Math.max(1e-9, b.t - a.t);
      return { t, x: a.x + u * (b.x - a.x), y: a.y + u * (b.y - a.y), level: u < 0.5 ? a.level : b.level, vertical: a.level !== b.level };
    }
  }
  return null; // after the last checkpoint: not scored
}

function evaluateSession(dir: string, dwell: number, outName: string) {
  const geojson = JSON.parse(readFileSync(path.join(dir, "map.geojson"), "utf8"));
  const g = buildNavGraph(geojson);
  const meta = readCsv(path.join(dir, "meta.csv"));
  const phone = readCsv(path.join(dir, "phone.csv"));
  // truth rows give lng,lat,level directly or name a checkpoint drawn on the map (column `checkpoint`)
  const cpByName = new Map<string, { lng: number; lat: number; level: number }>();
  for (const f of geojson.features ?? [])
    if (f.geometry?.type === "Point" && f.properties?.name)
      cpByName.set(String(f.properties.name), { lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], level: Number(f.properties.level ?? 0) });
  const truth = readCsv(path.join(dir, "truth.csv")).map((r) => {
    if (r.lng || !r.checkpoint) return r;
    const c = cpByName.get(r.checkpoint);
    if (!c) throw new Error(`truth.csv: checkpoint ${r.checkpoint} is not a named point on the map`);
    return { ...r, lng: String(c.lng), lat: String(c.lat), level: r.level || String(c.level) };
  });
  const kiosk = readCsv(path.join(dir, "kiosk.csv"));

  // kiosk calibration: commissioning from the empty-station recording, live updates every 10 s
  let calibAt: (t: number) => Calibration = () => NO_CALIBRATION;
  let comInfo = "no kiosk.csv: kiosk calibration not evaluated (Ours uses the static model + hand-off)";
  if (kiosk.length) {
    const toObs = (rows: Row[]): KioskObservation[] => {
      const agg = new Map<string, { s: number; n: number; c: number }>();
      for (const r of rows) {
        const k = `${r.kiosk_id}|${r.beacon_id}`;
        const a = agg.get(k) ?? { s: 0, n: 0, c: 0 };
        a.s += Number(r.rssi);
        a.n++;
        a.c += Number(r.count || 1);
        agg.set(k, a);
      }
      return [...agg.entries()].map(([k, a]) => {
        const [kioskId, beaconId] = k.split("|");
        return { kioskId, beaconId, rssi: a.s / a.n, count: a.c };
      });
    };
    const com = commission(g, toObs(kiosk.filter((r) => r.commissioning === "1")));
    comInfo = `commissioning: ${com.pairs} kiosk-beacon pairs, fitted n = ${com.n.toFixed(2)}, RMS residual ${com.rmsResidual.toFixed(1)} dB`;
    const live = kiosk.filter((r) => r.commissioning !== "1").sort((a, b) => Number(a.t) - Number(b.t));
    const cal = new KioskCalibrator(g, com);
    const timeline: { t: number; c: Calibration }[] = [{ t: -Infinity, c: cal.calibration() }];
    for (let i = 0; i < live.length; ) {
      const t0 = Number(live[i].t);
      const win: Row[] = [];
      while (i < live.length && Number(live[i].t) < t0 + 10) win.push(live[i++]);
      cal.update(toObs(win), t0 + 10);
      timeline.push({ t: t0 + 10, c: cal.calibration() });
    }
    calibAt = (t) => {
      let c = timeline[0].c;
      for (const e of timeline) if (e.t <= t) c = e.c;
      return c;
    };
  }

  type M = "proximity" | "centroid" | "graph_static" | "ours_nocal" | "ours";
  const methods: { key: M; label: string }[] = [
    { key: "proximity", label: "Proximity (strongest beacon)" },
    { key: "centroid", label: "Weighted centroid" },
    { key: "graph_static", label: "Graph particle filter (static model)" },
    { key: "ours_nocal", label: "Ours without kiosk calibration (hand-off only)" },
    { key: "ours", label: "**Ours**" },
  ];
  const perWalk: Record<M, number[]> = { proximity: [], centroid: [], graph_static: [], ours_nocal: [], ours: [] };
  const all: Record<M, number[]> = { proximity: [], centroid: [], graph_static: [], ours_nocal: [], ours: [] };
  const instr: Record<M, number[]> = { proximity: [], centroid: [], graph_static: [], ours_nocal: [], ours: [] };
  const betas: { walk: string; phone: string; beta: number }[] = [];
  const skipped: string[] = [];

  for (const m of meta) {
    const cps = truth.filter((r) => r.walk_id === m.walk_id).sort((a, b) => Number(a.t) - Number(b.t));
    const rows = phone.filter((r) => r.walk_id === m.walk_id);
    const k = g.kiosks.find((x) => x.id === m.kiosk_id);
    const d = m.destination.toLowerCase();
    const fac = g.facilities.find((f) => f.id === m.destination || f.name.toLowerCase() === d);
    if (cps.length < 2 || !rows.length || !k || !fac) {
      skipped.push(`${m.walk_id} (${!k ? "unknown kiosk" : !fac ? "unknown destination" : "no data"})`);
      continue;
    }
    const t0 = Number(cps[0].t);
    const scans = windows(rows, t0);
    const route = findRoute(g, { node: k.nodeId }, fac.nodeId)!;
    const beta = estimatePhoneOffset(g, k, scans.slice(0, dwell), calibAt(t0)).beta;
    const betaNoCal = estimatePhoneOffset(g, k, scans.slice(0, dwell), NO_CALIBRATION).beta;
    betas.push({ walk: m.walk_id, phone: m.phone || "?", beta });
    const anchor = { x: k.x, y: k.y, level: k.level, sigma: 1.5 };
    const make = (key: M): Localizer => {
      const seed = 7;
      if (key === "proximity") return new ProximityLocalizer(g);
      if (key === "centroid") return new WeightedCentroidLocalizer(g, new RadioModel());
      if (key === "graph_static") return new GraphParticleFilter(g, new RadioModel(), { seed });
      if (key === "ours_nocal") return new GraphParticleFilter(g, new RadioModel(DEFAULT_PATH_LOSS, { ...NO_CALIBRATION, beta: betaNoCal }), { seed });
      return new GraphParticleFilter(g, new RadioModel(DEFAULT_PATH_LOSS, { ...calibAt(t0), beta }), { seed });
    };
    for (const { key } of methods) {
      const loc = make(key);
      loc.reset(key === "ours" || key === "ours_nocal" ? anchor : undefined);
      if ((key === "ours" || key === "ours_nocal") && loc instanceof GraphParticleFilter) loc.setRoute(route);
      const errs: number[] = [];
      let lastCal = calibAt(t0);
      scans.forEach((s, i) => {
        if (key === "ours" && loc instanceof GraphParticleFilter) {
          const c = calibAt(s.t);
          if (c !== lastCal) {
            (loc as any).model = new RadioModel(DEFAULT_PATH_LOSS, { ...c, beta });
            lastCal = c;
          }
        }
        const e = loc.update(s, 1);
        if (i < dwell || !e) return;
        const tr = truthAt(g, cps, s.t);
        if (!tr || (tr as any).vertical) return;
        const snapped = nearestOnGraph(g, e, e.level);
        errs.push(Math.hypot(snapped.point.x - tr.x, snapped.point.y - tr.y));
        const pt = routeProgress(route, tr, tr.level).nextInstruction;
        const pe = routeProgress(route, snapped.point, snapped.level).nextInstruction;
        instr[key].push(pt === pe ? 1 : 0);
      });
      if (errs.length) {
        perWalk[key].push(mean(errs));
        all[key].push(...errs);
      }
    }
  }

  const n = perWalk.ours.length;
  const rows = methods.map(({ key, label }) => {
    if (!all[key].length) return [label, "–", "–", "–", "–", "–", "–"];
    const ci = bootstrapCI(perWalk[key], 2000, 0.05, 3);
    const p = key === "ours" ? "—" : fmtP(pairedPermutationTest(perWalk[key], perWalk.ours, 10000, 5));
    return [
      label,
      `${mean(all[key]).toFixed(2)} [${ci[0].toFixed(1)}, ${ci[1].toFixed(1)}]`,
      median(all[key]).toFixed(2),
      quantile(all[key], 0.9).toFixed(2),
      `${(100 * mean(instr[key])).toFixed(1)}%`,
      String(all[key].length),
      p,
    ];
  });
  const md = [
    "# Field evaluation (real recordings)",
    "",
    `Session: \`${dir}\`; ${n} walks scored${skipped.length ? `; skipped: ${skipped.join(", ")}` : ""}. Hand-off dwell ${dwell} s.`,
    comInfo + ".",
    "Error = distance between the estimate snapped to the walkways and the checkpoint-interpolated true position, every second while walking (stairs/lifts excluded).",
    "",
    "## Table F-I. Localization on recorded walks",
    "",
    mdTable(["Method", "Mean (m) [95% CI]", "Median", "P90", "Next instruction correct", "Scored seconds", "p vs Ours"], rows),
    "",
    "## Phone offsets estimated at the kiosk",
    "",
    mdTable(["Walk", "Phone", "beta (dB)"], betas.map((b) => [b.walk, b.phone, b.beta.toFixed(1)])),
    "",
  ].join("\n");
  writeResults(outName, { dir, walks: n, perWalk, betas, skipped, commissioning: comInfo }, md);
}

/** Write a simulated session in the field format so the pipeline can be tested end to end. */
function makeSample(dir: string) {
  mkdirSync(dir, { recursive: true });
  const w = new World({ seed: 999, scenario: "peak" });
  writeFileSync(path.join(dir, "map.geojson"), JSON.stringify(makeStation()));
  const trajs = w.trajectories(6, "kiosk", 4242, 0);
  const rng = new Rng(17);
  const meta: (string | number)[][] = [];
  const phone: (string | number)[][] = [];
  const truth: (string | number)[][] = [];
  trajs.forEach((tr, i) => {
    const id = `W${i + 1}`;
    const k = w.g.kiosks.find((x) => x.nodeId === tr.originNode)!;
    const dest = w.g.facilities.find((f) => f.nodeId === tr.destNode);
    meta.push([id, k.id, dest ? dest.id : "", i % 2 ? "phoneA" : "phoneB"]);
    const bias = i % 2 ? 4 : -6;
    let lastTurnAt = -Infinity;
    tr.samples.forEach((s, j) => {
      const scan = w.channel.phoneScan(s.x, s.y, s.level, s.t, s.heading, bias);
      for (const r of scan.readings) phone.push([id, (s.t + rng.uniform(0, 0.99)).toFixed(2), r.id, r.rssi.toFixed(1)]);
      const prev = tr.samples[j - 1];
      const next = tr.samples[j + 1];
      const turn = prev && next && Math.abs(Math.atan2(next.y - s.y, next.x - s.x) - Math.atan2(s.y - prev.y, s.x - prev.x)) > 0.3;
      if (j === 0 || !next || turn || s.level !== prev?.level || s.t - lastTurnAt > 15) {
        const [lng, lat] = w.g.frame.toLngLat(s.x, s.y);
        truth.push([id, s.t.toFixed(2), lng.toFixed(7), lat.toFixed(7), s.level]);
        lastTurnAt = s.t;
      }
    });
  });
  writeCsv(path.join(dir, "meta.csv"), ["walk_id", "kiosk_id", "destination", "phone"], meta);
  writeCsv(path.join(dir, "phone.csv"), ["walk_id", "t", "beacon_id", "rssi"], phone);
  writeCsv(path.join(dir, "truth.csv"), ["walk_id", "t", "lng", "lat", "level"], truth);
  const kiosk: (string | number)[][] = [];
  // night-time commissioning (empty station), then live kiosk windows during the walks
  const night = new Channel(w.g, new CrowdField("offpeak"), 999);
  for (let t = 0; t < 600; t += 10) for (const k of w.g.kiosks) for (const o of night.kioskScan(k, 30 + t)) kiosk.push([o.kioskId, -100000 + t, o.beaconId, o.rssi.toFixed(1), o.count ?? 1, 1]);
  const tEnd = Math.max(...trajs.map((tr) => tr.samples[tr.samples.length - 1].t));
  const tStart = Math.min(...trajs.map((tr) => tr.samples[0].t)) - 60;
  for (let t = tStart; t < tEnd; t += 10) for (const k of w.g.kiosks) for (const o of w.channel.kioskScan(k, t)) kiosk.push([o.kioskId, t, o.beaconId, o.rssi.toFixed(1), o.count ?? 1, 0]);
  writeCsv(path.join(dir, "kiosk.csv"), ["kiosk_id", "t", "beacon_id", "rssi", "count", "commissioning"], kiosk);
  console.log(`wrote simulated session to ${dir} (${trajs.length} walks). Evaluate with: npx tsx experiments/field_eval.ts --dir ${dir}`);
}

const args = parseArgs();
if (args["make-sample"]) makeSample(args["make-sample"]);
else if (args.dir) evaluateSession(args.dir, Number(args.dwell ?? 5), args.out ?? "field");
else console.log("usage: field_eval.ts --dir field/<session> [--dwell 5]   |   --make-sample field/sample");
