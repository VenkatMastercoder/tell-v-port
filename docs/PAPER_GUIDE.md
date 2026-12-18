# Writing the Tell-V-Port IEEE paper

Written 18 December 2026. Every number below comes from a file in `NAV-ENGINE/results/` produced by the
scripts in `NAV-ENGINE/experiments/` (test seeds 101–103, run once after all design choices were fixed on
development seeds 201+). If you rerun anything, copy the new numbers from the result files, not from here.

Rows marked **NOT RUN YET** need real hardware (BLE beacons, a phone, a kiosk receiver) and must be
recorded (see `DATA_COLLECTION.md`) before any sentence about them is written.

A complete LaTeX draft with these numbers is in `docs/paper/tellvport_ieee.tex` (compiled:
`docs/paper/tellvport_ieee.pdf`). This guide explains what it says and why, and what to change.

---

## 1. The paper in one paragraph

Railway stations are hard to navigate: several platforms, foot-over-bridges on a second level, and crowds
that come in waves with every train. BLE beacons are cheap, but phone-based BLE positioning has two known
weaknesses that are at their worst in a station: every phone model reports RSSI with a different offset,
and human bodies absorb 2.4 GHz signals, so the radio map changes with the crowd. Stations already have
information kiosks at fixed, known positions. We turn the kiosks into **BLE reference receivers**: they
listen to the same beacons as the phones, so (1) at commissioning they calibrate each beacon's offset,
(2) during operation the drop of each kiosk–beacon link below its empty-station baseline is a live
measurement of crowd attenuation, which we turn into a **crowd density map** by radio tomography over the
walkway graph, and (3) when a passenger moves from the kiosk screen to the phone (**QR hand-off**), the
phone's own RSSI offset is estimated in a few seconds against the kiosk's calibrated model, and tracking
starts at a known position. Phones then run a **particle filter constrained to the multi-level walkway graph**
with a prior along the planned route, and the routing engine uses the crowd map to choose between
foot-over-bridges and to warn about missed trains. All of it runs on data the admin panel already
draws (GeoJSON walkways + facilities).

> **Core claim (simulation only):** in a simulated 5-platform station with two foot-over-bridges and three
> crowd scenarios, the combined system localizes passengers with a mean error of 2.3–2.6 m (best baseline
> 3.7–4.2 m), picks the correct next instruction 90–91% of the time (best baseline 78–80%), and kiosk-estimated
> crowd-aware routing lets 65.6% of passengers catch their train against 53.9% with shortest-path routing.
> The hand-off phone offset is the component that matters most for localization; the kiosk crowd estimate
> matters mainly for routing.

### What not to claim

- **Not field results.** Everything is simulation until Table F-I (`results/field.md`) exists. Say
  "in simulation" in the abstract and in every results paragraph. The station is synthetic (designed after a
  typical Indian 5-platform station), not a survey of a real station.
- **Not that reference receivers are new.** LANDMARC [3] and LEASE [4] used fixed reference tags or
  "stationary emitters/sniffers" for RF calibration in the early 2000s. Our contribution is using **existing
  station kiosks** as references, combining it with the **kiosk-to-phone hand-off** for device offset and
  start position, and using the reference links for **crowd sensing that drives routing**.
- **Not that radio tomographic imaging is new.** It is Wilson & Patwari [5]. We adapt it to sparse
  kiosk–beacon links on a walkway graph, with censored (lost) links as one-sided constraints.
- **Not that the crowd estimate makes localization much better.** Table III: removing the live crowd
  estimate costs only +0.02 m (p = 0.050) in surge; removing all kiosk calibration +0.16 m (p = 0.002).
  The honest statement: kiosk calibration gives a small, significant localization gain; the crowd estimate's
  value is in routing (Table VI).
- **Not "the anchored start helps".** Removing it changed nothing (p = 0.963, Table III) because the
  hand-off offset already makes the filter converge within a second (Table V-A). Report it as a negative
  result.
- **Not that crowd-aware routing helps wheelchair users in this layout.** In accessible mode the route
  never changed (only bridge A has lifts). The value there is the realistic ETA and deadline warning.
