import express, { Router } from 'express';
import { MapController } from '../../../controller/app';

const MapRouter: Router = express.Router();

MapRouter.get("/", MapController.getMapByMapType);

export default MapRouter;