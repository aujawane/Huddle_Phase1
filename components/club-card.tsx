import Image from "next/image";
import { TagBadge } from "@/components/tag-badge";
import Link from "next/link";
import { isDemonstrationClub } from "@/lib/club-labels";
import type { Club } from "@/lib/types";
export const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function meetingTime(time: string) {
  const [hour, minute] = time.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) >= 12 ? "PM" : "AM"}`;
}
export function ClubCard({ club }: { club: Club }) {
  return <article className="result-card">
    {club.logo_url ? <Image unoptimized className="club-logo" width={56} height={56} src={`/api/clubs/${club.club_id}/logo?v=${encodeURIComponent(club.updated_at)}`} alt={`${club.name} logo`} /> : <span className="result-icon" aria-hidden="true">{club.name.slice(0, 1)}</span>}
    {isDemonstrationClub(club) && <span className="selected-tag">Demonstration · not a verified club</span>}
    <h3><Link href={`/clubs/${club.club_id}`}>{club.name}</Link></h3>
    <p>{club.description.slice(0, 190)}{club.description.length > 190 ? "…" : ""}</p>
    <div className="chip-row">{club.categories.map((c) => <TagBadge key={c.category_id} tag={c} />)}</div>
    <p className="helper-text">{club.meetings.length ? `${dayNames[club.meetings[0].day_of_week]} · ${meetingTime(club.meetings[0].start_time)}` : "Meeting details coming soon"}</p>
    <Link className="catalog-text-button" href={`/clubs/${club.club_id}`}>Meet this community →</Link>
  </article>;
}