- **Not that the baselines are weak strawmen.** The plain baselines use the textbook static model with no
  device offset correction, as deployed BLE apps do. For a fair "same corrections" comparison we report
  **Trilateration + KF + kiosk calibration** (4.7 m) and the ablation **Ours − all kiosk calibration**
  (hand-off offset only, 2.6 m). Say this explicitly.
- **Not real-time performance on phones.** Table VIII is a laptop CPU. Phones are expected to be several times
  slower; 600 particles still fit in a 1 s scan period, but measure on a phone before claiming it.
- **Not "first", "novel framework", "state-of-the-art".** Write "to our knowledge, prior BLE station
  navigation systems do not use the information kiosks as reference receivers" only after the literature
  search in §8.

---

## 2. Title and index terms

**Title (finalized by the team):** *Leveraging Bluetooth Low Energy (BLE) Beacons and Digital Kiosks for
Real-Time Indoor Passenger Navigation in Railway Stations*

The app is called Tell-V-Port; mention the name once (contributions or implementation), with the GitHub link
if the repository is made public.

**Index Terms:** indoor positioning, Bluetooth Low Energy, beacons, digital kiosks, particle filter, radio
tomographic imaging, crowd-aware routing, railway stations, accessibility.

---

## 3. Research questions and contributions

| RQ | Question | Evidence |
|---|---|---|
| RQ1 | How accurately does kiosk-assisted, graph-constrained BLE tracking localize passengers and pick the right instruction, compared with standard BLE methods, under increasing crowds? | Tables I, II |
| RQ2 | Which components matter: hand-off phone offset, kiosk calibration, live crowd estimate, graph constraint, route prior, anchored start? | Table III, Table V |
| RQ3 | Can a handful of kiosks, used as BLE receivers, estimate where the crowd is? | Table IV-A, Fig. 5 |
| RQ4 | Does routing on the kiosk-estimated crowd shorten journeys and help passengers catch trains? | Table VI |
| RQ5 | Where should beacons go, and how many are needed? | Table VII |

**Contributions (end of Section I):**

1. **Kiosks as BLE reference receivers.** A commissioning fit of per-beacon offsets from kiosk–beacon links,
   and a live estimate of crowd attenuation from the same links, including a **crowd tomography** that
   recovers walkway crowd density from sparse, partly censored links.
2. **Kiosk-to-phone hand-off.** A QR code on the kiosk route screen opens the phone app at a known position;
   the first seconds of scanning estimate the phone's receiver offset against the kiosk-calibrated model.
   This removes device heterogeneity without per-phone fingerprinting.
3. **Graph-constrained multi-level tracking with a route prior**, using the walkway graph the admin panel
   already draws, with a Student-t RSSI likelihood whose scale widens on crowd-attenuated links.
4. **Crowd-, accessibility- and deadline-aware routing** (Weidmann speed–density, stairs vs lifts,
   train departure check) with turn-by-turn instructions for kiosk and phone.
5. **A reproducible evaluation**: open simulator of a multi-level station with time-varying crowds,
   seven baselines, ablations, a development/test seed protocol, and a field-evaluation pipeline for real
   recordings. Plus the working system (admin panel, kiosk app, backend, mobile app).

---

## 4. Results tables

All experiments: `cd NAV-ENGINE && npm run exp:all` (≈ 12 min on an Apple M4). Error = horizontal distance
between the estimate, snapped to the nearest walkway, and the true position, every second while walking.
95% CIs are bootstrap over journeys; p-values are paired randomization tests on per-journey mean error.

### 4.1 Simulated station and scenarios (Section IV-A of the paper)

- Station: 5 platforms (PF1 side, PF2/3 and PF4/5 islands), main concourse, north concourse, two
  foot-over-bridges (FOB-A with stairs and lifts, FOB-B stairs only) at level 1; 77 graph nodes, 84 edges,
  24 places; **69 BLE beacons** (decision-point placement, ≤ 20 m spacing); **6 kiosks** (concourse, PF1,
  PF2/3, north concourse, one on each bridge). Figure: `NAV-ENGINE/figures/fig_station.pdf`.
