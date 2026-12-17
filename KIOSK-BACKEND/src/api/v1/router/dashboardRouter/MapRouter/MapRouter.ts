import express, { Router } from 'express';
import { MapController } from '../../../controller/dashboard';

const MapRouter: Router = express.Router();

MapRouter.get("/", MapController.getMapByMapType);
MapRouter.post("/", MapController.createMapController);

export default MapRouter;