import { MUNICIPALITIES } from "@/content/municipalities";
import { countWords, MAX_WORDS } from "@/lib/submission";
import type { Body } from "./request";

export class Invalid extends Error {
  constructor(public field: string) {
    super(`invalid_value:${field}`);
  }
}

// Control characters are never legitimate here (newline and tab are allowed).
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Required text, trimmed. */
export function text(b: Body, field: string, max: number): string {
  const v = optText(b, field, max);
  if (!v) throw new Invalid(field);
  return v;
}

export function optText(b: Body, field: string, max: number): string | null {
  const raw = b[field];
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw !== "string") throw new Invalid(field);
  const v = raw.replace(CONTROL, "").trim();
  if (v.length > max) throw new Invalid(field);
  return v || null;
}

/** Free text of up to MAX_WORDS words. The character cap only stops abuse. */
export function optEssay(b: Body, field: string): string | null {
  const v = optText(b, field, 12_000);
  if (v && countWords(v) > MAX_WORDS) throw new Invalid("words");
  return v;
}

export function essay(b: Body, field: string): string {
  const v = optEssay(b, field);
  if (!v) throw new Invalid(field);
  return v;
}

export const isEmail = (v: string) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[a-z]{2,}$/i.test(v);

export function optEmail(b: Body, field = "email"): string | null {
  const v = optText(b, field, 200);
  if (v && !isEmail(v)) throw new Invalid(field);
  return v;
}

export function int(b: Body, field: string, min: number, max: number): number {
  const v = optInt(b, field, min, max);
  if (v === null) throw new Invalid(field);
  return v;
}

export function optInt(b: Body, field: string, min: number, max: number): number | null {
  const raw = b[field];
  if (raw === undefined || raw === null || raw === "") return null;
  if (typeof raw !== "number" && typeof raw !== "string") throw new Invalid(field);
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) throw new Invalid(field);
  return n;
}

export function oneOf<T extends string>(b: Body, field: string, allowed: readonly T[]): T {
  const v = b[field];
  if (typeof v !== "string" || !allowed.includes(v as T)) throw new Invalid(field);
  return v as T;
}

/** Palika and ward together: each palika has its own number of wards. */
export function palikaWard(b: Body): { palika: string; ward: number } {
  const m = MUNICIPALITIES.find((x) => x.id === b.palika);
  if (!m) throw new Invalid("palika");
  return { palika: m.id, ward: int(b, "ward", 1, m.wards) };
}

const asciiDigits = (v: string) => v.replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)));

/** Any plausible phone number, local or international. */
export function phone(b: Body, field = "phone"): string {
  const v = asciiDigits(text(b, field, 24)); // people type these in Nepali digits too
  if (!/^\+?[\d\s().-]+$/.test(v)) throw new Invalid(field);
  const digits = v.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) throw new Invalid(field);
  return v;
}

/** Nepali mobile number normalised to 10 digits: the only kind we ever text. */
export function nepaliMobile(b: Body, field = "phone"): string {
  const digits = phone(b, field).replace(/\D/g, "").replace(/^(00)?977(?=\d{10}$)/, "");
  if (!/^9[678]\d{8}$/.test(digits)) throw new Invalid(field);
  return digits;
}

/** Short free text that is safe to put in an SMS: no links, no extra phone numbers. */
export function smsText(b: Body, field: string, max = 40): string {
  const v = text(b, field, max);
  const ascii = asciiDigits(v);
  if (/[:@<>\\\n]|\/\/|www|\w\.[a-z]{2,}/i.test(ascii) || ascii.replace(/[\s,.-]/g, "").match(/\d{7,}/)) throw new Invalid(field);
  return v;
}

/** A name or place shown publicly: no links, addresses or extra phone numbers. */
export function publicText(b: Body, field: string, max: number): string {
  const v = text(b, field, max);
  const ascii = asciiDigits(v);
  if (/[@<>\\\n]|\/\/|www\.|\.(com|net|org|info|biz|np|in|io|me|ly|co|xyz|top|shop|online|site|link|app)\b/i.test(ascii) || ascii.replace(/[\s,.-]/g, "").match(/\d{7,}/)) throw new Invalid(field);
  return v;
}

export function httpsUrl(value: string, field: string, hosts?: string[]): string {
  let u: URL;
  try {
    u = new URL(value);
  } catch {
    throw new Invalid(field);
  }
  if (u.protocol !== "https:" || u.username || u.password) throw new Invalid(field);
  if (hosts && !hosts.includes(u.hostname)) throw new Invalid(field);
  return u.toString();
}

/** Bundled image path, or an https image address. */
export function imageSrc(b: Body, field: string): string | null {
  const v = optText(b, field, 500);
  if (!v) return null;
  if (/^\/(places|portraits)\/[\w-]+\.(jpe?g|png|webp)$/i.test(v)) return v;
  return httpsUrl(v, field);
}