- Radio ground truth (deliberately different from what the methods assume): path-loss exponent 2.2 (methods
  assume 2.0), floor loss 14 dB (12 assumed), correlated shadowing σ = 4 dB over 4 m, fast fading
  σ = 4 + 0.8ρ dB, per-beacon transmit spread 2.5 dB, body shadowing 5 dB when the phone's owner faces away,
  crowd attenuation κ = 0.3 dB per (person/m²·m) (estimator assumes 0.25), packet loss 10% + 4%/ρ,
  advertising 5 Hz, phone sensitivity −98 dBm, kiosk −100 dBm, kiosk antenna gain +4 ± 1 dB.
- Crowd: off-peak (0.15 persons/m², one small queue), peak (0.6 + queues and a busy bridge), surge (peak +
  a train-arrival wave every 5 min filling the island platform and bridge A up to ~3 persons/m²).
- Walkers: start at a kiosk (5 s hand-off dwell), follow the planned route at Weidmann speed for the local
  density; 25% take a detour (missed turn) and pauses/dwells happen. 60 journeys per scenario (3 seeds × 20).
- Phones: receiver offset drawn from N(0, 4 dB) per journey (Table V-B sweeps it explicitly).

### 4.2 Table I — mean localization error (m) [95% CI] (`results/localization.md`)

| Method | Off-peak | Peak | Surge |
|---|---|---|---|
| Proximity (strongest beacon) | 5.41 [5.2, 5.6] | 5.15 [4.9, 5.4] | 4.97 [4.8, 5.2] |
| Weighted centroid | 4.15 [3.9, 4.4] | 3.79 [3.6, 4.1] | 3.65 [3.5, 3.9] |
| Trilateration (least squares) | 9.51 [8.2, 10.9] | 11.54 [9.9, 13.3] | 12.04 [10.4, 13.8] |
| Trilateration + Kalman filter | 7.91 [6.9, 9.0] | 9.28 [8.1, 10.6] | 9.71 [8.5, 11.1] |
| Fingerprinting kNN (off-peak survey) | 3.61 [2.4, 5.1] | 7.97 [5.4, 11.1] | 11.15 [8.5, 14.0] |
| Free-space particle filter | 6.67 [5.2, 8.4] | 9.69 [7.8, 11.9] | 11.19 [9.1, 13.4] |
| Graph particle filter (static model) | 5.55 [4.3, 6.9] | 8.47 [6.6, 10.6] | 10.40 [8.4, 12.6] |
| Trilateration + KF + kiosk calibration | 5.38 [5.0, 5.8] | 4.70 [4.3, 5.1] | 4.74 [4.4, 5.1] |
| **Ours** | **2.61 [2.4, 2.9]** | **2.30 [2.1, 2.5]** | **2.46 [2.2, 2.7]** |
| Oracle channel (bound) | 0.65 | 0.88 | 0.93 |

All differences vs Ours p < 0.001 except fingerprinting off-peak (p = 0.154).

**What to write:** Ours is the most accurate in every scenario and is the only method whose error does not
grow with the crowd. Fingerprinting is competitive only when conditions match its off-peak survey
(3.6 m, not significantly different from Ours) and degrades to 11.2 m in surge: the radio map it memorized
no longer exists. Range-based methods (trilateration) are hurt most by the unknown device offset and crowd
loss. The calibrated trilateration row shows the kiosk corrections are method-agnostic (9.7 → 4.7 m in
surge), but a range-based estimator still cannot match a graph-constrained filter. Do not overstate the
"Graph PF (static)" gap: it is mostly the uncorrected phone offset (see Table III, "− phone offset").

### 4.3 Table II — guidance quality in the surge scenario

