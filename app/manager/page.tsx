import { ClubWorkspace } from "@/components/club-workspace";
import { ManagerUnavailable } from "@/components/manager-unavailable";
import { managerSession } from "@/lib/manager";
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
  return <ClubWorkspace email={user.email} clubs={clubs ?? []} notice={query.deleted ? "Club removed." : query.saved ? "Club saved." : undefined} />;
}
