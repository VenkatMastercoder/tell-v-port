import "leaflet/dist/leaflet.css";

import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, CircleMarker } from "react-leaflet";
import { QRCodeSVG } from "qrcode.react";
import L from "leaflet";
import ReactDOMServer from "react-dom/server";
import { useEffect, useMemo, useState } from "react";
import { findRoute, routeToGeoJSON } from "nav-engine";
import { getFacilityIcon, facilityIcons } from "../../utils/facilityIcons.js";
import { useMapStore } from "../../store/useAmenityStore.jsx";
import { API_URL, DEBUG_BEACONS, HANDOFF_URL, KIOSK_ID } from "../../config";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
});

L.Marker.prototype.options.icon = DefaultIcon;

const HIDDEN_TYPES = new Set(["ble_beacon", "beacon", "kiosk"]);

/** Find the facility the passenger picked (by name; the side panels pass names). */
function resolveFacility(graph, name) {
  if (!graph || !name) return null;
  const n = name.toLowerCase();
  return (
    graph.facilities.find((f) => f.name.toLowerCase() === n) ||
    graph.facilities.find((f) => f.name.toLowerCase().includes(n) || n.includes(f.name.toLowerCase())) ||
    null
  );
}

/** Route from this kiosk: crowd-aware from the backend when reachable, otherwise computed locally. */
async function planRoute(graph, kiosk, facility, accessible) {
  try {
    const res = await fetch(`${API_URL}/v1/app/nav/route`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from: { kioskId: kiosk.id }, to: { facilityName: facility.name }, accessible }),
    });
    if (res.ok) {
      const body = await res.json();
      if (body.success) return { ...body.data, source: "server" };
    }
  } catch {
    /* offline: fall through to the local engine */
  }
  const r = findRoute(graph, { node: kiosk.nodeId }, facility.nodeId, { accessible });
  if (!r) return null;
  return {
    distance: r.distance,
    etaSeconds: r.time,
    crowdAware: false,
    accessible,
    instructions: r.instructions,
    geojson: routeToGeoJSON(graph, r),
    source: "local",
  };
}

const STEP_ICON = {
  start: "⬆️",
  straight: "⬆️",
  slight_left: "↖️",
  left: "⬅️",
  sharp_left: "↩️",
  slight_right: "↗️",
  right: "➡️",
  sharp_right: "↪️",
  u_turn: "🔄",
  stairs_up: "🪜",
  stairs_down: "🪜",
  lift_up: "🛗",
  lift_down: "🛗",
  escalator_up: "↗️",
  escalator_down: "↘️",
  arrive: "🏁",
};

