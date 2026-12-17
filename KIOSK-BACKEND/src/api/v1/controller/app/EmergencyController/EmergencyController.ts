import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { EmergencyService } from "../../../service/app";

export const getAllEmergencyCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const emergencies = await EmergencyService.getAllEmergencyCategories();
    sendResponse(res, 200, true, "Emergency categories retrieved successfully", emergencies);
  } catch (error: any) {
    next(error);
  }
};

export const getEmergencyById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { emergency_id } = req.params;
    const emergency = await EmergencyService.getEmergencyById(emergency_id);
    sendResponse(res, 200, true, "Emergency details retrieved successfully", emergency);
  } catch (error: any) {
    next(error);
  }
};