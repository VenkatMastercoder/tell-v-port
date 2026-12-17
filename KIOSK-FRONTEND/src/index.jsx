import "./index.css";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import SideBar from "./Component/SideBar/SideBar";
import AppLayout from "./layout/AppLayout";
import Train from "./Component/Train/Train";
import Platform from "./Component/Platform/Platform";
import Restroom from "./Component/Restroom/Restroom";
import Clockroom from "./Component/Clockroom/Clockroom";
import Counters from "./Component/Counters/Counters";
import FoodCourt from "./Component/FoodCourt/FoodCourt";
import Parking from "./Component/Parking/Parking";
import Entry from "./Component/Entry/Entry";
import Exit from "./Component/Exit/Exit";
import PnrDetails from "./Component/TrainDetails/PnrDetails";
import TrainSchedule from "./Component/TrainDetails/TrainSchedule";
import LiveTrainStatus from "./Component/TrainDetails/LiveTrainStatus";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: <SideBar />,
      },
      {
        path: "/train",
        element: <Train />,
      },
      {
        path: "/platfrom",
        element: <Platform />,
      },
      {
        path: "/train/1",
        element: <PnrDetails />,
      },
      {
        path: "/train/2",
        element: <TrainSchedule />,
      },
      {
        path: "/train/3",
        element: <LiveTrainStatus />,
      },
      {
        path: "/clockroom",
        element: <Clockroom />,
      },
      {
        path: "/counter",
        element: <Counters />,
      },
      {
        path: "/restroom",
        element: <Restroom />,
      },
      {
        path: "/foodcourt", // Remove the :id parameter
        element: <FoodCourt />,
      },
      {
        path: "/parking",
        element: <Parking />,
      },
      {
        path: "/entry",
        element: <Entry />,
      },
      {
        path: "/exit",
        element: <Exit />,
      },
    ],
  },
]);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<RouterProvider router={router} />);
