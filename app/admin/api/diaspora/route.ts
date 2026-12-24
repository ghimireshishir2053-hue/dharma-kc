import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { readJson } from "@/lib/security/request";
import { oneOf, text } from "@/lib/security/validate";
import { olderThan, PAGE_SIZE, refIdParam } from "@/lib/admin/query";

const STATUSES = ["new", "contacted", "archived"] as const;

export const GET = adminRoute("diaspora", async (req) =>
  NextResponse.json(
    await prisma.diasporaMember.findMany({ where: olderThan(req), orderBy: { createdAt: "desc" }, take: PAGE_SIZE })
  )
);

export const PUT = adminRoute("diaspora", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const refId = text(r.body, "refId", 40);
  const status = oneOf(r.body, "status", STATUSES);
  const updated = await prisma.diasporaMember.update({ where: { refId }, data: { status } });
  await audit(admin, `diaspora.status:${status}`, refId);
  return NextResponse.json(updated);
});

export const DELETE = adminRoute("diaspora", async (req, admin) => {
  const refId = refIdParam(req);
  await prisma.$transaction([
    prisma.diasporaMember.delete({ where: { refId } }),
    prisma.attachment.deleteMany({ where: { refId } }),
  ]);
  await audit(admin, "diaspora.delete", refId);
  return NextResponse.json({ success: true });
});
