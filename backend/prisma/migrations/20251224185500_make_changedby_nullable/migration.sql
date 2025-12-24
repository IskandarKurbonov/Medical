-- AlterTable: Make changedBy nullable in card_history
ALTER TABLE "card_history" ALTER COLUMN "changedBy" DROP NOT NULL;
