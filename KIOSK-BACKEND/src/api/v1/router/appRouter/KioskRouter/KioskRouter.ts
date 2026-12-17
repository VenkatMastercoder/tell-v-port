import express, { Router } from 'express';
import { TrainController } from '../../../controller/app';
const KioskRouter: Router = express.Router();

KioskRouter.get("/", TrainController.queryController);


export default KioskRouter;

