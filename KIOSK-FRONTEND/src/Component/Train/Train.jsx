import { MapPinned, Ticket, TrainFront } from "lucide-react";
import { Link } from "react-router-dom";

const Train = () => {
  return (
    <div className="p-5 space-y-8">
      {/* Header */}
      <p className="font-[Poppins] text-xl uppercase text-gray-800 tracking-wide font-bold">
        Everything About Train
      </p>

      {/* PNR Status */}
      <Link to="/train/1">
        <div className="bg-white border border-[#2F2F8F] text-black px-3 py-3 rounded-lg shadow-md hover:bg-gray-100 flex justify-start items-center gap-2 transition-all transform hover:scale-105 my-5">
          <Ticket className="text-blue-600" size={28} />
          <p className="font-[Poppins] text-base text-gray-700">
            Know your PNR Status
          </p>
        </div>
      </Link>

      {/* Train Info */}
      <Link to="/train/2">
        <div className="bg-white border border-[#2F2F8F] text-black px-3 py-3 rounded-lg shadow-md hover:bg-gray-100 flex justify-start items-center gap-2 transition-all transform hover:scale-105 my-5">
          <TrainFront className="text-blue-600" size={28} />
          <p className="font-[Poppins] text-base text-gray-700">
            Know your Train Info
          </p>
        </div>
      </Link>

      {/* Train Live Status */}
      <Link to="/train/3">
        <div className="bg-white border border-[#2F2F8F] text-black px-3 py-3 rounded-lg shadow-md hover:bg-gray-100 flex justify-start items-center gap-2 transition-all transform hover:scale-105 my-5">
          <MapPinned className="text-blue-600" size={28} />
          <p className="font-[Poppins] text-base text-gray-700">
            Know your Train Live Status
          </p>
        </div>
      </Link>

      {/* Back Button */}
      <div>
        <Link to="/">
          <button className="bg-black text-white py-2 px-6 font-[Poppins] text-sm uppercase tracking-wide rounded-md hover:bg-gray-800 transition-all">
            Back
          </button>
        </Link>
      </div>
    </div>
  );
};

export default Train;
