import crypto from "crypto";
import type { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isSameOrigin, logError } from "@/lib/security/request";

// Server-side admin sessions: a random token in an HttpOnly cookie, with only
// its hash stored. Logging out or changing a password ends sessions at once.

const SESSION_MS = 8 * 60 * 60 * 1000;
const PROD = process.env.NODE_ENV === "production";
// The __Host- prefix makes browsers insist on Secure, Path=/ and no Domain.
export const COOKIE = PROD ? "__Host-admin_session" : "admin_session";

const cookieOptions = { httpOnly: true, secure: PROD, sameSite: "strict" as const, path: "/" };
const hash = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

export type Admin = { id: string; username: string };

export async function startSession(userId: string, res: NextResponse) {
  const token = crypto.randomBytes(32).toString("base64url");
  await prisma.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.adminSession.create({
    data: { tokenHash: hash(token), userId, expiresAt: new Date(Date.now() + SESSION_MS) },
  });
  res.cookies.set(COOKIE, token, { ...cookieOptions, maxAge: SESSION_MS / 1000 });
}

export async function endSession(req: NextRequest, res: NextResponse) {
  const token = req.cookies.get(COOKIE)?.value;
  if (token) await prisma.adminSession.deleteMany({ where: { tokenHash: hash(token) } });
  res.cookies.set(COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

/**
 * The signed-in admin, or null. Async: always `await` it. Writes must also come
 * from this site, because the browser attaches the cookie automatically.
 */
export async function currentAdmin(req: NextRequest): Promise<Admin | null> {
  if (req.method !== "GET" && req.method !== "HEAD" && !isSameOrigin(req)) return null;
  const token = req.cookies.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const s = await prisma.adminSession.findUnique({ where: { tokenHash: hash(token) }, include: { user: true } });
    if (!s || s.expiresAt < new Date()) return null;
    return { id: s.user.id, username: s.user.username };
  } catch (err) {
    logError("admin/session", err);
    return null;
  }
}

/** Records who changed what. Never store personal data in `target`. */
export async function audit(admin: Pick<Admin, "username">, action: string, target?: string) {
  try {
    await prisma.adminAudit.create({ data: { username: admin.username, action, target } });
  } catch (err) {
    logError("admin/audit", err);
  }
}
