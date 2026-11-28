import type { Category } from "./types";
export const MAX_CLUB_TAGS = 8;
export const MAX_CUSTOM_TAGS = 3;
export function cleanTagName(value: string) { return value.normalize("NFKC").replace(/\s+/gu, " ").trim(); }
export function normalizeTagName(value: string) { return cleanTagName(value).toLowerCase(); }
export function customTagError(value: string): string | null {
  const name = cleanTagName(value);
  if (Array.from(name).length < 2 || Array.from(name).length > 40) return "Custom tags need 2–40 characters.";
  if (!/^[\p{L}\p{N}][\p{L}\p{N} &+/#().'’_-]*$/u.test(name)) return "Use letters, numbers, spaces, and simple tag punctuation.";
  if (/(^|[^\p{L}\p{N}])(fuck|shit|cunt|nigger|faggot)([^\p{L}\p{N}]|$)/iu.test(name)) return "Choose an appropriate tag name.";
  return null;
}
export function tagSelectionError(tags: Category[], drafts: string[], status: string) {
  if (tags.length + drafts.length > MAX_CLUB_TAGS) return "Choose at most 8 tags.";
  if (tags.filter((t) => t.tag_origin === "custom").length + drafts.length > MAX_CUSTOM_TAGS) return "Choose at most 3 club-created tags.";
  if (status === "active" && !tags.some((t) => t.tag_origin === "official" && t.tag_status === "active")) return "Active clubs need at least one official Huddle tag.";
  return null;
}
export function tagProvenance(tag: Category) {
  if (tag.tag_origin === "legacy") return "Legacy interest";
  return tag.tag_origin === "custom" ? `Club-created${tag.origin_club_name ? ` · ${tag.origin_club_name}` : ""}` : "Official Huddle";
}