| Method | Median (m) | P90 (m) | Floor correct | Next instruction correct | False off-route |
|---|---|---|---|---|---|
| Proximity | 3.83 | 9.32 | 91.2% | 75.9% | 7.7% |
| Weighted centroid | 2.67 | 7.41 | 89.4% | 78.4% | 2.9% |
| Fingerprinting kNN | 2.93 | 41.08 | 99.3% | 69.1% | 21.6% |
| Graph PF (static) | 4.78 | 32.79 | 99.2% | 76.0% | 17.5% |
| Trilat. + KF + kiosk cal. | 3.29 | 11.56 | 86.2% | 74.7% | 5.3% |
| **Ours** | **1.85** | **5.54** | **100.0%** | **89.6%** | **0.9%** |
| Oracle | 0.84 | 1.96 | 100.0% | 95.9% | 0.0% |

"Next instruction correct": share of on-route seconds where the instruction shown from the estimate equals
the one for the true position. "False off-route": share of on-route seconds where the estimate is > 8 m from
the route (the app would wrongly say "you left the route").

**What to write:** passengers experience instructions, not metres. Ours shows the right next instruction 89.6%
of the time in surge vs ≤ 78.4% for any baseline, and false "off route" alarms drop from 2.9–21.6% to 0.9%.
Floor (platform level vs bridge) is always right for graph-based methods; point estimators confuse the bridge
with the platform below in ~10% of seconds.

### 4.4 Table III — ablation (surge, mean error m; `results/localization.md`)

| Variant | Mean | Δ vs Ours | p |
|---|---|---|---|
| **Ours** | 2.46 | — | — |
| − phone offset from hand-off | 9.06 | +6.60 | < 0.001 |
| alt.: station-fitted path-loss exponent | 3.23 | +0.77 | < 0.001 |
| alt.: crowd estimate as mean correction | 2.67 | +0.20 | < 0.001 |
| − all kiosk calibration (static model) | 2.62 | +0.16 | 0.002 |
| − graph constraint (free-space PF) | 2.61 | +0.14 | 0.032 |
| − route prior | 2.54 | +0.08 | < 0.001 |
| − live crowd estimate (commissioning only) | 2.49 | +0.02 | 0.050 |
| − anchored start at kiosk | 2.46 | +0.00 | 0.963 |

Figure: `fig_ablation.pdf`. Route prior when passengers deviate (surge): Ours 2.86 m on detours vs 2.93 m
without the prior, so the prior does not trap the filter on the planned route.

**What to write:** the hand-off phone offset is by far the most important component. Kiosk calibration and the
graph constraint give small but significant gains. Two design alternatives that look natural are **worse**:
fitting the path-loss exponent to the station (the fit is noisy and the error propagates), and subtracting the
estimated crowd loss from the expected RSSI (the estimate is spatially coarse). Using the crowd estimate only to
**widen the likelihood** on crowded links (trust them less) is what works; this choice was made on the
development seeds (`results/dev_variants.md`) and confirmed on the test seeds. The anchored start does not
matter once β is known. These negative results are worth a paragraph: they tell practitioners what *not*
to build.

### 4.5 Table IV — crowd estimation from kiosks (`results/calibration.md`)

IV-A. Estimated vs true density at walkway midpoints, every 10 s for 20 min, 6 kiosks:

| Scenario | Spearman ρ (all) | MAE (persons/m²) | Within 35 m of a kiosk: ρ, MAE | Farther: ρ, MAE |
|---|---|---|---|---|
| Peak | 0.55 | 0.26 | 0.77, 0.19 | 0.19, 0.34 |
| Surge | 0.62 | 0.36 | 0.81, 0.28 | 0.38, 0.47 |

Mean true / estimated density: peak 0.85 / 0.66, surge 1.02 / 0.77 (the estimator under-estimates by ~25%,
partly because it assumes κ = 0.25 while the truth is 0.3). Figure: `fig_crowd_timeseries.pdf` (the
estimate follows every train wave, lagging the peak by ~30 s and under-shooting it).

IV-B. Localization vs crowd attenuation strength κ (surge): Ours 3.11 / 2.79 / 2.69 / 2.90 m at
κ = 0 / 0.15 / 0.3 / 0.45; without kiosk calibration 3.27 / 2.87 / 2.85 / 3.08 m (p = 0.006, 0.200, 0.135,
0.073). Calibration helps consistently but only significantly at κ = 0, where the gain comes from the
commissioning offsets rather than the crowd.

