"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { assertWritesEnabled } from "@/lib/config";
import { positiveId } from "@/lib/validation";
import { encodeLogo, LOGO_BUCKET, MAX_LOGO_BYTES } from "@/lib/logos";
import type { ActionState } from "./actions";
export type LogoActionState = ActionState & { logo?: {path:string|null;version:string}; warning?:string };
export async function changeLogo(_previous: ActionState, form: FormData): Promise<LogoActionState> {
  let id;
  try { assertWritesEnabled(); id = positiveId(form.get("club_id")); }
  catch { return { error: "Logo changes are unavailable." }; }
  const client = await createClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return { error: "Sign in again before changing the logo." };
  const { data: assignment, error: accessError } = await client.from("club_manager").select("club_id").eq("club_id", id).maybeSingle();
  if (accessError || !assignment) return { error: "You do not have access to this club." };
  const { data: club, error: clubError } = await client.from("club").select("logo_url").eq("club_id", id).single();
  if (clubError) return { error: "Club details could not be loaded." };
  let path: string | null = null;
  if (form.get("remove") !== "true") {
    const file = form.get("logo");
    if (!(file instanceof File) || !file.size || file.size > MAX_LOGO_BYTES) return { error: "Choose a PNG, JPEG, or WebP image up to 2 MB." };
    let bytes;
    try { bytes = await encodeLogo(new Uint8Array(await file.arrayBuffer())); }
    catch { return { error: "Choose a valid still PNG, JPEG, or WebP image up to 2 MB." }; }
    path = `${id}/${crypto.randomUUID()}.webp`;
    const { error } = await client.storage.from(LOGO_BUCKET).upload(path, bytes, { contentType: "image/webp", upsert: false });
    if (error) return { error: "The logo could not be uploaded. Check Storage setup and try again." };
  }
  const { error } = await client.rpc("set_club_logo", { p_club_id: id, p_path: path });
  if (error) {
    if (path) await client.storage.from(LOGO_BUCKET).remove([path]);
    return { error: "The logo could not be saved. Your previous logo is unchanged." };
  }
  let cleanupFailed = false;
  if (club.logo_url && club.logo_url.startsWith(`${id}/`)) {
    const cleanup = await client.storage.from(LOGO_BUCKET).remove([club.logo_url]);
    cleanupFailed = Boolean(cleanup.error);
  }
  revalidatePath(`/manager/clubs/${id}`); revalidatePath(`/clubs/${id}`); revalidatePath("/find-clubs");
  return { message: path ? "Logo updated." : "Logo removed.", logo: {path,version:crypto.randomUUID()}, ...(cleanupFailed ? {warning:"The change is saved, but an old unused upload could not be removed."} : {}) };
}
