/*
  Warnings:

  - Added the required column `type` to the `AmenityCategory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `map_full_kisok_json` to the `Map` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AmenityCategoryType" AS ENUM ('CLOAK_ROOM', 'COUNTER', 'RESTROOM', 'FOOD_COURT', 'PARKING', 'STATION_EXIT');

-- AlterTable
ALTER TABLE "AmenityCategory" ADD COLUMN     "type" "AmenityCategoryType" NOT NULL;

-- AlterTable
ALTER TABLE "Map" ADD COLUMN     "map_full_kisok_json" JSONB NOT NULL;
