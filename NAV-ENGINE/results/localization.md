# Localization and guidance accuracy

Simulated station (60 journeys per scenario: seeds 101, 102, 103 × 20; offpeak 9458 scored seconds, peak 10874 scored seconds, surge 13757 scored seconds).
Journeys start at a kiosk hand-off and 18/12/18 of them (off-peak/peak/surge) deviate from the planned route.
Error = horizontal distance (m) between the estimate, snapped to the nearest walkway, and the true position, scored every second while walking.
CI = 95% bootstrap over journeys; p = paired randomisation test on per-journey mean error.

## Table I. Mean localization error (m) [95% CI] by crowd scenario

| Method | Off-peak | Peak | Surge | p vs Ours (surge) |
| --- | --- | --- | --- | --- |
| Proximity (strongest beacon) | 5.41 [5.2, 5.6] | 5.15 [4.9, 5.4] | 4.97 [4.8, 5.2] | <0.001 |
| Weighted centroid | 4.15 [3.9, 4.4] | 3.79 [3.6, 4.1] | 3.65 [3.5, 3.9] | <0.001 |
| Trilateration (least squares) | 9.51 [8.2, 10.9] | 11.54 [9.9, 13.3] | 12.04 [10.4, 13.8] | <0.001 |
| Trilateration + Kalman filter | 7.91 [6.9, 9.0] | 9.28 [8.1, 10.6] | 9.71 [8.5, 11.1] | <0.001 |
| Fingerprinting kNN (off-peak survey) | 3.61 [2.4, 5.1] | 7.97 [5.4, 11.1] | 11.15 [8.5, 14.0] | <0.001 |
| Free-space particle filter | 6.67 [5.2, 8.4] | 9.69 [7.8, 11.9] | 11.19 [9.1, 13.4] | <0.001 |
| Graph particle filter (static model) | 5.55 [4.3, 6.9] | 8.47 [6.6, 10.6] | 10.40 [8.4, 12.6] | <0.001 |
| Trilateration + KF **+ kiosk calibration** | 5.38 [5.0, 5.8] | 4.70 [4.3, 5.1] | 4.74 [4.4, 5.1] | <0.001 |
| **Ours** (graph PF + kiosk hand-off + kiosk calibration) | 2.61 [2.4, 2.9] | 2.30 [2.1, 2.5] | 2.46 [2.2, 2.7] | — |
| Oracle channel (upper bound, not deployable) | 0.65 [0.6, 0.7] | 0.88 [0.8, 0.9] | 0.93 [0.9, 1.0] | <0.001 |

## Table II. Surge scenario in detail

| Method | Mean (m) | Median | P90 | Floor correct | Next instruction correct | False off-route | p vs Ours |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Proximity (strongest beacon) | 4.97 | 3.83 | 9.32 | 91.2% | 75.9% | 7.7% | <0.001 |
| Weighted centroid | 3.65 | 2.67 | 7.41 | 89.4% | 78.4% | 2.9% | <0.001 |
| Trilateration (least squares) | 12.04 | 8.12 | 31.01 | 76.8% | 58.9% | 24.1% | <0.001 |
| Trilateration + Kalman filter | 9.71 | 6.66 | 26.72 | 79.9% | 64.5% | 17.3% | <0.001 |
| Fingerprinting kNN (off-peak survey) | 11.15 | 2.93 | 41.08 | 99.3% | 69.1% | 21.6% | <0.001 |
| Free-space particle filter | 11.19 | 5.88 | 36.35 | 99.5% | 73.4% | 19.6% | <0.001 |
| Graph particle filter (static model) | 10.40 | 4.78 | 32.79 | 99.2% | 76.0% | 17.5% | <0.001 |
| Trilateration + KF **+ kiosk calibration** | 4.74 | 3.29 | 11.56 | 86.2% | 74.7% | 5.3% | <0.001 |
| **Ours** (graph PF + kiosk hand-off + kiosk calibration) | 2.46 | 1.85 | 5.54 | 100.0% | 89.6% | 0.9% | — |
| Oracle channel (upper bound, not deployable) | 0.93 | 0.84 | 1.96 | 100.0% | 95.9% | 0.0% | <0.001 |

### Peak scenario in detail

