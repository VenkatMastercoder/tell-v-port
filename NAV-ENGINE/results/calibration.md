# Kiosk-referenced calibration

Seeds 101, 102; 10 journeys per seed for B and C (surge scenario).

## Table IV-A. Crowd estimation from 6 kiosks (link tomography) (estimated vs true density at walkway midpoints, every 10 s for 20 min)

| Scenario | Spearman ρ (all) | MAE (persons/m²) | Mean true / estimated | Within 35 m of a kiosk: ρ, MAE | Farther: ρ, MAE |
| --- | --- | --- | --- | --- | --- |
| peak | 0.55 | 0.26 | 0.85 / 0.66 | 0.77, 0.19 (n=7502) | 0.19, 0.34 (n=5566) |
| surge | 0.62 | 0.36 | 1.02 / 0.77 | 0.81, 0.28 (n=7502) | 0.38, 0.47 (n=5566) |

## Table IV-B. Mean error (m) vs strength of crowd attenuation kappa (dB per person/m² per metre), surge

| kappa | Proximity | Weighted centroid | Ours w/o kiosk calibration | Ours, commissioning only | **Ours** | p (Ours vs w/o calibration) |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 5.81 | 4.72 | 3.27 | 3.12 | 3.11 | 0.006 |
| 0.15 | 5.29 | 3.96 | 2.87 | 2.78 | 2.79 | 0.200 |
| 0.3 | 4.98 | 3.64 | 2.85 | 2.69 | 2.69 | 0.135 |
| 0.45 | 4.79 | 3.58 | 3.08 | 3.01 | 2.90 | 0.073 |

## Table IV-C. Number of kiosks used as reference receivers (surge, Ours)

| Reference kiosks | Mean error (m) | p vs 6 kiosks |
| --- | --- | --- |
| 0 (no reference kiosks) | 2.85 | 0.135 |
| 1 (concourse) | 2.75 | 0.597 |
| 2 (concourse, PF2/3) | 2.71 | 0.747 |
| 4 (ground level only) | 2.68 | 0.691 |
| 6 (all, incl. one per bridge) | 2.69 | — |

Notes: the simulator's true kappa is 0.3; the estimator assumes 0.25 to convert attenuation into density (mismatch on purpose).
With 0 reference kiosks the hand-off (anchored start and phone offset at the kiosk) still works; only the radio corrections are missing.
