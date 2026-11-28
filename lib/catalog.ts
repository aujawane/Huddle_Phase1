import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig, isDemoMode } from "./config";
import { demoCategories, demoCustomTags, demoClubs, matchesClub } from "./demo-data";
import { normalizeTagName } from "./tags";
import { mockUniversities } from "./mock-data";
import type { Category, Club, ClubSearch, SearchResult, University } from "./types";

// Public catalog uses an anonymous client even when a manager is signed in.
export function publicClient() {
  const { url, key } = getSupabaseConfig();
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
export async function universities(query: string): Promise<University[]> {
  if (isDemoMode()) return mockUniversities.filter((u) => `${u.name} ${u.domain}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  const { data, error } = await publicClient().rpc("find_universities", { p_query: query });
  if (error) throw new Error("University search is temporarily unavailable.");
  return data ?? [];
}
export async function categories(): Promise<Category[]> {
  if (isDemoMode()) return demoCategories;
  const { data, error } = await publicClient().rpc("tag_catalog", { p_origin: "official" });
  if (error) throw new Error("Official tags are temporarily unavailable.");
  return data ?? [];
}
export async function searchTags(query: string, group: number | null): Promise<{ tags: Category[] }> {
  if (isDemoMode()) {
    const q = normalizeTagName(query);
    const tags = [...demoCategories, ...demoCustomTags].filter((t) => q
      ? [t.normalized_name, ...(t.search_aliases ?? [])].some((name) => name.includes(q))
      : t.tag_origin === "official" && (!group || t.type_id === group));
    return { tags: tags.map((t) => ({ ...t, exact_match: t.normalized_name === q || t.search_aliases?.includes(q) === true })).sort((a,b) => Number(b.exact_match)-Number(a.exact_match) || Number(b.tag_origin === "official")-Number(a.tag_origin === "official") || a.category_name.localeCompare(b.category_name)).slice(0,12) };
  }
  const { data, error } = await publicClient().rpc("search_tags", { p_query: query, p_type_id: group, p_limit: 12 });
  if (error) throw new Error("Tag search is temporarily unavailable.");
  return data;
}

export async function searchClubs(search: ClubSearch): Promise<SearchResult> {
  if (isDemoMode()) {
    const matches = demoClubs.filter((club) => matchesClub(club, search));
    return { clubs: matches.slice((search.page - 1) * 12, search.page * 12), total: matches.length, page: search.page, pageSize: 12, demo: true };
  }
  const { data, error } = await publicClient().rpc("search_clubs", { p_university_id: search.universityId, p_query: search.query, p_categories: search.categories, p_slots: search.slots, p_page: search.page });
  if (error) throw new Error("Club search is temporarily unavailable.");
  return { ...data, page: search.page, pageSize: 12, demo: false };
}
export async function clubById(id: number): Promise<Club | null> {
  if (isDemoMode()) return demoClubs.find((c) => c.club_id === id && c.status === "active") ?? null;
  const { data, error } = await publicClient().rpc("club_document", { p_club_id: id });
  if (error) throw new Error("Club details are temporarily unavailable.");
  return data;
}
