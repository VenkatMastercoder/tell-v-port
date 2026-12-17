/*
  Warnings:

  - Added the required column `train_info` to the `Platform` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `platform_location_corianates` on the `Platform` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Platform" ADD COLUMN     "train_info" JSONB NOT NULL,
DROP COLUMN "platform_location_corianates",
ADD COLUMN     "platform_location_corianates" JSONB NOT NULL;
