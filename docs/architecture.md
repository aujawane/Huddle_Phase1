# Huddle implementation decisions

## Scope and status

The approved cream/navy/green Huddle design, landing content, About page, finder layout, keyboard campus selector, and responsive sidebar are preserved. New catalog cards, profiles, and manager forms extend the same CSS tokens. The repository implements public campus discovery, keyword/interest/schedule filtering, pagination, public profiles, email-link sign-in, manager dashboard, and transactional create/update/delete of a club with its categories, meetings, locations, and contact links.

The user approved hosted Auth and disposable-data CRUD against Huddle Development `yftlnxqiqthfzeawxvzb`, separately approved the logo migration, and explicitly approved scoped test-admin credential use and Auth settings. All four migrations are applied. The actual application and hosted Chromium tests verify manager CRUD, ownership/RLS, logos, password login/logout, confirmation/recovery tokens, persistence, and refresh-token rotation. Hosted runtime writes are enabled only in this local Development configuration.

**Current class-project authentication decision:** Google OAuth is primary through the existing Supabase Auth/SSR integration. No custom domain, SMTP service, Clerk, SQL migration, ownership transfer, or weaker RLS is introduced. Google provider configuration and a real account-owner consent/return remain pending; see [exact setup](google-oauth-setup.md). Password accounts and their email-confirmation policy remain intact as secondary compatibility flows. No SMTP setup is planned for this class project. No hosted settings or deployment were changed in this Google phase.

## Application and backend

- Next.js App Router serves pages, public route handlers, and manager Server Actions. A separate API service adds no necessary boundary for this product.
- `lib/catalog.ts` creates an anonymous, nonpersistent Supabase client for public reads. A signed-in manager browsing a public profile never receives a draft through that public path. Manager pages use the SSR cookie client and revalidate the user with `auth.getUser()`.
- `lib/config.ts` pins hosted connections to `https://yftlnxqiqthfzeawxvzb.supabase.co`. Only explicit localhost/127.0.0.1 URLs are permitted as alternatives for local Supabase. Secret/service-role keys are rejected. No service-role key is required by the app.
- `HUDDLE_ENABLE_REMOTE_WRITES=false` is the default and gates sign-in, callback exchange, session refresh, sign-out, and manager mutations. Auth calls can mutate sessions, so they are gated too. This local Development workspace now has it enabled under explicit authorization. Production enablement remains a separate decision; the gate is an application safeguard, not a replacement for database authorization.
- `HUDDLE_DEMO_MODE=true` explicitly selects local example fixtures for public reads and disables manager operations. A configured database error never falls back to fabricated clubs. Demo mode must be false in production.
- GET endpoints return bounded results, validation failures as 400, and generic database failures as 503. Raw Supabase errors and connection details are not sent to students. Public responses use `no-store`; no shared user-dependent cache is introduced.
- Campus autocomplete and catalog queries use typed RPC arguments. User strings never become PostgREST `.or()` grammar or SQL text. Matching treats `%`, `_`, commas, parentheses, and quotes as literal text.
- The finder debounces and aborts requests, supports retry, distinguishes loading/error/empty results, and disables filters until campus selection. Profiles render plain text through React and allow only parsed HTTP(S) external links without userinfo, with `noopener noreferrer`.

## Search contract

- A campus is required. Only active clubs appear in public results.
- Keyword is a case-insensitive literal substring of name plus description, limited to 120 characters.
- Interests use OR within the selected interests. Campus, keyword, interests, and availability combine with AND.
- Availability slots use OR. Within a slot, any selected weekday matches; no weekday means any day. A meeting must fit fully inside a bounded time range. Unknown meeting ends do not satisfy bounded time filters. A day-only slot accepts meetings at any time on that day.
- PostgreSQL weekdays are Sunday=0 through Saturday=6. The UI displays Monday first and explicitly converts its indices. Times are recurring campus-local wall times; there is no browser-zone conversion. Overnight meetings must be split across days.
- Results use stable `name, club_id` ordering, 12 per page. Page number is capped at 10,000. At most 30 interests and 10 slots are accepted. Substring scans suit the initial catalog; add measured trigram/full-text indexing when scale justifies it.
- Categories are a shared reference taxonomy and can be selected before a club has members. They are not restricted to interests currently represented at a campus. This avoids hiding interests in an empty campus catalog.

