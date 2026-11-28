"use server";
import { redirect } from "next/navigation";
import { assertWritesEnabled } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { authEmail, authPassword, authOrigin } from "@/lib/auth-input";
import type { ActionState } from "./actions";
export async function passwordSignIn(_previous: ActionState, form: FormData): Promise<ActionState> {
  let email, password;
  try { assertWritesEnabled(); email = authEmail(form.get("email")); password = authPassword(form.get("password")); }
  catch (error) { return { error: error instanceof Error ? error.message : "Sign-in is unavailable." }; }
  const client = await createClient();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return { error: "Sign-in failed. Check your email and password, and confirm your email first." };
  redirect("/manager");
}
export async function registerManager(_previous: ActionState, form: FormData): Promise<ActionState> {
  let email, password, origin;
  try {
    assertWritesEnabled(); email = authEmail(form.get("email")); password = authPassword(form.get("password"), true); origin = authOrigin();
    if (password !== form.get("confirm_password")) throw new Error("Passwords must match.");
  } catch (error) { return { error: error instanceof Error ? error.message : "Registration is unavailable." }; }
  const client = await createClient();
  const { data, error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: `${origin}/auth/callback` } });
  if (error) return { error: "Registration could not be completed. Please try again later, or contact Huddle if confirmation email is unavailable." };
  if (data.session) redirect("/manager");
  return { message: "Check your email to confirm your account. Open the link in this browser, then sign in." };
}
export async function requestPasswordReset(_previous: ActionState, form: FormData): Promise<ActionState> {
  let email, origin;
  try { assertWritesEnabled(); email = authEmail(form.get("email")); origin = authOrigin(); }
  catch { return { error: "Enter a valid email address or try again later." }; }
  const client = await createClient();
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?flow=recovery` });
  if (error) return { error: "The reset email could not be sent. Please try again later." };
  return { message: "If that account can receive email, a password reset link is on its way." };
}
export async function updatePassword(_previous: ActionState, form: FormData): Promise<ActionState> {
  let password;
  try {
    assertWritesEnabled(); password = authPassword(form.get("password"), true);
    if (password !== form.get("confirm_password")) throw new Error("Passwords must match.");
  } catch (error) { return { error: error instanceof Error ? error.message : "Check your password." }; }
  const client = await createClient();
  const { data: { user }, error: userError } = await client.auth.getUser();
  if (userError || !user) return { error: "Open a fresh password reset link before continuing." };
  const { error } = await client.auth.updateUser({ password });
  if (error) return { error: "Your password could not be updated. Try a different password or request a new reset link." };
  redirect("/manager?password=updated");
}
