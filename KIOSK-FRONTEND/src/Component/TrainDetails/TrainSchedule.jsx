import { API_URL } from "../../config";
/* eslint-disable react/prop-types */
import { useState } from "react";

const TrainSchedule = () => {
  const [trainNumber, setTrainNumber] = useState("");
  const [trainData, setTrainData] = useState(null);
  const [error, setError] = useState(null);

  const sampleData = {
    trainNumber: "12051",
    trainName: "Mao Janshatabdi",
    origin: "C Shivaji Mah T",
    destination: "Madgaon",
    stationFrom: "CSMT",
    stationTo: "MAO",
    runningOn: "YYYYYYY",
    journeyClasses: ["EV", "CC", "2S"],
    train_type: ["JS"],
    schedule: [
      {
        stationCode: "CSMT",
        stationName: "C Shivaji Mah T",
        arrivalTime: "--",
        departureTime: "05:10",
        routeNumber: "1",
        haltTime: "--",
        distance: "0",
        dayCount: "1",
        stnSerialNumber: "1",
        boardingDisabled: "false",
      },
      {
        stationCode: "DR",
        stationName: "Dadar",
        arrivalTime: "05:18",
        departureTime: "05:20",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "9",
        dayCount: "1",
        stnSerialNumber: "2",
        boardingDisabled: "false",
      },
      {
        stationCode: "TNA",
        stationName: "Thane",
        arrivalTime: "05:43",
        departureTime: "05:45",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "34",
        dayCount: "1",
        stnSerialNumber: "3",
        boardingDisabled: "false",
      },
      {
        stationCode: "PNVL",
        stationName: "Panvel",
        arrivalTime: "06:23",
        departureTime: "06:25",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "69",
        dayCount: "1",
        stnSerialNumber: "5",
        boardingDisabled: "false",
      },
      {
        stationCode: "CHI",
        stationName: "Chiplun",
        arrivalTime: "10:00",
        departureTime: "10:02",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "325",
        dayCount: "1",
        stnSerialNumber: "6",
        boardingDisabled: "false",
      },
      {
        stationCode: "RN",
        stationName: "Ratnagiri",
        arrivalTime: "11:20",
        departureTime: "11:25",
        routeNumber: "1",
        haltTime: "05:00",
        distance: "431",
        dayCount: "1",
        stnSerialNumber: "7",
        boardingDisabled: "false",
      },
      {
        stationCode: "KKW",
        stationName: "Kankavali",
        arrivalTime: "13:26",
        departureTime: "13:28",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "587",
        dayCount: "1",
        stnSerialNumber: "8",
        boardingDisabled: "false",
      },
      {
        stationCode: "KUDL",
        stationName: "Kudal",
        arrivalTime: "14:00",
        departureTime: "14:02",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "626",
        dayCount: "1",
        stnSerialNumber: "9",
        boardingDisabled: "false",
      },
      {
        stationCode: "SWV",
        stationName: "Sawantwadi Road",
        arrivalTime: "14:20",
        departureTime: "14:22",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "655",
        dayCount: "1",
        stnSerialNumber: "10",
        boardingDisabled: "false",
      },
      {
        stationCode: "THVM",
        stationName: "Thivim",
        arrivalTime: "15:00",
        departureTime: "15:02",
        routeNumber: "1",
        haltTime: "02:00",
        distance: "701",
        dayCount: "1",
        stnSerialNumber: "11",
        boardingDisabled: "false",
      },
      {
        stationCode: "MAO",
        stationName: "Madgaon",
        arrivalTime: "16:30",
        departureTime: "--",
        routeNumber: "1",
        haltTime: "--",
        distance: "765",
        dayCount: "1",
        stnSerialNumber: "12",
        boardingDisabled: "false",
      },
    ],
  };

  const fetchTrainData = async () => {
    try {
      setError(null); // Reset error
      const response = await fetch(
        `${API_URL}/v1/app/train/train-info?train_number=${trainNumber}`
      );
      const data = await response.json();
      if (data.success && data.data.body.length > 0) {
        const train = data.data.body[0].trains[0];
        setTrainData(train);
      } else {
        throw new Error("Train data not found.");
      }
    } catch (err) {
      console.error("API Error:", err);
      // setError("Failed to fetch train data. Showing sample data.");
      setTrainData(sampleData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100 p-8">
      <h1 className="text-3xl font-extrabold text-center text-gray-800 mb-8">
        Train Schedule
      </h1>
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
        {/* Search Input */}
        <div className="flex flex-col justify-start items-start gap-4 mb-6">
          <input
            type="text"
            placeholder="Enter Train Number"
            value={trainNumber}
            onChange={(e) => setTrainNumber(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg p-2 mr-4 focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={fetchTrainData}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition">
            Search
          </button>
        </div>

        {/* Error Message */}
        {error && <div className="mb-4 text-red-500 text-center">{error}</div>}

        {/* Train Details */}
        {trainData && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-indigo-600">
                {trainData.trainName} ({trainData.trainNumber})
              </h2>
              <p className="text-gray-700">
                <strong>From:</strong> {trainData.origin} (
                {trainData.stationFrom}) <strong>To:</strong>{" "}
                {trainData.destination} ({trainData.stationTo})
              </p>
              <p className="text-gray-700">
                <strong>Journey Classes:</strong>{" "}
                {trainData.journeyClasses.join(", ")}
              </p>
              <p className="text-gray-700">
                <strong>Running On:</strong> {trainData.runningOn}
              </p>
              <p className="text-gray-700">
                <strong>Train Type:</strong> {trainData.train_type.join(", ")}
              </p>
            </div>

            {/* Schedule Table */}
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-4">Schedule</h3>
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
                    {trainData.schedule.map((station, index) => (
                      <tr
                        key={index}
                        className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}>
                        <td className="px-4 py-2 border">
                          {station.stationName} ({station.stationCode})
                        </td>
                        <td className="px-4 py-2 border">
                          {station.arrivalTime}
                        </td>
                        <td className="px-4 py-2 border">
                          {station.departureTime}
                        </td>
                        <td className="px-4 py-2 border">{station.haltTime}</td>
                        <td className="px-4 py-2 border">{station.distance}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Placeholder */}
        {!trainData && !error && (
          <div className="text-gray-500 text-center mt-6">
            Enter a train number to fetch schedule details.
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainSchedule;
