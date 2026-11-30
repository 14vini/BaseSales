-- CreateEnum
CREATE TYPE "OperatorRole" AS ENUM ('ADMIN', 'CASHIER');

-- CreateEnum
CREATE TYPE "ServiceType" AS ENUM ('COUNTER', 'DINE_IN', 'TAKE_AWAY', 'DELIVERY');

-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM ('PENDING', 'PREPARING', 'READY', 'DELIVERED');

-- AlterTable
ALTER TABLE "Operator" ADD COLUMN     "role" "OperatorRole" NOT NULL DEFAULT 'CASHIER';

-- CreateTable
CREATE TABLE "DiningTable" (
    "id" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiningTable_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Sale" ADD COLUMN     "serviceType" "ServiceType" NOT NULL DEFAULT 'COUNTER',
ADD COLUMN     "tableId" TEXT,
ADD COLUMN     "customerName" TEXT,
ADD COLUMN     "deliveryStatus" "DeliveryStatus";

-- CreateIndex
CREATE UNIQUE INDEX "DiningTable_number_key" ON "DiningTable"("number");

-- CreateIndex
CREATE INDEX "Sale_tableId_idx" ON "Sale"("tableId");

-- CreateIndex
CREATE INDEX "Sale_serviceType_idx" ON "Sale"("serviceType");

-- CreateIndex
CREATE INDEX "Sale_deliveryStatus_idx" ON "Sale"("deliveryStatus");

-- AddForeignKey
ALTER TABLE "Sale" ADD CONSTRAINT "Sale_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "DiningTable"("id") ON DELETE SET NULL ON UPDATE CASCADE;
