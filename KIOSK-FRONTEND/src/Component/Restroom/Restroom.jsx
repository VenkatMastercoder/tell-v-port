import { useEffect, useState } from "react";
import { useMapStore } from "../../store/useAmenityStore";
import { useNavigate } from "react-router-dom";

const Restroom = () => {
  // We use useState to maintain local state for our filtered restroom data
  // This will hold just the restroom facilities extracted from the main map data
  const [restroomData, setRestroomData] = useState([]);

  // We get these essential tools from our hooks and stores:
  // - mapData: Contains all facility information from the map
  // - setSelectedDestination: Lets us highlight a selected location on the map
  // - navigate: Helps us move between different views in our application
  const mapData = useMapStore((state) => state.mapData);
  const setSelectedDestination = useMapStore((state) => state.setSelectedDestination);
  const navigate = useNavigate();

  // This effect runs whenever our map data changes
  // It filters out just the restroom facilities from all available facilities
  useEffect(() => {
    if (mapData?.features) {
      // We look for facilities specifically marked as restrooms
      const restrooms = mapData.features.filter(
        (item) => item.properties.facilityType === "restroom"
      );
      setRestroomData(restrooms);
    }
  }, [mapData]);

  // This function handles what happens when someone clicks the "Locate" button
  // It sets the selected location and returns to the map view to show it
  const handleLocate = (restroom) => {
    // Store the selected restroom's name so the map can show its location
    setSelectedDestination(restroom.properties.name);
    // Go back to the main view where the map is visible
    navigate('/');
  };

  // Show a loading message while we're waiting for map data
  if (!mapData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">Loading restroom locations...</p>
      </div>
    );
  }

  // Show a message if we don't find any restrooms in the data
  if (restroomData.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">No restroom facilities available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-b from-blue-50 to-gray-100">
      {/* Navigation section - allows users to return to the main view */}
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
        Restrooms
      </h1>

      {/* Grid of restroom cards - each card shows information about one restroom */}
      <div className="grid grid-cols-1 gap-8">
        {restroomData.map((restroom) => (
          <div
            key={restroom.properties.id}
            className="overflow-hidden transition-shadow transform bg-white border border-gray-200 shadow-lg rounded-xl hover:shadow-2xl hover:scale-105"
          >
            <div className="p-6 space-y-4">
              {/* Restroom name */}
              <h2 className="text-2xl font-bold text-indigo-600">
                {restroom.properties.name}
              </h2>
              <hr className="my-4 border-t border-gray-200" />

              {/* Restroom information */}
              <p className="text-sm font-medium text-gray-500">
                <strong>Description:</strong> {restroom.properties.description || "No description available"}
              </p>
            
            </div>
            {/* Locate button section */}
            <div className="px-6 py-4 font-medium text-indigo-600 bg-indigo-50">
              <button
                onClick={() => handleLocate(restroom)}
                className="w-full text-left transition-colors duration-200 hover:text-indigo-800"
              >
                Locate →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Restroom;