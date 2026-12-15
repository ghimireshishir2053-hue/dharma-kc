-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ProduceId" AS ENUM ('coffee', 'orange', 'ginger', 'vegetable', 'dairy', 'honey', 'cardamom', 'potato', 'maize', 'other');

-- CreateEnum
CREATE TYPE "GrievanceStatus" AS ENUM ('new', 'in_progress', 'resolved');

-- CreateEnum
CREATE TYPE "ProjectRequestStatus" AS ENUM ('new', 'under_review', 'approved', 'rejected');

-- CreateEnum
CREATE TYPE "DiasporaReviewStatus" AS ENUM ('new', 'contacted', 'archived');

-- CreateTable
CREATE TABLE "FarmerListing" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "palika" TEXT NOT NULL,
    "ward" INTEGER NOT NULL,
    "produce" "ProduceId" NOT NULL,
    "otherProduce" TEXT,
    "qty" TEXT NOT NULL,
    "price" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FarmerListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BuyerRegistration" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "business" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "produce" "ProduceId" NOT NULL,
    "otherProduce" TEXT,
    "qty" TEXT NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BuyerRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "farmerListingId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "detail" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "cat" TEXT NOT NULL,
    "palika" TEXT NOT NULL,
    "titleNe" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "progress" INTEGER,
    "budgetNe" TEXT NOT NULL,
    "budgetEn" TEXT NOT NULL,
    "startNe" TEXT NOT NULL,
    "startEn" TEXT NOT NULL,
    "etaNe" TEXT NOT NULL,
    "etaEn" TEXT NOT NULL,
    "updateNe" TEXT NOT NULL,
    "updateEn" TEXT NOT NULL,
    "tagsNe" TEXT[],
    "tagsEn" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Grievance" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "palika" TEXT NOT NULL,
    "ward" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "attachment" TEXT,
    "status" "GrievanceStatus" NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Grievance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectRequest" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "palika" TEXT NOT NULL,
    "ward" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "budget" TEXT,
    "beneficiaries" INTEGER,
    "org" TEXT,
    "responsible" TEXT,
    "message" TEXT NOT NULL,
    "attachment" TEXT,
    "status" "ProjectRequestStatus" NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiasporaMember" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "sector" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "palika" TEXT NOT NULL,
    "interest" TEXT NOT NULL,
    "message" TEXT,
    "cv" TEXT,
    "status" "DiasporaReviewStatus" NOT NULL DEFAULT 'new',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DiasporaMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "titleNe" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "timeNe" TEXT NOT NULL,
    "timeEn" TEXT NOT NULL,
    "locNe" TEXT NOT NULL,
    "locEn" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PalikaProfile" (
    "id" TEXT NOT NULL,
    "palika" TEXT NOT NULL,
    "primaryNe" TEXT NOT NULL,
    "primaryEn" TEXT NOT NULL,
    "primaryDescNe" TEXT NOT NULL,
    "primaryDescEn" TEXT NOT NULL,
    "primaryImg" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PalikaProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Attraction" (
    "id" TEXT NOT NULL,
    "palikaProfileId" TEXT NOT NULL,
    "placeNe" TEXT NOT NULL,
    "placeEn" TEXT NOT NULL,
    "descNe" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "typeNe" TEXT NOT NULL,
    "typeEn" TEXT NOT NULL,
    "infoLink" TEXT NOT NULL,
    "img" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Attraction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Video" (
    "id" TEXT NOT NULL,
    "refId" TEXT NOT NULL,
    "titleNe" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "youtubeId" TEXT,
    "dateNe" TEXT NOT NULL,
    "dateEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Video_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteContent" (
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteContent_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "AdminUser" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminSession" (
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateTable
CREATE TABLE "AdminAudit" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "target" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FarmerListing_refId_key" ON "FarmerListing"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "BuyerRegistration_refId_key" ON "BuyerRegistration"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "BuyerRegistration_phone_produce_key" ON "BuyerRegistration"("phone", "produce");

-- CreateIndex
CREATE UNIQUE INDEX "Project_refId_key" ON "Project"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "Grievance_refId_key" ON "Grievance"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectRequest_refId_key" ON "ProjectRequest"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "DiasporaMember_refId_key" ON "DiasporaMember"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "Event_refId_key" ON "Event"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "PalikaProfile_palika_key" ON "PalikaProfile"("palika");

-- CreateIndex
CREATE UNIQUE INDEX "Video_refId_key" ON "Video"("refId");

-- CreateIndex
CREATE UNIQUE INDEX "AdminUser_username_key" ON "AdminUser"("username");

-- CreateIndex
CREATE INDEX "AdminAudit_createdAt_idx" ON "AdminAudit"("createdAt");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_farmerListingId_fkey" FOREIGN KEY ("farmerListingId") REFERENCES "FarmerListing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "BuyerRegistration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attraction" ADD CONSTRAINT "Attraction_palikaProfileId_fkey" FOREIGN KEY ("palikaProfileId") REFERENCES "PalikaProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminSession" ADD CONSTRAINT "AdminSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

