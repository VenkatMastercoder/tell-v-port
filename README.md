# Tell-V-Port

**Leveraging Bluetooth Low Energy (BLE) Beacons and Digital Kiosks for Real-Time Indoor Passenger Navigation in Railway Stations**

Station information kiosks become BLE reference receivers: they calibrate the beacons, sense where the crowd is
from how much the kiosk–beacon links are attenuated, and hand navigation over to the passenger's phone with a
QR code that also calibrates the phone. Phones track on the multi-level walkway graph; routes avoid crowded
bridges, respect step-free needs and check train departure times.

| Folder | What |
|---|---|
| [NAV-ENGINE](NAV-ENGINE/) | Shared engine: walkway graph, routing, kiosk calibration, crowd tomography, particle filter, phone session; station simulator; experiments |
| [KIOSK-BACKEND](KIOSK-BACKEND/) | Express + Prisma API (`/v1/app/nav/*` for navigation) |
| [KIOSK-FRONTEND](KIOSK-FRONTEND/) | Kiosk screen: route, instructions, step-free toggle, hand-off QR |
| [KIOSK-ADMIN-FRONTEND](KIOSK-ADMIN-FRONTEND/) | Admin map editor: walkways, levels, kiosks, beacons, navigation check, beacon suggestions |
| [Tell-V-Port/package](Tell-V-Port/package/) | Passenger app (Expo): BLE scanning and indoor navigation after hand-off |
| [docs](docs/) | Paper guide, IEEE LaTeX draft, presentation guide, setup, field data protocol, PDF report |

## Quick start

```bash
cd NAV-ENGINE && npm install && npm test && npm run exp:demo
```

Full instructions: [docs/SETUP_AND_RUN.md](docs/SETUP_AND_RUN.md). Paper: [docs/PAPER_GUIDE.md](docs/PAPER_GUIDE.md),
draft [docs/paper/tellvport_ieee.pdf](docs/paper/tellvport_ieee.pdf), report
[docs/TellVPort_Project_and_Paper_Report.pdf](docs/TellVPort_Project_and_Paper_Report.pdf).

## Results (simulation)

| | Off-peak | Peak | Surge |
|---|---|---|---|
| Mean localization error, Ours | 2.61 m | 2.30 m | 2.46 m |
| Best baseline (weighted centroid) | 4.15 m | 3.79 m | 3.65 m |

Correct next instruction in surge 89.6% (baselines ≤ 78.4%); crowd-aware routing on the kiosk crowd estimate:
65.6% of passengers catch their train vs 53.9% with shortest paths. Field validation is pending
([docs/DATA_COLLECTION.md](docs/DATA_COLLECTION.md)). The original setup notes are in `README.txt`.
