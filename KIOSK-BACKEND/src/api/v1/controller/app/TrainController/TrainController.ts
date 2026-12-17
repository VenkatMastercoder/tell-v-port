import { NextFunction, Request, Response } from "express";
import { sendResponse } from "../../../utils/sendResponse";
import { TrainService } from "../../../service/app";

export const getPNRStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { pnr } = req.query;

    if (!pnr || typeof pnr !== "string") {
      throw new Error("PNR number is required and should be a string.");
    }

    const pnrStatus = await TrainService.getPNRStatus(pnr);
    sendResponse(res, 200, true, "PNR status retrieved successfully", pnrStatus);
  } catch (error: any) {
    console.log(error)
    next(error);
  }
};

export const getTrainInfo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { train_number } = req.query;

    if (!train_number || typeof train_number !== "string") {
      throw new Error("Train number is required and should be a string.");
    }

    const trainInfo = await TrainService.getTrainInfo(train_number);
    sendResponse(res, 200, true, "Train information retrieved successfully", trainInfo);
  } catch (error: any) {
    next(error);
  }
};

export const getTrainLiveStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { train_number, date } = req.query;

    console.log(train_number, date)

    const liveStatus = await TrainService.getTrainLiveStatus(train_number, date);
    sendResponse(res, 200, true, "Live train status retrieved successfully", liveStatus);
  } catch (error: any) {
    next(error);
  }
};

export const queryController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type } = req.query;
    const liveStatus = await TrainService.queryService(type);
    sendResponse(res, 200, true, "Live train status retrieved successfully", liveStatus);
  } catch (error: any) {
    next(error);
  }
};