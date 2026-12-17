import axios from 'axios';
import { AppError } from '../../../middleware/errorHanding';
import prisma from '../../../../../../prisma/client/prismaClient';

export const getPNRStatus = async (pnr: string) => {
  try {
    const options = {
      method: 'GET',
      url: `https://irctc-indian-railway-pnr-status.p.rapidapi.com/getPNRStatus/${pnr}`,
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_PNR_KEY,
        'x-rapidapi-host': 'indian-railway-irctc.p.rapidapi.com',
        'x-rapid-api': 'rapid-api-database'
      }
    };

    const response = await axios.request(options);

    if (response.status !== 200) {
      throw new AppError("Failed to retrieve PNR status", response.status);
    }

    return response.data;
  } catch (error: any) {
    console.error("Error fetching PNR status:", error.message);
    throw new AppError(error.response?.data?.message || "PNR status service error", error.response?.status || 500);
  }
};

export const getTrainInfo = async (trainNumber: string) => {
  try {
    const options = {
      method: 'GET',
      url: `https://indian-railway-irctc.p.rapidapi.com/api/trains-search/v1/train/${trainNumber}`,
      params: {
        isH5: 'true',
        client: 'web'
      },
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_TRAIN_KEY,
        'x-rapidapi-host': 'indian-railway-irctc.p.rapidapi.com',
        'x-rapid-api': 'rapid-api-database'
      }
    };

    const response = await axios.request(options);

    if (response.status !== 200) {
      throw new AppError("Failed to retrieve train information", response.status);
    }

    return response.data;
  } catch (error: any) {
    console.error("Error fetching train information:", error.message);
    throw new AppError(error.response?.data?.message || "Train information service error", error.response?.status || 500);
  }
};

export const getTrainLiveStatus = async (train_number: any, date: any) => {
  try {
    const options = {
      method: 'GET',
      url: 'https://indian-railway-irctc.p.rapidapi.com/api/trains/v1/train/status',
      params: {
        departure_date: date,
        isH5: 'true',
        client: 'web',
        train_number: train_number
      },
      headers: {
        'x-rapidapi-key': process.env.RAPIDAPI_TRAIN_KEY,
        'x-rapidapi-host': 'indian-railway-irctc.p.rapidapi.com',
        'x-rapid-api': 'rapid-api-database'
      }
    };

    const response = await axios.request(options);

    if (response.status !== 200) {
      throw new AppError("Failed to retrieve live train status", response.status);
    }

    return response.data;
  } catch (error: any) {
    console.error("Error fetching live train status:", error);
    throw new AppError(error.response?.data?.message || "Live train status service error", error.response?.status || 500);
  }
};

export const queryService = async (type: any) => {
  try {
    // Platform
    const data = await prisma.amenityCategory.findMany()
    return data;
  } catch (error: any) {
    console.error("Error fetching live train status:", error);
    throw new AppError(error.response?.data?.message || "Live train status service error", error.response?.status || 500);
  }
};