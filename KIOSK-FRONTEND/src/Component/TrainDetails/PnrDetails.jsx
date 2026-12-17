import { useState } from "react";

const PnrDetails = () => {
  const [pnrNumber, setPnrNumber] = useState("");
  const [pnrData, setPnrData] = useState(null);
  const [error, setError] = useState(null);

  const sampleData = {
    pnrNumber: "8524877966",
    dateOfJourney: "Feb 9, 2025 11:30:24 AM",
    trainNumber: "11061",
    trainName: "LTT JAYNAGAR EXP",
    sourceStation: "LTT",
    destinationStation: "BSB",
    journeyClass: "SL",
    chartStatus: "Chart Not Prepared",
    passengerList: [
      {
        passengerSerialNumber: 1,
        bookingStatusDetails: "PQWL/35",
        currentStatusDetails: "CAN",
      },
      {
        passengerSerialNumber: 2,
        bookingStatusDetails: "PQWL/36",
        currentStatusDetails: "CAN",
      },
      {
        passengerSerialNumber: 3,
        bookingStatusDetails: "PQWL/37",
        currentStatusDetails: "CAN",
      },
    ],
    bookingFare: 1830,
    ticketFare: 0,
  };

  const fetchPnrData = async () => {
    try {
      setError(null); // Reset error
      const response = await fetch(
        `https://your-api-url.com/v1/app/pnr?pnr_number=${pnrNumber}`
      );
      const data = await response.json();
      if (data.success && data.data) {
        setPnrData(data.data);
      } else {
        throw new Error("PNR data not found.");
      }
    } catch (err) {
      console.error("API Error:", err);
      // setError("Failed to fetch PNR data. Showing sample data.");
      setPnrData(sampleData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100 p-8">
      <h1 className="text-3xl font-extrabold text-center text-gray-800 mb-8">
        PNR Status
      </h1>
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
        {/* Search Input */}
        <div className="flex flex-col justify-start items-start gap-4 mb-6">
          <input
            type="text"
            placeholder="Enter PNR Number"
            value={pnrNumber}
            onChange={(e) => setPnrNumber(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg p-2 mr-4 focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={fetchPnrData}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
          >
            Search
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 text-red-500 text-center">{error}</div>
        )}

        {/* PNR Details */}
        {pnrData && (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-indigo-600">
                PNR: {pnrData.pnrNumber}
              </h2>
              <p className="text-gray-700">
                <strong>Train:</strong> {pnrData.trainName} (
                {pnrData.trainNumber})
              </p>
              <p className="text-gray-700">
                <strong>Journey Date:</strong> {pnrData.dateOfJourney}
              </p>
              <p className="text-gray-700">
                <strong>Source:</strong> {pnrData.sourceStation}
              </p>
              <p className="text-gray-700">
                <strong>Destination:</strong> {pnrData.destinationStation}
              </p>
              <p className="text-gray-700">
                <strong>Class:</strong> {pnrData.journeyClass}
              </p>
              <p className="text-gray-700">
                <strong>Chart Status:</strong> {pnrData.chartStatus}
              </p>
            </div>

            {/* Passenger Details */}
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Passenger Details
            </h3>
            <div className="bg-gray-50 p-4 rounded-lg shadow">
              {pnrData.passengerList.map((passenger) => (
                <div
                  key={passenger.passengerSerialNumber}
                  className="flex justify-between items-center border-b border-gray-200 py-2"
                >
                  <p>
                    <strong>Passenger {passenger.passengerSerialNumber}:</strong>
                  </p>
                  <p>
                    Booking Status: {passenger.bookingStatusDetails}
                  </p>
                  <p>
                    Current Status: {passenger.currentStatusDetails}
                  </p>
                </div>
              ))}
            </div>

            {/* Fare Details */}
            <h3 className="text-lg font-bold text-gray-800 mt-6 mb-4">
              Fare Details
            </h3>
            <div className="bg-gray-50 p-4 rounded-lg shadow">
              <p>
                <strong>Total Fare:</strong> ₹{pnrData.bookingFare}
              </p>
              <p>
                <strong>Ticket Fare:</strong> ₹{pnrData.ticketFare}
              </p>
            </div>
          </>
        )}

        {/* Placeholder */}
        {!pnrData && !error && (
          <div className="text-gray-500 text-center mt-6">
            Enter a PNR number to fetch details.
          </div>
        )}
      </div>
    </div>
  );
};

export default PnrDetails;
