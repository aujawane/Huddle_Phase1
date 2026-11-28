# Searchable tags — proposed hosted migration

Target verified read-only: **Huddle Development `yftlnxqiqthfzeawxvzb`**, project name Huddle. Before application, versions `0001`–`0004` were recorded; versions `0001`–`0005` are now verified. The owner approved this migration; it has now been applied through normal migration history. [Post-migration verification](tags-after-migration.json) confirms preservation. Branch: `feature/searchable-club-tags`; all prior uncommitted work is preserved.

Proposed file: [`0005_searchable_tags.sql`](../supabase/migrations/0005_searchable_tags.sql). Exact reviewed bytes are identified in [tags-migration-checksum.json](tags-migration-checksum.json). Original four migrations remain unchanged.

## Exact observed reconciliation

The [read-only baseline](tags-before-migration.json) contains 114 category rows, two club IDs (3 and 8), and four existing junction rows. There are no duplicate normalized names.

| Operation | Count / effect |
| --- | --- |
| Reuse existing category IDs for curated official tags | 40 rows. Move these into the appropriate curated group and label them official/active. |
| Insert missing curated tags | 30 rows. Official total becomes exactly 70 across eight groups. |
| Retain prior non-curated categories | 74 rows, classified as legacy/deprecated, with original IDs/labels and all assignments preserved. They are never mislabeled club-created. |
| Change/delete club-category assignments | **Zero**. All four observed assignments already reference tags in the new official library. |
| Delete or merge category/type rows | **Zero**. Old group rows remain; no identity sequence is reset. |
| Renamed labels | Only curated spelling/capitalization normalization on exact normalized matches; no semantic relabeling of legacy interests. |
| Canonical search hints | Conservative old-label/search aliases reference curated tags. These are search hints, not junction remaps or additional official tags. Full mappings live in `lib/tag-aliases.json` and the migration. |

The new catalog therefore has 144 category rows initially: 70 active official tags plus 74 preserved legacy rows. No club, manager, Auth user, meeting, location, social link, logo, UUID, or ownership assignment is created/deleted by this migration.

## Schema and API changes

Keep `category_type`, `category`, `club_category`, and `club`. Add category origin/status, a generated NFKC/lowercase/whitespace-normalized unique name, optional canonical hint, normalized search aliases, creation timestamp, and hidden historical origin club ID. Existing PKs/FKs/junctions remain.

The historical origin ID intentionally survives origin-club deletion, so that field is not a cascading FK. Only the authorized save transaction can populate it. Ordinary clients cannot select the raw origin ID. Read RPCs expose an originating club name only when that club's current status is active; pending/inactive/deleted origins yield null, even for a signed-in manager.

The existing reviewed save implementation is moved to the private schema with all client execute privileges revoked. Its public signature is replaced by an authenticated-only wrapper that retains ownership verification and adds atomic tag creation/assignment and validation. The same transaction handles brand-new clubs, their owner assignment, and their new custom tags. No privileged credential is required by the app.

Add safe, bounded read RPCs for official catalog and search; extend profile JSON and keyword/category matching while retaining active-only public clubs, stable pagination, campus/scheduling filters, and OR within selected categories. No RLS visibility policy on clubs/meetings/links/locations is relaxed. Category SELECT is narrowed to safe columns rather than granting raw origin metadata.

## Enforced rules and legacy transition

- At most 8 total tags and 3 custom tags per club, checked in the transaction and deferred database constraint triggers.
- Active/public profiles require at least one active official tag. Pending/inactive forms may be incomplete.
- Custom names require 2–40 characters, normalized whitespace/case identity, accepted text punctuation, no HTML/URLs/control characters, and a basic inappropriate-word screen. This deterministic screen is not a claim of comprehensive language moderation.
- Existing custom names and known canonical names/aliases are reused. A unique normalized-name index resolves simultaneous requests to a single category; the losing transaction reuses it without changing original provenance.
- Existing legacy rows remain attached and load as removable legacy chips. Exact searches can reuse a legacy interest without falsely creating a custom duplicate; linked canonical aliases suggest the curated replacement. The primary filter library is only the 70 official tags.
- No existing noncompliant profile is silently truncated or unpublished. An existing club must satisfy the new rules on its next save/publication (including future club updates). The observed two clubs already satisfy them.

This migration takes normal schema/index locks and rewrites a small category table to add the generated column. Duplicate normalized pre-existing names abort it safely for review. Apply only after user approval, with a fresh identity/history/baseline check. Stop on drift or failure; no reset/repair is authorized.

## Local verification already performed

The actual SQL applies to disposable PostgreSQL 17.12, including pre-migration fixtures proving ID/assignment preservation. Role-based tests cover anonymous/other-manager denials, private-origin column/name privacy, canonical reuse, limits/publication, invalid/abusive names, rollback/no orphan creation, removal, origin-club deletion, discovery and existing logo security. A real two-connection race with case/whitespace variants produces one category and two authorized assignments. Unit/type/lint checks pass; UI/browser verification continues independently.

## Approval received and application completed

The owner approved applying **only `0005_searchable_tags.sql`** to **`yftlnxqiqthfzeawxvzb`** through normal migration history. This approval does not authorize resets, repairs, production deployment, Parfait access, or changes to existing non-test club assignments. After application, verify the baseline's IDs/junctions and perform marked disposable hosted integration tests.
