import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { refIdParam } from "@/lib/admin/query";
import { genRefId } from "@/lib/refId";
import { EVENT_KINDS } from "@/content/eventKinds";
import { readJson, type Body } from "@/lib/security/request";
import { Invalid, oneOf, text } from "@/lib/security/validate";

const KIND_IDS = EVENT_KINDS.map((k) => k.id as string);

function eventData(b: Body) {
  const date = text(b, "date", 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new Invalid("date");
  return {
    date,
    titleNe: text(b, "titleNe", 200), titleEn: text(b, "titleEn", 200),
    timeNe: text(b, "timeNe", 80), timeEn: text(b, "timeEn", 80),
    locNe: text(b, "locNe", 200), locEn: text(b, "locEn", 200),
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
