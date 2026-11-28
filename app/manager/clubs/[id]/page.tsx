import { notFound } from "next/navigation";
import { ClubEditor } from "@/components/club-editor";
import { ManagerUnavailable } from "@/components/manager-unavailable";
import { managerSession } from "@/lib/manager";
import { categories } from "@/lib/catalog";
import { positiveId } from "@/lib/validation";
export default async function EditClubPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await managerSession();
  if (!session) return <ManagerUnavailable />;
  let id;
  try { id = positiveId((await params).id); } catch { notFound(); }
  const assignment = await session.supabase.from("club_manager").select("club_id").eq("club_id", id).maybeSingle();
  if (assignment.error) throw new Error("Club access could not be checked.");
  if (!assignment.data) notFound();
  const [record, interests] = await Promise.all([session.supabase.rpc("club_document", { p_club_id: id }), categories()]);
  if (record.error) throw new Error("Club details could not be loaded.");
  if (!record.data) notFound();
  return <ClubEditor club={record.data} universities={[record.data.university]} categories={interests} />;
}
