import express, { Router } from 'express';
import MapRouter from './MapRouter/MapRouter';
import PlatformRouter from './PlatformRouter/PlatformRouter';
import EmergencyRouter from './EmergencyRouter/EmergencyRouter';
import AmenityRouter from './AmenityRouter/AmenityRouter';
import TrainRouter from './TrainRouter/TrainRouter';
import VoiceAssistantRouter from './VoiceAssistantRouter/VoiceAssistantRouter';
import KioskRouter from './KioskRouter/KioskRouter';

const appRouter: Router = express.Router();

appRouter.use("/map", MapRouter);
appRouter.use("/platform", PlatformRouter);
appRouter.use("/emergency", EmergencyRouter);
appRouter.use("/amenity", AmenityRouter);
appRouter.use("/train", TrainRouter);
appRouter.use("/voice-assistant", VoiceAssistantRouter);
appRouter.use("/data", KioskRouter);

export default appRouter;