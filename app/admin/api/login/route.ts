import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { audit, startSession } from "@/lib/admin/auth";
import { MAX_PASSWORD, verifyPassword } from "@/lib/admin/password";
import { fail, isSameOrigin, logError, readJson } from "@/lib/security/request";
import { clientIp, hit } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return fail("forbidden", 403);
  const ip = clientIp(req);
  const wait = hit(`login:${ip}`, 5, 15 * 60 * 1000);
  if (wait) {
    console.warn(`[admin/login] rate limited ${ip}`);
    return fail("rate_limited", 429, { "Retry-After": String(wait) });
  }

  const r = await readJson(req, 4096);
  if ("res" in r) return r.res;
  const { username, password } = r.body;
  if (typeof username !== "string" || typeof password !== "string" || !username || !password) return fail("missing_fields", 400);
  if (username.length > 100 || password.length > MAX_PASSWORD) return fail("invalid_credentials", 401);

  try {
    const user = await prisma.adminUser.findUnique({ where: { username } });
    if (!(await verifyPassword(password, user?.passwordHash)) || !user) {
      console.warn(`[admin/login] failed sign-in from ${ip}`);
      return fail("invalid_credentials", 401);
    }
    const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
    await startSession(user.id, res);
    await audit(user, "login");
    return res;
  } catch (err) {
    logError("admin/login", err);
    return fail("server_error", 503);
  }
}
