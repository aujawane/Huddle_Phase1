import type { SignInWithOAuthCredentials } from "@supabase/supabase-js";
export function googleOAuthRequest(origin: string): SignInWithOAuthCredentials {
  return {
    provider: "google",
    options: {
      redirectTo: new URL("/auth/callback", origin).href,
      scopes: "openid email profile",
      queryParams: { prompt: "select_account" },
      skipBrowserRedirect: true,
    },
  };
}

export function validGoogleAuthorizeUrl(value: string, supabaseUrl: string, origin: string) {
  try {
    const url = new URL(value);
    return url.origin === new URL(supabaseUrl).origin
      && url.pathname === "/auth/v1/authorize"
      && !url.username && !url.password
      && url.searchParams.get("provider") === "google"
      && url.searchParams.get("redirect_to") === new URL("/auth/callback", origin).href
      && Boolean(url.searchParams.get("code_challenge"))
      && url.searchParams.get("code_challenge_method")?.toLowerCase() === "s256";
  } catch { return false; }
}
