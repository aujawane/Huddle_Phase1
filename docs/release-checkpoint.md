# Huddle integration and release checkpoint

This is the historical pre-Preview checkpoint. The subsequent approved deployment, actual URL, configuration changes and verification are documented in [Preview release](preview-release.md).

November 28, 2026 · America/Los_Angeles. Repository `aujawane/Huddle_Phase1`; branch `feature/searchable-club-tags`. Only Huddle Development `yftlnxqiqthfzeawxvzb` and Vercel `huddle-phase1` were inspected. Parfait was not accessed. No remote schema/history/settings change, merge, push, or deployment was performed. The owner separately approved this checkpoint's disposable hosted test run; those records were cleaned.

**Result: application integration passes; a public deployment still needs configuration and approval.** This checkpoint prepares a local integration commit. The previous feature branch contained no commits beyond main: all hosted Auth/CRUD/tag work was still in the working tree, including migrations 0002–0005. A merge of that previous branch tip would have shipped none of it.

## Git integration

The freshly queried remote `main`, local `main`, and the starting feature tip are all `577ad4d6b65e2becd394e0dafebfe253fb539cd6`. The remote feature branch does not exist yet. There was no main divergence and no staged/unmerged file. The complete pre-commit modified/untracked inventory is [release-git-audit.json](release-git-audit.json), explicitly a pre-commit snapshot. It covers the entire application integration, not just tags. The final local integration commit must include the new routes/components/libraries, SQL 0002–0005, tests, scripts, documentation and configuration alongside tracked edits.

There is no conflict against the inspected main base. After a future commit/push and before merge, recheck remote main; a later upstream change can still introduce conflicts. No rebase or merge was attempted. The local integration commit is reversible and does not update remote refs or production. Pushing the feature branch can trigger Vercel Preview automatically; pushing main can trigger Production automatically, so both remain gated by explicit release approval.

The staged review exposed pre-existing trailing blank EOF lines in the already applied migrations 0003 and 0005. Their approved bytes/hashes remain unchanged; `.gitattributes` disables only the blank-at-EOF diagnostic for those two immutable files. A helper-script trailing space was removed. The final staged whitespace check passes with these explicit narrow exceptions.

Generated Python caches are now ignored, alongside `.env.local`, `.vercel`, test account journals, Supabase temporary credentials/link state, reports and build artifacts. `.vercelignore` additionally excludes local env files, disposable-account journals, test outputs, admin helpers and documentation from CLI uploads. Secrets are not embedded in app code. The deterministic candidate-file scan checks known privileged-token/private-key patterns and app imports of admin scripts; it reports names only and is not a guarantee against every possible secret format.

## Integrated behavior and evidence

| Area | Implementation and actual verification |
| --- | --- |
| Anonymous students | Public university/tag/club RPC client never carries the manager session. Finder, profiles, interests, campus and schedule filters, OR/AND matching, pagination, literal keyword matching and responsive layout pass browser/SQL checks. |
| Google OAuth | Google is enabled in the real public Auth settings. Existing server-initiated S256 PKCE, HttpOnly cookies, fixed callback, no open redirects and sign-out remain integrated. Actual SSR URL/cookie generation and cancellation are tested; this suite does **not** complete human Google consent. Public preview login is a release acceptance step. |
| Managers and ownership | Login/refresh/logout, dashboard, own-club create/read/update/delete and manager creation on first club creation pass real hosted tests. A new Auth UUID receives ownership only of the club it creates. Other managers cannot read private records, change assignments, save/delete another club or take ownership. |
| Meetings, locations and social links | Actual hosted browser create/update/delete and refresh persistence pass. Club campus stays immutable; cross-campus location associations are rejected in SQL. |
| Logos | Private bucket and owner-scoped upload, format/pixel/byte validation, WebP conversion, replacement/cleanup, refresh rendering, public active-only read and outsider denial pass actual hosted Storage tests. |
| Official/custom/legacy tags | Searchable chips, provenance, keyboard control, errors/retry, eight total/three custom limits, active-club official requirement, atomic creation/reuse/removal, normalized uniqueness, two-connection race and private-origin protection pass. Official primary filters and empty/group recommendations exclude all legacy rows. Custom keyword discovery is exercised in an anonymous hosted browser. |
| Existing data | Baseline comparison still preserves all 114 original category IDs/names, club IDs 3 and 8, their statuses and all four original assignments. No unrelated user record was deleted. |

### Fresh automated results

