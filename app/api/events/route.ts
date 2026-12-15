import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logError } from "@/lib/security/request";

// Public read of admin-entered calendar events only — no placeholder fallback.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.event.findMany({ orderBy: { date: "asc" } });
    const events = rows.map((r) => ({
      id: r.refId,
      date: r.date,
      titleNe: r.titleNe,
      titleEn: r.titleEn,
      timeNe: r.timeNe,
      timeEn: r.timeEn,
      locNe: r.locNe,
      locEn: r.locEn,
      kind: r.kind,
    }));
    return NextResponse.json(events);
  } catch (err) {
    logError("events", err);
    return NextResponse.json([]);
  }
}
