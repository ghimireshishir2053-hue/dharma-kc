"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { buildSite, SITE_DEFAULTS, type SiteValues } from "./siteContent";

const SiteCtx = createContext(buildSite(SITE_DEFAULTS));

export function SiteProvider({ values, children }: { values: SiteValues; children: ReactNode }) {
  const site = useMemo(() => buildSite(values), [values]);
  return <SiteCtx.Provider value={site}>{children}</SiteCtx.Provider>;
}

export const useSite = () => useContext(SiteCtx);
