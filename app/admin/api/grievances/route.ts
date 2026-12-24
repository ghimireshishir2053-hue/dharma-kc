import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { readJson } from "@/lib/security/request";
import { oneOf, text } from "@/lib/security/validate";
import { olderThan, PAGE_SIZE, refIdParam } from "@/lib/admin/query";

const STATUSES = ["new", "in_progress", "resolved"] as const;

export const GET = adminRoute("grievances", async (req) =>
  NextResponse.json(
    await prisma.grievance.findMany({ where: olderThan(req), orderBy: { createdAt: "desc" }, take: PAGE_SIZE })
  )
);

export const PUT = adminRoute("grievances", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const refId = text(r.body, "refId", 40);
  const status = oneOf(r.body, "status", STATUSES);
  const updated = await prisma.grievance.update({ where: { refId }, data: { status } });
  await audit(admin, `grievances.status:${status}`, refId);
  return NextResponse.json(updated);
});

export const DELETE = adminRoute("grievances", async (req, admin) => {
  const refId = refIdParam(req);
  await prisma.$transaction([
    prisma.grievance.delete({ where: { refId } }),
    prisma.attachment.deleteMany({ where: { refId } }),
  ]);
  await audit(admin, "grievances.delete", refId);
  return NextResponse.json({ success: true });
});
