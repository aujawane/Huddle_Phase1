export type University = {
  university_id: number;
  name: string;
  domain: string | null;
};

export type InterestGroup = {
  name: string;
  interests: string[];
};

export type Category = {
  category_id: number; category_name: string; type_id: number; type_name: string;
  tag_origin: "official" | "custom" | "legacy"; tag_status: "active" | "deprecated";
  normalized_name: string; origin_club_name: string | null;
  search_aliases?: string[]; canonical_category_id?: number | null; exact_match?: boolean;
};
export type Meeting = { day_of_week: number; start_time: string; end_time: string | null; building: string | null; room: string | null };
export type Club = {
  club_id: number; university_id: number; name: string; description: string;
  status: "active" | "inactive" | "pending"; logo_url: string | null; updated_at: string;
  university: University; categories: Category[]; meetings: Meeting[];
  links: { link_type: string; url: string }[];
};
export type SearchSlot = { days: number[]; start: string; end: string };
export type ClubSearch = { universityId: number; query: string; categories: number[]; slots: SearchSlot[]; page: number };
export type SearchResult = { clubs: Club[]; total: number; page: number; pageSize: number; demo: boolean };
