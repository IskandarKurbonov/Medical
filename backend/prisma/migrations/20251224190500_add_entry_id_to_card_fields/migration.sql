-- AlterTable: Add entryId to card_fields for grouping fields of one entry
ALTER TABLE "card_fields" ADD COLUMN "entryId" TEXT;
