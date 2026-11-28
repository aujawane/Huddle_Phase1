import Link from "next/link";
import { ManagerUnavailable } from "@/components/manager-unavailable";
import { managerSession } from "@/lib/manager";
import { signOut } from "./actions";
export default async function ManagerPage({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const session = await managerSession();
  if (!session) return <ManagerUnavailable />;
  const { supabase, user } = session;
  const { data: assignments, error } = await supabase.from("club_manager").select("club_id");
  if (error) throw new Error("Club assignments could not be loaded.");
  const ids = (assignments ?? []).map((a) => a.club_id);
  const { data: clubs, error: clubError } = ids.length ? await supabase.from("club").select("club_id,name,status,description").in("club_id", ids).order("name") : { data: [], error: null };
  if (clubError) throw new Error("Your clubs could not be loaded.");
  const query = await searchParams;
  return <><div className="workspace-header"><div><p className="eyebrow">Your communities</p><h1>Club workspace</h1><p>Signed in as {user.email}</p></div><form action={signOut}><button className="secondary-button">Sign out</button></form></div>
    {(query.saved || query.deleted) && <p className="notice" role="status">{query.deleted ? "Club removed." : "Club saved."}</p>}
    <Link className="primary-button" href="/manager/new">+ Create a club</Link>
    <div className="result-grid">{clubs?.map((club) => <article className="result-card" key={club.club_id}><span className="selected-tag">{club.status}</span><h2>{club.name}</h2><p>{club.description.slice(0, 150)}</p><Link className="secondary-button" href={`/manager/clubs/${club.club_id}`}>Edit club →</Link></article>)}</div>
    {!clubs?.length && <p className="notice">Your first community starts here. Create a club to add its story and meeting details.</p>}
  </>;
}
