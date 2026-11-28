"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { assertWritesEnabled } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { LOGO_BUCKET } from "@/lib/logos";
import { authEmail, authOrigin } from "@/lib/auth-input";
import { parseClubInput, positiveId } from "@/lib/validation";
export type ActionState = { error?: string; message?: string };
export async function requestSignIn(_previous: ActionState, form: FormData): Promise<ActionState> {
  try { assertWritesEnabled(); } catch { return { error: "Manager sign-in is paused until the database is approved and configured." }; }
  let email, origin;
  try { email = authEmail(form.get("email")); origin = authOrigin(); }
  catch { return { error: "Enter a valid email address or try again later." }; }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin}/auth/callback`, shouldCreateUser: false } });
  if (error) return { error: "We couldn’t send the sign-in link. Wait a moment and try again." };
  return { message: "Check your email for a sign-in link. Open it in this browser." };
}
export async function signOut() {
  assertWritesEnabled();
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw new Error("Sign-out failed. Please try again.");
  redirect("/manager/login");
}
export async function saveClub(_previous: ActionState, form: FormData): Promise<ActionState> {
  let clubId: number | null = null;
  let payload;
  try {
    assertWritesEnabled();
    clubId = form.get("club_id") ? positiveId(form.get("club_id")) : null;
    const raw = String(form.get("payload") ?? "");
    if (raw.length > 40000) throw new Error("Club details are too large.");
    payload = parseClubInput(JSON.parse(raw));
  } catch (error) { return { error: error instanceof Error ? error.message : "Check club details." }; }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in again before saving." };
  const { data, error } = await supabase.rpc("save_club", { p_club_id: clubId, p_data: payload });
  if (error && ["Choose at most 8 tags", "Choose at most 3 club-created tags", "Active clubs need at least one official Huddle tag", "Custom tags need 2–40 characters", "Malformed custom tag name", "Choose an appropriate tag name"].includes(error.message)) return { error: error.message };
  if (error) return { error: error.code === "23505" ? "A club with that name already exists at this university." : "The club could not be saved. Check your access and details, then try again." };
  revalidatePath("/manager"); revalidatePath(`/clubs/${data}`); revalidatePath("/find-clubs");
  redirect("/manager?saved=1");
}
export async function deleteClub(_previous: ActionState, form: FormData): Promise<ActionState> {
  let id;
  try { assertWritesEnabled(); id = positiveId(form.get("club_id")); }
  catch { return { error: "Club changes are unavailable." }; }
  if (form.get("confirmation") !== "DELETE") return { error: "Type DELETE to confirm removal." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in again before deleting." };
  const { data: assignment } = await supabase.from("club_manager").select("club_id").eq("club_id", id).maybeSingle();
  if (!assignment) return { error: "You do not have access to this club." };
  const { data: objects, error: listError } = await supabase.storage.from(LOGO_BUCKET).list(String(id), { limit: 1000 });
  if (listError) return { error: "The club’s uploads could not be checked. Try again before removing it." };
  if (objects?.length) {
    const cleanup = await supabase.storage.from(LOGO_BUCKET).remove(objects.map((o) => `${id}/${o.name}`));
    if (cleanup.error) return { error: "The club’s uploads could not be removed. Try again." };
  }
  const { error } = await supabase.rpc("delete_club", { p_club_id: id });
  if (error) return { error: "The club could not be removed. Check your access and try again." };
  revalidatePath(`/clubs/${id}`); revalidatePath("/find-clubs"); revalidatePath("/manager");
  redirect("/manager?deleted=1");
}
