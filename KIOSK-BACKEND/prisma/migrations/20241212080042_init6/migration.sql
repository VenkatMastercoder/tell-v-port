/*
  Warnings:

  - A unique constraint covering the columns `[map_type]` on the table `Map` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Map_map_type_key" ON "Map"("map_type");
