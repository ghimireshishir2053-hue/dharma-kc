import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { logError } from "@/lib/security/request";

// Public read of admin-entered calendar events only — no placeholder fallback.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await prisma.event.findMany({ orderBy: { date: "asc" } });
    // Text entered in only one language is shown in both.
    const events = rows.map((r) => ({
      id: r.refId,
      date: r.date,
      titleNe: r.titleNe || r.titleEn,
      titleEn: r.titleEn || r.titleNe,
      timeNe: r.timeNe || r.timeEn,
      timeEn: r.timeEn || r.timeNe,
      locNe: r.locNe || r.locEn,
      locEn: r.locEn || r.locNe,
      detailsNe: r.detailsNe || r.detailsEn,
      detailsEn: r.detailsEn || r.detailsNe,
      kind: r.kind,
    }));
    return NextResponse.json(events);
  } catch (err) {
    logError("events", err);
    return NextResponse.json([]);
  }
}
