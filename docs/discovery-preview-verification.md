# Discovery filter Preview acceptance

November 28, 2026. Approved feature-branch push published `d84b1dd` (prior verification evidence) and `5dc0122` (discovery UI). The pre-push review found runtime changes only in `components/club-finder.tsx`, `components/discovery-interests.tsx` and scoped `app/globals.css`; remaining changes were Huddle tests, documentation and screenshots. Credential-pattern scan found no suspected secrets; private configuration remained ignored. No unrelated repository files or migration changes were included.

## Exact deployment

- [Protected stable Preview](https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app)
- [Immutable Preview](https://huddle-phase1-mq5yxy3g7-aujawanes-projects.vercel.app)
- READY: `dpl_5UVwonQTVAUpar1uow7G2Js5uBCM`
- Exact source: **`5dc0122be2459d1d49e32e7e122ae6cd5899385e`**
- Branch: `feature/searchable-club-tags`; remote main unchanged at `577ad4d6b65e2becd394e0dafebfe253fb539cd6`.
- Backend: Huddle Development `yftlnxqiqthfzeawxvzb`.
- [Deployment/source/protection postflight](discovery-preview-deployment.json), [Vercel environment audit](release-vercel-audit.json), [pre-push Git/credential scan](preview-git-audit.json).

## Actual results

**Six deployed browser tests passed (33.8s)**, using actual Vercel responses and anonymous Supabase public reads. No service/admin credentials, hosted test accounts, database writes, Storage writes or mocked catalog responses were used in the five live scenarios. The sixth scenario isolates a response fixture exclusively for pagination controls.

| Check | Result |
| --- | --- |
| Software / artificial / nonexistent input | Matching official suggestions or clear empty state; selected suggestions excluded. |
| Draft typing | No club query until selection. |
| Normal placement | Software Development is 6px below the input, without sidebar scrolling, including with AI already selected. Portal parent and center-point hit-testing prove visibility above surrounding content. |
| Short viewport / sidebar scroll | At 1440×650 suggestions flip above the input; remain visible and aligned after internal sidebar scrolling. |
| Keyboard | Arrow Down/Up update active descendant; Enter selects; Escape closes. |
| Chips | Select, remove and Clear verified; existing selected chip remains while searching. |
| Categories | Eight official groups; chosen Computer Science remains active after its group and parent accordion close. |
| Availability | Two slots, days and time range survive collapse/reopen; removal and Reset all work. |
| Actual data | Two baseline public clubs; official category, exact club-name keyword and actual meeting day/time filtering each retain the expected club (one result). Response membership and rendered counts agree. |
| University / reset | UCLA switching clears previous values and renders its live result count. |
| Pagination | Live two-club catalog correctly has no page controls and empty page 2. Next/Previous work on the deployed UI with an explicitly isolated 13-result response fixture. No fixture is inserted into Supabase. |
| Responsive | 1440×1000 desktop, 820×1180 tablet, 390×844 mobile; no horizontal overflow or page runtime errors. |

[Machine-readable test evidence and counts](discovery-preview-test-results.json). Tests use existing records as stored; they do not establish independent verification of an organization's claims. Existing demonstration labels remain visible.

This checkpoint reran **16 unit tests**, lint, typecheck and the production build successfully. The immediately preceding local verification of the same application source passed 24 discovery/tag and 21 workspace/navigation browser tests; these are separate from today's six actual Preview scenarios. Authenticated CRUD and real Google consent were previously verified on `7e7ba01`; they were not repeated here because this checkpoint permits no hosted data changes. Only the public discovery component/CSS changed since that verification.

## Actual deployed screenshots

- [Desktop software dropdown with AI selected](screenshots/discovery-preview/software-desktop.png)
- [Tablet software dropdown with AI selected](screenshots/discovery-preview/software-tablet.png)
- [Mobile software dropdown with AI selected](screenshots/discovery-preview/software-mobile.png)
- [Short viewport flipped dropdown](screenshots/discovery-preview/flipped-desktop.png)

Visual review confirms Huddle colors, typography, compact disclosures, chip wrapping and popover alignment. Images are actual viewport captures, not local fixtures. The Vercel Preview toolbar remains visible as platform UI; project settings were not changed to hide it.

## Safety and release status

The owner approved one-hour alias-only test access. It remained only in process/browser memory and was revoked after the successful test suite. [Access/revocation evidence](discovery-preview-access.json). Final assertions verify no remaining alias token, no project-wide bypass, unchanged deployment protection (`all_except_custom_domains`) and unchanged Production deployment `dpl_2ZBcqUABvmcJ7rfxjbiv1avXKoJu`.

No Parfait access, main merge, Production deployment/environment update, hosted data modification, schema/migration/RLS edit or Supabase Auth configuration change occurred. No functional blocker was found in discovery. Production still needs the explicit environment/backend/merge/deployment approvals in [the updated release recommendation](production-release-recommendation.md). Password email delivery remains intentionally deferred; Google remains the primary manager flow. Verification tooling and final evidence remain local to preserve the exact inspected Preview source.
