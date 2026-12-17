import prisma from "../../../../../../prisma/client/prismaClient";
import { AppError } from "../../../middleware/errorHanding";

export const getMapByMapType = async (map_type: any) => {
  try {
    const map = await prisma.map.findFirst({
      where: { map_type: map_type },
    });

    if (!map) {
      throw new AppError('Map not found', 404);
    }

    return map;
  } catch (error) {
    throw error;
  }
};

export const upsertMap = async (mapData: { map_type: any; map_full_json?: any; map_full_kisok_json?: any }) => {
  try {
    const upsertedMap = await prisma.map.upsert({
      where: {
        map_type: mapData.map_type,
      },
      update: {
        map_full_json: mapData?.map_full_json,
        map_full_kisok_json: mapData?.map_full_kisok_json,
      },
      create: {
        map_type: mapData.map_type,
        map_full_json: mapData?.map_full_json,
        map_full_kisok_json: mapData?.map_full_kisok_json,
      },
    });
    return upsertedMap;
  } catch (error) {
    throw error
  }
};
