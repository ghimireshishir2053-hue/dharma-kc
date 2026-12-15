import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { adminRoute } from "@/lib/admin/handler";
import { audit } from "@/lib/admin/auth";
import { SITE_FIELDS } from "@/lib/siteContent";
import { loadSiteValues } from "@/lib/siteContent.server";
import { readJson } from "@/lib/security/request";
import { httpsUrl, Invalid, optText, phone } from "@/lib/security/validate";

export const GET = adminRoute("content", async () => NextResponse.json(await loadSiteValues()));

export const PUT = adminRoute("content", async (req, admin) => {
  const r = await readJson(req);
  if ("res" in r) return r.res;

  const changes: { key: string; value: string }[] = [];
  for (const f of SITE_FIELDS) {
    if (!(f.key in r.body)) continue;
    let value = optText(r.body, f.key, f.max) ?? "";
    if (!value && f.required) throw new Invalid(f.key);
    if (value) {
      if (f.type === "url" || f.type === "link") value = httpsUrl(value, f.key);
      if (f.type === "formUrl") {
        value = httpsUrl(value, f.key, ["docs.google.com"]);
        if (!new URL(value).pathname.startsWith("/forms/")) throw new Invalid(f.key);
      }
      if (f.type === "email" && !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(value)) throw new Invalid(f.key);
      if (f.type === "phone") value = phone(r.body, f.key);
      if (f.type === "toggle" && value !== "yes" && value !== "no") throw new Invalid(f.key);
    }
    changes.push({ key: f.key, value });
  }
  await prisma.$transaction(
    changes.map((c) => prisma.siteContent.upsert({ where: { key: c.key }, create: c, update: { value: c.value } }))
  );
  revalidatePath("/", "layout");
  await audit(admin, "content.update");
  return NextResponse.json(await loadSiteValues());
});
