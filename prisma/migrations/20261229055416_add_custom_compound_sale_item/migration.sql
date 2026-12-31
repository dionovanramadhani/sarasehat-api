-- DropForeignKey
ALTER TABLE "sale_items" DROP CONSTRAINT "sale_items_productId_fkey";

-- DropForeignKey
ALTER TABLE "sale_items" DROP CONSTRAINT "sale_items_unitId_fkey";

-- AlterTable
ALTER TABLE "sale_items" ADD COLUMN     "customItemName" TEXT,
ADD COLUMN     "customUnitName" TEXT,
ADD COLUMN     "isCustomCompound" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "productId" DROP NOT NULL,
ALTER COLUMN "unitId" DROP NOT NULL,
ALTER COLUMN "qtyBase" SET DEFAULT 0;

-- AddForeignKey
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_items" ADD CONSTRAINT "sale_items_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "units"("id") ON DELETE SET NULL ON UPDATE CASCADE;
