/*
  Warnings:

  - You are about to drop the column `platform_location_corianates` on the `Platform` table. All the data in the column will be lost.
  - You are about to drop the column `train_info` on the `Platform` table. All the data in the column will be lost.
  - Added the required column `arrival_time` to the `Platform` table without a default value. This is not possible if the table is not empty.
  - Added the required column `departure_time` to the `Platform` table without a default value. This is not possible if the table is not empty.
  - Added the required column `next_train` to the `Platform` table without a default value. This is not possible if the table is not empty.
  - Added the required column `platform_location_latitude` to the `Platform` table without a default value. This is not possible if the table is not empty.
  - Added the required column `platform_location_longitude` to the `Platform` table without a default value. This is not possible if the table is not empty.
  - Added the required column `train_from` to the `Platform` table without a default value. This is not possible if the table is not empty.
  - Added the required column `train_to` to the `Platform` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Platform" DROP COLUMN "platform_location_corianates",
DROP COLUMN "train_info",
ADD COLUMN     "arrival_time" TEXT NOT NULL,
ADD COLUMN     "departure_time" TEXT NOT NULL,
ADD COLUMN     "next_train" TEXT NOT NULL,
ADD COLUMN     "platform_location_latitude" TEXT NOT NULL,
ADD COLUMN     "platform_location_longitude" TEXT NOT NULL,
ADD COLUMN     "train_from" TEXT NOT NULL,
ADD COLUMN     "train_to" TEXT NOT NULL;
