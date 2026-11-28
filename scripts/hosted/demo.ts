import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { getSupabaseConfig } from "../../lib/config";
import { testAdminClient, ref } from "./management";
async function main() {
  const { url, key } = getSupabaseConfig();
  if (url !== `https://${ref}.supabase.co`) throw new Error("Unexpected backend.");
  const publicClient = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: existing, error: existingError } = await publicClient.from("club").select("club_id,name,description").eq("status", "active");
  if (existingError) throw new Error("Catalog could not be checked.");
  if (existing?.length) { console.log("Public catalog already contains records; no demonstration seeded."); return; }
  const run = randomUUID();
  const admin = await testAdminClient();
  const email = `huddle-test-demo-${run}@example.com`, password = `Huddle!${randomUUID()}z8`;
  const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { huddle_test: true, huddle_demo: true, huddle_run: run } });
  if (error || !created.user) throw new Error("Demo owner could not be created.");
  const owner = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const signed = await owner.auth.signInWithPassword({ email, password });
  if (signed.error) throw new Error("Demo owner could not sign in.");
  const campus = await owner.from("university").select("university_id").eq("domain", "sdsu.edu").single();
  const categories = await owner.from("category").select("category_id").in("category_name", ["Computer Science", "Hiking"]);
  const { data: clubId, error: saveError } = await owner.rpc("save_club", { p_club_id: null, p_data: {
    university_id: campus.data!.university_id, name: "Huddle Demonstration Club — Test Data", status: "active",
    description: "[DEMONSTRATION] A clearly labeled example for testing Huddle Development. This is not a verified campus organization. Meeting details and links are fictional examples; do not use them to attend a real event.",
    categories: (categories.data ?? []).map((c) => c.category_id),
    meetings: [{ day_of_week: 2, start_time: "18:00", end_time: "19:00", building: "HUDDLE DEMO — fictional meeting location", room: "Example only" }],
    links: [{ link_type: "Placeholder website (demonstration)", url: "https://example.com" }],
  } });
  if (saveError) { await admin.auth.admin.deleteUser(created.user.id); throw new Error("Demo club could not be created."); }
  const location = await owner.from("meeting").select("location_id").eq("club_id", clubId);
  const evidence = { project: ref, clubId, ownerId: created.user.id, run, clearlyLabeled: true, verifiedRealOrganization: false, locationIds: (location.data ?? []).map((m) => m.location_id), reason: "Public catalog was empty; user authorized demonstration data.", cleanup: "Use the marked demo owner through an authorized disposable-data cleanup; do not remove ordinary clubs." };
  await writeFile("docs/demonstration-data.json", JSON.stringify(evidence, null, 2) + "\n");
  await owner.auth.signOut({ scope: "local" });
  console.log("Created clearly labeled Huddle demonstration record:", { clubId, university: "SDSU", verifiedRealOrganization: false });
}
main().catch(() => { console.error("Demo setup failed; secret values suppressed."); process.exitCode = 1; });
