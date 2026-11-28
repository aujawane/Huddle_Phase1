# Huddle Production release — CS 514 feature freeze

**Operational and verified, November 28, 2026.** Public application: **https://huddle-phase1.vercel.app**. Anonymous students need no Vercel or Supabase account. Managers use Google through the existing Supabase Auth/SSR integration and retain UUID ownership, RLS and private Storage protection.

## Exact source and deployment

| Item | Actual value |
| --- | --- |
| Approved application | `5dc0122be2459d1d49e32e7e122ae6cd5899385e` |
| Reviewed discovery evidence | `5b2ee88455026fe6f26cf18a76a363e57d8bf9b3` |
| Release preparation (tests/tooling/evidence only) | `e41938c` |
| Main merge and deployed source | **`1cce03c3a6b370b6197c894bf2d7c8862714abc4`** |
| Production deployment | **`dpl_DwmZZzArfLTzNgnDnuFMmK2zMB8g`**, READY, Production |
| Stable URL | https://huddle-phase1.vercel.app |
| Immutable URL | https://huddle-phase1-8g0y3uluk-aujawanes-projects.vercel.app |
| Backend | Huddle Development `yftlnxqiqthfzeawxvzb` |

The safe non-fast-forward merge preserved history, with no conflict or rewritten commits. Main contains the approved application commit. Runtime app/components/libraries/packages/migrations exactly match `5dc0122`; later commits contain only reviewed Huddle tests, administration helpers, documentation and evidence. Main push triggered the existing Vercel Git integration; no second manual deployment was created. [Deployment/source/alias evidence](production-deployment.json), [verified configuration](production-environment-verification.json), [postflight environment audit](release-vercel-audit.json).

## Actual Production acceptance

**12 browser tests passed in 2.7 minutes against the public Production URL.** Six cover ordinary manager sessions/CRUD/security and six cover discovery/responsiveness. The independent unit suite passed **16 tests**; lint and typecheck passed. The local production build passed during preflight; the actual Vercel Production build completed READY.

| Area | Production result |
| --- | --- |
| Anonymous access | Homepage and Find Clubs HTTP 200 without Vercel credentials, bypass token or auth cookie. No deployment-protection weakening. |
| Campus/discovery | Real Supabase university autocomplete, club profiles, meeting/location information and links work. Existing demonstration remains clearly labeled as test data. |
| Interest dropdown | Software/artificial/nonexistent queries, immediate suggestions with selected chips, aliases, keyboard selection, remove/Clear, portal visibility and short-viewport flipping pass. Typing alone sends no club filter query. |
| Categories/availability | Eight official groups; collapsed groups retain selected values. Multiple slots/days/time ranges retain values, delete/reset and filter correctly. |
| Actual filtering | Real official category, keyword, and actual meeting day/time containment queries return the expected existing club; rendered counts match responses. University switching clears prior values. |
| Sessions/navigation | Ordinary password-manager login, HttpOnly SSR cookies, refresh persistence, expired-session refresh-token rotation, Manage Club navigation and logout pass. Signed-out workspace redirects to login. |
| CRUD | Browser create/ownership establishment, name/description updates, category assignment/removal, meeting creation/update/delete, location replacement/detachment, social links and deletion persist after reload. |
| Custom tags | Atomic create/reuse and concurrency, selected limits, required official tag for active publication, custom keyword discovery, removal persistence and pending-origin privacy pass. |
| Logos | Real upload, WebP processing, replacement, old-object cleanup, visible current image after reload, owner-only pending preview and public active logo pass. |
| Authorization | Anonymous writes, outsider read/update/delete, ownership takeover, private association access, outsider Storage writes/reads and logo mutations denied. Pending club/private metadata hidden; active public data visible. |
| Responsive | Actual desktop/tablet/mobile discovery and desktop/mobile authenticated workspace screens pass without horizontal overflow or runtime errors. One/multiple club layouts and Create/Edit/Sign Out remain functional. |

[Production CRUD/security evidence](production-crud-evidence.json), [Production discovery evidence](production-discovery-results.json).

### Real Google consent: owner-confirmed

After this deployment became READY, the owner used an authorized real Google account and confirmed **“All four checks work on Production”**: return to `/manager` on `huddle-phase1.vercel.app`, homepage Manage Club, persistence after refresh, and logout restoring Manage a Club. [Owner confirmation evidence](production-google-verification.json).

This is separate from automated disposable-password-account evidence. The automated CRUD evidence deliberately retains `googleLoginCompleted: false` because it did not automate Google consent; it also verified fixed-origin OAuth cancellation and provider-enabled status. No passwords, Google credentials, consent tokens or real-account screenshots were captured. Sign-in itself grants no ownership of existing clubs; ownership is assigned by the existing atomic creation RPC only for the new club.

### Fixtures and limits of verification

