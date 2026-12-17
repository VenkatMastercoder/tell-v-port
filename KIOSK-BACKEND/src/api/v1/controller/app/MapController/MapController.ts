import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { MapService } from "../../../service/app";
import { GetMapByMapTypeSchema } from "../../../validations";

export const getMapByMapType = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { map_type } = GetMapByMapTypeSchema.parse(req.query);
    const map = await MapService.getMapByMapType(map_type);
    sendResponse(res, 200, true, "Map retrieved successfully", map);
  } catch (error: any) {
    next(error);
  }
};