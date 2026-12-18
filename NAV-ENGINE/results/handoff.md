# Kiosk hand-off

Scenario peak; seeds 101, 102 × 12 journeys starting at a kiosk (5 s at the kiosk, then walking). Phone offsets drawn from N(0, 4 dB).
Scored from the moment navigation starts (including the seconds at the kiosk). Convergence = seconds until the error stays below 5 m for 5 s (120 s if never).

## Table V-A. Start of navigation

| Start | Median convergence (s) | Converged within 10 s | Mean error first 20 s (m) | Mean error whole journey (m) |
| --- | --- | --- | --- | --- |
| **Kiosk hand-off (Ours)**: anchored start + phone offset | 0 | 100.0% | 1.97 | 2.08 |
| anchored start, no phone offset | 0 | 100.0% | 2.84 | 5.91 |
| phone offset, no anchored start | 0 | 100.0% | 2.47 | 2.14 |
| phone-only start (no anchor, no phone offset) | 2 | 79.2% | 5.76 | 6.62 |

Phone offset estimated at the kiosk: error (estimate − true) mean -4.92 dB, median |error| 4.50 dB, 90th percentile |error| 8.22 dB.
(beta is an effective offset: it also absorbs the difference between the assumed and true path-loss exponent.)

## Table V-B. Mean error (m) vs the phone's receiver offset

| Phone offset (dB) | Without hand-off offset | With hand-off offset (Ours) |
| --- | --- | --- |
| -10 | 26.95 | 2.95 |
| -5 | 18.23 | 2.65 |
| 0 | 4.50 | 2.30 |
| 5 | 2.53 | 2.49 |
| 10 | 2.57 | 2.61 |
