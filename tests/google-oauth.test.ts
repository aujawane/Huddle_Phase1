import { test } from "node:test";
import assert from "node:assert/strict";
import { createServerClient } from "@supabase/ssr";
import { googleOAuthRequest, validGoogleAuthorizeUrl } from "../lib/google-oauth";
import { authOrigin } from "../lib/auth-input";
const backend = "https://yftlnxqiqthfzeawxvzb.supabase.co";
test("Google requests use fixed local/Vercel callbacks, basic identity scopes, and no offline access", () => {
  for (const origin of ["http://localhost:3000", "http://127.0.0.1:3200", "https://huddle-phase1.vercel.app"]) {
    const request = googleOAuthRequest(origin);
    assert.equal(request.provider, "google");
    assert.equal(request.options?.redirectTo, `${origin}/auth/callback`);
    assert.equal(request.options?.scopes, "openid email profile");
    assert.deepEqual(request.options?.queryParams, { prompt: "select_account" });
    assert.equal(request.options?.skipBrowserRedirect, true);
  }
});
test("real SSR SDK generates S256 PKCE and an HttpOnly verifier cookie without provider credentials", async () => {
  const jar = new Map<string, { value: string; httpOnly?: boolean }>();
  const client = createServerClient(backend, "sb_publishable_unit_test", {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: false, path: "/" },
    auth: { autoRefreshToken: false },
    cookies: { getAll: () => [...jar].map(([name, c]) => ({ name, value: c.value })), setAll: (cookies) => cookies.forEach((c) => jar.set(c.name, { value: c.value, httpOnly: c.options.httpOnly })) },
  });
  const { data, error } = await client.auth.signInWithOAuth(googleOAuthRequest("http://localhost:3000"));
  assert.equal(error, null);
  assert.ok(data.url && validGoogleAuthorizeUrl(data.url, backend, "http://localhost:3000"));
  const verifier = [...jar].find(([name]) => name.includes("code-verifier"));
  assert.ok(verifier?.[1].value);
  assert.equal(verifier?.[1].httpOnly, true);
});
test("authorization URL validation rejects another backend, another callback, and missing PKCE", () => {
  const url = new URL("/auth/v1/authorize", backend);
  url.search = new URLSearchParams({ provider: "google", redirect_to: "http://localhost:3000/auth/callback", code_challenge: "challenge", code_challenge_method: "s256" }).toString();
  assert.equal(validGoogleAuthorizeUrl(url.href, backend, "http://localhost:3000"), true);
  const wrongOrigin = new URL(url); wrongOrigin.hostname = "unrelated.supabase.co";
  assert.equal(validGoogleAuthorizeUrl(wrongOrigin.href, backend, "http://localhost:3000"), false);
  url.searchParams.set("redirect_to", "https://attacker.example/auth/callback");
  assert.equal(validGoogleAuthorizeUrl(url.href, backend, "http://localhost:3000"), false);
  url.searchParams.set("redirect_to", "http://localhost:3000/auth/callback"); url.searchParams.delete("code_challenge");
  assert.equal(validGoogleAuthorizeUrl(url.href, backend, "http://localhost:3000"), false);
});
test("canonical origins require HTTPS on Vercel and retain local development support", () => {
  assert.equal(authOrigin({ HUDDLE_SITE_URL: "https://huddle-phase1.vercel.app", VERCEL: "1" }), "https://huddle-phase1.vercel.app");
  assert.equal(authOrigin({ HUDDLE_SITE_URL: "http://localhost:3000" }), "http://localhost:3000");
  assert.throws(() => authOrigin({ VERCEL: "1" }));
  assert.throws(() => authOrigin({ HUDDLE_SITE_URL: "http://localhost:3000", VERCEL: "1" }));
  assert.throws(() => authOrigin({ HUDDLE_SITE_URL: "http://127.0.0.1:3200", VERCEL: "1" }));
  assert.throws(() => authOrigin({ HUDDLE_SITE_URL: "http://huddle-phase1.vercel.app" }));
  assert.throws(() => authOrigin({ HUDDLE_SITE_URL: "ftp://localhost:3000" }));
  assert.throws(() => authOrigin({ HUDDLE_SITE_URL: "https://user:password@huddle-phase1.vercel.app" }));
});
