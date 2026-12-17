import prisma from '../../../../../../prisma/client/prismaClient';
import { AppError } from '../../../middleware/errorHanding';

export const getAllAmenityCategories = async () => {
  try {
    const amenities = await prisma.amenityCategory.findMany();

    if (amenities.length === 0) {
      throw new AppError("No amenity categories found", 404);
    }

    return amenities;
  } catch (error) {
    throw error;
  }
};

export const getAmenityById = async (amenityId: string) => {
  try {
    const amenity = await prisma.amenityCategory.findUnique({
      where: { id: amenityId },
      include: {
        amenities: true
      }
    });

    if (!amenity) {
      throw new AppError("Amenity category not found", 404);
    }

    return amenity;
  } catch (error) {
    throw error;
  }
};
