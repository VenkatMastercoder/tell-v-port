import { API_URL } from "../../config";
import { useState } from "react";

const LiveTrainStatus = () => {
  const [trainNumber, setTrainNumber] = useState("");
  const [date, setDate] = useState("");
  const [trainStatus, setTrainStatus] = useState(null);
  const [error, setError] = useState(null);

  const fallbackData = {
    time_of_availability: "a few seconds ago",
    current_station: "MAO",
    terminated: true,
    train_status_message: "Train has reached destination.",
    stations: [
      {
        stationCode: "CSMT",
        stationName: "C Shivaji Mah T",
        arrivalTime: "--",
        departureTime: "05:10",
        haltTime: "--",
        distance: "0",
        actual_arrival_time: "--",
        actual_departure_time: "05:10",
      },
      {
        stationCode: "DR",
        stationName: "Dadar",
        arrivalTime: "05:18",
        departureTime: "05:20",
        haltTime: "02:00",
        distance: "9",
        actual_arrival_time: "05:18",
        actual_departure_time: "05:20",
      },
      {
        stationCode: "MAO",
        stationName: "Madgaon",
        arrivalTime: "14:30",
        departureTime: "--",
        haltTime: "--",
        distance: "765",
        actual_arrival_time: "14:30",
        actual_departure_time: "--",
      },
    ],
  };

  const fetchTrainStatus = async () => {
    try {
      setError(null); // Reset error
      const response = await fetch(
        `${API_URL}/v1/app/train/train-live-status?train_number=${trainNumber}&date=${date}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch train status.");
      }
      const data = await response.json();
      if (data?.body) {
        setTrainStatus(data.body);
      } else {
        throw new Error("Train status not found.");
      }
    } catch (err) {
      console.error("API Error:", err);
      // setError("Failed to fetch train status. Showing fallback data.");
      setTrainStatus(fallbackData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100 p-8">
      <h1 className="text-3xl font-extrabold text-center text-gray-800 mb-8">
        Live Train Status
      </h1>
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
        {/* Input and Search */}
        <div className="flex flex-col gap-4 mb-6">
          <input
            type="text"
            placeholder="Enter Train Number"
            value={trainNumber}
            onChange={(e) => setTrainNumber(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={fetchTrainStatus}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            Search
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 text-red-500 text-center">{error}</div>
        )}

        {/* Train Status */}
        {trainStatus ? (
          <div>
            <h2 className="text-xl font-bold text-gray-700 mb-4">
              {trainStatus.train_status_message}
            </h2>
            <p className="text-gray-700">
              <strong>Current Station:</strong> {trainStatus.current_station}
            </p>
            <p className="text-gray-700">
              <strong>Availability:</strong> {trainStatus.time_of_availability}
            </p>
            <p className="text-gray-700">
              <strong>Status:</strong>{" "}
              {trainStatus.terminated
                ? "Terminated at destination"
                : "Running"}
            </p>

            {/* Schedule Table */}
            <h3 className="text-lg font-bold text-gray-800 mt-6 mb-4">
              Station Details
            </h3>
            <div className="overflow-x-auto">
              <table className="table-auto w-full text-left border-collapse">
                <thead>
                  <tr className="bg-indigo-100">
                    <th className="px-4 py-2 border">Station</th>
                    <th className="px-4 py-2 border">Arrival</th>
                    <th className="px-4 py-2 border">Departure</th>
                    <th className="px-4 py-2 border">Halt Time</th>
                    <th className="px-4 py-2 border">Distance (KM)</th>
                  </tr>
                </thead>
                <tbody>
                  {trainStatus.stations.map((station, index) => (
                    <tr
                      key={index}
                      className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}
                    >
                      <td className="px-4 py-2 border">
                        {station.stationName} ({station.stationCode})
                      </td>
                      <td className="px-4 py-2 border">
                        {station.actual_arrival_time}
                      </td>
                      <td className="px-4 py-2 border">
                        {station.actual_departure_time}
                      </td>
                      <td className="px-4 py-2 border">{station.haltTime}</td>
                      <td className="px-4 py-2 border">{station.distance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-gray-500 text-center mt-6">
            Enter a train number and date to fetch live status.
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveTrainStatus;
