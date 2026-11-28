import { ClubEditor } from "@/components/club-editor";
import { ManagerUnavailable } from "@/components/manager-unavailable";
import { managerSession } from "@/lib/manager";
import { categories } from "@/lib/catalog";
export default async function NewClubPage() {
  const session = await managerSession();
  if (!session) return <ManagerUnavailable />;
  const [campuses, interests] = await Promise.all([session.supabase.from("university").select("university_id,name,domain").order("name"), categories()]);
  if (campuses.error) throw new Error("Universities could not be loaded.");
  return <ClubEditor universities={campuses.data ?? []} categories={interests} />;
}
