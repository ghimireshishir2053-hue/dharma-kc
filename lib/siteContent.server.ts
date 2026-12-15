import { prisma } from "@/lib/db";
import { logError } from "@/lib/security/request";
import { SITE_DEFAULTS, type SiteValues } from "./siteContent";

export async function loadSiteValues(): Promise<SiteValues> {
  const rows = await prisma.siteContent.findMany();
  const values = { ...SITE_DEFAULTS };
  for (const r of rows) if (r.key in values) values[r.key] = r.value;
  return values;
}

/** For public pages: the site still renders, with defaults, if the database is down. */
export async function siteValuesOrDefaults(): Promise<SiteValues> {
  try {
    return await loadSiteValues();
  } catch (err) {
    logError("site-content", err);
    return SITE_DEFAULTS;
  }
}
