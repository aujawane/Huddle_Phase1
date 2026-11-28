import type { Club } from "./types";
export function isDemonstrationClub(club: Pick<Club, "description">) {
  return club.description.startsWith("[DEMONSTRATION]");
}
