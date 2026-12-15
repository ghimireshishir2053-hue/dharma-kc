import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { refIdParam } from "@/lib/admin/query";
import { genRefId } from "@/lib/refId";
import { readJson, type Body } from "@/lib/security/request";
import { httpsUrl, Invalid, oneOf, optText, text } from "@/lib/security/validate";

function videoData(b: Body) {
  const url = optText(b, "url", 500);
  const youtubeId = optText(b, "youtubeId", 11);
  if (youtubeId && !/^[\w-]{11}$/.test(youtubeId)) throw new Invalid("youtubeId");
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
