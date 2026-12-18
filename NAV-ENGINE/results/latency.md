# Computation time

Apple M4, 10 cores, Node v22.18.0. One CPU thread; no GPU. The station graph has 77 nodes, 84 edges, 69 beacons, 6 kiosks.

## Table VIII. Time per operation

| Operation | Time |
| --- | --- |
| Build navigation graph from the admin GeoJSON | 0.29 ms |
| Route query (crowd-aware Dijkstra + instructions) | 0.022 ms |
| Commissioning fit (all kiosk-beacon pairs) | 0.41 ms |
| Live calibration update (one 10 s kiosk window) | 0.714 ms |

## Particle filter: time per 1 s update (includes scan simulation and scoring) and accuracy

| Particles | ms per update | Mean error (m) |
| --- | --- | --- |
| 150 | 0.52 | 2.99 |
| 300 | 0.63 | 3.01 |
| 600 | 1.17 | 2.99 |
| 1000 | 1.88 | 3.05 |

Phones are roughly 3–6× slower than this laptop CPU for single-threaded JavaScript; even then 600 particles fit easily in a 1 s scan period.
