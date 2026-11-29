# Club logo and deletion UX — local review

November 29, 2026. Branch `feature/logo-deletion-ux` starts from deployed Production `1cce03c3a6b370b6197c894bf2d7c8862714abc4`. Read-only GitHub/Vercel status confirmed that source is successfully deployed. Remote Preview is `6e64a52`, containing the temporary demo setup; **that workflow and its data bundle are absent from this branch**. No main/Preview push, merge, deployment, hosted data write or settings/schema/RLS/Auth change is part of this task. None of the 24 demonstration clubs was modified or deleted.

## Investigation and verified behavior

Before editing, the real existing editor and Next Server Action were run against an isolated local Supabase-shaped backend. Baseline reproduction passed: Upload was enabled with no selection, sent an empty submission, and returned the existing server error; no Storage upload occurred. A valid PNG successfully traversed the existing Server Action → Sharp → Storage → set_club_logo → revalidation → displayed image. Baseline desktop/mobile captures are below.

The verified baseline defect is the empty-submit/selection UX, not evidence of a hosted Supabase outage. No claim is made that a remote bucket, RPC or RLS policy is broken. Inspection also confirmed the existing 3 MB Server Action body limit already accommodates the unchanged 2 MB image limit; a 1.5 MB valid PNG was successfully uploaded in the final tests. No transport-limit change was needed.

A failure/retry test confirms React resets an uncontrolled file input after a handled action error. The redesign therefore retains the selected File in component memory and supplies it to an explicit retry; otherwise a visible custom preview could outlive the native file input's selection. The retry test uses no second file-pick and succeeds. No credential, cookie or session state is read or exported.

## Final UI and lifecycle

- The compact logo card shows the current image or an intentional accessible placeholder. Choose image opens the native picker; a valid selection shows a square preview, wrapped filename and Preview · not saved caption. Upload/Replace remains disabled until metadata checks and browser image decoding succeed.
- PNG/JPEG/WebP and 2 MB metadata checks provide immediate feedback. Sharp still validates actual bytes/format/pages/pixels server-side. Client metadata never authorizes a write.
- Upload logo changes to Replace logo when saved, with Uploading/Replacing/Removing states and disabled conflicting controls. Success/error feedback is visible; old feedback is hidden while a new request is pending. Cancel selection clears the preview/input without a request.
- Object URLs are revoked on replacement, cancellation, successful save/removal, decode failure and unmount. Readiness changes do not prematurely revoke the same URL.
- The action returns the committed path and a fresh display version only after set_club_logo succeeds. This updates the thumbnail immediately without waiting for another navigation; route revalidation still runs, and reload verifies persistence. Storage or RPC failures do not replace the committed image. A failed RPC removes the new unused upload while preserving the old one.
- Old-object cleanup failure is reported separately from the successful durable change; it does not masquerade as an upload/database failure or suggest that another upload will perform cleanup.
- Remove logo is its own form with no image field and a trash icon. A pending file selection cannot accidentally turn removal into an upload.
- The deletion disclosure is replaced by a navy/cream danger-zone card with a red trash icon and outlined Delete club button. The first click only reveals a labelled inline confirmation region and focuses its input. Exact DELETE is required before the final destructive submit enables. Cancel/Escape clear the entry, close the panel and return focus to the trigger. Deleting disables confirmation/cancel/edit controls. The existing deleteClub action, typed-confirmation check, ownership check and RPC remain unchanged.

No drag-and-drop or icon dependency was added. The shared trash SVG is decorative within clearly named controls. Red is restricted to destructive/error feedback. Desktop/mobile captures show square thumbnails, wrapped filenames, correctly aligned controls and no horizontal overflow.

## Exact changed files

Runtime:

- `components/logo-editor.tsx`: controlled selection/preview, native picker button, retry-safe File retention, separate remove form and feedback.
- `components/club-editor.tsx`: explicit deletion region, exact confirmation gating, loading/cancel/focus behavior; stable per-club logo component identity.
- `components/trash-icon.tsx`: lightweight shared SVG.
- `lib/logo-input.ts`: browser-safe metadata helper and unchanged size constant.
- `lib/logos.ts`: reuses/re-exports that size constant; Sharp processing rules unchanged.
- `app/manager/logo-actions.ts`: backward-compatible result gains committed logo/version and separate cleanup warning; auth/assignment/Storage/RPC sequence preserved.
- `app/globals.css`: scoped logo and danger-zone styling.

Validation/support:

- `tests/logo-ui/editor.spec.ts`: real local Next Server Action, image processing, failure, confirmation, security and responsive tests.
- `tests/fixtures/logo-backend.ts`: isolated in-memory Auth/PostgREST/Storage responses, failure modes and mutation counters. Never connects to Supabase.
- `playwright.logo.config.ts`: dedicated local fixture/server configuration.
- `tests/logo-input.test.ts`, `tests/auth-and-logos.test.ts`: boundary/type and authoritative corrupt/empty-byte checks.
- `tests/hosted/huddle.spec.ts`: update selectors for Replace logo and the new deletion controls; hosted write suite is **not executed** by this task.
- This report, result evidence and six screenshots under `docs/screenshots/logo-deletion/`.

## Verification scope

The targeted browser suite uses the actual Next application and Server Actions, ordinary fixture session identities, real Sharp conversion, realistic Storage bytes and real revalidation/rendering. Storage/RPC/auth responses are isolated fixtures. It verifies cancellation, loading/feedback, immediate saved-image display, reload, upload/RPC failure preservation, retry without choosing again, rollback of new unused uploads, independent removal, cleanup warnings and typed-confirmation/cancel/Escape behavior. Cross-manager checks submit valid owner-rendered forms after switching to a second fixture session, exercising server authorization independently of page visibility; no direct mutation should reach Storage/RPC. Direct unauthorized editor access is also denied.

No real hosted logo test was necessary to validate this local UI change. Hosted Storage health and the newly reported demo population are not independently reverified here. The actual RLS definitions are unchanged, rather than represented as newly tested against a remote database. Destructive/failure scenarios affect fixture club 501 only.

All required local checks passed. No functional implementation blocker remains; release requires separate approval and should integrate this isolated Production-based branch without the temporary setup workflow.

## Screenshots

| View | Desktop | Mobile |
| --- | --- | --- |
| Existing baseline | [Before](screenshots/logo-deletion/before-desktop.png) | [Before](screenshots/logo-deletion/before-mobile.png) |
| Logo selection/replacement | [After](screenshots/logo-deletion/after-logo-desktop.png) | [After](screenshots/logo-deletion/after-logo-mobile.png) |
| Delete confirmation | [After](screenshots/logo-deletion/after-delete-desktop.png) | [After](screenshots/logo-deletion/after-delete-mobile.png) |

All captures are local fixtures; none depicts a modified hosted demonstration club.

## Local completion evidence

The baseline reproduction passed once before editing. The final targeted suite passed **10 tests (23.7s)**, including valid cached forms submitted after a fixture-session switch: both handlers returned the explicit ownership denial and mutation counters stayed identical. The decoded-form tests avoid relying on editor-page access alone. The unit suite passed **17 tests**. Existing discovery/tag browser regressions: **24 passed (48.4s)**. Existing desktop/tablet/mobile workspace/navigation regressions: **21 passed (24.5s)**. Combined final browser suites: **55 passed**. Lint (no warnings), typecheck, `git diff --check` and the optimized production build passed. The build route table contains no demo setup route. All five migration hashes match their reviewed values.
