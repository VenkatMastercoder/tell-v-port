import { useEffect, useState } from "react";
import { useMapStore } from "../../store/useAmenityStore";
import { useNavigate } from "react-router-dom";

const Clockroom = () => {
  // State for managing cloakroom data
  const [cloakroomData, setCloakroomData] = useState([]);

  // Getting necessary map store functions and data
  const mapData = useMapStore((state) => state.mapData);
  const setSelectedDestination = useMapStore((state) => state.setSelectedDestination);
  const navigate = useNavigate();

  // Effect to filter and set cloakroom facilities from map data
  useEffect(() => {
    if (mapData?.features) {
      // Filter features to get only cloakroom facilities
      const cloakrooms = mapData.features.filter(
        (item) => item.properties.facilityType === "cloakroom"
      );
      setCloakroomData(cloakrooms);
    }
  }, [mapData]);

  // Function to handle the locate button click
  const handleLocate = (cloakroom) => {
    // Set the selected cloakroom in store for routing
    setSelectedDestination(cloakroom.properties.name);
    // Navigate back to main view to show the location on map
    navigate('/');
  };

  // Loading state when map data isn't available yet
  if (!mapData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">Loading cloakroom details...</p>
      </div>
    );
  }

  // Handle case when no cloakrooms are found
  if (cloakroomData.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">No cloakrooms available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-b from-blue-50 to-gray-100">
      {/* Back button with consistent styling */}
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

      <h1 className="mb-8 text-3xl font-extrabold text-center text-gray-800">
        Cloakrooms
      </h1>

      <div className="grid grid-cols-1 gap-8">
        {cloakroomData.map((cloakroom) => (
          <div
            key={cloakroom.properties.id}
            className="overflow-hidden transition-shadow transform bg-white border border-gray-200 shadow-lg rounded-xl hover:shadow-2xl hover:scale-105"
          >
            <div className="p-6 space-y-4">
              <h2 className="text-2xl font-bold text-indigo-600">
                {cloakroom.properties.name}
              </h2>
              <hr className="my-4 border-t border-gray-200" />
              <p className="text-sm font-medium text-gray-500">
                <strong>Description:</strong> {cloakroom.properties.description || "No description available"}
              </p>
              {/* Add coordinates information if needed */}

            </div>
            <div className="px-6 py-4 font-medium text-indigo-600 bg-indigo-50">
              <button
                onClick={() => handleLocate(cloakroom)}
                className="w-full text-left hover:text-indigo-800"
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

export default Clockroom;