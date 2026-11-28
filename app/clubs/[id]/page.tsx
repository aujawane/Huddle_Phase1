import Image from "next/image";
import { TagBadge } from "@/components/tag-badge";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { dayNames, meetingTime } from "@/components/club-card";
import { clubById } from "@/lib/catalog";
import { isDemonstrationClub } from "@/lib/club-labels";
import { isDemoMode } from "@/lib/config";
import { positiveId, safeUrl } from "@/lib/validation";
export const dynamic = "force-dynamic";
export default async function ClubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let clubId: number;
  try { clubId = positiveId(id); } catch { notFound(); }
  const club = await clubById(clubId);
  if (!club) notFound();
  return <><SiteHeader /><main className="section"><div className="section-inner club-profile">
    <Link className="catalog-text-button" href="/find-clubs">← Back to clubs</Link>
    {isDemoMode() && <p className="notice">Local demo · This club is an example.</p>}
    {club.logo_url && <Image unoptimized className="club-logo" width={96} height={96} src={`/api/clubs/${club.club_id}/logo?v=${encodeURIComponent(club.updated_at)}`} alt={`${club.name} logo`} />}
    {isDemonstrationClub(club) && <p className="notice">Demonstration record · This is test data, not a verified campus organization.</p>}
    <p className="eyebrow">{club.university.name}</p><h1>{club.name}</h1>
    <div className="chip-row">{club.categories.map((c) => <TagBadge key={c.category_id} tag={c} />)}</div>
    <p className="profile-description">{club.description || "This community has not added a description yet."}</p>
    <div className="about-card-grid"><section className="about-card"><h2>Meet up</h2>
      {club.meetings.length ? <ul className="meeting-list">{club.meetings.map((m, i) => <li key={i}><strong>{dayNames[m.day_of_week]} · {meetingTime(m.start_time)}{m.end_time ? `–${meetingTime(m.end_time)}` : ""}</strong><p>{[m.building, m.room].filter(Boolean).join(" · ") || "Location to be announced"}</p></li>)}</ul> : <p>Contact the club for its next meeting.</p>}
      <p className="helper-text">Recurring meetings use campus local time.</p>
    </section><section className="about-card"><h2>Get connected</h2>
      {club.links.some((l) => safeUrl(l.url)) ? <ul className="meeting-list">{club.links.filter((l) => safeUrl(l.url)).map((l, i) => <li key={i}><a className="secondary-button" href={safeUrl(l.url)!} target="_blank" rel="noopener noreferrer">{l.link_type} ↗</a></li>)}</ul> : <p>Contact links will appear here when the club adds them.</p>}
    </section></div>
  </div></main></>;
}
