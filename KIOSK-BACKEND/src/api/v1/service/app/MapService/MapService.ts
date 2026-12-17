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