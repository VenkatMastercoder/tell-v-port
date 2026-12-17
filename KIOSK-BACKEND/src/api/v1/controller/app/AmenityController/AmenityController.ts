import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { AmenityService } from "../../../service/app";

export const getAllAmenityCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const amenities = await AmenityService.getAllAmenityCategories();
    sendResponse(res, 200, true, "Amenity categories retrieved successfully", amenities);
  } catch (error: any) {
    next(error);
  }
};

export const getAmenityById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { amenity_id } = req.params;
    const amenity = await AmenityService.getAmenityById(amenity_id);
    sendResponse(res, 200, true, "Amenity details retrieved successfully", amenity);
  } catch (error: any) {
    next(error);
  }
};