-- AlterTable
ALTER TABLE "Grievance" ADD COLUMN     "email" TEXT;

-- AlterTable
ALTER TABLE "ProjectRequest" ADD COLUMN     "email" TEXT;

-- AlterTable
ALTER TABLE "DiasporaMember" ADD COLUMN     "email" TEXT;

-- CreateTable
CREATE TABLE "Attachment" (
    "refId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Attachment_pkey" PRIMARY KEY ("refId")
);
