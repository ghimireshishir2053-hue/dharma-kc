-- Existing rows stay hidden: they were submitted before the form said details are public.
ALTER TABLE "FarmerListing" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "BuyerRegistration" ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "FarmerListing_isPublic_createdAt_idx" ON "FarmerListing"("isPublic", "createdAt");
CREATE INDEX "BuyerRegistration_isPublic_createdAt_idx" ON "BuyerRegistration"("isPublic", "createdAt");
