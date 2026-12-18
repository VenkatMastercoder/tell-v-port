import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useMapStore } from "../store/useAmenityStore";
import Map from "../Component/Map/Map";
import Header from "../Component/Header/Header";
import { API_URL } from "../config";
import demoStationRaw from "nav-engine/station?raw";

const AppLayout = () => {
  const setMap = useMapStore((state) => state.setMapData);

  useEffect(() => {
    const fetchMap = async () => {
      try {
        const response = await fetch(`${API_URL}/v1/app/map?map_type=MAP2D`);
        if (!response.ok) throw new Error(`map request failed (${response.status})`);
        const data = await response.json();
        setMap(data.data.map_full_json, "server");
      } catch (error) {
        // Backend unreachable or no map saved yet: the kiosk still works with the bundled demo station.
        console.warn("Using the bundled demo station map:", error.message);
        setMap(JSON.parse(demoStationRaw), "demo");
      }
    };

    fetchMap();
  }, [setMap]);

  return (
    <>
      <Header />
      <div className="w-[100%] h-screen overflow-hidden">
        <div className="w-[100%] grid grid-cols-4 h-full overflow-hidden">
          <div className="col-span-3 overflow-hidden">
            <Map />
          </div>
          <div className="col-span-1 h-full overflow-y-auto">
            <Outlet />
          </div>
        </div>
      </div>
    </>
  );
};

export default AppLayout;
