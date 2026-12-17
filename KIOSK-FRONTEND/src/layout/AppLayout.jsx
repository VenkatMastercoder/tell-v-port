import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useMapStore } from "../store/useAmenityStore";
import Map from "../Component/Map/Map";
import Header from "../Component/Header/Header";

const AppLayout = () => {
  const setMap = useMapStore((state) => state.setMapData);

  useEffect(() => {
    const fetchAmenities = async () => {
      try {
        const response = await fetch(
          "https://tell-v-port-production.up.railway.app/v1/app/map?map_type=MAP2D"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch amenities");
        }

        const data = await response.json();
        setMap(data.data.map_full_json)
      } catch (error) {
        console.error("Error fetching amenities:", error);
      }
    };

    fetchAmenities();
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