| Command / check | Outcome |
| --- | --- |
| `npm test` | 16 passed, including the strengthened Vercel HTTPS-origin regression. |
| `npm run test:db` | Pass: all five migrations on disposable PostgreSQL 17.12, preservation fixtures, RLS/ownership/RPC/rollback/visibility/tag-limit/logo checks and a genuine two-connection duplicate race. Never uses hosted PostgreSQL. |
| `npm run test:e2e` | 16 passed: desktop/mobile Chromium, isolated demo build, real tag component fixture and demo API, no hosted writes. |
| `HUDDLE_RUN_HOSTED_TESTS=true npm run test:hosted` | 5 passed after the owner's separate approval: actual Huddle Auth/PostgREST/Storage, ordinary manager sessions, no mocked services. Disposable accounts/club/tag/location/upload records cleaned; cleanup errors empty. |
| `npm run typecheck`, `npm run lint` | Pass. |
| `npm run build` | Pass with Next 16.4.6, Node 24 and Webpack; ordinary real-backend `.env.local` build restored after fixture tests. |
| `git diff --check` | Pass. |
| `npm ci --dry-run --ignore-scripts --no-audit --no-fund --json` | Pass: Vercel install plan/lockfile consistency checked without running scripts or installing/removing dependencies; existing ESLint peer warnings remain. |
| Candidate secrets/admin-import scan | Pass; local private artifacts ignored. |

[Hosted checks and cleanup](hosted-crud-evidence.json), [final state](hosted-final-state.json), [desktop screenshot](screenshots/tags-manager-desktop.png), [mobile screenshot](screenshots/tags-manager-mobile.png). Hosted screenshots contain only clearly marked disposable test clubs. Existing installation peer-range warnings for ESLint plugins are documented; lint/build pass. No new framework upgrade was made in this checkpoint.

## Database synchronization and security

[Read-only database audit](release-database-audit.json) verifies migration filenames, versions/names, SHA-256 against the reviewed manifest, and **every recorded SQL statement in source order**, allowing only the CLI's omitted whitespace/semicolon separators. All five histories match the reviewed local files; pending migrations: **none**. No `db push`, migration repair, reset, or writable inspection command was used in this checkpoint.

Catalog: 70 active official tags across eight groups, 74 retained legacy/deprecated rows, zero leftover disposable custom tags. Every original category and all four assignments remain. The safe official catalog exactly matches `lib/official-tags.json`; empty suggestions and all eight group browses contain active official tags only. Legacy exact lookup/editing remains possible with explicit legacy labels; legacy records are not promoted to official recommendations.

All ten public tables retain RLS. Hosted grants deny anonymous saves/deletes, direct manager table mutation and ownership assignment, and raw origin-ID reads. The existing four logo policies remain. Reviewed security-definer functions have empty search paths and explicit identity/ownership checks; custom creation/assignment stays atomic. No privileged key is in application configuration. See [architecture](architecture.md), [CRUD/security](crud-and-security.md), and [tag SQL/security](searchable-tags.md).

One release configuration gap was fixed locally: `authOrigin` previously accepted HTTP localhost even with `VERCEL=1`. It now requires HTTPS for any Vercel origin; local non-Vercel development retains HTTP. The existing unit test now covers both localhost and IP rejection on Vercel. No Auth provider setting, UUID, RLS policy or ownership relation changed.

## Vercel read-only audit and exact missing settings

[Live Vercel audit](release-vercel-audit.json) confirms project `prj_moZRnJvNomJ6oniB04bW7bFI5p4x`, owner `aujawanes-projects`, repository `aujawane/Huddle_Phase1`, production branch `main`, framework Next.js, Node 24.x. Local `.vercel/project.json` matches. The existing production deployment ID is unchanged from the previous audit.

**The project environment-variable list is empty.** There are no configured values pointing at another Supabase project, but the deployed environment is not ready for this app. Local `.env.local` is verified Huddle-only and ignored; Vercel does not inherit it. Do not claim that local configuration proves hosted configuration. No variable was added/changed during this checkpoint.

| Variable | Proposed Preview value after approval | Proposed Production value after separate approval |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://yftlnxqiqthfzeawxvzb.supabase.co` | Same only if approved to use Development for the class demonstration. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Existing verified Huddle public key, entered without printing it. | Same approved backend's public key. Never an admin/service key. |
| `HUDDLE_DEMO_MODE` | `false` | `false` |
| `HUDDLE_ENABLE_REMOTE_WRITES` | `true` for the integrated manager preview; bootstrap may use `false`. | `true` only with explicit approval for the class demonstration against Development. |
| `HUDDLE_SITE_URL` | Exact stable HTTPS Preview origin discovered/verified for this branch. | `https://huddle-phase1.vercel.app` |

The Vercel project uses `all_except_custom_domains` SSO protection. A Preview normally requires a permitted Vercel login; this is separate from Huddle's anonymous student policy. Owner testing can retain protection. If classmates need anonymous Preview access, explicitly approve a sharing/access change and verify it in a signed-out browser; do not disable protection automatically. Vercel documents [protection scope](https://vercel.com/docs/deployment-protection).

