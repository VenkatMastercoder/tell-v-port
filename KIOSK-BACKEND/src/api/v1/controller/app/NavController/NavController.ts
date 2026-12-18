import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { NavService } from "../../../service/app";
import { KioskObservationSchema, NavRouteSchema } from "../../../validations";

const wrap = (fn: (req: Request) => Promise<unknown>, message: string) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    sendResponse(res, 200, true, message, await fn(req));
  } catch (error) {
    next(error);
  }
};

export const getGraph = wrap(() => NavService.getGraphSummary(), "Navigation graph built");
export const getDemoMap = wrap(async () => ({ map_type: "MAP2D", map_full_json: NavService.loadDemoMap() }), "Demo station map");
export const postRoute = wrap((req) => NavService.planRoute(NavRouteSchema.parse(req.body)), "Route planned");
export const postKioskObservations = wrap((req) => {
  const b = KioskObservationSchema.parse(req.body);
  return NavService.addKioskObservations(b.kioskId, b.observations, !!b.commissioning);
}, "Observations received");
export const postFinishCommissioning = wrap(() => NavService.finishCommissioning(), "Commissioning complete");
export const getCalibration = wrap(() => NavService.getCalibration(), "Calibration");
export const getCrowd = wrap(() => NavService.getCrowd(), "Crowd estimate");
