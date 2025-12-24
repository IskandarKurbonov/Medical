-- AddForeignKey
ALTER TABLE "card_history" ADD CONSTRAINT "card_history_changedBy_fkey" FOREIGN KEY ("changedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