IV-C. Number of kiosks used as references (surge): 0 → 2.85 m, 1 → 2.75, 2 → 2.71, 4 → 2.68, 6 → 2.69
(none significantly different from 6 with 10 journeys per seed).

**What to write:** six kiosks recover where the crowd is near them (ρ ≈ 0.8 within 35 m) but say little
far from any kiosk (ρ 0.2–0.4): crowd sensing coverage is limited by kiosk placement, and each level needs its
own kiosk (ground kiosks could not see the bridge deck at all; we added kiosks on both bridges). For
localization the number of reference kiosks barely matters; it matters for crowd sensing.

### 4.6 Table V — kiosk hand-off (`results/handoff.md`, peak, 24 journeys)

V-A. Start of navigation:

| Start | Median convergence (s) | Converged ≤ 10 s | Mean error first 20 s | Mean error whole journey |
|---|---|---|---|---|
| **Hand-off (anchor + phone offset)** | 0 | 100% | 1.97 m | 2.08 m |
| Anchor only | 0 | 100% | 2.84 m | 5.91 m |
| Phone offset only | 0 | 100% | 2.47 m | 2.14 m |
| Phone only (no anchor, no offset) | 2 | 79.2% | 5.76 m | 6.62 m |

The estimated β differs from the drawn phone offset by −4.9 dB on average (median |error| 4.5 dB): β is an
*effective* offset that also absorbs the gap between the assumed (2.0) and true (2.2) path-loss exponent at
kiosk distances, which is why it still works.

V-B. Mean error vs phone receiver offset: without β 26.95 / 18.23 / 4.50 / 2.53 / 2.57 m at −10 / −5 / 0 /
+5 / +10 dB; with β 2.95 / 2.65 / 2.30 / 2.49 / 2.61 m. Figure: `fig_handoff_offset.pdf`.

**What to write:** phones that hear beacons weaker than the model expects (negative offset) are lost without
the hand-off: the filter believes it is far from every beacon. Positive offsets are tolerated because the
graph and the negative-information term keep the filter on walkways. With the hand-off, accuracy is flat
across a 20 dB range of device offsets. This is the practical answer to device heterogeneity with zero
per-device survey.

### 4.7 Table VI — crowd-aware routing (`results/routing.md`, surge, 360 trips)

| Route choice | Mean time (s) | P90 (s) | Train caught |
|---|---|---|---|
| Shortest distance (static map) | 204 | 320 | 53.9% |
| **Crowd-aware, kiosk-estimated crowd** | **193** | **308** | **65.6%** |
| Crowd-aware, true crowd at departure (oracle snapshot) | 198 | 322 | 61.7% |

Ours chose a different route in 38.3% of trips, saving 27 s on average when it did; 18.6% of trips were
> 10% faster and 1.7% > 10% slower; paired p < 0.001. Accessible mode: 0 of 326 routes used stairs or
escalators; crowd-aware accessible routing never changed the route (only FOB-A has lifts).

**What to write:** the kiosk crowd estimate pays off in routing: 5% shorter mean journeys and +11.7 points of
trains caught in surge. The estimate even beat the oracle snapshot of the true crowd at departure, because the
crowd evolves during the walk and the estimate lags the train wave slightly (it sends people away from a bridge
that is about to fill). Do **not** claim the estimate is better than ground truth in general; it is one layout
and one wave pattern.

### 4.8 Table VII — beacon placement (`results/placement.md`, peak)

| Strategy | Spacing | Beacons | Uncovered decision points | Ours (m) | Next instr. | Weighted centroid (m) |
|---|---|---|---|---|---|---|
| Decision-point | 15 m | 78 | 0 | 2.22 | 92.1% | 3.03 |
| Decision-point | 20 m | 69 | 3 | 2.33 | 92.7% | 3.54 |
| Decision-point | 30 m | 48 | 5 | 2.55 | 91.4% | 4.99 |
| Uniform grid | 15 m | 140 | 0 | 2.57 | 92.5% | 4.03 |
| Uniform grid | 20 m | 78 | 15 | 2.65 | 89.5% | 4.46 |
| Uniform grid | 30 m | 41 | 22 | 3.87 | 90.0% | 7.73 |

