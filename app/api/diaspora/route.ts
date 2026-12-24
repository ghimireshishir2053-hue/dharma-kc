import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { genRefId } from "@/lib/refId";
import { COLLAB_INTERESTS } from "@/content/collabInterests";
import { MUNICIPALITIES } from "@/content/municipalities";
import { fail, logError, readPublicForm } from "@/lib/security/request";
import { CV_KINDS } from "@/lib/submission";
import { assertRoomFor, MAX_UPLOAD_BODY, optFile } from "@/lib/security/upload";
import { Invalid, oneOf, optEmail, optEssay, phone, text } from "@/lib/security/validate";

const INTEREST_IDS = COLLAB_INTERESTS.map((c) => c.id);
const PALIKA_IDS = MUNICIPALITIES.map((m) => m.id);

export async function POST(req: Request) {
  const r = await readPublicForm(req, "diaspora", MAX_UPLOAD_BODY);
  if ("res" in r) return r.res;
  try {
    const refId = genRefId("DL");
    const file = optFile(r.body, "file", CV_KINDS);
    await assertRoomFor(file);
    await prisma.$transaction([
      prisma.diasporaMember.create({
        data: {
          refId,
          name: text(r.body, "name", 100),
          phone: phone(r.body),
          email: optEmail(r.body),
          sector: text(r.body, "sector", 120),
          country: text(r.body, "country", 80),
          palika: oneOf(r.body, "palika", PALIKA_IDS),
          interest: oneOf(r.body, "interest", INTEREST_IDS),
          message: optEssay(r.body, "message"),
          cv: file?.name,
        },
      }),
      ...(file ? [prisma.attachment.create({ data: { refId, ...file } })] : []),
    ]);
    return NextResponse.json({ id: refId });
  } catch (err) {
    if (err instanceof Invalid) return fail(err.message, 400);
    logError("diaspora", err);
    return fail("server_error", 503);
  }
}
