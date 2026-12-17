"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";
import FeatureDialog from "./FeatureDialog";
import PathDialog from "./PathDialog";
import { applyFeatureStyle, getFeatureStyle } from "@/lib/utils/mapStyles";
import Legend from "./Legend";
import AdminPanel from "../panel/AdminPanel";
import {
  ChennaiCentral,
  KSRBengaluruBoundary,
  initialMapState,
  initialMapStateChennai,
} from "@/lib/utils/stationBoundary";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import axios from "axios";
import Header from "./Header";
import { Marker, Popup } from "leaflet";


const Map = () => {
  const mapContainer = useRef(null);
  const mapInstance = useRef(null);
  const featureGroup = useRef(null);
  const drawControl = useRef(null);
  const currentFeature = useRef(null);
  const stationFeaturesGroup = useRef(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [mapUpdated, setMapUpdated] = useState(0);
  const [pathDialogOpen, setPathDialogOpen] = useState(false);
  const [isDrawingPath, setIsDrawingPath] = useState(false);
  const [selectedStation, setSelectedStation] = useState("kolhapur");
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);
  const [loading, setLoading] = useState(false);

  const getStationConfig = (station) => {
    switch (station) {
      case "chennai":
        return {
          boundary: ChennaiCentral,
          mapState: initialMapStateChennai,
        };
      default:
        return {
          boundary: KSRBengaluruBoundary,
          mapState: initialMapState,
        };
    }
  };

  const addStationFeatures = (station) => {
    if (!mapInstance.current) return;

    if (stationFeaturesGroup.current) {
      stationFeaturesGroup.current.clearLayers();
    }

    if (!stationFeaturesGroup.current) {
      stationFeaturesGroup.current = new L.FeatureGroup();
      mapInstance.current.addLayer(stationFeaturesGroup.current);
    }

    // Add default kiosk marker (This will appear for all stations)
    const kioskMarker = L.marker([16.6542012, 74.261985], {
      icon: L.divIcon({
        html: '<i class="lucide-info"></i>',
        className: 'custom-marker-icon kiosk-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      })
    });
    kioskMarker.bindPopup("Information Kiosk");
    stationFeaturesGroup.current.addLayer(kioskMarker);

    const addPlatformMarker = (coords, number) => {
      const platformMarker = L.marker(coords, {
        icon: L.divIcon({
          html: `<i class="lucide-train"></i>`,
          className: 'custom-marker-icon platform-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      });
      platformMarker.bindPopup(`Platform ${number}`);
      stationFeaturesGroup.current.addLayer(platformMarker);
    };

    const addFacilityMarker = (coords, type, name) => {
      const facilityMarker = L.marker(coords, {
        icon: L.divIcon({
          html: `<i class="lucide-${type}"></i>`,
          className: 'custom-marker-icon facility-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      });
      facilityMarker.bindPopup(name);
      stationFeaturesGroup.current.addLayer(facilityMarker);
    };


  };

  const handleStationChange = (station) => {
    setSelectedStation(station);
    const config = getStationConfig(station);

    if (mapInstance.current) {
      featureGroup.current.clearLayers();
      mapInstance.current.setView(config.mapState.center, config.mapState.zoom);
      mapInstance.current.setMaxBounds(config.mapState.bounds);
      addStationFeatures(station);
    }
  };

  const fetchAndRenderMapData = async () => {
    try {
      const response = await axios.get('https://tell-v-port-production.up.railway.app/v1/app/map?map_type=MAP2D');
      const mapData = response.data.data.map_full_json;
      console.log("mapData", mapData)
      if (featureGroup.current && mapData) {
        // Clear existing layers
        featureGroup.current.clearLayers();

        // Add features from GeoJSON
        L.geoJSON(mapData, {
          onEachFeature: (feature, layer) => {
            if (feature.properties) {
              // Handle paths
              if (feature.properties.type === 'path') {
                applyFeatureStyle(layer, feature.properties.pathType, true);
                layer.bindPopup(`
                  <div class="font-bold">${feature.properties.startPoint} → ${feature.properties.endPoint}</div>
                  <div>Type: ${feature.properties.pathType}</div>
                  ${feature.properties.isAccessible ? '<div>♿ Wheelchair accessible</div>' : ''}
                `);
              }
              // Handle facilities
              else {
                applyFeatureStyle(layer, feature.properties.facilityType);
                layer.bindPopup(`
                  <div class="font-bold">${feature.properties.name}</div>
                  <div>${feature.properties.description || ''}</div>
                `);
              }
              featureGroup.current.addLayer(layer);
            }
          }
        });
        setInitialDataLoaded(true);
      }
    } catch (error) {
      console.error('Error loading map data:', error);
    }
  };

  useEffect(() => {
    if (!mapContainer.current || mapInstance.current) return;

    const config = getStationConfig(selectedStation);

    mapInstance.current = L.map(mapContainer.current, {
      center: config.mapState.center,
      zoom: config.mapState.zoom,
      maxZoom: 19,
      minZoom: 17.5,
      maxBounds: config.mapState.bounds,
      maxBoundsViscosity: 1.0,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(mapInstance.current);

    L.marker([16.6542012, 74.261985]).addTo(mapInstance.current);
    featureGroup.current = new L.FeatureGroup();
    mapInstance.current.addLayer(featureGroup.current);

    // Add initial station features including kiosk
    addStationFeatures(selectedStation);

    drawControl.current = new L.Control.Draw({
      draw: {
        polyline: {
          shapeOptions: {
            color: "#666666",
            weight: 4,
            opacity: 1,
          },
          allowIntersection: true,
          repeatMode: false,
          showLength: true,
          guidelineDistance: 5,
          continueDrawing: true,
          vertices: true,
          firstVertex: true,
          lastVertex: true,
        },
        marker: {
          icon: L.divIcon({
            html: '<i class="lucide-map-pin"></i>',
            className: "custom-marker-icon",
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          }),
          tooltip: "Click to place a facility marker",
        },
        polygon: {
          allowIntersection: false,
          showArea: true,
          shapeOptions: {
            color: "#2563eb",
            weight: 2,
          },
          guidelineDistance: 10,
          tooltip: {
            start: "Click to start drawing area",
            cont: "Click to continue drawing",
            end: "Click first point to close",
          },
        },
        rectangle: {
          shapeOptions: {
            color: "#2563eb",
            weight: 2,
          },
        },
        circle: false,
        circlemarker: false,
      },
      edit: {
        featureGroup: featureGroup.current,
        remove: true,
      },
    });

    mapInstance.current.addControl(drawControl.current);

    mapInstance.current.on(L.Draw.Event.CREATED, (e) => {
      currentFeature.current = e.layer;

      if (e.layerType === "polyline") {
        setIsDrawingPath(true);
        setPathDialogOpen(true);
      } else {
        setIsDrawingPath(false);
        setDialogOpen(true);
      }
      setEditMode(false);
    });

    featureGroup.current.on("click", (e) => {
      const layer = e.layer;
      currentFeature.current = layer;

      if (layer.feature?.properties?.type === "path") {
        setSelectedFeature(layer.feature?.properties);
        setEditMode(true);
        setPathDialogOpen(true);
      } else {
        setSelectedFeature(layer.feature?.properties);
        setEditMode(true);
        setDialogOpen(true);
      }

      L.DomEvent.stopPropagation(e);
    });

    mapInstance.current.on(L.Draw.Event.EDITED, (e) => {
      const layers = e.layers;
      layers.eachLayer((layer) => {
        if (layer.feature) {
          layer.feature.geometry = layer.toGeoJSON().geometry;
        }
      });
    });

    mapInstance.current.on(L.Draw.Event.DELETED, (e) => {
      const layers = e.layers;
      layers.eachLayer((layer) => {
        console.log("Feature deleted:", layer.toGeoJSON());
      });
      setMapUpdated((prev) => prev + 1);
    });
    fetchAndRenderMapData();

    return () => {
      if (stationFeaturesGroup.current) {
        stationFeaturesGroup.current.clearLayers();
      }
      mapInstance.current?.remove();
      mapInstance.current = null;
    };
  }, []);

  const handleSaveProperties = (properties) => {
    if (currentFeature.current) {
      currentFeature.current.feature = {
        type: "Feature",
        properties: {
          ...properties,
          id: editMode
            ? currentFeature.current.feature.properties.id
            : Date.now().toString(),
          type: "facility",
        },
        geometry: currentFeature.current.toGeoJSON().geometry,
      };

      applyFeatureStyle(currentFeature.current, properties.facilityType);

      currentFeature.current.bindPopup(`
        <div class="font-bold">${properties.name}</div>
        <div>${properties.description || ""}</div>
      `);

      if (!editMode) {
        featureGroup.current.addLayer(currentFeature.current);
      }

      currentFeature.current = null;
      setSelectedFeature(null);
      setDialogOpen(false);
      setEditMode(false);
    }
  };

  const handleSavePathProperties = (properties) => {
    if (currentFeature.current) {
      currentFeature.current.feature = {
        type: "Feature",
        properties: {
          ...properties,
          id: editMode
            ? currentFeature.current.feature.properties.id
            : Date.now().toString(),
          type: "path",
        },
        geometry: currentFeature.current.toGeoJSON().geometry,
      };

      applyFeatureStyle(currentFeature.current, properties.pathType, true);

      currentFeature.current.bindPopup(`
        <div class="font-bold">${properties.startPoint} → ${
        properties.endPoint
      }</div>
        <div>Type: ${properties.pathType}</div>
        ${properties.isAccessible ? "<div>♿ Wheelchair accessible</div>" : ""}
      `);

      if (!editMode) {
        featureGroup.current.addLayer(currentFeature.current);
      }

      currentFeature.current = null;
      setSelectedFeature(null);
      setPathDialogOpen(false);
      setEditMode(false);
    }
  };

  const handleExport = () => {
    if (featureGroup.current) {
      const geoJSON = featureGroup.current.toGeoJSON();
      const dataStr = JSON.stringify(geoJSON, null, 2);
      const dataUri =
        "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

      const exportFile = document.createElement("a");
      exportFile.setAttribute("href", dataUri);
      exportFile.setAttribute("download", "station_map.geojson");
      document.body.appendChild(exportFile);
      exportFile.click();
      document.body.removeChild(exportFile);
    }
  };

  const handleClearAll = () => {
    if (featureGroup.current) {
      featureGroup.current.clearLayers();
      setMapUpdated((prev) => prev + 1);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        <div className="flex-1 relative m-4">
          <div
            ref={mapContainer}
            className="w-full h-full rounded-lg shadow-lg"
          />
          <Legend />
        </div>

        <AdminPanel
          featureGroup={featureGroup}
          onClearAll={handleClearAll}
          onSave={async () => {
            if (featureGroup.current) {
             setLoading(true);
              const geoJSON = featureGroup.current.toGeoJSON();
              try {
                const response = await axios.post(
                  "https://tell-v-port-production.up.railway.app/v1/dashboard/map",
                  {
                    map_type: "MAP2D",
                    map_full_json: geoJSON,
                  }
                );
                if (response.data && response.data.success) {
                  alert("Data saved successfully");
                }
              } catch {
                alert("Error saving data");
              }
              finally{
                setLoading(false);
              }
            }
          }}
          onExport={handleExport}
          updateTrigger={mapUpdated}
          onStationChange={handleStationChange}
          loading={loading}
        />
        <FeatureDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSave={handleSaveProperties}
          initialData={selectedFeature}
          isEdit={editMode}
        />
        <PathDialog
          open={pathDialogOpen}
          onOpenChange={setPathDialogOpen}
          onSave={handleSavePathProperties}
          initialData={selectedFeature}
          isEdit={editMode}
        />
      </div>
    </div>
  );
};

export default Map;