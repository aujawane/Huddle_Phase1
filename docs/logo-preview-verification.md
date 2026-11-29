# Logo/deletion protected Preview acceptance

November 29, 2026. The owner approved pushing only `feature/logo-deletion-ux` and deploying a protected Preview, with real hosted verification confined to a newly created disposable owned club.

## Exact source and deployment

- **[Protected Preview](https://huddle-phase1-git-feature-logo-deletion-ux-aujawanes-projects.vercel.app)**
- [Manager sign-in](https://huddle-phase1-git-feature-logo-deletion-ux-aujawanes-projects.vercel.app/manager/login)
- [Immutable deployment](https://huddle-phase1-j1fk4ahaq-aujawanes-projects.vercel.app)
- Source: **`be1b64e75acf4151e0ba516cf633fdf23f78807c`**
- Deployment: **`dpl_EjkBiZ1uKfazrvCEuLZgMNSJ18bz`**, READY, stable alias assigned.
- Project: `huddle-phase1`, `prj_moZRnJvNomJ6oniB04bW7bFI5p4x`.
- Backend: **Huddle `yftlnxqiqthfzeawxvzb`**. Preview and Production share data.

The initial branch/commit review found a clean working tree and exactly the intended 21 files relative to Production main `1cce03c`. Runtime delta is limited to logo controls, deletion confirmation, shared image-input metadata checks, result feedback and scoped styling. No original functionality is dropped. Temporary `/manager/demo-setup` and its payload bundle are excluded; the deployed route also returned 404 during the authenticated test. Credential-pattern/private-key/JWT review found no suspected secrets/private browser artifacts. Ignored local environment and test journals were not pushed.

[Source/alias/Production/protection verification](logo-preview-deployment.json). The initial Git-triggered build had no variables for this new branch, so the same source was rebuilt after configuring exactly the five required variables **for this Preview branch only**. Readback verified Huddle URL/key, demo false, remote writes true and this exact canonical origin. Every other environment entry remained identical. Production deployment stayed `dpl_DwmZZzArfLTzNgnDnuFMmK2zMB8g` and main stayed `1cce03c3a6b370b6197c894bf2d7c8862714abc4`. [Environment evidence](logo-preview-configure.json).

The existing local Vercel access token had expired. The official installed CLI refreshed its own login successfully; no tokens were printed or copied into source. This was an access refresh, not a hosted configuration/protection change.

## Actual hosted test — passed

**One complete hosted browser lifecycle passed in 1.3 minutes**, covering all requested operations below. It used actual Vercel responses, real Next Server Actions, ordinary Supabase manager sessions, real Sharp conversion, live Storage/RPCs and current RLS. No response mocking or fixture backend was used.

New test record: **club ID `64`**, `HUDDLE TEST 91a8d254 Logo Preview`, initially pending. Its owner assignment was created by the normal manager Create form/RPC and verified as owner; no manual assignment or administrative data insert was used. The two disposable accounts were provisioned/confirmed/removed with the previously approved test-admin harness, with its credential held in process memory only. All application mutations and negative RPC/Storage checks used ordinary manager/public clients.

| Requested check | Actual result |
| --- | --- |
| Native picker / preview / Cancel | Native file chooser worked; square preview appeared and enabled upload. Cancel removed selection/preview and disabled upload without saving. |
| Empty / invalid / oversized input | No-file Upload disabled. SVG and >2 MB file rejected visibly; saved logo remained null. |
| Real upload | Prepared PNG traversed action/Sharp/Storage/set_club_logo. Saved object downloaded as WebP. Current image displayed immediately and after reload. |
| Real replacement | Valid PNG larger than 1 MB succeeded. Saved bytes/path and display source changed immediately, persisted after reload, and only the new object remained in this test club's prefix. |
| Independent removal | Selecting another upload then clicking Remove removed the saved logo instead of uploading that selection. Stored path cleared, test prefix emptied, fallback rendered immediately and after reload. |
| Confirmation controls | Desktop/mobile initial click only revealed the panel. Input focused; empty/lowercase confirmation stayed disabled, exact DELETE enabled. Cancel/Escape returned focus and preserved the club. |
| Unauthorized access | Another authenticated account received editor 404, 42501 on logo/delete RPCs, and denial on private Storage read/upload. Anonymous pending document and logo mutation were denied. |
| Cached form authorization | Valid owner-rendered replacement and deletion forms were submitted after another manager signed into the same context via ordinary sign-in. Both actual Server Actions returned ownership denial; saved logo/club stayed unchanged. No cookie/session export or tampering was used. |
| Desktop/mobile | Saved-logo and delete-confirmation screenshots captured at 1440×1000 and 390×844. No horizontal overflow; visual review confirms alignment, wrapping, compact controls and focus indication. |
| Scoped deletion | After the tests, exact DELETE confirmation successfully removed **only new test club 64** through the existing delete action. |

[Actual hosted evidence, object paths and cleanup result](logo-preview-hosted-results.json). Those recorded paths refer only to deleted test assets under club 64. Storage/RPC outage injection and old-object cleanup-failure messaging were previously tested with local fixtures; no real backend failure was deliberately induced in this shared database.

## Preservation and cleanup proof

Before account/club creation, read-only counts and row fingerprints were saved for all ten public tables, along with all 26 existing club IDs and the 24 persistent demo IDs. Postflight verified **exact equality** of every table's count/fingerprint. The two original non-demo records and every persistent demo remain unchanged. There are zero rows for test club 64, zero Storage objects under its prefix, zero remaining test accounts and zero cleanup errors. All public tables retain RLS; migrations remain exactly `0001`–`0005`.

[Baseline](logo-preview-data-baseline.json), [postflight](logo-preview-data-postflight.json). Legitimate test Auth audit activity/sequence advancement is expected; no database reset, migration repair or history change occurred. Cleanup used exact generated names, recorded IDs, ownership checks and exclusion of every baseline ID. No broad demo-prefix deletion, existing user account deletion or unrelated asset cleanup was performed.

## Protection and callback

The owner separately approved adding only this Preview's exact `/auth/callback` URL. Existing redirects and **every other Auth setting** were preserved; Google stayed enabled and password email confirmation stayed required. [Callback evidence](logo-preview-callback.json). Real Google consent on this new alias was not automated or claimed; the hosted logo lifecycle used disposable password sessions.

The owner also approved one-hour access scoped only to this new alias. It was redeemed into an in-memory test-browser access cookie, never persisted to storage state or logs, and **revoked in finally** after the test. Postflight found no remaining alias share token and no project-wide bypass. Project-wide and Production protection stayed unchanged. [Access/revocation evidence](logo-preview-access.json).

## Actual deployed screenshots

| View | Desktop | Mobile |
| --- | --- | --- |
| Saved replacement logo | [Image](screenshots/logo-preview/saved-logo-desktop.png) | [Image](screenshots/logo-preview/saved-logo-mobile.png) |
| Typed deletion confirmation | [Image](screenshots/logo-preview/delete-confirm-desktop.png) | [Image](screenshots/logo-preview/delete-confirm-mobile.png) |

[Removed-logo fallback after refresh](screenshots/logo-preview/removed-logo-desktop.png). These are actual deployed captures of the disposable owned club. No existing/demo club images or private workspaces were altered for screenshots.

## Regression context and remaining issues

The exact application source already passed 17 unit tests, 10 local logo/deletion browser tests, 24 discovery/tag regressions, 21 workspace/navigation tests, lint, typecheck and optimized build ([local report](logo-deletion-ux.md)). This checkpoint reran lint/typecheck for the hosted harness and completed the actual hosted lifecycle above; it does not relabel fixture checks as hosted results.

No remaining logo/deletion blocker was found. Real upload, replacement and removal have all passed. Production was not merged, pushed, redeployed or modified. No Parfait access occurred. The approved exact Preview callback is the only Supabase Auth configuration change; no schema/RLS/migration changes occurred. The only temporary data writes were the recorded disposable test club/accounts/assets, all safely removed.

Keep this Preview for owner review. Any Production release requires separate authorization. Final verification tooling/evidence are committed locally without another push so the inspected deployed source remains exactly `be1b64e`.
