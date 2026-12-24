import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { genRefId } from "@/lib/refId";
import { CATEGORIES } from "@/content/categories";
import { fail, logError, readPublicForm } from "@/lib/security/request";
import { clientIp, hit } from "@/lib/security/rateLimit";
import { LETTER_KINDS } from "@/lib/submission";
import { assertRoomFor, MAX_UPLOAD_BODY, optFile } from "@/lib/security/upload";
import { essay, Invalid, oneOf, optEmail, palikaWard, phone, text } from "@/lib/security/validate";

const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

const STATUS_LABEL: Record<string, { ne: string; en: string; kind: "ok" | "pending" | "new" }> = {
  new: { ne: "पेश गरिएको", en: "Submitted", kind: "new" },
  in_progress: { ne: "कारबाहीमा", en: "In progress", kind: "pending" },
  resolved: { ne: "समाधान", en: "Resolved", kind: "ok" },
};

export async function POST(req: Request) {
  const r = await readPublicForm(req, "grievance", MAX_UPLOAD_BODY);
  if ("res" in r) return r.res;
  try {
    const refId = genRefId("LJ");
    const file = optFile(r.body, "file", LETTER_KINDS);
    await assertRoomFor(file);
    await prisma.$transaction([
      prisma.grievance.create({
        data: {
          refId,
          name: text(r.body, "name", 100),
          phone: phone(r.body),
          email: optEmail(r.body),
          ...palikaWard(r.body),
          category: oneOf(r.body, "cat", CATEGORY_IDS),
          message: essay(r.body, "msg"),
          attachment: file?.name,
        },
      }),
      ...(file ? [prisma.attachment.create({ data: { refId, ...file } })] : []),
    ]);
    return NextResponse.json({ id: refId });
  } catch (err) {
    if (err instanceof Invalid) return fail(err.message, 400);
    logError("grievance", err);
    return fail("server_error", 503);
  }
}

// Public tracking by reference ID. Returns progress only: never the name,
// phone, ward or message, because people often write identifying details in
// the message and the form promises confidentiality.
export async function GET(req: NextRequest) {
  const wait = hit(`track:${clientIp(req)}`, 20, 15 * 60 * 1000);
  if (wait) return fail("rate_limited", 429, { "Retry-After": String(wait) });

  const id = req.nextUrl.searchParams.get("id")?.trim().toUpperCase();
  if (!id || id.length > 40) return fail("missing_id", 400);

  try {
    const row = await prisma.grievance.findUnique({
      where: { refId: id },
      select: { refId: true, category: true, status: true, createdAt: true },
    });
    if (!row) return fail("not_found", 404);

    const cat = CATEGORIES.find((c) => c.id === row.category);
    const status = STATUS_LABEL[row.status];
    return NextResponse.json(
      {
        id: row.refId,
        kindNe: cat?.ne ?? row.category,
        kindEn: cat?.en ?? row.category,
        statusNe: status.ne,
        statusEn: status.en,
        kind: status.kind,
        days: Math.max(0, Math.floor((Date.now() - row.createdAt.getTime()) / 86_400_000)),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    logError("grievance/track", err);
    return fail("server_error", 503);
  }
}
