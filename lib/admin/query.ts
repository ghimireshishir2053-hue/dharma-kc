import type { NextRequest } from "next/server";
import { Invalid } from "@/lib/security/validate";

export const PAGE_SIZE = 200;

/** `?before=<ISO date>` pages back through older records. */
export function olderThan(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("before");
  if (!raw) return {};
  const before = new Date(raw);
  if (Number.isNaN(before.getTime())) throw new Invalid("before");
  return { createdAt: { lt: before } };
}

export function refIdParam(req: NextRequest): string {
  const refId = req.nextUrl.searchParams.get("refId");
  if (!refId || refId.length > 40) throw new Invalid("refId");
  return refId;
}
