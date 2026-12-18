# Presentation guide (project review / viva / conference talk)

12–15 slides, 12–15 minutes. Figures are in `NAV-ENGINE/figures/` (PNG for slides). Numbers are from
`NAV-ENGINE/results/` and are **simulation** results; say so on the results slides.

## Slide plan

| # | Slide | Content | Say |
|---|---|---|---|
| 1 | Title | Title, team, guide, college | — |
| 2 | Problem | Photo of a crowded Indian station; 5 platforms, foot-over-bridges, crowds in waves | "Static maps don't tell you which bridge is jammed or where you are." |
| 3 | Why BLE is hard here | 3 icons: different phones read different RSSI (±10 dB); bodies absorb 2.4 GHz; two levels | The two problems a station makes worst: device offset and crowds. |
| 4 | Key idea | Kiosks already exist at known positions → make them BLE receivers | "The kiosk hears the same beacons as your phone. It knows where it is, so it knows what it *should* hear." |
| 5 | Architecture | Admin → backend → kiosk → phone (draw as boxes; one shared nav-engine) | Everything uses the map the admin already draws. |
| 6 | Kiosk calibration + crowd tomography | Diagram: kiosk–beacon links crossing a crowd; Eq.: excess loss = κ × crowd along link | Weaker link than at night = people in between. Many links → a crowd map. |
| 7 | Hand-off | Kiosk screen with QR → phone; 5 s next to the kiosk gives the phone's offset | Solves device heterogeneity without any survey. |
| 8 | Tracking on the walkway graph | Particles on corridors and stairs, route prior | Can't be inside a wall or on the tracks; knows bridge vs platform. |
| 9 | Crowd-aware, accessible routing | Two routes to Platform 5 (bridge A crowded → bridge B); step-free → lift | Weidmann walking speed vs density; deadline warning. |
| 10 | Setup | `fig_station.png`; 69 beacons, 6 kiosks, 3 crowd scenarios, 7 baselines, test seeds run once | Synthetic station, realistic radio (shadowing, body loss, packet loss). |
| 11 | Result: accuracy | `fig_error_by_scenario.png` / `fig_cdf_surge.png` | 2.3–2.6 m vs best baseline 3.7–4.2 m; ours doesn't degrade with crowds; fingerprinting collapses (3.6 → 11.2 m). |
| 12 | Result: what matters | `fig_ablation.png` + `fig_handoff_offset.png` | Hand-off offset is the big win; calibration small but significant; two "obvious" designs were worse. |
| 13 | Result: routing | `fig_routing.png` + `fig_crowd_timeseries.png` | 65.6% vs 53.9% trains caught; kiosks track each train wave. |
| 14 | Demo | Live (see `SETUP_AND_RUN.md` §7) or `npm run exp:demo` recording | — |
| 15 | Limitations & next steps | Simulation only; synthetic station; pilot plan (`DATA_COLLECTION.md`) | Be first to say it. |

## Questions to prepare

- **"Is it just simulation?"** Yes so far; the simulator deliberately uses a different path-loss exponent, floor
  loss and crowd constant than the methods assume, plus correlated shadowing, body loss and packet loss. The
  field pipeline and protocol are ready; [pilot status].
- **"Isn't this LANDMARC?"** LANDMARC uses reference tags to localize by similarity. We use existing kiosks
  (no extra infrastructure) for three things at once: beacon calibration, crowd sensing for routing, and
  the phone hand-off. The ablation shows which of these matter.
- **"Why not fingerprinting?"** It needs a survey and works when nothing changes (3.6 m off-peak, not
  significantly worse than ours) but fails when crowds change the radio map (11.2 m in surge).
- **"Why did the crowd estimate barely help localization?"** The particle filter on the graph is already robust
  to moderate bias; the crowd map's value is routing (+11.7 points trains caught). Using it as a mean correction
  even hurt (spatially coarse).
- **"Privacy?"** Beacons only broadcast; phones only listen; kiosks hear beacons, not phones. No passenger data
  leaves the phone except the route request.
- **"iPhone?"** iOS restricts background BLE scanning and only reports iBeacons through Core Location; the
  navigation screen works in the foreground. Not tested on iOS.
- **"Battery?"** Not measured; BLE scanning at 1 Hz windows for a few minutes per journey.
- **"What if a kiosk is offline?"** Table IV-C: with 0 reference kiosks, localization degrades only slightly
  (2.85 vs 2.69 m); crowd sensing near that kiosk is lost.
- **"How many beacons?"** 48–69 for 5 platforms with decision-point placement (Table VII); a uniform grid needs
  more for worse accuracy.
