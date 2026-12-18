# Field data collection (pilot validation)

Goal: one small real-world recording that `NAV-ENGINE/experiments/field_eval.ts` can score, so the paper
can say "validated in a pilot deployment" and not only "in simulation". A college building with two floors
and a staircase is enough; a real station is better but needs permission from the station manager / RPF.

## 1. Equipment (≈ ₹6,000–10,000)

| Item | Qty | Notes |
|---|---|---|
| BLE beacons (iBeacon or Eddystone-UID, adjustable Tx) **or** ESP32 dev boards running an iBeacon sketch | 10–15 | ESP32 boards (~₹400 each) work as beacons and are cheaper than commercial beacons; power them from USB power banks |
| ESP32 as the "kiosk" receiver (prints `{"beaconId":..,"rssi":..}` per advertisement on serial) + laptop | 1–2 | One per floor, at the place a kiosk would be, antenna at ~1.6 m |
| Android phones of **different** models | 2+ | Device offset is a key result; two models is the minimum |
| Measuring tape (30 m), masking tape, marker | 1 | To mark checkpoints |

Set all beacons to the same advertising interval (100–200 ms, i.e. 5–10 Hz) and the same Tx power. Write each
beacon's ID on it. iBeacon IDs become `major-minor` (e.g. `1-12`), Eddystone-UID IDs the 12-hex-char
instance, ESP32 sketches can simply advertise a name like `B12` (see `Tell-V-Port/package/app/ble/beaconParser.ts`).

## 2. Map the site (admin panel)

1. Draw the walkways of both floors (level 0 and 1) and the staircase (pathType *Staircase*, level 0 → 1,
   drawn from the bottom to the top).
2. Place beacons with the panel's **Show suggested beacon spots** (junctions, stair landings, kiosk, then
   ≤ 20 m gaps). Mount them at 2.5–3 m, enter the mount height and the beacon ID.
3. Place the kiosk receiver(s) as "Information Kiosk", ID `K1` (and `K2` on the other floor).
4. Mark **checkpoints** on the floor with tape at every turn, junction, stair top and bottom, and every
   10–15 m on straight corridors. Add each as a facility (type *Information Desk* is fine, name `CP03` …) so
   its coordinates are in the map. Measure the real positions with the tape and correct the drawing if needed:
   checkpoint positions are the ground truth, so ±0.5 m matters.
5. "Export Data" → save as `field/<session>/map.geojson`.

## 3. Commissioning recording (empty building)

With nobody around (evening/morning), run the kiosk agent logging to a file for 10 minutes:

```bash
cat /dev/ttyUSB0 | tee field/<session>/kiosk_raw.jsonl | npx tsx tools/kiosk-agent.ts --kiosk K1 --stdin --commission --api http://localhost:8001
```

Then convert to `kiosk.csv` rows with `commissioning = 1` (columns: `kiosk_id,t,beacon_id,rssi,count,commissioning`;
one row per 10 s window per beacon with the mean RSSI and the packet count). Keep the kiosk agent running
(without `--commission`) during the walks and record those rows with `commissioning = 0`.

## 4. Walks

For each walk:
1. Stand at the kiosk receiver with the phone in hand for **5 s** (hand-off), then walk to the destination
   at normal speed, phone held in front, following the route the kiosk screen shows.
2. A second person walks behind with a logger (a stopwatch app with lap times is enough, or the phone's own
   logger) and records the time when the walker passes **each checkpoint**.
3. Do 10+ walks per phone model: half on routes with stairs; repeat a few with 5–10 people standing in the
   corridor (a "crowd" condition) if you can arrange it — that is the condition the paper is about.
4. Vary: phone in hand vs in pocket (2–3 walks) for the discussion.

Phone recording: any BLE scanner app that exports CSV with timestamp, ID and RSSI works (e.g. nRF Connect
logging), or log from the Tell-V-Port app in debug mode. Use the **phone's clock** and synchronize the logger
person's clock with it (start both by clapping on camera, or use the same phone for laps).

## 5. Files (`field/<session>/`)

| File | Columns |
|---|---|
| `map.geojson` | admin export (walkways, beacons with IDs, kiosks `K1`…, checkpoints) |
| `meta.csv` | `walk_id,kiosk_id,destination,phone` (destination = facility id or name) |
| `phone.csv` | `walk_id,t,beacon_id,rssi` (t in seconds, phone clock) |
| `truth.csv` | `walk_id,t,checkpoint` with checkpoint names from the map (or `walk_id,t,lng,lat,level`); one row per checkpoint passage; first row = standing at the kiosk (use the kiosk's name) |
| `kiosk.csv` | `kiosk_id,t,beacon_id,rssi,count,commissioning` (optional; without it only the hand-off is evaluated) |

Check the format against a generated example:
`npx tsx experiments/field_eval.ts --make-sample field/sample` (simulated; never report it).

## 6. Evaluate

```bash
cd NAV-ENGINE
npx tsx experiments/field_eval.ts --dir field/<session>      # -> results/field.md, results/field.json
```

It reports Table F-I (proximity, weighted centroid, static graph PF, Ours without kiosk calibration, Ours)
with CIs, instruction accuracy and the per-walk phone offsets.

## 7. Ethics and permissions

- Beacons broadcast only an ID; phones only listen; no personal data is collected. Walkers are team members.
- In a real station, get written permission and do not obstruct passengers; do not record faces.
- Report the site honestly in the paper (e.g. "a two-floor academic building corridor, 120 m of walkways").
