# Development run: how to use the kiosk calibration (DEV seeds 201, 202, 12 journeys each)

Mean localization error (m) of Ours with different calibration variants. p = paired test vs "static model + hand-off beta", pooled over scenarios.
These seeds are not used for the reported results.

| Variant | Off-peak | Peak | Surge | Mean | p vs static+beta |
| --- | --- | --- | --- | --- | --- |
| static model + hand-off beta | 2.35 | 2.48 | 2.47 | 2.44 | — |
| commissioning (n, delta) + beta | 2.34 | 2.43 | 2.33 | 2.37 | 0.115 |
| commissioning (delta only, n = 2) + beta | 2.21 | 2.45 | 2.43 | 2.36 | 0.021 |
| full, alpha as mean correction | 2.34 | 2.42 | 2.83 | 2.53 | 0.414 |
| full, alpha half mean + sigma | 2.34 | 2.36 | 2.39 | 2.36 | 0.245 |
| full, alpha widens sigma | 2.35 | 2.33 | 2.30 | 2.33 | 0.010 |
| full, alpha widens sigma, n = 2 (chosen) | 2.17 | 2.38 | 2.38 | 2.31 | 0.001 |
