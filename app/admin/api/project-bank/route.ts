import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { readJson } from "@/lib/security/request";
import { oneOf, text } from "@/lib/security/validate";
import { olderThan, PAGE_SIZE, refIdParam } from "@/lib/admin/query";

const STATUSES = ["new", "under_review", "approved", "rejected"] as const;

export const GET = adminRoute("project-bank", async (req) =>
  NextResponse.json(
    await prisma.projectRequest.findMany({ where: olderThan(req), orderBy: { createdAt: "desc" }, take: PAGE_SIZE })
  )
);

export const PUT = adminRoute("project-bank", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const refId = text(r.body, "refId", 40);
  const status = oneOf(r.body, "status", STATUSES);
  const updated = await prisma.projectRequest.update({ where: { refId }, data: { status } });
  await audit(admin, `project-bank.status:${status}`, refId);
  return NextResponse.json(updated);
});

export const DELETE = adminRoute("project-bank", async (req, admin) => {
  const refId = refIdParam(req);
  await prisma.$transaction([
    prisma.projectRequest.delete({ where: { refId } }),
    prisma.attachment.deleteMany({ where: { refId } }),
  ]);
  await audit(admin, "project-bank.delete", refId);
  return NextResponse.json({ success: true });
});
