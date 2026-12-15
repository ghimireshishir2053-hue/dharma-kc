import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";

export const GET = adminRoute("activity", async () =>
  NextResponse.json(await prisma.adminAudit.findMany({ orderBy: { createdAt: "desc" }, take: 100 }))
);
