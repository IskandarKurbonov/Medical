-- CreateEnum
CREATE TYPE "FieldCategory" AS ENUM ('MEDICAL_DATA', 'ESMO');

-- AlterTable
ALTER TABLE "card_fields" ADD COLUMN "category" "FieldCategory" NOT NULL DEFAULT 'MEDICAL_DATA';
