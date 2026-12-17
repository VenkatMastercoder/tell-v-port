import express, { Router } from 'express';
import { AmenityController } from '../../../controller/app';

const AmenityRouter: Router = express.Router();

AmenityRouter.get("/", AmenityController.getAllAmenityCategories);
AmenityRouter.get("/:amenity_id", AmenityController.getAmenityById);

export default AmenityRouter;