## SQL and authorization

`0001` is retained unchanged for migration provenance. `0002` supplies the missing application/security layer; `0003` supplies reference records. The separately approved `0004` supplies the private logo bucket, scoped Storage policies, and logo-pointer RPC. A clearly labeled demonstration club was later created as authorized test data through a normal manager session; it is not a migration seed or a verified campus organization. See [database verification](database-verification.md) and the migration files for the exact plan.

All ten public tables have RLS. Active clubs and their related records are readable anonymously; assigned managers can also read their private clubs and associated records. Manager account email and assignments are readable only by that manager. Locations are visible only if attached to a visible meeting. Unused locations are retained but hidden, avoiding accidental deletion of a location shared by another club.

Authenticated users have no direct INSERT/UPDATE/DELETE grants on tables, sequences, or ownership assignments. Two tightly scoped security-definer RPCs (`save_club`, `delete_club`) are the manager write surface. They use an empty search path, schema-qualified objects, verified `auth.uid()`, and explicit ownership checks. Execute is revoked from PUBLIC and anon. Read RPCs use security invoker and retain RLS. Private trigger functions are not callable by client roles.

Creating a club derives the manager record from `auth.users` and assigns only the caller. Clients cannot supply another manager, claim an existing club, or transfer ownership. Existing owner and editor assignments can edit/publish/delete the assigned club; role is constrained to those two values. Assignments themselves are provisioned only by trusted administration. Public auth self-service permits creation of a new club, not acquisition of an existing listing. Campus affiliation/official organization status is not certified by this model; institution verification and an approval queue require a separate product decision before an official-campus launch.

`save_club` locks the parent on update, replaces its child records, and returns the ID in one transaction. Any invalid child rolls back the parent and all earlier changes. Last successful save wins; optimistic edit conflict handling is not implemented. Club campus is immutable; a trigger prevents cross-campus meetings. Name/description/URL/array limits are validated in TypeScript and SQL. `updated_at` is stamped in SQL. Cascades remove child links, meetings, tags, and assignments when a club is explicitly deleted. The UI requires typing DELETE before invoking removal.

`citext` provides case-insensitive domains and manager email; club names retain the initial case-sensitive per-campus uniqueness. Identity IDs are not assumed by the reference migration: categories and types are joined by name. `ON CONFLICT DO NOTHING` preserves existing reference data. The reference set contains 10 campuses and the existing prototype interests, with no clubs, meetings, managers, or auth users.

## Authentication and operational security

Google sign-in is initiated by a Server Action with the existing Supabase SSR client. It requests only `openid email profile`, uses account selection, and requests no offline/provider API access. A read-only public provider-status check produces a safe in-app message when Google is disabled. The real SSR SDK generates an S256 PKCE verifier stored in an HttpOnly cookie. The action accepts only a generated authorization URL for the pinned Huddle backend, the fixed canonical callback, and S256 PKCE, then redirects outside its error handler.

`/auth/callback` exchanges the one-time code for the normal Supabase session. It creates no manager row, claims no club, and transfers no identity. Success goes to the fixed workspace (or existing fixed recovery route); provider cancellation/errors go to a safe generic sign-in message. Raw error descriptions, arbitrary `next` parameters, auth codes, and provider credentials are not reflected. Callback responses are private/no-store with no-referrer. The trusted `HUDDLE_SITE_URL` must be explicitly configured on Vercel, preventing an accidental localhost callback fallback; each local/test/deployed server uses its own exact configured origin.

The existing server-only password, token-confirmation, recovery/update and logout flows remain secondary. Cookies remain HttpOnly/SameSite=Lax and Secure on HTTPS. The unused browser-client factory is not used by manager auth. The proxy refreshes cookies and private cache headers; every page/action still verifies `getUser()`. The action body cap remains 3 MB for the existing 2 MB image workflow. Students continue browsing with the anonymous public catalog client and are never automatically signed in.