## Preview deployment plan — execute only after approval

1. Keep the integrated work committed on `feature/searchable-club-tags`. Approve the feature-branch push/Preview separately; the Git integration may deploy on push. Do not merge main first.
2. Approve Preview settings in the table and continued use of Huddle Development for demonstration CRUD. Use only the existing public key. No SMTP, Clerk, purchased domain, privileged app key or new database is needed.
3. Establish the **actual stable branch Preview origin** from Vercel deployment metadata. Do not guess its long slug (Vercel may truncate it). If no verified stable origin exists before the first deployment, approve a bootstrap Preview with manager writes off, inspect its actual branch alias, then configure `HUDDLE_SITE_URL` and rebuild that same branch. The first bootstrap is not accepted as an authenticated demonstration.
4. In **Huddle Supabase only**, approve adding exactly `https://<verified-stable-preview-host>/auth/callback` to the additional redirect allowlist. Optional legacy email callback/recovery/confirm URLs need their own exact entries if exercised. Preserve current localhost, IP and production entries. No broad `*.vercel.app` wildcard is needed. The current global Supabase Site URL is localhost; the app supplies its explicit allowlisted callback, so this Preview does not require changing that global setting.
5. Google Cloud's authorized redirect URI stays **`https://yftlnxqiqthfzeawxvzb.supabase.co/auth/v1/callback`**. Google returns to Supabase; Supabase then returns to the app. Changing the app Preview host does not require a new Google redirect URI for this server OAuth flow. Keep the existing provider credentials in Supabase. If Google's audience is Testing, the exact demonstrator Google accounts must be listed as test users; do not expose credentials or ask students to configure SMTP. See [Supabase Google flow](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) and [app redirect allowlists](https://supabase.com/docs/guides/auth/redirect-urls).
6. Rebuild the Preview with final settings and visit its **canonical stable Preview alias**, including to start Google sign-in. Starting at an immutable deployment URL and returning to a different canonical host loses the host-scoped PKCE/session cookies. Preserve the same browser and origin throughout login and callback. Do not configure the Production origin as the Preview callback.
7. Inspect the Preview's runtime/configuration and run the acceptance flow below. Do not promote a Preview artifact with its Preview callback baked/configured into Production. Configure Production independently and make a new Production build after its separate approval. Environment updates apply to new deployments, as [Vercel documents](https://vercel.com/docs/environment-variables/managing-environment-variables).
8. Only after Preview acceptance, request explicit approval for the main merge/push, Production environment and deployment against the selected backend. Main pushes may auto-deploy. Existing production remains unchanged until then.

### Public URL acceptance sequence

- Anonymous desktop/mobile student: campus autocomplete → official/custom keyword and schedule filtering → public profile → current logo and safe links. No Supabase account is required.
- Owner Google account: sign in through the actual Preview → callback on the same origin → workspace → refresh session → create a clearly labeled Pending demonstration club. Check no existing club is automatically assigned. Manager row and ownership appear only for its new club.
- Add/remove official/custom tags, edit name/description, meetings/locations/social links; upload and replace logo; save and refresh. Confirm eight/three/official limits and safe validation failures.
- Anonymous second browser: Pending remains hidden; publish Active and confirm discovery/profile/logo; private origin names remain hidden where applicable.
- Different authorized Google test account: no other manager's draft/dashboard/edit access and no ownership takeover. Sign out; workspace redirects to login.
- Clean only the explicitly approved demonstration/test records or intentionally retain clearly labeled demo data. Never delete actual non-test records.

## Remaining demonstration issues and approval gates

- **Source publication:** the local integration commit must be pushed before Git-based Preview/PR can include it. Push can auto-deploy and is not yet authorized.
- **Hosted configuration:** five project variables are absent; both Preview and Production need explicit approved values. Production use of Development must be an explicit class-demo choice.
- **Preview OAuth:** an actual Preview origin and its exact Supabase callback allowlist entry are not yet configured. Google is enabled, but a complete human Google consent/callback/refresh/CRUD flow through the eventual public URL remains to be verified. Automated password fixtures do not substitute for it.
- **Preview access:** existing Vercel protection may gate anonymous classroom access. Keep it for owner testing unless a concrete sharing change is approved.
- **Email compatibility only:** password-account self-service registration/recovery delivery remains unavailable without SMTP; confirmation stays enabled. Google is the primary class-demo flow, so this does not require buying email/domain services.
- **Catalog scope:** ten seeded universities and two existing clubs, including one clearly labeled fictional demonstration club. Empty results at other campuses are real empty results. No invented real organizations or unapproved demo records were added.

Approve the concrete Preview/environment/callback/push package in the next release step. This checkpoint creates no production artifact and makes no merge or hosted configuration change.
