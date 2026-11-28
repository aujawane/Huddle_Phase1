# Public discovery filter refinement

November 28, 2026. Local implementation on `feature/searchable-club-tags`; no push, deployment, merge, remote writes, schema/RLS/RPC or Auth settings change.

## Cause and design

The old finder rendered matches after selected chips and eight category buttons, inside `.catalog-interest-options` (300px scrolling) inside `.catalog-sidebar` (viewport-height scrolling). Matches existed but required scrolling; a higher z-index alone could not escape these overflow boundaries.

`DiscoveryInterests` is a public-only component; the manager tag selector is unchanged. It reuses the finder's existing bounded official catalog request (70 active official rows, including aliases), rather than fetching custom/legacy taxonomy, fetching every group separately, or using the manager endpoint's 12-result truncation. Suggestions rank exact canonical/alias matches, then prefixes, then substring matches, alphabetically within each rank. Selected tags are excluded. No creation action exists. Category contents display only inside expanded native disclosure sections; groups expand independently. No additional taxonomy request occurs when toggling a group or typing.

Suggestions portal into `document.body` and use fixed input-relative coordinates. Scroll/resize/visual viewport events and input resize update position. Height is bounded by available viewport space and 300px; a short lower space flips the popup above the input. Internal scrolling uses overscroll containment. If the input scrolls out of view, the popup hides until its anchor returns, avoiding a mobile focus/viewport race. Keyboard highlighting scrolls only the popup, without `scrollIntoView` moving the page. Outside pointer, blur, Tab and Escape dismiss appropriately; choosing restores input focus without scrolling. The combobox exposes list autocomplete, expanded state, controlled listbox and active option IDs; native disclosure summaries retain keyboard semantics. Screen-reader semantics are browser-asserted, not a manual assistive-technology audit.

Selected chips/count/Clear stay beneath the field. Category and availability disclosures preserve selected state while closed. Availability shows its active count and a check-times warning for invalid ranges. Slot logic and validation remain in ClubFinder. Reset remounts only the interest control to clear its draft query. Selecting a campus resets filters as before. Public queries and OR-between-interests/slots, AND-between-filter-types, custom keyword discovery, counts and pagination remain unchanged.

## Files

- `components/discovery-interests.tsx`: public combobox, chips, native category disclosures and viewport positioning.
- `components/club-finder.tsx`: integrate interest control; availability disclosure and draft-query reset.
- `app/globals.css`: scoped public popover/chip/disclosure styles; existing brand tokens.
- `tests/e2e/discovery.spec.ts`: interact with the new public control and expand availability in existing scenarios.
- `tests/e2e/discovery-filters.spec.ts`: new responsive, keyboard, filtering, error/retry, clipping, disclosure retention, campus/reset and pagination checks; before/after captures.
- `playwright.public.config.ts`, `tests/public/discovery.spec.ts`: isolated read-only live Huddle verification, with writes disabled; no privileged credential or account provisioning.
- `docs/discovery-public-read-evidence.json`: live results, when successfully generated.
- This report, architecture/validation indexes and six PNGs under `docs/screenshots/discovery-filters/`.

## Verification and backend separation

Demo browser cases use the real local application with its explicitly labeled demo dataset. They verify nonempty Computer Science/Hiking OR results and scheduling containment; a 13-result intercepted response is used only for the pagination edge case. Category failure is deliberately intercepted for retry coverage. Existing unit tests cover custom keyword discovery and OR/AND filter semantics.

The separate public suite uses the existing local environment's verified Huddle publishable key and anonymous Supabase requests. No mocked application response, hosted account, admin credential, data mutation or taxonomy insert is used. It verifies official-only recommendations, software/AI filtering with actual selected IDs, visible counts, no query change from draft typing, and nonempty results for an existing public club's tag. Existing records may be labeled demonstrations; they are not represented as verified campus organizations.

## Screenshots

| View | Before | After with software suggestion and an existing chip |
| --- | --- | --- |
| Desktop 1440px | [Before](screenshots/discovery-filters/before-desktop.png) | [After](screenshots/discovery-filters/after-desktop.png) |
| Tablet 820px | [Before](screenshots/discovery-filters/before-tablet.png) | [After](screenshots/discovery-filters/after-tablet.png) |
| Mobile 390px | [Before](screenshots/discovery-filters/before-mobile.png) | [After](screenshots/discovery-filters/after-mobile.png) |

Before images reconstruct the committed `d84b1dd` finder source in an isolated browser fixture using the existing stylesheet and local demo API. Club cards are stubbed because the baseline capture isolates filters, not Next Image integration. After images use the actual new Next.js finder route. Mobile may show suggestions above the input when the viewport has insufficient lower space. No horizontal overflow was found in responsive assertions.

## Release status

Validation passed: **16 unit tests**, **24 discovery/tag browser tests** (43.3s), **21 workspace/navigation browser tests** (20.5s), and **one real hosted-public-read browser test** (17.5s including its build). Lint, typecheck, `git diff --check` and production builds passed. Live counts were zero for Software Development alone, one after adding Artificial Intelligence (OR), and one for the existing club-tag check; [read evidence](discovery-public-read-evidence.json). No test records were created. This local refinement supersedes the earlier Preview UI acceptance for the finder only; it has not been deployed. Another approved Preview build/verification is needed before recommending this additional change for Production. No new database or authentication approval is required for the implementation.
