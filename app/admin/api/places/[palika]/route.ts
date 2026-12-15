import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { MUNICIPALITIES } from "@/content/municipalities";
import { readJson, type Body } from "@/lib/security/request";
import { httpsUrl, imageSrc, Invalid, optText, text } from "@/lib/security/validate";

type Ctx = { params: Promise<{ palika: string }> };
const PALIKAS = new Set<string>(MUNICIPALITIES.map((m) => m.id));

async function palikaOf(ctx: Ctx) {
  const { palika } = await ctx.params;
  if (!PALIKAS.has(palika)) throw new Invalid("palika");
  return palika;
}

function attraction(b: Body) {
  const infoLink = optText(b, "infoLink", 500);
  return {
    placeNe: text(b, "placeNe", 200), placeEn: text(b, "placeEn", 200),
    descNe: optText(b, "descNe", 1000) ?? "", descEn: optText(b, "descEn", 1000) ?? "",
    typeNe: optText(b, "typeNe", 100) ?? "", typeEn: optText(b, "typeEn", 100) ?? "",
    infoLink: infoLink ? httpsUrl(infoLink, "infoLink") : "",
    img: imageSrc(b, "img"),
  };
}

export const GET = adminRoute<Ctx>("places", async (_req, _admin, ctx) => {
  const palika = await palikaOf(ctx);
  const p = await prisma.palikaProfile.findUnique({
    where: { palika },
    include: { attractions: { orderBy: { createdAt: "asc" } } },
  });
  return NextResponse.json({
    primaryNe: p?.primaryNe ?? "", primaryEn: p?.primaryEn ?? "",
    primaryDescNe: p?.primaryDescNe ?? "", primaryDescEn: p?.primaryDescEn ?? "",
    primaryImg: p?.primaryImg ?? "",
    details: (p?.attractions ?? []).map((a) => ({
      placeNe: a.placeNe, placeEn: a.placeEn, descNe: a.descNe, descEn: a.descEn,
      typeNe: a.typeNe, typeEn: a.typeEn, infoLink: a.infoLink, img: a.img ?? "",
    })),
  });
});

export const PUT = adminRoute<Ctx>("places", async (req, admin, ctx) => {
  const palika = await palikaOf(ctx);
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const data = {
    primaryNe: text(r.body, "primaryNe", 200), primaryEn: text(r.body, "primaryEn", 200),
    primaryDescNe: text(r.body, "primaryDescNe", 2000), primaryDescEn: text(r.body, "primaryDescEn", 2000),
    primaryImg: imageSrc(r.body, "primaryImg"),
  };
  const details = r.body.details ?? [];
  if (!Array.isArray(details) || details.length > 30) throw new Invalid("details");
  const now = Date.now();
  const attractions = details
    .filter((d) => d && typeof d === "object" && (d.placeNe || d.placeEn))
    // Distinct timestamps keep the order the admin arranged them in.
    .map((d, i) => ({ ...attraction(d as Body), createdAt: new Date(now + i) }));

  // The set is replaced on each save; the transaction means a failure part-way
  // can never lose the existing attractions.
  await prisma.$transaction(async (tx) => {
    const profile = await tx.palikaProfile.upsert({ where: { palika }, create: { palika, ...data }, update: data });
    await tx.attraction.deleteMany({ where: { palikaProfileId: profile.id } });
    await tx.attraction.createMany({ data: attractions.map((a) => ({ ...a, palikaProfileId: profile.id })) });
  });
  await audit(admin, "places.update", palika);
  return NextResponse.json({ success: true, palika });
});
