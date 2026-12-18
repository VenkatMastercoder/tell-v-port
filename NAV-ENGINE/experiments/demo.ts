/**
 * Two-minute terminal demo for the viva / presentation (no beacons needed):
 *   npm run exp:demo
 * 1. builds the demo station, 2. plans a route at kiosk K1 (normal and step-free),
 * 3. shows a crowd surge on foot-over-bridge A diverting the route,
 * 4. replays a simulated walk through the phone NavigationSession (hand-off + tracking).
 */
import { buildNavGraph, findRoute, NavigationSession } from "../src/index";
import { makeStation, STATION_ORIGIN } from "../src/sim/station";
import { CrowdField } from "../src/sim/crowd";
import { Channel } from "../src/sim/radio";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fast = process.argv.includes("--fast");
const bold = (s: string) => `\x1b[1m${s}\x1b[0m`;

async function main() {
  const geojson = makeStation();
  const g = buildNavGraph(geojson, { origin: STATION_ORIGIN });
  console.log(bold("1. Station map (as drawn in the admin panel)"));
  console.log(`   ${g.nodes.length} walkway nodes, ${g.edges.length} edges, ${g.facilities.length} places, ${g.beacons.length} BLE beacons, ${g.kiosks.length} kiosks\n`);

  const k1 = g.kiosks.find((k) => k.id === "K1")!;
  const p5 = g.facilities.find((f) => f.name === "Platform 5")!;
  for (const accessible of [false, true]) {
    const r = findRoute(g, { node: k1.nodeId }, p5.nodeId, { accessible })!;
    console.log(bold(`2${accessible ? "b" : "a"}. Kiosk K1 -> Platform 5${accessible ? " (step-free)" : ""}: ${Math.round(r.distance)} m, ~${Math.round(r.time / 60)} min`));
    r.instructions.forEach((i, n) => console.log(`   ${n + 1}. ${i.text}`));
    console.log();
  }

  console.log(bold("3. Crowd surge on foot-over-bridge A (estimated by the kiosks from beacon attenuation)"));
  const crowdOn = (density: number) => (id: number) => {
    const e = g.edges[id];
    return Math.abs(g.nodes[e.a].x - 50) < 8 && Math.abs(g.nodes[e.b].x - 50) < 8 ? density : 0.2;
  };
  for (const d of [0.2, 3.5]) {
    const r = findRoute(g, { node: k1.nodeId }, p5.nodeId, { crowd: crowdOn(d) })!;
    const via = r.points.some((p) => p.level === 1 && Math.abs(p.x - 150) < 5) ? "bridge B" : "bridge A";
    console.log(`   density on bridge A = ${d} persons/m²  ->  route via ${via}, ${Math.round(r.time)} s`);
  }
  console.log();

  console.log(bold("4. Passenger scans the hand-off QR code and walks (simulated phone, receiver offset -6 dB)"));
  const s = new NavigationSession(geojson, { kioskId: "K1", destination: p5.id, seed: 3 });
  const ch = new Channel(s.graph, new CrowdField("peak"), 21);
  const pts = s.route.points;
  let t = 0;
  let d = 0;
  let lastInstr = "";
  let lastPhase = "handoff";
  while (true) {
    let pos = { x: s.kiosk.x, y: s.kiosk.y, level: s.kiosk.level };
    if (t >= 5) {
      d = Math.min(s.route.distance, d + 1.2);
      let k = 0;
      while (k + 1 < s.route.cum.length - 1 && s.route.cum[k + 1] < d) k++;
      const u = Math.min(1, (d - s.route.cum[k]) / Math.max(1e-9, s.route.cum[k + 1] - s.route.cum[k]));
      pos = { x: pts[k].x + u * (pts[k + 1].x - pts[k].x), y: pts[k].y + u * (pts[k + 1].y - pts[k].y), level: u < 0.5 ? pts[k].level : pts[k + 1].level };
    }
    const up = s.update(ch.phoneScan(pos.x, pos.y, Math.round(pos.level), 300 + t, null, -6));
    const err = Math.hypot(up.x - pos.x, up.y - pos.y);
    if (up.instruction !== lastInstr || t % 10 === 0) {
      console.log(`   t=${String(t).padStart(3)} s  ${up.phase.padEnd(8)} error ${err.toFixed(1).padStart(4)} m  ${Math.round(up.remaining).toString().padStart(3)} m left  | ${up.instruction}`);
      lastInstr = up.instruction;
    }
    if (lastPhase === "handoff" && up.phase === "tracking") console.log(`   (hand-off done: phone offset estimated ${up.beta.toFixed(1)} dB; true -6 dB plus model mismatch)`);
    lastPhase = up.phase;
    if (up.phase === "arrived" || t > 400) break;
    t++;
    if (!fast) await sleep(40);
  }
}

main();