The real catalog contains two public clubs, so actual pagination correctly has no Next/Previous and page 2 is empty. One isolated response-fixture scenario exercised Next/Previous using 13 simulated results in the actual deployed UI. No pagination fixture was inserted into Supabase. All other Production discovery/session/CRUD/security scenarios used actual Supabase services, ordinary manager permissions and real Vercel responses; no mocked catalog or storage response was used.

Confirmation/recovery tokens were generated with the explicitly authorized test admin client for disposable accounts, then consumed through real app routes. This verifies token/session behavior, not email delivery. Self-service password registration reported confirmation-email unavailability. **SMTP remains intentionally unconfigured; Google is the working primary manager flow.** Password-account confirmation remains enabled. Google account availability remains subject to the configured Google Cloud audience/test-user settings; the authorized owner's account was verified.

## Cleanup and data preservation

The authorized test harness provisioned clearly marked accounts and `HUDDLE TEST 7cf29df7 …` clubs, locations, tags and images. Privileged credentials stayed only in test-process memory for disposable-account provisioning/cleanup; application CRUD used ordinary manager sessions. Trace/video/session-state exports were disabled. Cleanup checked the exact run marker/ownership before deletion and reported **zero errors**.

All ten public tables match their pre-test **counts and row fingerprints** exactly. The original two clubs, two managers, meetings, locations and tags remain. There are no leftover run clubs/locations or logo objects. [Before](production-data-baseline.json), [after/preservation assertion](production-data-postflight.json), [RLS/migration/security postflight](hosted-final-state.json). Sequence advancement and Auth audit events from legitimate testing are expected; no database reset, migration repair or schema/RLS change occurred. No existing non-test account was deleted.

## Shared database and freeze

Preview and Production intentionally share **Huddle Development**, including Auth identities, club ownership, club content, custom tags, meetings, locations and Storage. Changes from either application are visible to the other; Preview protection does not isolate its data. Preserve existing records and keep any future disposable test data clearly marked and safely cleaned.

Migrations `0001`–`0005` are already applied; none remain pending. No database changes were part of this release. Production uses five verified Production-scoped settings; Preview/Development values and deployment protection were preserved. No Parfait access or change occurred.

**Feature-frozen for the CS 514 presentation.** No new features or redesigns are planned. No critical release issue or functional blocker remains for anonymous discovery and Google-authenticated club management. No rollback was needed. Password email delivery is the intentional secondary-flow limitation above. New Production Google/CRUD tests will require disposable records and the same cleanup discipline.

## Actual Production screenshots

| View | Desktop | Mobile |
| --- | --- | --- |
| Anonymous homepage navigation | [Image](screenshots/production/homepage-anonymous-desktop.png) | [Image](screenshots/production/homepage-anonymous-mobile.png) |
| Authenticated homepage navigation | [Image](screenshots/production/homepage-authenticated-desktop.png) | [Image](screenshots/production/homepage-authenticated-mobile.png) |
| Interest dropdown with AI selected | [Image](screenshots/production/software-desktop.png) | [Image](screenshots/production/software-mobile.png) |
| Workspace: one club | [Image](screenshots/production/workspace-one-desktop.png) | [Image](screenshots/production/workspace-one-mobile.png) |
| Workspace: multiple clubs | [Image](screenshots/production/workspace-multiple-desktop.png) | [Image](screenshots/production/workspace-multiple-mobile.png) |
| Manager tags | [Image](screenshots/production/tags-manager-desktop.png) | [Image](screenshots/production/tags-manager-mobile.png) |

[Tablet discovery](screenshots/production/software-tablet.png), [flipped dropdown](screenshots/production/flipped-desktop.png). The remaining finder navigation captures are in the same directory. Manager images show disposable accounts and records, not existing users' private workspaces. Visual review confirms preserved branding, spacing, card alignment, wrapping and no layout overflow.

## Safe application-only rollback

Rollback reference: immediately preceding Production **`dpl_2ZBcqUABvmcJ7rfxjbiv1avXKoJu`**, URL `https://huddle-phase1-n990t7pbu-aujawanes-projects.vercel.app`, old main `577ad4d6b65e2becd394e0dafebfe253fb539cd6`. [Reference artifact](production-rollback-reference.json).

If a critical application regression requires recovery, select **huddle-phase1** in Vercel, verify the current Production deployment and the exact preceding deployment above, then use **Instant Rollback**. Verify the stable domain, anonymous access and the restored application's behavior. The previous build predates this complete backend integration and may restore reduced functionality; it is not equivalent to the current verified application. Rollback restores that build's configuration, so changes to current environment settings do not retrofit the old artifact. See [Vercel's rollback documentation](https://vercel.com/docs/instant-rollback).

**Never reset, repair, migrate backwards or restore the shared database as an application rollback.** Keep user records, Auth identities and Storage intact. A Vercel rollback also stops automatic production-domain assignment until it is undone/promoted; confirm that status before any later fix-forward deployment. This release did not execute a rollback or alter those settings.

Final post-release evidence/documentation is kept in a local commit to preserve the exact tested Production artifact. Pushing another main commit can trigger a new deployment; do so only deliberately, and record the resulting source separately.
