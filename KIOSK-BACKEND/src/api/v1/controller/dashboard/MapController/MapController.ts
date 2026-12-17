import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { MapService } from "../../../service/dashboard";
import { GetMapByMapTypeSchema } from "../../../validations";
import { AppError } from "../../../middleware/errorHanding";

export const getMapByMapType = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { map_type } = GetMapByMapTypeSchema.parse(req.params);
    const map = await MapService.getMapByMapType(map_type);
    sendResponse(res, 200, true, "Map retrieved successfully", map);
  } catch (error: any) {
    next(error);
  }
};

export const createMapController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { map_type, map_full_json, map_full_kisok_json } = req.body;

    if (!map_type || !map_full_json) {
      throw new AppError("All fields (map_id, map_type, map_full_json) are required.", 404);
    }

    const newMap = await MapService.upsertMap({ map_type, map_full_json, map_full_kisok_json });
    sendResponse(res, 201, true, "Map created successfully", newMap);
  } catch (error: any) {
    next(error);
  }
};