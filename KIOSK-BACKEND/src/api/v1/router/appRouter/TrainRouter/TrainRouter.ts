import express, { Router } from 'express';
import { TrainController } from '../../../controller/app';
const TrainRouter: Router = express.Router();

TrainRouter.get("/pnr",TrainController.getPNRStatus);
TrainRouter.get("/train-info",TrainController.getTrainInfo);
TrainRouter.get("/train-live-status",TrainController.getTrainLiveStatus);

export default TrainRouter;