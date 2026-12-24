import { CV, MP_DATA, SOCIALS } from "@/content/mp";
import { CALL_FOR_EXPERTS } from "@/content/callForExperts";

// Text the office can edit at /admin/content. Each field is stored as one
// string; defaults come from content/, so a missing row never blanks the site.

type FieldType = "text" | "area" | "lines" | "email" | "phone" | "url" | "link" | "formUrl" | "toggle";
export type SiteField = { key: string; label: string; type: FieldType; group: string; def: string; max: number; required?: boolean; hint?: string };

const C = CALL_FOR_EXPERTS;
const unset = (v: string) => (v.startsWith("[") ? "" : v);
const social = (id: string) => SOCIALS.find((s) => s.id === id)?.url ?? "";
const f = (group: string, key: string, label: string, def: string, type: FieldType = "text", extra: Partial<SiteField> = {}): SiteField => ({
  group, key, label, def, type, max: type === "area" || type === "lines" ? 2000 : 300, ...extra,
});
const req = { required: true };

export const SITE_FIELDS: SiteField[] = [
  f("MP profile", "nameEn", "Name (English)", MP_DATA.nameEn, "text", req),
  f("MP profile", "nameNe", "Name (Nepali)", MP_DATA.nameNe, "text", req),
  f("MP profile", "taglineEn", "Introduction under the name (English)", "Member of the House of Representatives, Federal Parliament\nConstituency: Lamjung\nMember: Infrastructure Development Parliamentary Committee\nHead: Central Department of Environment, Climate and Natural Resources, Rastriya Swatantra Party\n\nExpert in clean energy, climate change, environment and industrial innovation", "area", req),
  f("MP profile", "taglineNe", "Introduction under the name (Nepali)", "प्रतिनिधि सभा सदस्य, संघीय संसद\nनिर्वाचन क्षेत्र: लमजुङ\nसदस्य: पूर्वाधार विकास संसदीय समिति\nप्रमुख: वातावरण, जलवायु तथा प्राकृतिक स्रोत केन्द्रीय विभाग, राष्ट्रिय स्वतन्त्र पार्टी\n\nस्वच्छ ऊर्जा, जलवायु परिवर्तन, वातावरण तथा औद्योगिक नवप्रवर्तन विज्ञ", "area", req),
  f("MP profile", "oathEn", "Sworn in (English)", MP_DATA.oathEn, "text", req),
  f("MP profile", "oath", "Sworn in (Nepali)", MP_DATA.oath, "text", req),
  f("MP profile", "accoladesEn", "Achievements in the footer (English)", CV.accoladesEn.join("\n"), "lines", { hint: "One per line. The first four are shown." }),
  f("MP profile", "accoladesNe", "Achievements in the footer (Nepali)", CV.accoladesNe.join("\n"), "lines", { hint: "One per line. The first four are shown." }),

  f("Contact and social media", "email", "Office email", MP_DATA.email, "email", req),
  f("Contact and social media", "altEmail", "Parliament email", MP_DATA.altEmail, "email", { hint: "Shown first in the footer. Leave blank to hide it." }),
  f("Contact and social media", "phone", "Office phone", MP_DATA.phone, "phone", req),
  f("Contact and social media", "facebook", "Facebook page", social("facebook"), "url", { hint: "Leave blank to hide the icon." }),
  f("Contact and social media", "linkedin", "LinkedIn profile", social("linkedin"), "url", { hint: "Leave blank to hide the icon." }),
  f("Contact and social media", "tiktok", "TikTok profile", social("tiktok"), "url", { hint: "Leave blank to hide the icon." }),

  f("Call for experts", "expertsShow", "Show this section on the homepage", "yes", "toggle"),
  f("Call for experts", "expertsPopup", "Also show it as a pop-up when the homepage opens", "no", "toggle"),
  f("Call for experts", "expertsTitleEn", "Title (English)", C.titleEn, "text", req),
  f("Call for experts", "expertsTitleNe", "Title (Nepali)", C.titleNe, "text", req),
  f("Call for experts", "expertsIntroEn", "Introduction (English)", C.introEn, "area", req),
  f("Call for experts", "expertsIntroNe", "Introduction (Nepali)", C.introNe, "area", req),
  f("Call for experts", "expertsObjectiveEn", "Objective (English)", C.objectiveEn, "area", req),
  f("Call for experts", "expertsObjectiveNe", "Objective (Nepali)", C.objectiveNe, "area", req),
  f("Call for experts", "expertsDeadline", "Application deadline", unset(C.deadlineValue), "text", { hint: "Leave blank to show “To be announced”." }),
  f("Call for experts", "expertsLink", "Apply button link", unset(C.ctaHref), "link", { hint: "Leave blank to use this site's own Apply page." }),
  f("Call for experts", "expertsForm", "Google Form embed address for the Apply page", unset(C.formEmbedUrl), "formUrl", { hint: "Starts with https://docs.google.com/forms/. Leave blank until the form is ready." }),
];

export type SiteValues = Record<string, string>;

export const SITE_DEFAULTS: SiteValues = Object.fromEntries(SITE_FIELDS.map((x) => [x.key, x.def]));

const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

/** Shapes the flat values into the objects the page components already use. */
export function buildSite(v: SiteValues) {
  return {
    mp: { ...MP_DATA, nameEn: v.nameEn, nameNe: v.nameNe, oathEn: v.oathEn, oath: v.oath, email: v.email, altEmail: v.altEmail, phone: v.phone },
    tagline: { en: v.taglineEn, ne: v.taglineNe },
    socials: SOCIALS.map((s) => ({ ...s, url: v[s.id] })).filter((s) => s.url),
    cv: { accoladesEn: lines(v.accoladesEn), accoladesNe: lines(v.accoladesNe) },
    showExperts: v.expertsShow === "yes",
    showExpertsPopup: v.expertsShow === "yes" && v.expertsPopup === "yes",
    experts: {
      ...C,
      titleEn: v.expertsTitleEn, titleNe: v.expertsTitleNe,
      introEn: v.expertsIntroEn, introNe: v.expertsIntroNe,
      objectiveEn: v.expertsObjectiveEn, objectiveNe: v.expertsObjectiveNe,
      deadlineValue: v.expertsDeadline || "[unset]",
      ctaHref: v.expertsLink || "[unset]",
      formEmbedUrl: v.expertsForm,
    },
  };
}
