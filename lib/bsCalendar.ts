import NepaliDate from "nepali-date-converter";
import { dateConfigMap } from "nepali-date-converter";

export type BsYMD = { year: number; month: number; date: number };

const MONTH_KEYS = [
  "Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Aswin",
  "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
];

export const WEEKDAYS_NE = ["आइत", "सोम", "मंगल", "बुध", "बिहि", "शुक्र", "शनि"];
export const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Today's date in Nepal, wherever the server or the visitor is. */
export function todayBs(): BsYMD {
  return adToBs(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" }));
}

export function adToBs(iso: string): BsYMD {
  // Parse "YYYY-MM-DD" as local calendar fields — `new Date(iso)` would parse
  // it as UTC midnight, which shifts a day backward in timezones behind UTC.
  const [y, m, d] = iso.split("-").map(Number);
  const nd = new NepaliDate(new Date(y, m - 1, d));
  return { year: nd.getYear(), month: nd.getMonth(), date: nd.getDate() };
}

/** For comparing two dates: later dates give larger numbers. */
export function bsOrder(y: BsYMD): number {
  return y.year * 10000 + y.month * 100 + y.date;
}

/** True for a real "YYYY-MM-DD" date that the Nepali calendar data covers. */
export function isCalendarDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return false;
  try {
    return hasBsYear(adToBs(iso).year);
  } catch {
    return false;
  }
}

export function hasBsYear(year: number): boolean {
  return String(year) in dateConfigMap;
}

export function daysInBsMonth(year: number, month: number): number {
  const months = dateConfigMap[String(year)] as Record<string, number> | undefined;
  return months?.[MONTH_KEYS[month]] ?? 30;
}

/** Weekday (0=Sun..6=Sat) of the 1st of the given BS month. */
export function firstWeekdayOfBsMonth(year: number, month: number): number {
  return new NepaliDate(year, month, 1).getDay();
}

export function bsMonthLabel(year: number, month: number, lang: "ne" | "en"): string {
  const d = new NepaliDate(year, month, 1);
  return lang === "ne" ? d.format("MMMM YYYY", "np") : d.format("MMMM YYYY", "en");
}

export function bsDateLabel(y: BsYMD, lang: "ne" | "en"): string {
  const d = new NepaliDate(y.year, y.month, y.date);
  return lang === "ne" ? d.format("ddd DD MMMM, YYYY", "np") : d.format("ddd DD MMMM, YYYY", "en");
}

export function bsKey(y: BsYMD): string {
  return `${y.year}-${y.month}-${y.date}`;
}
