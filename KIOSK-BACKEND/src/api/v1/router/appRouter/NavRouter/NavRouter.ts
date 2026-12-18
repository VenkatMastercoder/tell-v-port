import express, { Router } from "express";
import { NavController } from "../../../controller/app";

const NavRouter: Router = express.Router();

NavRouter.get("/graph", NavController.getGraph);
NavRouter.get("/demo-map", NavController.getDemoMap);
NavRouter.post("/route", NavController.postRoute);
NavRouter.post("/kiosk/observations", NavController.postKioskObservations);
NavRouter.post("/kiosk/commission", NavController.postFinishCommissioning);
NavRouter.get("/calibration", NavController.getCalibration);
NavRouter.get("/crowd", NavController.getCrowd);

export default NavRouter;
