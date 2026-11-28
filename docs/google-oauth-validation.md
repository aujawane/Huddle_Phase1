# Google OAuth implementation and verification status

**Preview update:** the owner confirmed the requested real Google sign-in, same-Preview-host return, refresh persistence and sign-out sequence works. The exact URL and evidence distinctions are in [Preview release](preview-release.md). This human confirmation is separate from automated password-based CRUD tests.

November 28, 2026, America/Los_Angeles. Target: Huddle Development `yftlnxqiqthfzeawxvzb`.

**Historical OAuth implementation phase:** the user chose **“Finish local changes; configuration later.”** At that inspection Google was disabled with no client configured. The later searchable-tag hosted regression observes `googleProviderEnabled: true`; see [current validation](validation.md) and [hosted evidence](hosted-crud-evidence.json). This tag work did not change Auth configuration or repeat account-owner consent. Its real consent, callback exchange, resulting Google Auth UUID, and Google-authenticated CRUD have **not** been verified. Password fixtures and generated email tokens are not substitutes for that evidence.

## Implemented locally

- Primary **Continue with Google** on manager login and registration, extending the existing Huddle design.
- Supabase SSR `signInWithOAuth`, S256 PKCE and existing HttpOnly cookies. Only basic identity scopes; no Google client secret in app code/config, no offline access, Clerk or new auth dependency.
- Read-only Google availability check and safe provider-disabled error.
- Existing callback exchanges the Supabase code; errors/cancellation return to fixed trusted paths. Untrusted descriptions/redirect parameters are ignored. Auth routes explicitly override global headers with no-referrer and private/no-store.
- Canonical local/Vercel origin configuration; Vercel requires an explicit `HUDDLE_SITE_URL`. The exact live Vercel code is unchanged until deployment is separately approved.
- Existing password accounts and email confirmation remain intact in secondary UI. Students use anonymous catalog reads.
- Sign-in creates no manager association or club grant. Existing `save_club` lazily creates the manager row and owns only the caller's newly created club. No applied SQL or RLS change.

## Evidence distinctions

| Check | Result |
| --- | --- |
| Unit suite | 11 pass, including actual SSR SDK PKCE URL/verifier-cookie generation, local/Vercel options, minimal scopes, invalid redirect/backend rejection, and canonical-origin configuration checks. URL construction does not prove Google consent/sign-in. |
| Existing desktop/mobile regression | 10 pass against isolated fixture-demo server. |
| Local PostgreSQL | All four existing migrations and role-based ownership/privacy/logo tests pass; no remote migration was applied. |
| Hosted Development regression | Existing manager password login/logout, profile creation via new club, CRUD/Storage persistence, refresh, and second-account denials pass separately from Google. The additional Google-disabled/cancellation check verifies the actual unconfigured provider response and safe error redirect; it does not establish a Google session. |
| Provider configuration | Read-only preflight/postflight: Google disabled, client absent, password email confirmation required. User deferred configuration. |
| Hosted RLS/history | Exact digest of 15 public/Storage policies and all four migration version/name pairs matches before/after. See [preflight](google-oauth-preflight.json) and [postflight](google-oauth-postflight.json). Existing SQL source checksums also match. |
| Hosted settings/deployment | No settings update, migration/repair/reset, role/policy change, Vercel environment change, or deployment performed in this phase. |

The cancellation regression initially exposed the global Next.js referrer policy overriding the callback response. An explicit `/auth/:path*` header rule corrected that; the targeted cancellation check now passes with `no-referrer`.

The disposable hosted suite keeps the existing marked-account provisioning/cleanup protocol. Its ordinary manager sessions verify the provider-independent SQL authorization surface; the test admin credential remains in memory only and is not application configuration. No Google account, password, token, or client secret is manufactured or requested through chat.

## Pending owner configuration and real test

Follow [exact Google setup](google-oauth-setup.md), save client credentials only in Supabase, and add the precise app callback URLs. Then complete a real Google login in an account-owner browser, verify the UUID/empty workspace or existing legitimate assignments, reload and refresh session, create/edit/remove a marked test club, verify a different Google UUID cannot claim existing/private clubs, and sign out. On a separately approved Vercel deployment, repeat with its canonical HTTPS origin and Secure cookies. Neither SMTP nor a custom domain is part of this primary class-project flow.