const Map = () => {
  const mapData = useMapStore((state) => state.mapData);
  const graph = useMapStore((state) => state.graph);
  const mapSource = useMapStore((state) => state.mapSource);
  const selectedDestination = useMapStore((state) => state.selectedDestination);
  const setSelectedDestination = useMapStore((state) => state.setSelectedDestination);
  const accessible = useMapStore((state) => state.accessible);
  const setAccessible = useMapStore((state) => state.setAccessible);
  const [route, setRoute] = useState(null);
  const [routeError, setRouteError] = useState(null);

  const kiosk = useMemo(() => {
    if (!graph) return null;
    return graph.kiosks.find((k) => k.id === KIOSK_ID) || graph.kiosks[0] || null;
  }, [graph]);
  const facility = useMemo(() => resolveFacility(graph, selectedDestination), [graph, selectedDestination]);

  useEffect(() => {
    let cancelled = false;
    setRoute(null);
    setRouteError(null);
    if (!graph || !kiosk || !facility) return;
    planRoute(graph, kiosk, facility, accessible).then((r) => {
      if (cancelled) return;
      if (r) setRoute(r);
      else setRouteError(accessible ? "No step-free route to this destination." : "This destination is not connected to the walkways.");
    });
    return () => {
      cancelled = true;
    };
  }, [graph, kiosk, facility, accessible]);

  if (mapData === null) {
    return <p>Loading map...</p>;
  }

  const toLatLng = (x, y) => {
    const [lng, lat] = graph.frame.toLngLat(x, y);
    return [lat, lng];
  };
  const center = graph
    ? toLatLng((graph.bounds.minX + graph.bounds.maxX) / 2, (graph.bounds.minY + graph.bounds.maxY) / 2)
    : [16.654283, 74.263951];
  const kioskPos = kiosk ? toLatLng(kiosk.x, kiosk.y) : center;

  const facilities = mapData.features.filter(
    (f) => f.properties.type === "facility" && !HIDDEN_TYPES.has(f.properties.facilityType) && f.geometry.type === "Point",
  );

  const onMarkerClick = (facilityName) => {
    setSelectedDestination(facilityName);
  };

  const pointToLayer = (feature, latlng) => {
    const icon = getFacilityIcon(feature.properties.facilityType);
    const marker = new L.Marker(latlng, { icon });

    const coordinates = feature.geometry.coordinates;
    const qrValue = `${coordinates[1]},${coordinates[0]}`;

    const popupContent = L.popup().setContent(`
      <div class="min-w-[200px]">
        <div class="font-bold text-lg mb-2">${feature.properties.name}</div>
        <div class="mb-2">Type: ${feature.properties.facilityType}${feature.properties.level ? ` · level ${feature.properties.level}` : ""}</div>
        <div class="flex justify-center p-3">
          ${ReactDOMServer.renderToString(<QRCodeSVG value={qrValue} size={128} />)}
        </div>
      </div>
    `);

    marker.bindPopup(popupContent);
    marker.on("click", () => {
      onMarkerClick(feature.properties.name);
    });

    return marker;
  };

  // ground level solid blue, foot-over-bridge dashed orange
  const routeStyle = (feature) =>
    feature.properties.level >= 1
      ? { color: "#ea580c", weight: 6, opacity: 0.95, dashArray: "10 8" }
      : { color: "#1d4ed8", weight: 6, opacity: 0.9 };

  const handoffLink =
    kiosk && facility ? `${HANDOFF_URL}?kiosk=${encodeURIComponent(kiosk.id)}&dest=${encodeURIComponent(facility.id)}&acc=${accessible ? 1 : 0}` : null;

  return (
    <div className="relative w-full h-screen">
      <MapContainer center={center} zoom={18} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          minZoom={16}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <Marker position={kioskPos}>
          <Popup>
            <div className="min-w-[200px]">
              <div className="mb-2 text-lg font-bold">{kiosk ? kiosk.name : "Information Kiosk"}</div>
              <div className="mb-2">You are here</div>
            </div>
          </Popup>
        </Marker>

        <GeoJSON key={`fac-${mapData.features.length}`} data={{ type: "FeatureCollection", features: facilities }} pointToLayer={pointToLayer} />

        {DEBUG_BEACONS &&
          graph?.beacons.map((b) => (
            <CircleMarker key={b.id} center={toLatLng(b.x, b.y)} radius={4} pathOptions={{ color: b.level ? "#ea580c" : "#0ea5e9" }}>
              <Popup>
                {b.id} · level {b.level} · {b.txPower} dBm @1 m
              </Popup>
            </CircleMarker>
          ))}

        {route && <GeoJSON key={`route-${facility?.id}-${accessible}-${route.distance}`} data={route.geojson} style={routeStyle} />}
      </MapContainer>

      {selectedDestination && (
        <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-lg z-[1000] w-[22rem] max-h-[85vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-sm text-gray-500">Route from {kiosk?.name ?? "this kiosk"} to</div>
              <div className="text-lg font-semibold text-gray-800">{facility ? facility.name : selectedDestination}</div>
            </div>
            <button
              className="px-3 py-1 text-gray-700 transition-colors duration-200 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
              onClick={() => setSelectedDestination(null)}
            >
              Clear
            </button>
          </div>

          <label className="flex items-center gap-2 mt-3 text-sm text-gray-700">
            <input type="checkbox" checked={accessible} onChange={(e) => setAccessible(e.target.checked)} />
            Step-free route (wheelchair, luggage, elderly)
          </label>

          {!facility && <p className="mt-3 text-sm text-red-600">This place is not on the station map.</p>}
          {routeError && <p className="mt-3 text-sm text-red-600">{routeError}</p>}

          {route && (
            <>
              <div className="mt-3 text-sm text-gray-700">
                <span className="font-semibold">{Math.round(route.distance)} m</span> · about{" "}
                <span className="font-semibold">{Math.max(1, Math.round(route.etaSeconds / 60))} min</span>
                {route.crowdAware && <span className="ml-2 px-2 py-0.5 text-xs rounded bg-amber-100 text-amber-800">avoids current crowds</span>}
              </div>
              <ol className="mt-3 space-y-2">
                {route.instructions.map((s, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-800">
                    <span className="w-6 text-center">{STEP_ICON[s.kind] || "•"}</span>
                    <span>{s.text}</span>
                  </li>
                ))}
              </ol>
              {handoffLink && (
                <div className="flex flex-col items-center gap-2 p-3 mt-4 border rounded-lg bg-gray-50">
                  <QRCodeSVG value={handoffLink} size={140} />
                  <p className="text-xs text-center text-gray-600">
                    Scan with the Tell-V-Port app to continue on your phone. Stay near the kiosk for 5 seconds while your phone
                    calibrates, then follow the voice and arrows.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg z-[1000]">
        <h3 className="mb-2 text-lg font-medium">Legend</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(facilityIcons).map(([key, icon]) => (
            <div key={key} className="flex items-center space-x-2">
              <div className="w-6 h-6">
                <p className="w-full h-full" dangerouslySetInnerHTML={{ __html: icon.options.html }} />
              </div>
              <span className="text-sm">{key.replace(/_/g, " ")}</span>
            </div>
          ))}
          <div className="flex items-center col-span-2 space-x-2 text-sm">
            <span className="inline-block w-8 border-t-4 border-blue-700" /> <span>route, ground level</span>
          </div>
          <div className="flex items-center col-span-2 space-x-2 text-sm">
            <span className="inline-block w-8 border-t-4 border-dashed border-orange-600" /> <span>route on foot-over-bridge</span>
          </div>
        </div>
        {mapSource === "demo" && <p className="mt-2 text-xs text-amber-700">Demo station map (backend not reachable)</p>}
      </div>
    </div>
  );
};

export default Map;
