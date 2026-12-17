import prisma from '../../../../../../prisma/client/prismaClient';
import { AppError } from '../../../middleware/errorHanding';

export const getAllPlatforms = async () => {
  try {
    const platforms = await prisma.platform.findMany();

    if (platforms.length === 0) {
      throw new AppError("No platforms found", 404);
    }

    return platforms;
  } catch (error) {
    throw error;
  }
};