**What to write:** placing beacons at junctions, stair/lift landings and kiosks first, then filling gaps,
beats a uniform grid with fewer beacons (48 decision-point beacons: 2.55 m; 78 grid beacons: 2.65 m). The
admin panel implements this as "suggested beacon spots". Figure: `fig_placement.pdf`.

### 4.9 Table VIII — computation (`results/latency.md`, Apple M4, Node 22, one thread)

Build graph from admin GeoJSON 0.29 ms; route query 0.022 ms; commissioning fit 0.41 ms; live calibration
update (one 10 s window, incl. tomography) 0.71 ms; particle filter 0.52 / 0.63 / 1.17 / 1.88 ms per 1 s update
for 150 / 300 / 600 / 1000 particles, with the same accuracy (2.99–3.05 m) — 150 particles would do on a
slow phone.

### 4.10 Table F-I — field evaluation — **NOT RUN YET**

Pipeline ready: `npx tsx experiments/field_eval.ts --dir field/<session>`; protocol in `DATA_COLLECTION.md`.
Minimum for a credible paper: one real corridor or campus building (stairs between two floors), 8–12 beacons,
1 laptop/ESP32 "kiosk" receiver, 2 phone models, 10+ walks per phone. Even a small field test turns "simulation
only" into "simulation + pilot validation", which reviewers weigh heavily. If it cannot be done, the
limitations paragraph must say so plainly.

---

## 5. Section-by-section outline (IEEE conference, 6 pages)

1. **Introduction** (¾ page). Problem: station navigation, crowds, multi-level, accessibility; existing kiosks
   are static maps. Why BLE in stations is hard (device offset, body attenuation, multi-level). Idea in two
   sentences. Contributions list (§3). One sentence on results with "in simulation".
2. **Related work** (½–¾ page). (a) BLE/RF indoor positioning surveys [1], [2], [6]; fingerprinting [7], [8];
   its sensitivity to environment and devices [9], [10]. (b) Reference receivers/tags: LANDMARC [3],
   LEASE [4]. (c) Device-free sensing: RTI [5], occupancy from RSS [11]. (d) Map-constrained filtering [12],
   particle filters [13]. (e) Pedestrian flow and crowd-aware routing [14], [15]. (f) Station/transit
   navigation apps (to be searched, §8). End with the gap: no system uses station kiosks as references,
   for device offset and crowd sensing at once.
3. **System overview** (½ page). Fig. 1 architecture: admin panel (draws walkways, facilities, kiosks,
   beacons) → backend (graph, routing, kiosk calibration, crowd map) → kiosk app (route, QR) → phone app
   (BLE scan, tracking). One shared engine (nav-engine) everywhere.
4. **Method** (1½ pages). A. Walkway graph from GeoJSON (levels, vertical connectors, snapping).
   B. Radio model (Eq. 1). C. Commissioning (Eq. 2). D. Live crowd attenuation and tomography (Eq. 3–4).
   E. Hand-off offset (Eq. 5). F. Graph particle filter (motion, route prior, likelihood Eq. 6).
   G. Routing (Weidmann, stairs/lifts, deadline) and instructions. H. Placement heuristic.
5. **Evaluation setup** (½ page). §4.1. Baselines. Metrics. Dev/test seed protocol.
6. **Results** (1½ pages). Tables I–VII (merge or move II/VII to text if space), Figs. CDF, ablation,
   hand-off, crowd time series, routing.
7. **Discussion and limitations** (⅓ page). Simulation only; synthetic station; κ, crowd model and walker
   model are assumptions; kiosk coverage limits crowd sensing; privacy (phones only listen; kiosks see only
   beacons, not people); iOS background scanning limits; battery not measured.
8. **Conclusion** (¼ page) + future work: field pilot, crowd sensing from phones too, PDR fusion.

