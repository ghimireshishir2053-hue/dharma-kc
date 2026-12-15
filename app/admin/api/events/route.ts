import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { refIdParam } from "@/lib/admin/query";
import { genRefId } from "@/lib/refId";
import { EVENT_KINDS } from "@/content/eventKinds";
import { readJson, type Body } from "@/lib/security/request";
import { isCalendarDate } from "@/lib/bsCalendar";
import { Invalid, oneOf, optText, text } from "@/lib/security/validate";

const KIND_IDS = EVENT_KINDS.map((k) => k.id as string);

function eventData(b: Body) {
  const date = text(b, "date", 10);
  if (!isCalendarDate(date)) throw new Invalid("date");
  const opt = (field: string, max: number) => optText(b, field, max) ?? "";
  const titleNe = opt("titleNe", 200);
  const titleEn = opt("titleEn", 200);
  if (!titleNe && !titleEn) throw new Invalid("title");
  return {
    date, titleNe, titleEn,
    timeNe: opt("timeNe", 80), timeEn: opt("timeEn", 80),
    locNe: opt("locNe", 200), locEn: opt("locEn", 200),
    detailsNe: opt("detailsNe", 3000), detailsEn: opt("detailsEn", 3000),
    kind: oneOf(b, "kind", KIND_IDS),
  };
}

export const GET = adminRoute("events", async () =>
  NextResponse.json(await prisma.event.findMany({ orderBy: { date: "asc" } }))
);

export const POST = adminRoute("events", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const created = await prisma.event.create({ data: { refId: genRefId("EV"), ...eventData(r.body) } });
  await audit(admin, "events.create", created.refId);
  return NextResponse.json(created);
});

export const PUT = adminRoute("events", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const refId = text(r.body, "refId", 40);
  const updated = await prisma.event.update({ where: { refId }, data: eventData(r.body) });
  await audit(admin, "events.update", refId);
  return NextResponse.json(updated);
});

export const DELETE = adminRoute("events", async (req, admin) => {
  const refId = refIdParam(req);
  await prisma.event.delete({ where: { refId } });
  await audit(admin, "events.delete", refId);
  return NextResponse.json({ success: true });
});
