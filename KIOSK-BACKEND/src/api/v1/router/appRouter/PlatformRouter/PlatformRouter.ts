import express, { Router } from 'express';
import { PlatformController } from '../../../controller/app';

const PlatformRouter: Router = express.Router();

PlatformRouter.get("/", PlatformController.getAllPlatforms);

export default PlatformRouter;