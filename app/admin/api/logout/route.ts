import { NextRequest, NextResponse } from "next/server";
import { endSession } from "@/lib/admin/auth";
import { fail, isSameOrigin, logError } from "@/lib/security/request";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return fail("forbidden", 403);
  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  try {
    await endSession(req, res);
    return res;
  } catch (err) {
    logError("admin/logout", err);
    return fail("server_error", 503);
  }
}
