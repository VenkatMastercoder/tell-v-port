# nav-engine

BLE beacon + digital kiosk indoor navigation engine for railway stations. Pure TypeScript, no runtime
dependencies; used by the backend (Node), kiosk and admin web apps (browser) and the phone app (WebView bundle).

| Module | |
|---|---|
| `src/graph.ts` | Admin GeoJSON → multi-level walkway graph (snapping, crossings, stairs/lifts, facilities, kiosks, beacons) |
| `src/routing.ts` | Crowd (Weidmann), step-free and deadline-aware routing; turn-by-turn instructions |
| `src/rssi.ts` | Radio model with beacon offsets δ, phone offset β, crowd attenuation α |
| `src/calibration.ts` | Kiosk commissioning, live kiosk calibration, hand-off phone offset |
| `src/tomography.ts` | Crowd density from kiosk–beacon links (radio tomography on walkway cells) |
| `src/localization/` | Graph particle filter (ours) and baselines |
| `src/session.ts` | Phone navigation session (hand-off → tracking → re-routing → arrival) |
| `src/placement.ts` | Beacon placement report and suggestions |
| `src/sim/` | Station, crowd, radio channel and walker simulator |
| `experiments/` | Paper experiments (`npm run exp:all`), field evaluation, demo, figures |
| `tools/kiosk-agent.ts` | Kiosk BLE receiver agent (ESP32 serial or simulated) |

```bash
npm install
npm test             # unit tests
npm run build        # dist/ + phone WebView bundle
npm run exp:demo     # terminal demo
npm run exp:all      # results/*.md, results/*.json (test seeds 101-103)
npm run figures      # figures/ (needs ../.venv-docs with matplotlib)
```

Design choices were made on development seeds (`experiments/dev_variants.ts`, seeds 201+); reported results
use test seeds 101–103 only.
