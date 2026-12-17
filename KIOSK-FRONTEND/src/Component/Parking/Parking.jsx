import { useEffect, useState } from "react";
import { useMapStore } from "../../store/useAmenityStore";
import { useNavigate } from "react-router-dom";

const Parking = () => {
  // Initialize our state for storing parking facilities data
  // We'll populate this with filtered data from our map
  const [parkingData, setParkingData] = useState([]);

  // Get our necessary tools from hooks and stores
  // mapData gives us all facility information
  // setSelectedDestination lets us highlight locations on the map
  // navigate helps us move between different views
  const mapData = useMapStore((state) => state.mapData);
  const setSelectedDestination = useMapStore((state) => state.setSelectedDestination);
  const navigate = useNavigate();

  // This effect runs whenever our map data changes
  // It's responsible for filtering out just the parking facilities
  useEffect(() => {
    if (mapData?.features) {
      // Find all facilities that are marked as parking areas
      // This filtering ensures we only show relevant parking locations
      const parkingFacilities = mapData.features.filter(
        (item) => item.properties.facilityType === "parking"
      );
      setParkingData(parkingFacilities);
    }
  }, [mapData]);

  // When someone clicks to locate a parking area, this function handles that action
  // It sets the selected location and shows it on the map
  const handleLocate = (parking) => {
    // Store the selected parking area's name for the map to display
    setSelectedDestination(parking.properties.name);
    // Return to the main view where the map is visible
    navigate('/');
  };

  // If we're still waiting for map data, show a loading message
  if (!mapData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">Loading parking locations...</p>
      </div>
    );
  }

  // If we don't find any parking facilities, show a message
  if (parkingData.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">No parking facilities available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-b from-blue-50 to-gray-100">
      {/* Navigation section with back button */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-4 py-2 text-gray-700 transition-colors duration-200 rounded-lg hover:text-gray-900 hover:bg-gray-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
              clipRule="evenodd"
            />
          </svg>
          <span className="font-medium">Back</span>
        </button>
      </div>

      {/* Page title */}
      <h1 className="mb-8 text-3xl font-extrabold text-center text-gray-800">
        Parking Areas
      </h1>

      {/* Grid of parking facility cards */}
      <div className="grid grid-cols-1 gap-8">
        {parkingData.map((parking) => (
          <div
            key={parking.properties.id}
            className="overflow-hidden transition-shadow transform bg-white border border-gray-200 shadow-lg rounded-xl hover:shadow-2xl hover:scale-105"
          >
            <div className="p-6 space-y-4">
              {/* Parking facility name */}
              <h2 className="text-2xl font-bold text-indigo-600">
                {parking.properties.name}
              </h2>
              <hr className="my-4 border-t border-gray-200" />

              {/* Parking facility information */}
              <p className="text-sm font-medium text-gray-500">
                <strong>Description:</strong> {parking.properties.description || "No description available"}
              </p>

            </div>
            {/* Locate button section */}
            <div className="px-6 py-4 font-medium text-indigo-600 bg-indigo-50">
              <button
                onClick={() => handleLocate(parking)}
                className="flex items-center justify-between w-full text-left transition-colors duration-200 hover:text-indigo-800"
              >
                <span>Find Parking</span>
                <span>→</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Parking;