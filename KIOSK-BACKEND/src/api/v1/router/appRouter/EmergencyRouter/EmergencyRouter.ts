import express, { Router } from 'express';
import { EmergencyController } from '../../../controller/app';

const EmergencyRouter: Router = express.Router();

EmergencyRouter.get("/", EmergencyController.getAllEmergencyCategories);
EmergencyRouter.get("/:emergency_id", EmergencyController.getEmergencyById);

export default EmergencyRouter;