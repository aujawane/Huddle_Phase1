# Authenticated demo setup on Preview

The owner approved this temporary application change after stopping browser automation. No hosted records are created by pushing or loading the page. The owner signs in in their usual browser and explicitly starts creation.

## How to use

1. Open the existing protected Huddle Preview `/manager/demo-setup` URL. Use Vercel sign-in if prompted, then the existing Huddle Google sign-in. Return to `/manager/demo-setup` after login.
2. Review the shared-database notice and 24 entries. Type **CREATE 24 FICTIONAL CLUBS**, then click **Create demo clubs**.
3. Keep one tab open. Progress and club IDs appear after each verified response. Pause stops between entries, allowing the current transaction/logo step to finish. An error stops the batch.
4. Download receipts after completion or a partial run. The JSON contains operation marker, club/owner/association IDs, custom-tag IDs and logo paths; no credentials, cookies or session tokens.
5. A reload can resume by starting again: exact same-campus/name records are checked for assigned-owner access, operation marker and full payload match. Matching records are verified rather than rewritten. A conflicting/modified/unowned record stops setup. An interrupted logo upload can retry without recreating the club; existing logos are preserved.
6. Tell the agent when complete so the existing local manifest can be reconciled through read-only hosted queries, real pagination/filter/privacy/logo checks can run, and baseline rows can be compared. Keep these **persistent** demo records; cleanup requires a separate instruction.

## Existing assets and data

`lib/demo-setup-data.json` is an exact validated copy of the prepared `docs/demo-data-manifest.json` payloads plus the six previously rendered original PNGs encoded for the server bundle. No descriptions, meetings, IDs or logos were regenerated. A unit test compares every payload and image checksum with the original manifest. The fixed inventory is 22 active + two private clubs, 30 meetings, eight links, six logos, and two demo custom tags. SDSU receives 14 active clubs, UCSD four and UCLA four. The existing clubs (baseline IDs 3 and 8) are explicitly excluded from adoption.

## Security and implementation

- Both page and mutation endpoint require server `VERCEL_ENV=preview`. Outside Preview the tool is unavailable; it is not linked from public navigation or the regular manager dashboard.
- The page uses the existing SSR `managerSession`; the mutation independently validates `auth.getUser`, remote-write configuration and exact same-origin `Origin` before any work. Responses are private/no-store.
- The browser submits only a fixed entry number and confirmation string. The server loads/revalidates the approved immutable payload. No caller-provided club data, owner UUID or target club ID is accepted.
- Creation uses the ordinary session's existing `save_club(NULL,payload)` RPC. No service-role credential, direct insert, ownership assignment or RLS change is used. Existing transaction/trigger limits and unique (university_id,name) remain enforced by PostgreSQL.
- Retry looks up the exact name/campus under RLS, verifies the current manager's owner assignment and compares all club fields/tags/meetings/links. It never calls save_club with an existing ID. An invisible/unowned uniqueness conflict stops safely. The unique constraint also prevents duplicate club creation on concurrent requests.
- Six logos use the existing `changeLogo` server action with the prepared PNG File, preserving its ownership checks, processing, Storage policies and path validation. Existing logo paths are retained rather than replaced on retry. Use one active setup tab to avoid simultaneous logo operations.
- Receipts include a newly committed club ID even if later verification/upload fails. No automatic compensating deletion occurs. A repeat reconciles the existing record. This avoids deleting persistent or user-edited data after partial failures.
- The runtime never imports management/admin helpers, provisions accounts, reads privileged keys or weakens Google configuration. No schema, RLS, Auth setting, Vercel environment or Production deployment change is part of this feature.

Preview and Production share **yftlnxqiqthfzeawxvzb**; successful creation in Preview immediately populates Production data. Deployment protection remains enabled. This exception to the feature freeze is restricted to the explicitly approved setup page; no public or dashboard redesign is included.

## Validation

Local isolated-fixture browser tests exercise full 24-entry creation, six logo uploads, no-op retry, receipt download, unsigned/cross-origin denial, ownership/mismatched-data stops, Storage failure stop/retry, and mobile overflow. They do **not** claim hosted import success. Existing production-mode browser regressions assert the page/endpoint are unavailable outside Preview. Unit tests check Preview gating, entry bounds, exact reuse of all payloads/images and safe existing-record comparison.

Hosted creation has not been run by the agent. Actual club IDs and post-seed validation remain pending the owner's authenticated button action. The local JSON/Markdown manifest remains the durable baseline and planned inventory; downloaded receipts and actual hosted reads will supply final IDs and results afterward.


### Local validation results

- Unit tests: **19 passed** (including exact prepared payload/image reuse and resume guards).
- Discovery/tag and production-gating browser regressions: **26 passed** (45.5s).
- Final setup fixture suite: **7 passed** (full 24 entries, duplicate-free retry, denial/conflict stops and logo-failure resume).
- Lint, typecheck and optimized Next.js builds passed.
- Screenshots: [desktop fixture](screenshots/demo-setup-desktop-fixture.png), [mobile fixture](screenshots/demo-setup-mobile-fixture.png). They are explicitly local fixtures, not hosted creation evidence.

The stored Vercel API login returned HTTP 403 during the pre-push metadata check. No settings changes were attempted. The approved push uses only the existing Git feature branch and its existing Vercel Git integration; dashboard/API inspection may require renewed owner login. Main/Production are not pushed.
