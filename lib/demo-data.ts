import library from "./official-tags.json";
import aliases from "./tag-aliases.json";
import { normalizeTagName } from "./tags";
import { mockUniversities } from "./mock-data";
import type { Category, Club, ClubSearch } from "./types";

// Explicitly local fixtures. Never inserted into a hosted database.
let nextCategory = 4;
const fixtureIds: Record<string, number> = { "Computer Science": 1, Hiking: 2, Volunteering: 3 };
export const demoCategories: Category[] = library.flatMap((g, i) => g.tags.map((name) => ({
  category_id: fixtureIds[name] ?? nextCategory++, category_name: name, type_id: i + 1, type_name: g.name,
  tag_origin: "official" as const, tag_status: "active" as const, normalized_name: normalizeTagName(name), origin_club_name: null,
  search_aliases: Object.entries(aliases).filter(([, canonical]) => canonical === name).map(([alias]) => normalizeTagName(alias)),
})));
export const demoCustomTags: Category[] = [
  { category_id: 1001, category_name: "Robotics Competitions", type_id: 99, type_name: "Club-created", tag_origin: "custom", tag_status: "active", normalized_name: "robotics competitions", origin_club_name: "Demo Robotics Collective" },
  { category_id: 1002, category_name: "Weekend Makers", type_id: 99, type_name: "Club-created", tag_origin: "custom", tag_status: "active", normalized_name: "weekend makers", origin_club_name: null },
];
const demoTag = (name: string) => demoCategories.find((t) => t.category_name === name)!;
export const demoClubs: Club[] = [
  { club_id: 1, university_id: 1, name: "Campus Coding Collective", description: "A demo community for building projects and learning together. All majors welcome.", status: "active", logo_url: null, updated_at: "2026-11-28T00:00:00Z", university: mockUniversities[0], categories: [demoTag("Computer Science"), demoCustomTags[0]], meetings: [{ day_of_week: 2, start_time: "18:00", end_time: "19:30", building: "Student Union", room: "210" }], links: [{ link_type: "Website", url: "https://example.com" }] },
  { club_id: 2, university_id: 1, name: "Campus Outdoors", description: "A demo group for weekend hikes, fresh air, and new friendships.", status: "active", logo_url: null, updated_at: "2026-11-28T00:00:00Z", university: mockUniversities[0], categories: [demoTag("Hiking")], meetings: [{ day_of_week: 6, start_time: "09:00", end_time: "12:00", building: "Campus entrance", room: null }], links: [] },
];

export function matchesClub(club: Club, search: ClubSearch) {
  return club.status === "active" && club.university_id === search.universityId
    && `${club.name} ${club.description} ${club.categories.map((t) => `${t.category_name} ${(t.search_aliases ?? []).join(" ")}`).join(" ")}`.toLowerCase().includes(search.query.toLowerCase())
    && (!search.categories.length || club.categories.some((c) => search.categories.includes(c.category_id)))
    && (!search.slots.length || club.meetings.some((m) => search.slots.some((s) =>
      (!s.days.length || s.days.includes(m.day_of_week)) && (!s.start || (m.start_time.slice(0, 5) >= s.start && m.end_time !== null && m.end_time.slice(0, 5) <= s.end)),
    )));
}
