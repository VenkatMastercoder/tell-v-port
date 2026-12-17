import { useEffect, useState } from "react";
import { useMapStore } from "../../store/useAmenityStore";
import { useNavigate } from "react-router-dom";

const Counters = () => {
  // Initialize state for counter data - we'll store the filtered ticket counters here
  const [counterData, setCounterData] = useState([]);

  // Get map data and navigation functions from our stores and hooks
  // useMapStore gives us access to the global map state and functions
  const mapData = useMapStore((state) => state.mapData);
  const setSelectedDestination = useMapStore((state) => state.setSelectedDestination);
  const navigate = useNavigate();

  // Effect hook to filter ticket counters from the map data
  // This runs whenever mapData changes
  useEffect(() => {
    if (mapData?.features) {
      // Filter the features array to get only ticket counter facilities
      const counters = mapData.features.filter(
        (item) => item.properties.facilityType === "ticket_counter"
      );
      setCounterData(counters);
    }
  }, [mapData]);

  // Handler function for the locate button
  // This sets the selected destination and navigates back to show it on the map
  const handleLocate = (counter) => {
    setSelectedDestination(counter.properties.name);
    navigate('/');
  };

  // Show loading state while waiting for map data
  if (!mapData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">Loading counter details...</p>
      </div>
    );
  }

  // Show message if no counters are found in the data
  if (counterData.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-700">No ticket counters available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-b from-blue-50 to-gray-100">
      {/* Back navigation button */}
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
        Ticket Counters
      </h1>

      {/* Grid of counter cards */}
      <div className="grid grid-cols-1 gap-8">
        {counterData.map((counter) => (
          <div
            key={counter.properties.id}
            className="overflow-hidden transition-shadow transform bg-white border border-gray-200 shadow-lg rounded-xl hover:shadow-2xl hover:scale-105"
          >
            <div className="p-6 space-y-4">
              <h2 className="text-2xl font-bold text-indigo-600">
                {counter.properties.name}
              </h2>
              <hr className="my-4 border-t border-gray-200" />
              {/* Display counter information */}
              <p className="text-sm font-medium text-gray-500">
                <strong>Description:</strong> {counter.properties.description || "No description available"}
              </p>
              {/* Display coordinates for reference */}
              <p className="text-sm font-medium text-gray-500">
                <strong>Location:</strong> [{counter.geometry.coordinates.join(', ')}]
              </p>
            </div>
            {/* Locate button section */}
            <div className="px-6 py-4 font-medium text-indigo-600 bg-indigo-50">
              <button
                onClick={() => handleLocate(counter)}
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

export default Counters;