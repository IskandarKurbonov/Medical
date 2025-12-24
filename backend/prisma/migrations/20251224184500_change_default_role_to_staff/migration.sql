-- AlterTable: Change default role from MEDICAL_STAFF to STAFF
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'STAFF';
