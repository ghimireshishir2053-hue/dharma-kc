import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { refIdParam } from "@/lib/admin/query";
import { genRefId } from "@/lib/refId";
import { readJson, type Body } from "@/lib/security/request";
import { httpsUrl, Invalid, oneOf, optText, text } from "@/lib/security/validate";

function youtubeIdOf(v: string | null): string | null {
  if (!v) return null;
  if (/^[\w-]{11}$/.test(v)) return v;
  const m = /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})(?![\w-])/.exec(v);
  return m ? m[1] : null;
}

function videoData(b: Body) {
  const url = optText(b, "url", 500);
  // Either box may hold the whole YouTube link or just the 11-character ID.
  const typed = optText(b, "youtubeId", 500);
  const youtubeId = youtubeIdOf(typed) ?? (b.platform === "YouTube" ? youtubeIdOf(url) : null);
  if (typed && !youtubeId) throw new Invalid("youtubeId");
  if (!url && !youtubeId) throw new Invalid("url_or_youtubeId");
  return {
    titleNe: text(b, "titleNe", 200), titleEn: text(b, "titleEn", 200),
    platform: oneOf(b, "platform", ["YouTube", "Facebook", "TikTok"] as const),
    url: url ? httpsUrl(url, "url") : "",
    youtubeId,
    dateNe: text(b, "dateNe", 100), dateEn: text(b, "dateEn", 100),
  };
}

export const GET = adminRoute("videos", async () =>
  NextResponse.json(await prisma.video.findMany({ orderBy: { createdAt: "desc" } }))
);

export const POST = adminRoute("videos", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const created = await prisma.video.create({ data: { refId: genRefId("VD"), ...videoData(r.body) } });
  await audit(admin, "videos.create", created.refId);
  return NextResponse.json(created);
});

export const PUT = adminRoute("videos", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const refId = text(r.body, "refId", 40);
  const updated = await prisma.video.update({ where: { refId }, data: videoData(r.body) });
  await audit(admin, "videos.update", refId);
  return NextResponse.json(updated);
});

export const DELETE = adminRoute("videos", async (req, admin) => {
  const refId = refIdParam(req);
  await prisma.video.delete({ where: { refId } });
  await audit(admin, "videos.delete", refId);
  return NextResponse.json({ success: true });
});
