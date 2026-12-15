import { NextRequest, NextResponse } from "next/server";
import { currentAdmin, type Admin } from "./auth";
import { fail, logError } from "@/lib/security/request";
import { Invalid } from "@/lib/security/validate";

type Handler<C> = (req: NextRequest, admin: Admin, ctx: C) => Promise<NextResponse>;

/** Wraps every admin endpoint, so none can be written without the sign-in check. */
export function adminRoute<C = unknown>(name: string, handler: Handler<C>) {
  return async (req: NextRequest, ctx: C): Promise<NextResponse> => {
    const admin = await currentAdmin(req);
    if (!admin) return fail("unauthorized", 401);
    try {
      const res = await handler(req, admin, ctx);
      res.headers.set("Cache-Control", "no-store");
      return res;
    } catch (err) {
      if (err instanceof Invalid) return fail(err.message, 400);
      if ((err as { code?: string })?.code === "P2025") return fail("not_found", 404);
      logError(`admin/${name}`, err);
      return fail("server_error", 503);
    }
  };
}
