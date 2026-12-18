/**
 * Kiosk agent: makes a kiosk a BLE reference receiver. Every 10 s it posts the mean RSSI of each
 * beacon it heard to the backend (POST /v1/app/nav/kiosk/observations).
 *
 *   # real kiosk: an ESP32 (or any scanner) prints one JSON line per advertisement on serial:
 *   #   {"beaconId":"B12","rssi":-71}
 *   cat /dev/ttyUSB0 | npx tsx tools/kiosk-agent.ts --kiosk K1 --api http://localhost:8001 --stdin
 *
 *   # no hardware: simulated kiosks (all of them) in the demo station, for demos of the crowd map
 *   npx tsx tools/kiosk-agent.ts --simulate --scenario surge --api http://localhost:8001
 *
 * Add --commission to send the first 10 minutes as commissioning data (empty station, e.g. at night),
 * then call POST /v1/app/nav/kiosk/commission (done automatically in --simulate mode).
 */
import readline from "node:readline";
import { buildNavGraph } from "../src/index";
import { makeStation, STATION_ORIGIN } from "../src/sim/station";
import { CrowdField, type Scenario } from "../src/sim/crowd";
import { Channel } from "../src/sim/radio";

const args = Object.fromEntries(
  process.argv.slice(2).map((a, i, all) => (a.startsWith("--") ? [a.slice(2), all[i + 1] && !all[i + 1].startsWith("--") ? all[i + 1] : "1"] : [])).filter((x) => x.length),
);
const API = (args.api || "http://localhost:8001").replace(/\/$/, "");
const WINDOW_S = Number(args.window || 10);

async function post(path: string, body: unknown) {
  const r = await fetch(`${API}/v1/app/nav${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false) throw new Error(`${path}: HTTP ${r.status} ${JSON.stringify(j).slice(0, 200)}`);
  return j;
}

async function runStdin() {
  const kioskId = args.kiosk;
  if (!kioskId) throw new Error("--kiosk <id> is required with --stdin");
  let commissioning = !!args.commission;
  const started = Date.now();
  const acc = new Map<string, { s: number; c: number }>();
  readline.createInterface({ input: process.stdin }).on("line", (line) => {
    try {
      const m = JSON.parse(line);
      if (typeof m.beaconId !== "string" || typeof m.rssi !== "number") return;
      const a = acc.get(m.beaconId) ?? { s: 0, c: 0 };
      a.s += m.rssi;
      a.c++;
      acc.set(m.beaconId, a);
    } catch {
      /* not JSON: ignore serial noise */
    }
  });
  setInterval(async () => {
    const observations = [...acc.entries()].map(([beaconId, a]) => ({ beaconId, rssi: a.s / a.c, count: a.c }));
    acc.clear();
    if (!observations.length) return;
    try {
      await post("/kiosk/observations", { kioskId, commissioning, observations });
      console.log(`${new Date().toISOString()} ${kioskId}: ${observations.length} beacons${commissioning ? " (commissioning)" : ""}`);
      if (commissioning && Date.now() - started > 10 * 60 * 1000) {
        commissioning = false;
        console.log("commissioning window over: call POST /v1/app/nav/kiosk/commission once every kiosk has finished");
      }
    } catch (e) {
      console.error(String(e));
    }
  }, WINDOW_S * 1000);
}

async function runSimulated() {
  const g = buildNavGraph(makeStation(), { origin: STATION_ORIGIN });
  const night = new Channel(g, new CrowdField("offpeak"), 1);
  console.log("commissioning: 20 simulated windows of the empty station from every kiosk…");
  for (let w = 0; w < 20; w++)
    for (const k of g.kiosks) {
      const obs = night.kioskScan(k, 30 + w * 10);
      await post("/kiosk/observations", { kioskId: k.id, commissioning: true, observations: obs.map((o) => ({ beaconId: o.beaconId, rssi: o.rssi, count: o.count })) });
    }
  const com = await post("/kiosk/commission", {});
  console.log("commissioned:", JSON.stringify(com.data).slice(0, 160));
  const scenario = (args.scenario || "surge") as Scenario;
  const live = new Channel(g, new CrowdField(scenario), 2);
  let t = 0;
  const speed = Number(args.speed || 1); // simulated seconds per real second
  console.log(`live: scenario ${scenario}, one window per ${WINDOW_S / speed} s real time (Ctrl-C to stop)`);
  for (;;) {
    for (const k of g.kiosks) {
      const obs = live.kioskScan(k, t);
      await post("/kiosk/observations", { kioskId: k.id, observations: obs.map((o) => ({ beaconId: o.beaconId, rssi: o.rssi, count: o.count })) });
    }
    console.log(`t=${t} s: posted ${g.kiosks.length} kiosk windows`);
    t += WINDOW_S;
    await new Promise((r) => setTimeout(r, (WINDOW_S * 1000) / speed));
  }
}

(args.simulate ? runSimulated() : args.stdin ? runStdin() : Promise.reject(new Error("use --simulate or --stdin (see header)"))).catch((e) => {
  console.error(String(e?.message ?? e));
  process.exit(1);
});
