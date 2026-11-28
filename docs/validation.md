# Huddle validation evidence

**Latest: protected Preview verified.** [Actual Preview release](preview-release.md) records READY deployment of `a82879f`, owner-confirmed Google login/refresh/logout, and five actual deployed browser scenarios passed. Sixteen unit, sixteen local desktop/mobile browser, five local-server/hosted-backend scenarios, SQL security/concurrency, lint, typecheck and final production build also pass. Temporary alias access is revoked, test data is cleaned, and Production/schema are unchanged. Earlier missing-variable and pending-OAuth notes below are historical.

**Release integration checkpoint:** fresh runs pass 16 unit tests, 16 desktop/mobile browser tests, five separately approved hosted scenarios, all local SQL security/concurrency tests, lint, typecheck and production build. [Current release checklist](release-checkpoint.md), [machine-readable results](release-test-results.json), and [read-only hosted audits](release-database-audit.json) capture the latest evidence. The Vercel project has no application environment variables configured; no deployment or hosted setting was changed.

**Current searchable-tag phase:** the separately approved migration 0005 is applied and its baseline preservation is verified. The new selector and hosted tag CRUD are tested. Google is now enabled according to the real public Auth settings; this feature preserves authentication and does not rerun Google account-owner consent. Earlier configuration-pending notes describe the prior OAuth phase. No Auth setting or production deployment was changed for tags. See [tag architecture and SQL](searchable-tags.md).

Completed November 28, 2026. Only Huddle Development `yftlnxqiqthfzeawxvzb` was used. Parfait was not accessed. See [CRUD/security details](crud-and-security.md) for the actual operations and [release readiness](release-readiness.md) for the remaining gate.

| Check | Actual result |
| --- | --- |
| Remote identity / migrations | Huddle identity pinned; approved versions `0001`–`0005` recorded; the tag migration matches its reviewed checksum and preserves all 114 old IDs/four assignments. Original three SQL files remain unchanged; logo migration matched its reviewed checksum. |
| Remote data | Initial catalog was empty. One authorized, visibly labeled demonstration club is retained with its dedicated marked owner and example meeting/location. It is not presented as a verified organization. |
| Auth settings | Approved exact local callbacks and 12-character password minimum configured. Email confirmation remains enabled. No custom SMTP configured; the user deferred it. |
| Real hosted browser CRUD | **5 Chromium tests pass**, exercising the real local Next production server and hosted Development Auth/PostgREST/Storage. No service mocks or page request interception in that suite. Three existing scenarios verify lifecycle, persistence, two-account isolation, legacy confirmation/recovery tokens, refresh rotation, and real public finder. The fourth verifies the enabled-provider/cancellation boundary, not a completed Google login. The fifth verifies actual hosted tag creation/reuse/removal/refresh, provenance privacy, concurrent normalized creation, limits and discovery. |
| Auth session | Password sign-in, HttpOnly cookies, browser reload, actual refresh-token rotation, password recovery/update, subsequent login, logout and protected-route denial verified. Confirmation-token replay rejected. |
| Public self-service email | A real registration attempt failed. Generated signup/recovery tokens verify token-handling routes, not email delivery. Successful emailed PKCE callback and mailbox delivery remain **unverified/blocked**. |
| RLS / ownership | Anonymous writes denied. Other manager cannot read draft or associations, save/delete it, take ownership, upload or attach its logo, or remove its stored object. Only active club/current logo readable anonymously. Direct table/ownership mutation grants remain denied. |
| Logos | Actual form upload/re-encoding, replacement, old-object cleanup, reload, successful decoded browser image, correct image response type/cache headers, draft privacy and unauthorized Storage denials verified. |
| Cleanup | Run-labeled clubs/uploads and marked accounts removed. Final audit found and fixed unused test-location cleanup; only exact unreferenced UUID-marked locations were removed. Final read-only evidence confirms no disposable-run clubs, locations, or logo objects remain. Dedicated labeled demo retained intentionally. |
| `npm test` | **16 tests pass**, covering project/key/write gates, search validation/matching, payloads/URLs, auth input and image safety/encoding. |
| `npm run test:db` | Pass on disposable local PostgreSQL 17.12: actual five migrations, baseline ID/junction preservation, tag limits/canonical reuse/private provenance, two-connection duplicate races, role-based RLS/RPC ownership/privacy/rollback/filter/cascade assertions and private-logo policies. Local auth/Storage tables model their contracts; hosted tests independently validate actual platform behavior. |
| `npm run test:e2e` | **16 tests pass** across desktop/mobile Chromium against isolated fixture-demo production build. Includes responsive discovery and the actual tag component in a test-only fixture with demo tag API reads: keyboard navigation, provenance, chips, duplicate prevention, publication/count limits and error/retry. These are distinguished from the hosted integration suite. |
| `npm run lint` / `npm run typecheck` | Pass, no lint warnings. |
| `npm run build` | Pass with Next.js 16.4.6 / Node 24 / Webpack. Final local build restored to real-backend configuration after fixture tests. |
| Dependency audit | **0 known vulnerabilities** reported after aligning explicit Sharp to 0.35.5. Existing ESLint plugin peer-range install warnings persist; lint/typecheck/build succeed. |
| Vercel | Existing `huddle-phase1` project/repository/runtime verified read-only; local release configuration and link prepared. Production deployment identity verified unchanged. No deploy, promotion, alias/environment update, or Git push. |
| Repository | `git diff --check` passes; applied migration hashes match. No privileged key, test password, or session token is saved to application config or committed artifacts. |

Machine-readable evidence:

