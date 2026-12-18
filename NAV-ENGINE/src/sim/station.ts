/**
 * Synthetic, georeferenced station used by the simulator, the demo and as the default map.
 *
 * It is modelled on a typical mid-size Indian Railways station (it is NOT a survey of a real one):
 * a booking concourse on the south side, Platform 1 next to it, two island platforms (2/3 and 4/5)
 * across the tracks, a north concourse with a second exit, and two foot-over-bridges (FOB-A with
 * lifts at every landing, FOB-B with stairs only). The bridges pass directly above the platforms,
 * which is what makes 2D BLE positioning ambiguous in stations.
 *
 * Coordinates are written in metres (x east, y north) and converted to WGS-84 around ORIGIN, so the
 * same GeoJSON works in the admin panel, kiosk and phone maps.
 */
import { LocalFrame } from "../geo";
import type { GeoJSONCollection } from "../graph";

export const STATION_ORIGIN = { lat: 16.654, lng: 74.264 };

type P = [number, number];

export interface StationSpec {
  /** Beacon placement strategy: "decision" (junctions/landings + spacing) or "grid" (uniform). */
  beacons?: "decision" | "grid" | "none";
  /** Target beacon spacing along walkways / grid pitch, metres. */
  spacing?: number;
}

export function makeStation(spec: StationSpec = {}): GeoJSONCollection {
  const frame = new LocalFrame(STATION_ORIGIN);
  const ll = (p: P) => frame.toLngLat(p[0], p[1]);
  const features: GeoJSONCollection["features"] = [];
  const path = (pts: P[], props: Record<string, unknown>) =>
    features.push({ type: "Feature", properties: { type: "path", ...props }, geometry: { type: "LineString", coordinates: pts.map(ll) } });
  const point = (p: P, props: Record<string, unknown>) =>
    features.push({ type: "Feature", properties: { type: "facility", id: String(props.beaconId ?? props.kioskId ?? String(props.name ?? "facility").toLowerCase().replace(/[^a-z0-9]+/g, "-")), ...props }, geometry: { type: "Point", coordinates: ll(p) } });

  // ---------------- level 0 walkways
  path([[5, -15], [195, -15]], { pathType: "main_walkway", zone: "Main concourse", startPoint: "Concourse West", endPoint: "Concourse East", isAccessible: true });
  path([[60, -32], [60, -15]], { pathType: "main_walkway", zone: "Entrance", startPoint: "Main Entrance", endPoint: "Concourse", isAccessible: true });
  path([[20, -40], [20, -15]], { pathType: "main_walkway", zone: "Parking access", startPoint: "Parking", endPoint: "Concourse", isAccessible: true });
  path([[50, -15], [50, 5]], { pathType: "platform_access", zone: "Passage West", startPoint: "Concourse", endPoint: "Platform 1", isAccessible: true });
  path([[140, -15], [140, 5]], { pathType: "platform_access", zone: "Passage East", startPoint: "Concourse", endPoint: "Platform 1", isAccessible: true });
  path([[0, 5], [200, 5]], { pathType: "main_walkway", zone: "Platform 1", startPoint: "Platform 1 West", endPoint: "Platform 1 East", isAccessible: true });
  path([[10, 31], [190, 31]], { pathType: "main_walkway", zone: "Platform 2/3", startPoint: "Platform 2/3 West", endPoint: "Platform 2/3 East", isAccessible: true });
  path([[10, 58], [190, 58]], { pathType: "main_walkway", zone: "Platform 4/5", startPoint: "Platform 4/5 West", endPoint: "Platform 4/5 East", isAccessible: true });
  path([[25, 88], [175, 88]], { pathType: "main_walkway", zone: "North concourse", startPoint: "North Concourse West", endPoint: "North Concourse East", isAccessible: true });
  path([[100, 88], [100, 100]], { pathType: "main_walkway", zone: "North exit", startPoint: "North Concourse", endPoint: "North Exit", isAccessible: true });

  // ---------------- level 1: foot-over-bridges (decks pass above the platforms)
  path([[50, 5], [50, 31], [50, 58], [50, 76]], { pathType: "foot_over_bridge", level: 1, zone: "FOB-A", startPoint: "FOB-A South", endPoint: "FOB-A North", isAccessible: true });
  path([[150, 5], [150, 31], [150, 58], [150, 76]], { pathType: "foot_over_bridge", level: 1, zone: "FOB-B", startPoint: "FOB-B South", endPoint: "FOB-B North", isAccessible: true });

  // ---------------- level changes (start vertex at `level`, end vertex at `levelTo`)
  const stairs = (from: P, to: P, zone: string, lf = 0, lt = 1) =>
    path([from, to], { pathType: "staircase", level: lf, levelTo: lt, zone, startPoint: zone, endPoint: zone, isAccessible: false });
  const lift = (from: P, to: P, zone: string, lf = 0, lt = 1) =>
    path([from, to], { pathType: "lift", level: lf, levelTo: lt, zone, startPoint: zone, endPoint: zone, isAccessible: true });
  // FOB-A: stairs and lifts at every platform
  stairs([38, 5], [50, 5], "FOB-A stairs PF1");
  lift([56, 5], [50, 5], "FOB-A lift PF1");
  stairs([38, 31], [50, 31], "FOB-A stairs PF2/3");
  lift([56, 31], [50, 31], "FOB-A lift PF2/3");
  stairs([38, 58], [50, 58], "FOB-A stairs PF4/5");
  lift([56, 58], [50, 58], "FOB-A lift PF4/5");
  stairs([50, 76], [50, 88], "FOB-A stairs North", 1, 0);
  lift([50, 76], [58, 88], "FOB-A lift North", 1, 0);
  // FOB-B: stairs only
  stairs([162, 5], [150, 5], "FOB-B stairs PF1");
  stairs([162, 31], [150, 31], "FOB-B stairs PF2/3");
  stairs([162, 58], [150, 58], "FOB-B stairs PF4/5");
  stairs([150, 76], [150, 88], "FOB-B stairs North", 1, 0);

  // ---------------- facilities (facilityType values match the existing kiosk/admin/mobile apps)
  point([60, -34], { name: "Main Entrance", facilityType: "entrance", description: "Main entrance from the city side" });
  point([20, -42], { name: "Parking", facilityType: "parking", description: "Two- and four-wheeler parking" });
  point([35, -19], { name: "Ticket Counter", facilityType: "ticket_counter", description: "Unreserved and reservation counters" });
  point([90, -19], { name: "Information Desk", facilityType: "information_desk", description: "Enquiry" });
  point([120, -19], { name: "Cloakroom", facilityType: "cloakroom", description: "Luggage storage, 24 h" });
  point([160, -19], { name: "Waiting Hall", facilityType: "waiting_area", description: "AC and general waiting hall" });
  point([185, -19], { name: "Restroom Concourse", facilityType: "restroom", description: "Near the waiting hall" });
  point([100, 2], { name: "Platform 1", facilityType: "platform", description: "Platform 1" });
  point([95, 8], { name: "Food Court", facilityType: "food_court", description: "Food plaza on Platform 1" });
  point([172, 8], { name: "Restroom Platform 1", facilityType: "restroom", description: "Platform 1, east end" });
  point([100, 28], { name: "Platform 2", facilityType: "platform", description: "Island platform 2/3, south face" });
  point([100, 34], { name: "Platform 3", facilityType: "platform", description: "Island platform 2/3, north face" });
  point([72, 33], { name: "Food Stall PF2/3", facilityType: "shop", description: "Snacks and tea" });
  point([118, 34], { name: "Restroom Platform 2/3", facilityType: "restroom", description: "Middle of island platform 2/3" });
  point([100, 55], { name: "Platform 4", facilityType: "platform", description: "Island platform 4/5, south face" });
  point([100, 61], { name: "Platform 5", facilityType: "platform", description: "Island platform 4/5, north face" });
  point([100, 102], { name: "North Exit", facilityType: "exit", description: "Exit to the north side road" });
  point([140, 91], { name: "Restroom North", facilityType: "restroom", description: "North concourse" });

  // ---------------- kiosks (Tell-V-Port kiosks double as BLE reference receivers)
  point([75, -15], { name: "Concourse Kiosk", facilityType: "kiosk", kioskId: "K1", description: "Information kiosk, main concourse" });
  point([110, 5], { name: "Platform 1 Kiosk", facilityType: "kiosk", kioskId: "K2", description: "Information kiosk, Platform 1" });
  point([90, 31], { name: "Platform 2/3 Kiosk", facilityType: "kiosk", kioskId: "K3", description: "Information kiosk, Platform 2/3" });
  point([80, 88], { name: "North Kiosk", facilityType: "kiosk", kioskId: "K4", description: "Information kiosk, north concourse" });
  // one reference receiver per level: ground-level kiosks cannot hear through the bridge deck
  point([50, 44], { name: "FOB-A Kiosk", facilityType: "kiosk", kioskId: "K5", level: 1, description: "Information kiosk on foot-over-bridge A" });
  point([150, 44], { name: "FOB-B Kiosk", facilityType: "kiosk", kioskId: "K6", level: 1, description: "Information kiosk on foot-over-bridge B" });

  // ---------------- BLE beacons
  const beaconMode = spec.beacons ?? "decision";
  const spacing = spec.spacing ?? 20;
  let bi = 0;
  const beacon = (p: P, level = 0) =>
    point(p, { name: `Beacon ${++bi}`, facilityType: "ble_beacon", beaconId: `B${String(bi).padStart(2, "0")}`, level, txPower: -59, height: 3 });
  if (beaconMode === "decision") {
    // decision points: junctions, stair/lift landings, kiosks; then fill so no gap exceeds `spacing`
    const along = (x0: number, x1: number, y: number, level = 0, must: number[] = []) => {
      const xs = new Set<number>(must);
      const n = Math.max(1, Math.ceil((x1 - x0) / spacing));
      for (let i = 0; i <= n; i++) xs.add(Math.round(x0 + ((x1 - x0) * i) / n));
      // drop fill points too close to a must point
      const sorted = [...xs].sort((a, b) => a - b);
      const kept: number[] = [];
      for (const x of sorted) {
        if (kept.length && x - kept[kept.length - 1] < spacing * 0.45 && !must.includes(x)) continue;
        if (kept.length && x - kept[kept.length - 1] < spacing * 0.45 && must.includes(x) && !must.includes(kept[kept.length - 1])) kept.pop();
        kept.push(x);
      }
      for (const x of kept) beacon([x, y], level);
    };
    along(10, 190, -13, 0, [20, 60, 50, 140]);
    beacon([52, -5]);
    beacon([142, -5]);
    along(5, 195, 7, 0, [44, 56, 140, 156]);
    along(15, 185, 33, 0, [44, 156]);
    along(15, 185, 60, 0, [44, 156]);
    along(30, 170, 86, 0, [50, 100, 150]);
    for (const x of [51, 151]) for (const y of [12, 31, 45, 58, 72]) beacon([x, y], 1);
  } else if (beaconMode === "grid") {
    // uniform grid over the station footprint (ignores where people walk / decide)
    for (let x = 10; x <= 190; x += spacing) for (let y = -35; y <= 100; y += spacing) beacon([x, y], 0);
    for (let y = 10; y <= 75; y += spacing) {
      beacon([51, y], 1);
      beacon([151, y], 1);
    }
  }

  return { type: "FeatureCollection", features };
}
