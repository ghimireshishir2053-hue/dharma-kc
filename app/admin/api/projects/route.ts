import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { refIdParam } from "@/lib/admin/query";
import { genRefId } from "@/lib/refId";
import { CATEGORIES, STATUS } from "@/content/categories";
import { MUNICIPALITIES } from "@/content/municipalities";
import { readJson, type Body } from "@/lib/security/request";
import { Invalid, oneOf, optInt, text } from "@/lib/security/validate";

const CATS = CATEGORIES.map((c) => c.id);
const PALIKAS = MUNICIPALITIES.map((m) => m.id);
const STATUSES = Object.keys(STATUS);

function tags(b: Body, field: string): string[] {
  const v = b[field] ?? [];
  if (!Array.isArray(v) || v.length > 20 || v.some((t) => typeof t !== "string" || t.length > 60)) throw new Invalid(field);
  return v.map((t: string) => t.trim()).filter(Boolean);
}

// The taxonomy checks matter even though the form uses dropdowns: the public
// ProjectTracker cannot render a category, palika or status it doesn't know.
function projectData(b: Body) {
  return {
    cat: oneOf(b, "cat", CATS),
    palika: oneOf(b, "palika", PALIKAS),
    status: oneOf(b, "status", STATUSES),
    progress: optInt(b, "progress", 0, 100),
    titleNe: text(b, "titleNe", 300), titleEn: text(b, "titleEn", 300),
    budgetNe: text(b, "budgetNe", 100), budgetEn: text(b, "budgetEn", 100),
    startNe: text(b, "startNe", 100), startEn: text(b, "startEn", 100),
    etaNe: text(b, "etaNe", 100), etaEn: text(b, "etaEn", 100),
    updateNe: text(b, "updateNe", 1000), updateEn: text(b, "updateEn", 1000),
    tagsNe: tags(b, "tagsNe"), tagsEn: tags(b, "tagsEn"),
  };
}

export const GET = adminRoute("projects", async () =>
  NextResponse.json(await prisma.project.findMany({ orderBy: { updatedAt: "desc" } }))
);

export const POST = adminRoute("projects", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const created = await prisma.project.create({ data: { refId: genRefId("P"), ...projectData(r.body) } });
  await audit(admin, "projects.create", created.refId);
  return NextResponse.json(created);
});

export const PUT = adminRoute("projects", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;
  const refId = text(r.body, "refId", 40);
  const updated = await prisma.project.update({ where: { refId }, data: projectData(r.body) });
  await audit(admin, "projects.update", refId);
  return NextResponse.json(updated);
});

export const DELETE = adminRoute("projects", async (req, admin) => {
  const refId = refIdParam(req);
  await prisma.project.delete({ where: { refId } });
  await audit(admin, "projects.delete", refId);
  return NextResponse.json({ success: true });
});