---

## 6. Equations (copy into Section IV; symbols match the code)

1. Expected RSSI of beacon b at position x on level ℓ:
   `r̂_b(x) = P_b + δ_b + β − 10 n log10 d_b(x) − L_f |ℓ − ℓ_b|`, n = 2, L_f = 12 dB, d is 3-D distance with
   phone height 1.2 m and beacon height h_b.
2. Commissioning (empty station): `r_kb = P_b + δ_b + g_k − 10 n log10 d_kb − L_f Δℓ + ε`, solved jointly for
   {δ_b}, {g_k} (and n, used only as a diagnostic) by ridge least squares, λ = 4, on links ≤ 50 m.
   Baselines `B_kb` are stored for all heard pairs.
3. Live excess loss of link (k,b): `y_kb = B_kb − r_kb ≥ 0`. If the beacon is not heard or < 60% of expected
   packets arrive, `y_kb ≥ B_kb − S_k` (censored, S_k = −97 dBm sensitivity).
4. Tomography: `y_kb = κ Σ_c W_kb,c ρ_c`, W = length of the link over walkway cell c (≤ 10 m cells,
   7 m corridor); `min_ρ≥0 Σ_l (y_l − κ W_l ρ)² + λ_s Σ_{c~c'} (ρ_c − ρ_c')² + λ_0 ‖ρ‖²`, censored rows
   penalized only when the prediction is below the bound; projected gradient, 150 iterations.
   Per-beacon attenuation rate `α_b = Σ y d / (Σ d² + ridge)` (dB/m), smoothed over time (gain 0.6).
5. Hand-off: `β = median_{b: r̂_b > −92} (r_b − r̂_b(x_kiosk) |_{β=0})` over the first 4–5 s.
6. Likelihood: `log p(r | x) = τ Σ_b [ log t_ν(r_b − r̂_b(x); σ_b) − log(σ_b/σ) ] + negative information`,
   `σ_b = sqrt(σ² + (α_b d_b)²)`, σ = 6 dB, ν = 4, τ = 0.6; a strongly predicted but unheard beacon
   (r̂ > −80 dBm) adds `max(−4, (−80 − r̂)/4)`.
7. Motion: particles (edge, offset, direction, speed); Ornstein–Uhlenbeck speed (mean 1.2 m/s, time constant
   5 s); stairs at 0.55× speed; random turn-around 2%/s; at junctions follow the planned route with
   probability 0.8, else a uniform branch; 2% of particles re-injected near the strongest beacon; 600
   particles; systematic resampling.
8. Routing cost: walkway `ℓ_e / v(ρ_e)`, `v(ρ) = 1.34 (1 − exp(−1.913 (1/ρ − 1/5.4)))` (Weidmann);
   stairs `ℓ/(0.5 v) + 4 s`; lift `30 (1 + ρ) + 12 s`; accessible mode removes stairs/escalators.

---

## 7. Submission checklist

- [ ] Field pilot (Table F-I) recorded and evaluated, or a clear "simulation only" limitation.
- [ ] Every number in the paper matches `NAV-ENGINE/results/*.md` (rerun `npm run exp:all` and
      `npm run figures` if any code changes).
- [ ] Abstract and conclusion say "in simulation".
- [ ] Related work search done (§8) and every reference checked in IEEE Xplore / Google Scholar.
- [ ] Authors, affiliations, emails filled in (`docs/paper/tellvport_ieee.tex`).
- [ ] Figures readable in grayscale (markers/hatching are already there) and at column width.
- [ ] Repository link (if public) checked; no secrets (`.env`, database URL) in it.
- [ ] Page limit of the target conference (usually 6 pages + 1–2 for references); move Table VII or
      Table II to text if needed.
- [ ] Plagiarism / similarity check; write the text yourselves from this guide.
- [ ] **AI-assistance disclosure** as the conference requires (code and documents were developed with an AI
      assistant; the IEEE policy asks for disclosure in the acknowledgments).
- [ ] Copyright form (IEEE eCF) after acceptance.

---

## 8. References (verify every entry before use)