Google creates or reuses a Supabase Auth user UUID. Existing assignments remain keyed to that UUID; the app never authorizes by Google profile/email/domain. Supabase's supported automatic verified same-email identity linking may reuse an existing Auth UUID and its already assigned clubs. It must not be confused with granting a different UUID a new assignment. The existing `save_club` RPC lazily creates a manager profile from the caller's Auth user on first club creation and assigns only that newly created club. Existing users/UUIDs, manager relations, RLS and SQL stay unchanged.

Google Cloud and Supabase configuration is an owner-only step documented separately. The existing free Vercel origin and hosted Supabase callback work with this redirect flow; no paid domain or SMTP is needed. Real Google consent/completion is not simulated by password fixtures or generated email tokens. Existing authenticated CRUD/refresh tests remain useful regressions but are labeled separately from pending full Google verification.

The app requires only a public/anon Supabase key. The separately approved test harness loads the existing Huddle admin key in memory solely for disposable account provisioning/confirmation and marked account cleanup. Unreferenced run-specific location cleanup uses narrowly constrained Management API DELETEs; the Auth admin key does not receive broader table grants. It is never printed, persisted, or imported by app code; browser CRUD exercises ordinary manager sessions. Test credentials/tokens are not committed, and hosted traces/videos are disabled.

Logo uploads use a private Storage bucket with ownership/visibility RLS. The existing `logo_url` column stores a Storage object path, and a dedicated manager-only definer function validates the object and assignment before updating it. Only the visible club's current logo is publicly readable; draft/unbound objects remain private. App uploads validate byte/pixel limits, accept still PNG/JPEG/WebP, strip metadata and re-encode square WebP. Images are served through a same-origin route with private/no-store and nosniff headers; Next Image is unoptimized on that route to avoid caching private session-dependent images. Replacements use new object keys and clean the prior object after binding; Storage/DB operations cannot form one transaction, so failed cleanup is surfaced. Full details and hosted attacks tested are in [CRUD/security](crud-and-security.md).

The initial public catalog was empty. The retained demonstration record visibly discloses its fictional nature on cards/profiles and uses placeholder meeting/link data. Ordinary non-test records were not removed. Test-run clubs, associated uploads, run-marked locations, and marked disposable accounts were cleaned; the dedicated demonstration owner and club are intentionally retained.

Security headers cover MIME sniffing, framing, referrer information, and unnecessary device permissions. Strict nonce CSP, application rate limiting, institution certification, and manager invitation/transfer workflows remain separate hardening/product decisions. They are not claimed as implemented. No third-party tracker or arbitrary remote club image fetching is introduced.

Next.js and its ESLint configuration were patched from 16.4.2 to 16.4.6, and ESLint from 10.13.0 to 10.16.0, to resolve verified security advisories. Compatible transitive updates were applied without a forced major upgrade; the final npm audit reports zero known vulnerabilities. Existing plugin ESLint peer-range warnings remain, while lint itself passes. `tsx` and Playwright are test tooling only. The production build uses Next’s supported Webpack builder because Turbopack’s worker IPC is blocked in this execution environment. See [validation notes](validation.md) for current audit findings.

## Verification

`npm test` exercises configuration/remote-write gates, query validation, matching, URL handling, and manager payload validation. `npm run test:db` provisions a disposable PostgreSQL 17 instance with a private Unix socket, applies the real SQL in order against a minimal auth contract, and runs role-based RLS, RPC, rollback, filter, and cascade assertions. This is not a complete emulation of hosted Supabase Auth/Storage/PostgREST.

`npm run test:e2e` builds and starts its own local Next production server with forced demo mode, blank credentials, and writes disabled. Desktop and mobile Chromium cover discovery, filters, profiles, retries, validation, missing pages, manager write gating, and existing landing/About navigation. Authenticated hosted integration is separately covered by `HUDDLE_RUN_HOSTED_TESTS=true npm run test:hosted`: the existing actual-backend CRUD/legacy-auth scenarios plus a Google-disabled/cancellation check and marked test-data cleanup. Google verification must separately exercise the real configured provider and owner consent. Legacy email tests do not verify Google; SMTP is not part of the primary class-project flow. `npm run typecheck`, `npm run lint`, and `npm run build` check the application.

## Primary references consulted

