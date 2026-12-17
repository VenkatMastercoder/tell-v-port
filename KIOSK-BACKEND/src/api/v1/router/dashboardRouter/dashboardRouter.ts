import express, { Router } from 'express';
import MapRouter from './MapRouter/MapRouter';

const dashboardRouter: Router = express.Router();

dashboardRouter.use("/map", MapRouter);

export default dashboardRouter;