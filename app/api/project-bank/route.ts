import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { genRefId } from "@/lib/refId";
import { CATEGORIES } from "@/content/categories";
import { fail, logError, readPublicForm } from "@/lib/security/request";
import { Invalid, oneOf, optInt, optText, palikaWard, phone, text } from "@/lib/security/validate";

const CATEGORY_IDS = CATEGORIES.map((c) => c.id);

export async function POST(req: Request) {
  const r = await readPublicForm(req, "project-bank");
  if ("res" in r) return r.res;
  try {
    const refId = genRefId("PB");
    await prisma.projectRequest.create({
      data: {
        refId,
        name: text(r.body, "name", 100),
        phone: phone(r.body),
        ...palikaWard(r.body),
        category: oneOf(r.body, "cat", CATEGORY_IDS),
        title: text(r.body, "title", 200),
        message: text(r.body, "msg", 5000),
        budget: optText(r.body, "budget", 100),
        beneficiaries: optInt(r.body, "benef", 0, 10_000_000),
        org: optText(r.body, "org", 200),
        responsible: optText(r.body, "resp", 200),
      },
    });
    return NextResponse.json({ id: refId });
  } catch (err) {
    if (err instanceof Invalid) return fail(err.message, 400);
    logError("project-bank", err);
    return fail("server_error", 503);
  }
}
