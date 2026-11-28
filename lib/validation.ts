import { cleanTagName, customTagError, normalizeTagName } from "./tags";
import type { ClubSearch, SearchSlot } from "./types";

export function positiveId(value: unknown): number {
  if (!/^[1-9]\d*$/.test(String(value))) throw new Error("Invalid identifier.");
  const number = Number(value);
  if (!Number.isSafeInteger(number)) throw new Error("Invalid identifier.");
  return number;
}

export function safeUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function validTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function parseSearch(params: URLSearchParams): ClubSearch {
  const query = (params.get("q") ?? "").trim();
  if (query.length > 120) throw new Error("Search must be at most 120 characters.");
  const categories = [...new Set((params.get("categories") || "").split(",").filter(Boolean).map(positiveId))];
  if (categories.length > 30) throw new Error("Choose at most 30 interests.");
  const raw: unknown = JSON.parse(params.get("slots") ?? "[]");
  if (!Array.isArray(raw) || raw.length > 10) throw new Error("Choose at most 10 availability slots.");
  const slots: SearchSlot[] = raw.map((slot) => {
    if (!slot || !Array.isArray(slot.days) || slot.days.length > 7 || slot.days.some((day: unknown) => !Number.isInteger(day) || Number(day) < 0 || Number(day) > 6)) throw new Error("Invalid weekdays.");
    if ((slot.start || slot.end) && (!validTime(slot.start) || !validTime(slot.end) || slot.end <= slot.start)) throw new Error("Enter a valid start and end time.");
    return { days: [...new Set<number>(slot.days)], start: slot.start || "", end: slot.end || "" };
  });
  const page = positiveId(params.get("page") ?? "1");
  if (page > 10000) throw new Error("Page is too large.");
  return { universityId: positiveId(params.get("university")), query, categories, slots, page };
}

export type ClubInput = {
  university_id: number; name: string; description: string; status: "active" | "inactive" | "pending";
  categories: number[]; custom_tags: string[]; meetings: { day_of_week: number; start_time: string; end_time: string | null; building: string; room: string }[];
  links: { link_type: string; url: string }[];
};
export function parseClubInput(value: unknown): ClubInput {
  if (!value || typeof value !== "object") throw new Error("Invalid club details.");
  const data = value as Record<string, unknown>;
  const text = (v: unknown, max: number, required = false) => {
    if (typeof v !== "string" || v.trim().length > max || (required && !v.trim())) throw new Error(`Enter text${required ? " (required)" : ""} up to ${max} characters.`);
    return v.trim();
  };
  if (!["active", "inactive", "pending"].includes(String(data.status))) throw new Error("Invalid club status.");
  if (!Array.isArray(data.categories) || data.categories.length > 8 || !Array.isArray(data.meetings) || data.meetings.length > 20 || !Array.isArray(data.links) || data.links.length > 10) throw new Error("Too many interests, meetings, or links.");
  const custom = data.custom_tags ?? [];
  if (!Array.isArray(custom) || custom.length > 3 || custom.some((name) => typeof name !== "string")) throw new Error("Choose at most 3 club-created tags.");
  const drafts = custom.map((name) => cleanTagName(name));
  for (const name of drafts) { const error = customTagError(name); if (error) throw new Error(error); }
  if (new Set(drafts.map(normalizeTagName)).size !== drafts.length) throw new Error("Remove duplicate custom tags.");
  if (data.categories.length + drafts.length > 8) throw new Error("Choose at most 8 tags.");
  return {
    university_id: positiveId(data.university_id), name: text(data.name, 120, true), description: text(data.description, 5000), status: data.status as ClubInput["status"],
    categories: [...new Set(data.categories.map(positiveId))], custom_tags: drafts,
    meetings: data.meetings.map((m) => {
      if (!m || !Number.isInteger(m.day_of_week) || m.day_of_week < 0 || m.day_of_week > 6 || !validTime(m.start_time) || (m.end_time && (!validTime(m.end_time) || m.end_time <= m.start_time))) throw new Error("Check meeting day and times.");
      return { day_of_week: m.day_of_week, start_time: m.start_time, end_time: m.end_time || null, building: text(m.building, 120), room: text(m.room, 80) };
    }),
    links: data.links.map((link) => {
      if (!link || typeof link.url !== "string" || link.url.length > 2000 || !safeUrl(link.url)) throw new Error("Links must be valid HTTP or HTTPS URLs.");
      return { link_type: text(link.link_type, 60, true), url: safeUrl(link.url)! };
    }),
  };
}