- [Supabase enforced read-only query endpoint](https://supabase.com/docs/reference/api/v1-read-only-query)
- [Supabase SSR clients and Next.js proxy](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [Supabase session refresh and cache handling](https://supabase.com/docs/guides/auth/server-side/advanced-guide)
- [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase Google OAuth](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
- [Supabase identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking)
- [Supabase password authentication](https://supabase.com/docs/guides/auth/passwords)
- [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

## Searchable tag extension (migration 0005)

The owner approved and we applied only `0005_searchable_tags.sql` to Huddle Development. Baseline verification preserved every original category ID and all four junctions for existing clubs 3 and 8. The old 114-row library becomes 70 active official tags (40 reused IDs, 30 new rows) plus 74 retained legacy rows. See [searchable tags](searchable-tags.md) for the full frontend/backend/SQL/security design, SQL examples, legacy mapping and test sources; [post-migration evidence](tags-after-migration.json) records preservation.

The previous manager checkbox grid is replaced by a compact searchable combobox with official/custom/legacy provenance, removable chips, category browsing and staged custom names. Public primary filters are official-only; keyword matching also searches assigned custom tags and canonical aliases. The earlier keyword contract above is extended accordingly; its existing OR/AND, campus and scheduling semantics remain.

`save_club` now wraps the preserved private CRUD implementation and atomically creates/reuses tags and assigns them. SQL enforces eight total/three custom tags and an official tag for active profiles, backed by deferred final-state triggers. A generated normalized-name unique index protects concurrent creation. Existing RLS ownership/visibility is unchanged. Safe tag read RPCs are intentionally security definers, unlike club/profile search, and expose source names only for active clubs; column grants hide raw origin IDs. Historical origin IDs survive source deletion. The complete privilege reasoning and limitations are documented in the feature guide.

## Final integration and release boundary

See [release checkpoint](release-checkpoint.md) for the current source, database and Vercel audit. Vercel canonical origins now require HTTPS even when someone accidentally supplies a localhost URL; local non-Vercel development still permits HTTP. No arbitrary request-header origin fallback was added. Preview and Production need independent canonical origins and exact Supabase callback allowlisting. The approved release now has five verified Production variables and separate branch-scoped Preview values; local `.env.local` never substitutes for hosted configuration. Administrative/test helpers and journals are excluded from CLI uploads and remain outside application imports. All remote schema/setting/deployment changes retain explicit approval gates.

## Protected Preview verification

The approved feature branch is deployed to its stable Vercel Preview alias with five branch-scoped variables and exact Supabase callbacks. The owner confirmed human Google login/refresh/logout. The actual Preview CRUD suite passes with ordinary disposable manager sessions. Test-only alias sharing was separately approved, scoped to one host for one hour, redeemed into an in-memory Secure HttpOnly browser cookie, and revoked after cleanup. No project-wide automation bypass or runtime response mocking was used. Preview tests never start a local application server and enforce the exact verified origin; local hosted tests retain their original mode. See [actual release and evidence](preview-release.md).

## Public discovery filter UI (November 28, 2026)

The finder uses a public-only `DiscoveryInterests` control backed by the existing bounded official catalog, keeping manager tag creation separate. Fixed-position portaled suggestions escape sidebar overflow and adapt to scroll, resize and the visual viewport. Category and availability disclosures preserve the existing parent-owned filter state. Search endpoints, category IDs, OR/AND matching, RLS and authentication are unchanged. See [implementation, accessibility, backend separation and screenshots](discovery-filters.md).


## Production classroom release

Production `https://huddle-phase1.vercel.app` is built from main merge `1cce03c`, whose application source matches approved `5dc0122`. Production and Preview share Huddle Development, users, ownership assignments and Storage; the Vercel environment boundary does not isolate data. Each deployment supplies its own canonical origin; production OAuth explicitly returns to `https://huddle-phase1.vercel.app/auth/callback`, already allowlisted in Supabase. Anonymous browsing requires no Vercel sign-in on the public stable domain. Manager writes still use ordinary Supabase sessions, atomic RPCs, ownership checks and PostgreSQL RLS. No privileged key or provider secret is included in app configuration. See [actual release evidence](production-release.md). The class-presentation application is feature-frozen.
