# Crowd-aware routing (surge scenario)

360 trips (seeds 101, 102, 103; origins: kiosks, entrance, parking, exit, ticket counter; destinations: platforms; departures every 20 s over two train-arrival waves).
Travel time = the chosen route walked through the true, time-varying crowd (Weidmann speed-density, stairs at half speed, lift waiting grows with the crowd).
Deadline = a train leaving 1.1–1.6× the crowd-free walking time (+30 s) after departure.

## Table VI. Travel time (s) and trains caught

| Route choice | Mean time (s) | P90 (s) | Train caught |
| --- | --- | --- | --- |
| Shortest distance (static map) | 204 | 320 | 53.9% |
| **Crowd-aware, kiosk-estimated crowd (Ours)** | 193 | 308 | 65.6% |
| Crowd-aware, true crowd at departure (oracle snapshot) | 198 | 322 | 61.7% |

- Ours chose a different route than the shortest in 38.3% of trips, saving 27 s on average when it did; 18.6% of all trips were > 10% faster and 1.7% were > 10% slower than the shortest route. Paired test on travel time: p = <0.001.

### Accessible (wheelchair / heavy luggage) mode

| Route choice | Mean time (s) | P90 (s) | Train caught |
| --- | --- | --- | --- |
| Shortest accessible | 268 | 375 | 25.8% |
| **Crowd-aware accessible (Ours)** | 268 | 375 | 25.8% |
| Crowd-aware accessible, true crowd at departure | 268 | 375 | 25.8% |

- Routes using a staircase or escalator in accessible mode: 0 of 326 (must be 0).
- Crowd-aware accessible routing changed the route in 0.0% of trips (p = 1.000). In this layout only foot-over-bridge A has lifts, so a wheelchair user usually has no alternative; the value of the crowd estimate there is the realistic travel time and deadline warning, not a different route.
- The oracle snapshot knows the true crowd at departure but not how it evolves during the walk, so it can be beaten by an estimate that lags the train-arrival wave.