| Method | Mean (m) | Median | P90 | Floor correct | Next instruction correct | False off-route | p vs Ours |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Proximity (strongest beacon) | 5.15 | 4.05 | 9.46 | 92.1% | 77.3% | 6.5% | <0.001 |
| Weighted centroid | 3.79 | 2.74 | 7.51 | 90.5% | 79.7% | 2.5% | <0.001 |
| Trilateration (least squares) | 11.54 | 5.94 | 27.10 | 76.5% | 60.8% | 22.1% | <0.001 |
| Trilateration + Kalman filter | 9.28 | 5.18 | 21.08 | 80.8% | 65.6% | 15.6% | <0.001 |
| Fingerprinting kNN (off-peak survey) | 7.97 | 1.88 | 21.72 | 99.6% | 79.6% | 13.6% | <0.001 |
| Free-space particle filter | 9.69 | 3.76 | 27.31 | 98.9% | 75.2% | 15.7% | <0.001 |
| Graph particle filter (static model) | 8.47 | 3.03 | 21.84 | 99.5% | 80.2% | 13.1% | <0.001 |
| Trilateration + KF **+ kiosk calibration** | 4.70 | 3.12 | 10.86 | 87.4% | 77.2% | 4.4% | <0.001 |
| **Ours** (graph PF + kiosk hand-off + kiosk calibration) | 2.30 | 1.73 | 4.81 | 100.0% | 90.9% | 0.3% | — |
| Oracle channel (upper bound, not deployable) | 0.88 | 0.76 | 1.78 | 100.0% | 95.8% | 0.0% | <0.001 |

### Off-peak scenario in detail

| Method | Mean (m) | Median | P90 | Floor correct | Next instruction correct | False off-route | p vs Ours |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Proximity (strongest beacon) | 5.41 | 4.21 | 10.33 | 91.5% | 76.4% | 7.4% | <0.001 |
| Weighted centroid | 4.15 | 3.03 | 8.96 | 91.5% | 78.0% | 2.9% | <0.001 |
| Trilateration (least squares) | 9.51 | 5.83 | 24.19 | 76.9% | 62.2% | 18.6% | <0.001 |
| Trilateration + Kalman filter | 7.91 | 5.06 | 18.74 | 81.7% | 67.2% | 13.7% | <0.001 |
| Fingerprinting kNN (off-peak survey) | 3.61 | 1.29 | 6.11 | 99.9% | 83.6% | 4.6% | 0.154 |
| Free-space particle filter | 6.67 | 3.49 | 16.14 | 99.7% | 79.6% | 10.4% | <0.001 |
| Graph particle filter (static model) | 5.55 | 2.80 | 13.52 | 100.0% | 82.4% | 7.3% | <0.001 |
| Trilateration + KF **+ kiosk calibration** | 5.38 | 3.78 | 12.31 | 86.3% | 73.5% | 6.1% | <0.001 |
| **Ours** (graph PF + kiosk hand-off + kiosk calibration) | 2.61 | 1.92 | 5.64 | 99.9% | 90.3% | 0.9% | — |
| Oracle channel (upper bound, not deployable) | 0.65 | 0.56 | 1.33 | 100.0% | 96.6% | 0.0% | <0.001 |

## Table III. Ablation: Ours with one component removed (mean error, m)

| Variant | Off-peak | Peak | Surge | Δ surge vs Ours | p (surge) |
| --- | --- | --- | --- | --- | --- |
| **Ours** (graph PF + kiosk hand-off + kiosk calibration) | 2.61 | 2.30 | 2.46 | — | — |
| − live crowd estimate (commissioning offsets only) | 2.57 | 2.35 | 2.49 | +0.02 | 0.050 |
| − all kiosk calibration (static model) | 2.72 | 2.53 | 2.62 | +0.16 | 0.002 |
| − phone offset from hand-off | 5.37 | 7.23 | 9.06 | +6.60 | <0.001 |
| − anchored start at kiosk | 2.60 | 2.34 | 2.46 | +0.00 | 0.963 |
| − route prior | 2.66 | 2.37 | 2.54 | +0.08 | <0.001 |
| − graph constraint (free-space PF) | 2.89 | 2.51 | 2.61 | +0.14 | 0.032 |
| alt.: crowd estimate as mean correction | 2.58 | 2.56 | 2.67 | +0.20 | <0.001 |
| alt.: station-fitted path-loss exponent | 3.09 | 2.76 | 3.23 | +0.77 | <0.001 |

### Route prior when the passenger deviates (surge, mean error m)

| Method | Followed the route | Deviated (detour) |
| --- | --- | --- |
| **Ours** (graph PF + kiosk hand-off + kiosk calibration) | 2.29 | 2.86 |
| − route prior | 2.38 | 2.93 |
| Proximity (strongest beacon) | 5.05 | 4.78 |

Notes:
- Floor correct: share of seconds on a level (not on stairs) where the estimated floor (platform level vs foot-over-bridge) is right. Level-less methods get the floor of the nearest walkway.
- Next instruction correct: share of on-route seconds where the instruction the app would show (from the estimate) equals the one for the true position.
- False off-route: share of on-route seconds where the estimate is > 8 m from the route (the app would wrongly announce "you left the route").
- The oracle knows the true mean channel (crowd, shadowing, all offsets); it shows how much error is left from noise alone.
