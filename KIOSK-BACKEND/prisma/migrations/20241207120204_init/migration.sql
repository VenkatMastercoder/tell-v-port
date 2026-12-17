-- CreateEnum
CREATE TYPE "CategoryTypes" AS ENUM ('Platform', 'Emergency', 'Amenity');

-- CreateEnum
CREATE TYPE "MapTypes" AS ENUM ('MAP2D', 'MAP3D');

-- CreateTable
CREATE TABLE "Map" (
    "map_id" TEXT NOT NULL,
    "map_type" "MapTypes" NOT NULL,
    "map_full_json" JSONB NOT NULL
);

-- CreateTable
CREATE TABLE "Platform" (
    "platform_id" TEXT NOT NULL,
    "type" "CategoryTypes" NOT NULL,
    "platform_name" TEXT NOT NULL,
    "platform_lastest_train_name" TEXT NOT NULL,
    "platform_lastest_train_number" TEXT NOT NULL,
    "platform_location_description" TEXT NOT NULL,
    "platform_location_corianates" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "EmergencyCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "CategoryTypes" NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmergencyCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmergencyDetail" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location_description" TEXT NOT NULL,
    "location_corianates" TEXT NOT NULL,
    "contact" TEXT,
    "availability" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmergencyDetail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AmenityCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AmenityCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AmenityDetail" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location_description" TEXT NOT NULL,
    "location_corianates" TEXT NOT NULL,
    "description" TEXT,
    "availability" TEXT NOT NULL,
    "contact" TEXT,
    "categoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AmenityDetail_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Map_map_id_key" ON "Map"("map_id");

-- CreateIndex
CREATE UNIQUE INDEX "Platform_platform_id_key" ON "Platform"("platform_id");

-- CreateIndex
CREATE UNIQUE INDEX "EmergencyCategory_name_key" ON "EmergencyCategory"("name");

-- CreateIndex
CREATE UNIQUE INDEX "AmenityCategory_name_key" ON "AmenityCategory"("name");

-- AddForeignKey
ALTER TABLE "EmergencyDetail" ADD CONSTRAINT "EmergencyDetail_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "EmergencyCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AmenityDetail" ADD CONSTRAINT "AmenityDetail_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "AmenityCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
