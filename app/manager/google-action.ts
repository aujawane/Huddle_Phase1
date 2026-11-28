"use server";
import { redirect } from "next/navigation";
import { assertWritesEnabled, getSupabaseConfig } from "@/lib/config";
import { authOrigin } from "@/lib/auth-input";
import { createClient } from "@/lib/supabase/server";
import { googleOAuthRequest, validGoogleAuthorizeUrl } from "@/lib/google-oauth";
import type { ActionState } from "./actions";

export async function signInWithGoogle(): Promise<ActionState> {
  let authorizeUrl: string;
  try {
    assertWritesEnabled();
    const origin = authOrigin();
    const { url, key } = getSupabaseConfig();
    // The public provider setting avoids redirecting to a raw provider-disabled error page.
    const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key }, cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok || (await response.json()).external?.google !== true) {
      return { error: "Google sign-in is not available yet. Please try again later." };
    }
    const supabase = await createClient();
    // The existing SSR client generates PKCE and writes the verifier to an HttpOnly cookie.
    const { data, error } = await supabase.auth.signInWithOAuth(googleOAuthRequest(origin));
    if (error || !data.url || !validGoogleAuthorizeUrl(data.url, url, origin)) {
      return { error: "Google sign-in could not be started. Please try again." };
    }
    authorizeUrl = data.url;
  } catch {
    return { error: "Google sign-in is temporarily unavailable. Please try again." };
  }
  // redirect throws Next's control-flow exception; keep it outside the error handler.
  redirect(authorizeUrl);
}
