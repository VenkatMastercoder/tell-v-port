# Setup and run

Everything runs on one laptop (macOS, Linux or Windows with Node 20+). A database is optional: without
PostgreSQL the backend serves the built-in demo station for navigation (train-status features still need
the original `.env`).

## 0. Components

| Folder | What | Start |
|---|---|---|
| `NAV-ENGINE/` | Shared navigation engine (graph, routing, kiosk calibration, crowd tomography, particle filter, phone session) + simulator + experiments | `npm test`, `npm run exp:all` |
| `KIOSK-BACKEND/` | Express + Prisma API; new `/v1/app/nav/*` endpoints | `npm run dev` (port 8001) |
| `KIOSK-FRONTEND/` | Kiosk screen (Vite + React + Leaflet): route, instructions, step-free toggle, hand-off QR | `npm run dev` |
| `KIOSK-ADMIN-FRONTEND/` | Admin panel (Next.js): draw walkways, facilities, kiosks, beacons; navigation check; beacon suggestions | `npm run dev` |
| `Tell-V-Port/package/` | Passenger app (Expo / React Native): BLE scanning, indoor navigation after hand-off | dev build (below) |
| `NAV-ENGINE/tools/kiosk-agent.ts` | Kiosk BLE receiver agent (ESP32/serial or simulated) | below |

## 1. Engine, tests, experiments, figures

**Do this first.** The backend, kiosk app and admin panel import the built engine (`NAV-ENGINE/dist`, not
committed), so `npm run build` in `NAV-ENGINE` must run before they are installed or started.

```bash
cd NAV-ENGINE
npm install
npm test                 # 17 unit tests
npm run build            # dist/ (ESM, CJS, IIFE) + Tell-V-Port/package/app/ble/navEngineBundle.ts
npm run exp:demo         # 2-minute terminal demo (route, crowd diversion, simulated phone walk)
npm run exp:all          # all tables -> results/*.md and *.json (10-15 min)
python3 -m venv ../.venv-docs && ../.venv-docs/bin/pip install matplotlib reportlab
npm run figures          # figures/*.png and *.pdf from results/*.json
```

Individual experiments: `npm run exp:localization | exp:calibration | exp:handoff | exp:routing |
exp:placement | exp:latency`. `experiments/dev_variants.ts` is the development-seed design comparison
(seeds 201+); the reported tables use test seeds 101–103 only.

After changing anything in `NAV-ENGINE/src`, run `npm run build` so the backend, the kiosk app, the admin
panel and the phone bundle pick it up (they depend on `nav-engine` via `file:../NAV-ENGINE`).

## 2. Backend

```bash
cd KIOSK-BACKEND
npm install
cp .env.example .env     # or create .env with DATABASE_URL=postgresql://...
npx prisma generate
npm run dev              # http://localhost:8001
npm run seed:demo-map    # optional: store the demo station as the MAP2D map in the database
```

Navigation endpoints (all under `/v1/app/nav`):

| Method | Path | Purpose |
|---|---|---|
| GET | `/graph` | graph summary, warnings, beacon coverage |
| GET | `/demo-map` | demo station GeoJSON |
| POST | `/route` | `{from:{kioskId}|{facilityId}|{lng,lat,level}, to:{facilityId}|{facilityName}|{facilityType}, accessible?, departureInSeconds?}` → distance, ETA, instructions, GeoJSON; crowd-aware when kiosks reported in the last 2 min |
| POST | `/kiosk/observations` | `{kioskId, commissioning?, observations:[{beaconId, rssi, count?}]}` |
| POST | `/kiosk/commission` | fit commissioning from the collected empty-station data |
| GET | `/calibration` | what phones download (δ, α, …) |
| GET | `/crowd` | crowd density per walkway cell |

If no map is stored in the database (or the database is unreachable), the demo station is used.

## 3. Kiosk screen

```bash
cd KIOSK-FRONTEND
npm install
cp .env.example .env     # VITE_API_URL, VITE_KIOSK_ID, VITE_HANDOFF_URL
npm run dev
```

Open `http://localhost:5173/?kiosk=K1` (K1…K6 in the demo station). `&debug=1` shows beacons. Choose a
destination in the side panel: the route, instructions, ETA, step-free toggle and hand-off QR appear.

## 4. Admin panel

```bash
cd KIOSK-ADMIN-FRONTEND
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL
npm run dev                  # http://localhost:3000
```

Draw walkways as polylines (choose the level; stairs/lifts/escalators/ramps join two levels: draw them from
the lower end to the upper end), facilities as markers, kiosks (type "Information Kiosk") and beacons (type
"BLE Beacon": ID, RSSI at 1 m, mount height). The **Navigation Check** box shows whether all walkways are
connected, per-level kiosk coverage, warnings, beacon coverage and "Show suggested beacon spots".
"Load Demo Station" loads the simulated station; "Save to Server" stores the map.

## 5. Passenger app (Android)

BLE needs a development build (Expo Go cannot scan BLE):

```bash
cd Tell-V-Port/package
npm install
cp .env.example .env        # EXPO_PUBLIC_API_URL=http://<laptop LAN IP>:8001
npx expo prebuild --platform android
npx expo run:android        # phone connected with USB debugging
```

Open a hand-off link: scan the kiosk QR code, or
`adb shell am start -a android.intent.action.VIEW -d "tellvport://navigate?kiosk=K1&dest=platform-5&acc=0&sim=1"`
(`sim=1` = simulated walk without beacons; remove it to use real BLE). The navigation screen and BLE code
were written and checked in a Node simulation of the WebView, **not yet on a physical phone**. Expect to fix
permissions or build details on the first device run.

## 6. Kiosk agent (makes a kiosk a BLE reference receiver)

```bash
cd NAV-ENGINE
# no hardware: six simulated kiosks, commissioning + live surge, for a crowd-map demo
npx tsx tools/kiosk-agent.ts --simulate --scenario surge --api http://localhost:8001 --speed 10
# real kiosk: an ESP32 prints {"beaconId":"B12","rssi":-71} per advertisement on serial
cat /dev/ttyUSB0 | npx tsx tools/kiosk-agent.ts --kiosk K1 --stdin --commission --api http://localhost:8001
```

## 7. Full demo sequence (for the review/viva)

1. Backend running; kiosk agent `--simulate --scenario surge` running.
2. Admin panel: "Load Demo Station" → Navigation Check (connected, 6 kiosks, coverage, suggestions).
3. Kiosk screen `?kiosk=K1` → Platform 5 → route via the less crowded bridge, ETA, instructions, QR.
4. Toggle step-free → lift route.
5. Phone (or `npm run exp:demo` in a terminal if no phone): hand-off and live tracking.
