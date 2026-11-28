# Deployed workspace/navigation verification

November 28, 2026. The owner approved pushing `63353c9` and its parent verification commit `6e6d82c`. Vercel rebuilt the existing protected Preview; its source matched `63353c988733dab1b52b93147ff892cd28a265f4`. All six actual deployed tests passed on that build ([preserved evidence](ui-preview-63353c9-evidence.json)).

During inspection, the owner requested **Manage Club** instead of My Clubs for signed-in navigation. Commit **`7e7ba014f831f38ab097c276c88bc6f6c4dd5895`** applies that wording and matching UI checks/screenshots on the same approved feature-branch Preview workflow. Anonymous visitors retain **Manage a Club**. Neither destination nor authentication behavior changed.

## Final Preview

- Stable URL: **https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app**
- Deployment: **`dpl_99gM5i32pb2KZ6fSSZignFQmFF65`**, READY, stable alias assigned.
- Immutable URL: `https://huddle-phase1-fwryc7esr-aujawanes-projects.vercel.app`.
- Source: `7e7ba014f831f38ab097c276c88bc6f6c4dd5895`, `feature/searchable-club-tags`.
- Backend: Huddle Development `yftlnxqiqthfzeawxvzb` only.

The owner completed the requested human Google sign-in → homepage Manage Club → refresh persistence → sign-out → Manage a Club sequence and replied **“Perfect works good.”** This is owner-confirmed real Google verification, separate from automated disposable-password-account tests. No credentials were supplied or captured.

## Automated deployed checks

Final source `7e7ba01`: **6 deployed browser tests passed (2.2 minutes)**. Local regression results: **21 UI tests and 16 unit tests passed**; lint, typecheck and the production build passed. [Final machine-readable results](ui-preview-final-results.json).

The expanded hosted suite starts no local application server when pointed at this Preview. It uses actual Supabase sessions, existing RPCs/RLS/Storage, and live Vercel responses. A dedicated disposable UI account creates two clearly labeled Pending clubs through the real Create form, checks the one-club and multiple-club dashboard states, edits through the real editor, saves/reloads and signs out. Each account has its own UUID and ordinary manager session.

Coverage includes anonymous/authenticated homepage and finder labels and links, authenticated label in initial server HTML, refresh persistence, responsive dashboard heading/cards, Create/Edit/Sign Out, club/tag/meeting/location/link CRUD, logo upload/replacement/privacy, discovery, two-account ownership denials, recovery/refresh compatibility and cancellation safety. Actual checks and cleanup results are in [Preview evidence](preview-crud-evidence.json). Access lifecycle is in [temporary access verification](preview-access-verification.json).

All screenshot records are disposable test data, not real campus organizations. Deployed images were captured at desktop 1440 px and mobile 390 px using the same CSS-pixel scale as the approved local references. Compare hierarchy, palette, header placement, card widths, spacing, wrapping and controls; account names and club counts deliberately differ from fixture examples. Visual review found the approved header hierarchy, consistent spacing and bounded card widths preserved. Desktop cards align in a grid; mobile controls and the disposable long account address wrap without horizontal overflow. No visual redesign was introduced during release verification.

## Actual deployed screenshots

| View | Desktop | Mobile |
| --- | --- | --- |
| Homepage, anonymous | [Image](screenshots/ui-preview/homepage-anonymous-desktop.png) | [Image](screenshots/ui-preview/homepage-anonymous-mobile.png) |
| Homepage, authenticated | [Image](screenshots/ui-preview/homepage-authenticated-desktop.png) | [Image](screenshots/ui-preview/homepage-authenticated-mobile.png) |
| Find Clubs, anonymous | [Image](screenshots/ui-preview/finder-anonymous-desktop.png) | [Image](screenshots/ui-preview/finder-anonymous-mobile.png) |
| Find Clubs, authenticated | [Image](screenshots/ui-preview/finder-authenticated-desktop.png) | [Image](screenshots/ui-preview/finder-authenticated-mobile.png) |
| Workspace, one club | [Image](screenshots/ui-preview/workspace-one-desktop.png) | [Image](screenshots/ui-preview/workspace-one-mobile.png) |
| Workspace, multiple clubs | [Image](screenshots/ui-preview/workspace-multiple-desktop.png) | [Image](screenshots/ui-preview/workspace-multiple-mobile.png) |

[Approved local reference/index](workspace-navigation.md). The original source `63353c9` used My Clubs; the final reference screenshots and deployed build use the owner's revised Manage Club label.

## Release boundaries

No main merge, Production deployment/environment update, Supabase migration/RLS/Auth configuration change or Parfait access occurred. Preview protection stays enabled. Owner-approved one-hour alias-only access is used only in test-process memory and revoked after the suite; no project-wide automation bypass is created. Disposable records/accounts/uploads are removed through scoped cleanup. Existing non-test records are preserved. Final read-only postflight confirms the two existing clubs, synchronized migrations 0001–0005, RLS on all public tables, and no leftover run clubs/locations or logo objects. Cleanup reported no errors. Temporary alias access was revoked, and Production deployment identity/protection remained unchanged. See [database postflight](hosted-final-state.json) and [Vercel audit](release-vercel-audit.json).

Verification tooling/evidence follow-ups remain local to avoid rebuilding the inspected release artifact. The published release candidate is the exact source above. Production still requires separate authorization; see [Production recommendation](production-release-recommendation.md).
