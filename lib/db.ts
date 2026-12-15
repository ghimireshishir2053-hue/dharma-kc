import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// "minimal" keeps submitted values (names, phones, messages) out of error text.
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ errorFormat: "minimal" });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
