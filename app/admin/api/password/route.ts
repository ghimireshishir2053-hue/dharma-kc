import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit, startSession } from "@/lib/admin/auth";
import { hashPassword, MAX_PASSWORD, MIN_PASSWORD, verifyPassword } from "@/lib/admin/password";
import { fail, readJson } from "@/lib/security/request";
import { hit } from "@/lib/security/rateLimit";

// Changing the password signs out every other device.
export const POST = adminRoute("password", async (req, admin) => {
  if (hit(`password:${admin.id}`, 5, 15 * 60 * 1000)) return fail("rate_limited", 429);
  const r = await readJson(req, 4096);
  if ("res" in r) return r.res;
  const { current, next } = r.body;
  if (typeof current !== "string" || typeof next !== "string") return fail("missing_fields", 400);
  if (next.length < MIN_PASSWORD || next.length > MAX_PASSWORD) return fail("weak_password", 400);
  const user = await prisma.adminUser.findUniqueOrThrow({ where: { id: admin.id } });
  if (current.length > MAX_PASSWORD || !(await verifyPassword(current, user.passwordHash))) return fail("invalid_credentials", 403);

  await prisma.$transaction([
    prisma.adminUser.update({ where: { id: admin.id }, data: { passwordHash: await hashPassword(next) } }),
    prisma.adminSession.deleteMany({ where: { userId: admin.id } }),
  ]);
  const res = NextResponse.json({ ok: true });
  await startSession(admin.id, res);
  await audit(admin, "password.change");
  return res;
});
