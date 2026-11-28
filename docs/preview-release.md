# Huddle protected Preview release

November 28, 2026 · America/Los_Angeles. This release was explicitly approved for **Preview only**. No main merge, Production deployment/environment update, hosted PostgreSQL schema/history change, reset, or Parfait access occurred.

## Actual deployment

- Canonical stable Preview: **https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app**
- Verified functional deployment: `dpl_5tTnuJn4D2CBgm3KrgxDzvTJ9MXo`, **READY**, stable alias assigned.
- Immutable URL: `https://huddle-phase1-ggccqlc4b-aujawanes-projects.vercel.app`.
- Application source: `a82879f13e66eeddcb25fb8d432973fba069e91e`, branch `feature/searchable-club-tags`, repository `aujawane/Huddle_Phase1`.
- Existing Vercel project `huddle-phase1` / `prj_moZRnJvNomJ6oniB04bW7bFI5p4x`; Node 24.x / Next.js. Supabase: only Huddle Development `yftlnxqiqthfzeawxvzb`.

The feature branch was pushed without touching main. Its first Git-triggered build established the real branch alias; the initial environment-variable attempt had been rejected until the branch existed. Bootstrap was not treated as authenticated acceptance. After finalizing the five Preview variables and exact callback allowlist, a fresh protected Preview deployment of the same verified source was created. Vercel's API uses an omitted target field for Preview (response `target: null`); the script pins the non-main ref, repository, project and SHA and rejects any Production response.

Use the stable alias to start sign-in. Starting on an immutable deployment host and returning to a different host loses the host-scoped PKCE/session cookies. The current app and configuration retain the stable Preview origin throughout authentication. [Deployment operations and metadata](preview-deployment.json).

## Preview-only configuration

All five variables are scoped to **Preview + `feature/searchable-club-tags`**. Other branches, Development variables and Production variables were not changed.

| Variable | Verified intended value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://yftlnxqiqthfzeawxvzb.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Existing verified Huddle public key, copied in process memory; value never printed, documented or committed. |
| `HUDDLE_DEMO_MODE` | `false` |
| `HUDDLE_ENABLE_REMOTE_WRITES` | `true` |
| `HUDDLE_SITE_URL` | Exact stable HTTPS Preview origin above. |

[Sanitized Vercel audit](release-vercel-audit.json) compares the key to the locally verified Huddle key without saving either value. `missingForFeaturePreview` distinguishes effective branch configuration from intentionally missing unscoped/Production variables. The existing Production deployment ID remains `dpl_2ZBcqUABvmcJ7rfxjbiv1avXKoJu`.

## Google authentication

Only these exact additional Supabase redirect URLs were added, preserving all existing localhost/IP/Production entries:

- `https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app/auth/callback`
- The same callback with `?flow=recovery` for the existing compatibility route.
- `https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app/auth/confirm` for existing confirmation-token regression tests.

No wildcard, global Site URL, Google provider credential, password policy or confirmation requirement changed. The global Development Site URL remains localhost; the app explicitly supplies its allowlisted Preview callback and does not fall back to localhost in the working flow. Google's own redirect URI remains Supabase's fixed `https://yftlnxqiqthfzeawxvzb.supabase.co/auth/v1/callback`. [Auth change evidence](preview-auth-configuration.json).

The owner was asked to open the protected stable `/manager/login`, sign into Vercel, choose **Continue with Google**, confirm arrival at `/manager` on the same Preview hostname, refresh, and sign out. The owner answered **“works.”** This is owner-confirmed human Google/refresh/logout verification, distinct from automated password fixtures. The connected-browser runtime reported no available browser session, so the agent did not independently observe or impersonate that Google account. No Google credentials were requested or supplied.

## Protection and test access

Project protection remains `all_except_custom_domains`. Unauthenticated requests redirect to Vercel access control. Students remain anonymous within Huddle, but this protected Preview is initially limited to people with Vercel access.

The owner separately approved one-hour **alias-only** temporary share access for automated verification. No project-wide automation bypass or protection override was created, and no Production alias was shared. The token and its resulting Vercel access cookie stayed in test-process memory. A real share-link handshake obtained the cookie; test contexts installed it as a Secure HttpOnly cookie scoped to the Preview host. Direct Node fetches used the same cookie only for that exact origin. Supabase clients continued using ordinary test-manager sessions or anonymous reads. No responses were mocked and no browser network route was intercepted.

Two access-setup attempts were interrupted before CRUD because the original automation header and then a browser Cookie-header override did not authenticate the test browser. Each attempt cleaned its disposable users and revoked its share token. The corrected harness uses the browser's cookie API; Playwright explicitly ignores Cookie overrides in request routing. These access-harness interruptions were not counted as passing product tests. The final run's actual result and revocation are recorded separately below.

The share token is revoked in `finally` after tests and cleanup; a one-hour expiry also bounds an interrupted process. Traces/videos/automatic screenshots and Preview JSON failure reports are disabled to avoid credential-bearing artifacts. Output is redacted in memory, refresh-token comparisons produce booleans, and no session-state file is written. Deliberate screenshots show only labeled disposable club records. [Access lifecycle](preview-access-verification.json).

## Verification results

See [actual Preview CRUD checks](preview-crud-evidence.json), [release result summary](preview-release-results.json), and [database final state](hosted-final-state.json). Automated Preview tests exercise the deployed URL directly; they do not start a local Next.js server. The same suite remains runnable against the local production server/real Development backend when no Preview origin is configured.

The lifecycle covers club creation and authorized ownership; dashboard read/edit/refresh; name/description and tag assignment/removal; new custom tags, canonical/normalized reuse and concurrent creation; meetings/locations/social links; logo upload/replacement/privacy; Pending versus Active visibility; anonymous discovery and custom keywords; outsider access/write/ownership denials; recovery-token compatibility, refresh rotation and logout. Human Google consent remains owner-confirmed rather than fabricated by password fixtures.

Actual final results: **5/5 browser scenarios pass on the Vercel Preview**, and **5/5 pass on the local production server with the real hosted backend**. All 16 unit tests, 16 desktop/mobile demo browser tests, disposable PostgreSQL migration/security/concurrency tests, lint, typecheck and final production build pass. Test data is cleaned; the temporary share token is revoked, no project-wide automation token exists, and unauthenticated Preview access again redirects to Vercel. Final repeatable commands and exact counts are recorded in the machine-readable results. All remote test data must be cleaned before accepting a run. No normal user club is deleted by cleanup; only known run-marked clubs, unused run-marked tags/locations, uploads and marked disposable users are eligible.

## Remaining boundaries

- Preview protection stays enabled; public classroom sharing needs its own explicit approval.
- Production environment variables remain unchanged/unconfigured. A Production release still requires its own environment/backend approval, main merge/push approval and Production deployment approval.
- Password-account email delivery remains unavailable without SMTP; email confirmation stays enabled. Google is the primary class-project path and requires no purchased domain or SMTP.
- No schema migration remains pending. Existing data and all 74 legacy tags stay preserved; only the 70 active official tags are recommended.

## Source and verification artifacts

The deployed application remains the approved, fully tested `a82879f` build. Follow-up local changes are verification scripts, test-harness support, screenshots and documentation; no application runtime file or migration changed. These records are committed locally without pushing another build over the inspected Preview. A future feature-branch update or Production release can include that evidence commit under the appropriate release scope.
