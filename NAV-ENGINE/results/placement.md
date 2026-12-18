# Beacon placement (peak scenario)

Seeds 101, 102 × 10 journeys per layout. "Decision points" = junctions, stair/lift landings and kiosks; uncovered = no beacon within 8 m on the same level.

## Table VII. Placement strategy vs accuracy

| Strategy | Spacing (m) | Beacons | Uncovered decision points | Ours: mean error (m) | Ours: next instruction correct | Ours: floor correct | Weighted centroid: mean error (m) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Decision-point | 15 | 78 | 0 | 2.22 | 92.1% | 100.0% | 3.03 |
| Decision-point | 20 | 69 | 3 | 2.33 | 92.7% | 100.0% | 3.54 |
| Decision-point | 30 | 48 | 5 | 2.55 | 91.4% | 100.0% | 4.99 |
| Uniform grid | 15 | 140 | 0 | 2.57 | 92.5% | 99.9% | 4.03 |
| Uniform grid | 20 | 78 | 15 | 2.65 | 89.5% | 99.2% | 4.46 |
| Uniform grid | 30 | 41 | 22 | 3.87 | 90.0% | 100.0% | 7.73 |
