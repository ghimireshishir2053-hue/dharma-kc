// Plain words for the codes the admin endpoints return.

const FIELDS: Record<string, string> = {
  cat: "Category", palika: "Palika", status: "Status", progress: "Progress % (a whole number from 0 to 100)",
  titleEn: "Title (English)", titleNe: "Title (Nepali)",
  budgetEn: "Budget (English)", budgetNe: "Budget (Nepali)",
  startEn: "Start (English)", startNe: "Start (Nepali)",
  etaEn: "ETA (English)", etaNe: "ETA (Nepali)",
  updateEn: "Latest update (English)", updateNe: "Latest update (Nepali)",
  tagsEn: "Tags (English)", tagsNe: "Tags (Nepali)",
  platform: "Platform", url: "Video link", youtubeId: "YouTube video", url_or_youtubeId: "Video link",
  dateEn: "Date label (English)", dateNe: "Date label (Nepali)",
  primaryEn: "Name (English)", primaryNe: "Name (Nepali)",
  primaryDescEn: "Description (English)", primaryDescNe: "Description (Nepali)", primaryImg: "Image path",
  placeEn: "Attraction name (English)", placeNe: "Attraction name (Nepali)",
  infoLink: "Information link (it must start with https://)",
};

export async function saveError(res: Response | null): Promise<string> {
  if (!res) return "Could not reach the server. Check your connection and try again.";
  if (res.status === 401) return "You have been signed out. Sign in again in a new tab, then press Save here.";
  const { error = "" } = await res.json().catch(() => ({}));
  const field = String(error).startsWith("invalid_value:") ? String(error).slice(14) : "";
  if (field) return `Please check “${FIELDS[field] ?? field}”. It may be empty, too long or not valid.`;
  if (res.status === 404) return "This entry no longer exists. Reload the page.";
  return "Could not save. Please try again.";
}

/** Deletes one record; says so if it didn't work. */
export async function deleteRecord(url: string): Promise<boolean> {
  const res = await fetch(url, { method: "DELETE" }).catch(() => null);
  if (res?.ok) return true;
  window.alert(res?.status === 401 ? "You have been signed out. Please sign in again." : "Could not delete this. Please try again.");
  return false;
}
