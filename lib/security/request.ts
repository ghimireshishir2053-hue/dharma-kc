import { NextResponse } from "next/server";
import { clientIp, hit } from "./rateLimit";

export const MAX_BODY_BYTES = 64 * 1024;

export function fail(error: string, status: number, headers?: Record<string, string>) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

/** True when a write comes from a page on this same site. */
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export type Body = Record<string, unknown>;

/** Reads a JSON object, rejecting wrong types and oversized bodies while streaming. */
export async function readJson(req: Request, maxBytes = MAX_BODY_BYTES): Promise<{ body: Body } | { res: NextResponse }> {
  if (!/^application\/json\b/i.test(req.headers.get("content-type") ?? "")) return { res: fail("unsupported_media_type", 415) };
  if (Number(req.headers.get("content-length") ?? 0) > maxBytes) return { res: fail("too_large", 413) };
  if (!req.body) return { res: fail("invalid_json", 400) };

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = req.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return { res: fail("too_large", 413) };
    }
    chunks.push(value);
  }
  try {
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString("utf-8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { res: fail("invalid_json", 400) };
    return { body: parsed as Body };
  } catch {
    return { res: fail("invalid_json", 400) };
  }
}

const HOUR = 60 * 60 * 1000;

/** Shared gate for every public form: same-site, rate limited, small JSON only. */
export async function readPublicForm(req: Request, form: string, maxBytes = MAX_BODY_BYTES): Promise<{ body: Body } | { res: NextResponse }> {
  if (!isSameOrigin(req)) return { res: fail("forbidden", 403) };
  const wait = hit(`form:${form}:${clientIp(req)}`, 8, HOUR) || hit(`form:${form}:all`, 600, HOUR);
  if (wait) return { res: fail("rate_limited", 429, { "Retry-After": String(wait) }) };
  return readJson(req, maxBytes);
}

/** Logs a failure without the submitted values, which can hold personal data. */
export function logError(where: string, err: unknown) {
  const e = err as { name?: string; code?: string };
  console.error(`[${where}] ${e?.name ?? "Error"}${e?.code ? ` ${e.code}` : ""}`);
}
