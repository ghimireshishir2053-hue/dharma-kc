import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { genRefId } from "@/lib/refId";
import { COLLAB_INTERESTS } from "@/content/collabInterests";
import { MUNICIPALITIES } from "@/content/municipalities";
import { fail, logError, readPublicForm } from "@/lib/security/request";
import { Invalid, oneOf, optText, phone, text } from "@/lib/security/validate";

const INTEREST_IDS = COLLAB_INTERESTS.map((c) => c.id);
const PALIKA_IDS = MUNICIPALITIES.map((m) => m.id);

export async function POST(req: Request) {
  const r = await readPublicForm(req, "diaspora");
  if ("res" in r) return r.res;
  try {
    const refId = genRefId("DL");
    await prisma.diasporaMember.create({
      data: {
        refId,
        name: text(r.body, "name", 100),
        phone: phone(r.body),
        sector: text(r.body, "sector", 120),
        country: text(r.body, "country", 80),
        palika: oneOf(r.body, "palika", PALIKA_IDS),
        interest: oneOf(r.body, "interest", INTEREST_IDS),
        message: optText(r.body, "message", 5000),
      },
    });
    return NextResponse.json({ id: refId });
  } catch (err) {
    if (err instanceof Invalid) return fail(err.message, 400);
    logError("diaspora", err);
    return fail("server_error", 503);
  }
}