These are well-known works; titles, venues and years are given as I know them and **must be checked**.
Add 3–6 recent (2022–2026) papers on BLE navigation in transit stations or large public buildings from
IEEE Xplore (search: "BLE beacon indoor navigation railway station", "BLE positioning crowd density",
"device heterogeneity RSSI calibration BLE", "radio tomographic imaging crowd").

1. F. Zafari, A. Gkelias, K. K. Leung, "A survey of indoor localization systems and technologies," *IEEE
   Commun. Surveys Tuts.*, vol. 21, no. 3, pp. 2568–2599, 2019.
2. P. Davidson, R. Piché, "A survey of selected indoor positioning methods for smartphones," *IEEE Commun.
   Surveys Tuts.*, vol. 19, no. 2, pp. 1347–1370, 2017.
3. L. M. Ni, Y. Liu, Y. C. Lau, A. P. Patil, "LANDMARC: Indoor location sensing using active RFID," *Wireless
   Networks*, vol. 10, no. 6, pp. 701–710, 2004 (also PerCom 2003).
4. P. Krishnan, A. S. Krishnakumar, W.-H. Ju, C. Mallows, S. Ganu, "A system for LEASE: Location estimation
   assisted by stationary emitters for indoor RF wireless networks," *Proc. IEEE INFOCOM*, 2004.
5. J. Wilson, N. Patwari, "Radio tomographic imaging with wireless networks," *IEEE Trans. Mobile Comput.*,
   vol. 9, no. 5, pp. 621–632, 2010.
6. R. Faragher, R. Harle, "Location fingerprinting with Bluetooth Low Energy beacons," *IEEE J. Sel. Areas
   Commun.*, vol. 33, no. 11, pp. 2418–2428, 2015.
7. P. Bahl, V. N. Padmanabhan, "RADAR: An in-building RF-based user location and tracking system," *Proc.
   IEEE INFOCOM*, 2000.
8. M. Youssef, A. Agrawala, "The Horus WLAN location determination system," *Proc. ACM MobiSys*, 2005.
9. K. Kaemarungsi, P. Krishnamurthy, "Properties of indoor received signal strength for WLAN location
   fingerprinting," *Proc. MobiQuitous*, 2004 (human body effect on RSS).
10. A. Haeberlen et al., "Practical robust localization over large-scale 802.11 wireless networks," *Proc.
    ACM MobiCom*, 2004 (device calibration).
11. S. Depatla, A. Muralidharan, Y. Mostofi, "Occupancy estimation using only WiFi power measurements,"
    *IEEE J. Sel. Areas Commun.*, vol. 33, no. 7, pp. 1381–1393, 2015.
12. O. Woodman, R. Harle, "Pedestrian localisation for indoor environments," *Proc. ACM UbiComp*, 2008.
13. M. S. Arulampalam, S. Maskell, N. Gordon, T. Clapp, "A tutorial on particle filters for online
    nonlinear/non-Gaussian Bayesian tracking," *IEEE Trans. Signal Process.*, vol. 50, no. 2, pp. 174–188, 2002.
14. U. Weidmann, "Transporttechnik der Fussgänger," Schriftenreihe des IVT Nr. 90, ETH Zürich, 1993.
15. J. J. Fruin, *Pedestrian Planning and Design*. New York: Metropolitan Association of Urban Designers and
    Environmental Planners, 1971.
16. E. W. Dijkstra, "A note on two problems in connexion with graphs," *Numerische Mathematik*, vol. 1,
    pp. 269–271, 1959.

---

## 9. Timeline (suggested)

| Week | Work |
|---|---|
| 1 | Read this guide and the LaTeX draft; run the system and experiments (`SETUP_AND_RUN.md`); literature search (§8). |
| 2 | Order/borrow beacons (or ESP32s), set up a corridor pilot, record per `DATA_COLLECTION.md`. |
| 3 | Run `field_eval.ts`; add Table F-I and a paragraph; rewrite the abstract with the field number. |
| 4 | Rewrite every section in your own words; internal review against §1 "What not to claim"; submit. |
