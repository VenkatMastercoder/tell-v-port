import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { PlatformService } from "../../../service/app";

export const getAllPlatforms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const platforms = await PlatformService.getAllPlatforms();
    sendResponse(res, 200, true, "Platforms retrieved successfully", platforms);
  } catch (error: any) {
    console.log(error)
    next(error);
  }
};