- [Hosted lifecycle checks and cleanup outcome](hosted-crud-evidence.json)
- [Final counts, policies, cleanup and RLS assertions](hosted-final-state.json)
- [Database snapshot](database-snapshot.json) and [counts/grants](database-verification-results.json)
- [Public read smoke check](public-read-verification.json)
- [Approved Auth settings](hosted-auth-settings.json)
- [Retained demonstration record identifiers](demonstration-data.json)
- [Unchanged Vercel production identity](vercel-readiness.json)

The actual hosted run discovered and corrected a callback redirect that switched the local IP origin to localhost and lost cookies. Redirects now use the trusted canonical application origin, and the corrected confirmation/recovery/refresh tests passed. An earlier cleanup check also exposed ignored Data API errors for unused test locations; cleanup is now tightly scoped and asserted.

Hosted tests use disposable confirmed accounts provisioned with the explicitly approved in-memory Auth admin client. All app CRUD runs with ordinary manager credentials. Tests disable traces/videos/automatic screenshots to avoid capturing credentials or one-time links. Only record IDs, run markers, non-secret checks and results appear in documentation evidence.

The class project will not configure SMTP or buy a domain. Google OAuth through the existing Supabase integration is the primary flow. Legacy password-account email confirmation remains enabled; generated email-token tests remain compatibility evidence, not Google evidence. Google is now reported enabled by the hosted backend; account-owner consent/return was not repeated by this tag suite. Earlier provider-disabled evidence is historical. Follow [the exact Google setup](google-oauth-setup.md); production deployment still needs separate approval.

Google-specific implementation/evidence and pending real verification: [Google OAuth validation](google-oauth-validation.md).


## Searchable-tag results (November 28, 2026)

- User-approved `0005_searchable_tags.sql` applied through normal CLI migration history, with explicit project ref and Vault updates disabled. [Preflight](tags-preflight.json), [postflight](tags-after-migration.json), and [exact checksum](tags-migration-checksum.json) prove target, reviewed bytes and preservation.
- Hosted state after cleanup: 70 official tags in eight groups, 74 legacy rows, two original clubs, and exactly the same four original assignments. No unrelated club/manager/meeting/location data was removed. Original migration hashes remain unchanged.
- Local PostgreSQL 17.12 suite passes all migration/security/logo/tag assertions, including a genuine two-connection case/whitespace duplicate race yielding one tag and two assignments. Invalid payloads, anonymous/outsider writes, official edits, raw origin-ID access, limits, publication and rollback are tested against database roles.
- Hosted browser suite: five tests pass using actual Development Auth/PostgREST/Storage and ordinary manager sessions. No service mocks or intercepted app responses. Test accounts and all run-marked clubs/uploads/custom tags/unused locations are removed; [evidence](hosted-crud-evidence.json) records checks and empty cleanup errors. [Final state](hosted-final-state.json) verifies RLS/cleanup. Search is additionally exercised in an anonymous student browser.
- Hosted screenshots were visually inspected: [desktop manager](screenshots/tags-manager-desktop.png), [mobile manager](screenshots/tags-manager-mobile.png). They show clearly labeled disposable test clubs. Separate `*-demo.png` screenshots show only the test fixture and are not hosted evidence.
- `npm test`: 16 pass. `npm run test:e2e`: 16 pass across desktop/mobile. `npm run lint`, `npm run typecheck`, production build and `git diff --check` pass. Test-only esbuild is explicitly declared at the existing installed version; dependency metadata reports zero known vulnerabilities, with the previously documented ESLint plugin peer warnings.
- No feature blocker remains after migration approval. Production/Vercel release remains a separate approval. Custom-name screening is a basic deterministic safeguard, not comprehensive moderation. No Auth implementation/provider setting was changed for this feature.


## Deployed workspace/navigation acceptance (November 28, 2026)

Preview source `7e7ba01` passed six actual hosted browser scenarios with ordinary Supabase manager sessions, including Create/Edit/Sign Out, tags, meetings, logos, discovery and authorization checks. The owner confirmed real Google login, Manage Club navigation, refresh persistence and logout. Local checks passed: 21 UI tests, 16 unit tests, lint, typecheck and production build. Twelve deployed desktop/mobile screenshots and the exact source/deployment/cleanup evidence are indexed in [UI Preview verification](ui-preview-verification.md). No Production, migration, RLS or Auth configuration changes occurred. [Production recommendation](production-release-recommendation.md) requires separate approval.

## Local public discovery filter refinement (November 28, 2026)

[Discovery filter verification](discovery-filters.md) records the new combobox, collapsible categories/availability, desktop/tablet/mobile screenshots and distinct demo versus real anonymous Supabase read evidence. This change remains local and requires separate approval before any push or Preview deployment; previous Preview acceptance does not imply this refinement is deployed.


## Discovery Preview acceptance (November 28, 2026)

Exact deployed source `5dc0122` passed six protected-Preview browser scenarios using real anonymous Huddle reads (pagination controls use an isolated response fixture because the live catalog has only two clubs). Unit tests (16), lint, typecheck and production build passed. No hosted writes occurred, temporary alias access was revoked and Production/protection remained unchanged. [Deployment, results and actual desktop/tablet/mobile screenshots](discovery-preview-verification.md).


## Final Production release (November 28, 2026)

Main merge `1cce03c` (approved application `5dc0122`) is READY at https://huddle-phase1.vercel.app. Twelve actual Production browser scenarios passed (2.7m); Google sign-in/return/refresh/logout is separately owner-confirmed. Unit tests (16), lint and typecheck pass; Vercel Production build succeeded. Disposable CRUD cleanup preserved all ten public tables exactly by count/fingerprint. Only pagination controls used an isolated response fixture; SMTP remains intentionally deferred. [Final report, evidence, screenshots and application-only rollback](production-release.md). Feature-frozen for CS 514.
