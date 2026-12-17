import prisma from '../../../../../../prisma/client/prismaClient';
import { AppError } from '../../../middleware/errorHanding';

export const getAllEmergencyCategories = async () => {
  try {
    const emergencies = await prisma.emergencyCategory.findMany();

    if (emergencies.length === 0) {
      throw new AppError("No emergency categories found", 404);
    }

    return emergencies;
  } catch (error) {
    throw error;
  }
};

export const getEmergencyById = async (emergencyId: string) => {
  try {
    const emergency = await prisma.emergencyCategory.findUnique({
      where: { id: emergencyId },
      include: {
        emergencies: {
          select: {
            id: true,
            name: true,
            location_description: true,
            location_corianates: true,
            contact: true,
            availability: true,
          },
        },
      },
    });

    if (!emergency) {
      throw new AppError("Emergency category not found", 404);
    }

    return emergency;
  } catch (error) {
    throw error;
  }
};