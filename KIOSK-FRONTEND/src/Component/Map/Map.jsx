import "leaflet/dist/leaflet.css";
import 'leaflet/dist/leaflet.css';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from "react-leaflet";
import { QRCodeSVG } from "qrcode.react";
import L from "leaflet";
import ReactDOMServer from "react-dom/server";
import { getFacilityIcon, facilityIcons } from "../../utils/facilityIcons.js";
import { useMapStore } from "../../store/useAmenityStore.jsx";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow
});

L.Marker.prototype.options.icon = DefaultIcon;
const Map = () => {
  const position = [16.654283, 74.263951];
  const curPosition = [16.6542012, 74.261985];

  const mapData = useMapStore((state) => state.mapData);
  const selectedDestination = useMapStore((state) => state.selectedDestination);
  const setSelectedDestination = useMapStore((state) => state.setSelectedDestination);

  if (mapData === null) {
    return <p>Loading map...</p>;
  }

  const facilities = mapData.features.filter(
    (f) => f.properties.type === "facility"
  );
  const paths = mapData.features.filter((f) => f.properties.type === "path");

  const getSelectedPath = () => {
    if (!selectedDestination) return null;
    
    // Convert selected destination to lowercase for comparison
    const selectedLower = selectedDestination.toLowerCase();
    
    return {
      type: "FeatureCollection",
      features: paths.filter(path => {
        // Get endpoint and convert to lowercase
        const endPoint = path.properties.endPoint.toLowerCase();
        
        // Check for exact match first
        if (endPoint === selectedLower) return true;
        
        // Check if selected destination contains the endpoint or vice versa
        if (selectedLower.includes(endPoint) || endPoint.includes(selectedLower)) return true;
        
        // For specific cases like "Cloak room 1" matching with "Cloakroom"
        if (selectedLower.includes("cloak") && endPoint.includes("cloak")) return true;
        if (selectedLower.includes("parking") && endPoint.includes("parking")) return true;
        if (selectedLower.includes("counter") && endPoint.includes("counter")) return true;
        if (selectedLower.includes("ticket") && endPoint === "counter") return true;
        
        return false;
      }),
    };
  };

  const pathStyle = {
    color: "#666666",
    weight: 4,
    opacity: 1,
  };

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
        <div class="mb-2">Type: ${feature.properties.facilityType}</div>
        <div class="mb-2">Coordinates: [${qrValue}]</div>
        <div class="flex justify-center p-3">
          ${ReactDOMServer.renderToString(
            <QRCodeSVG value={qrValue} size={128} />
          )}
        </div>
      </div>
    `);

    marker.bindPopup(popupContent);
    marker.on("click", () => {
      onMarkerClick(feature.properties.name);
    });

    return marker;
  };

  return (
    <div className="relative w-full h-screen">
      <MapContainer
        center={position}
        zoom={19}
        scrollWheelZoom={true}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          minZoom={17.5}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <Marker position={curPosition}>
          <Popup>
            <div className="min-w-[200px]">
              <div className="mb-2 text-lg font-bold">Information Kiosk</div>
              <div className="mb-2">Current Location</div>
            </div>
          </Popup>
        </Marker>

        <GeoJSON
          data={{
            type: "FeatureCollection",
            features: facilities,
          }}
          pointToLayer={pointToLayer}
        />

        {selectedDestination && (
          <GeoJSON data={getSelectedPath()} style={pathStyle} />
        )}
      </MapContainer>

      {/* Updated route information overlay positioning */}
      {selectedDestination && (
        <div className="absolute top-4 right-4 bg-white p-4 rounded-lg shadow-lg z-[1000]">
          <div className="flex items-center justify-between gap-4">
            <span className="font-medium text-gray-800">Route to: {selectedDestination}</span>
            <button
              className="px-3 py-1 text-gray-700 transition-colors duration-200 bg-gray-200 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
              onClick={() => setSelectedDestination(null)}
            >
              Clear
            </button>
          </div>
        </div>
      )}
      <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg z-[1000]">
        <h3 className="mb-2 text-lg font-medium">Legend</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(facilityIcons).map(([key, icon]) => {
            console.log( icon.options.html);
            return (
            <div key={key} className="flex items-center space-x-2">
              <div className="w-6 h-6">
              <p
      className="w-full h-full"
      dangerouslySetInnerHTML={{ __html: icon.options.html }}
    />
              </div>
              <span className="text-sm">{key.replace(/_/g, ' ')}</span>
            </div>
          )
          })}
        </div>
      </div>
    </div>
  );
};

export default Map;