# Searchable club tags

Implemented on `feature/searchable-club-tags`. Hosted target is exclusively Huddle Development `yftlnxqiqthfzeawxvzb`. The owner approved the exact reviewed `0005_searchable_tags.sql`; see [migration impact](tags-migration-review.md), [checksum](tags-migration-checksum.json), and the baseline/post-migration evidence. No reset, repair, auth configuration change, production deployment, or Parfait access is part of this feature.

## Manager and student experience

The former 114-interest checkbox grid is replaced by one reusable [TagSelector](../components/tag-selector.tsx) in the existing club editor. Empty search shows at most 12 suggested official tags; Browse categories exposes eight groups without rendering the whole library. Search covers official and reusable club-created tags, highlights literal matches, and distinguishes green official chips, purple custom chips, and dashed legacy chips. Chips remove selections. Arrow keys navigate, Enter selects, Escape closes, and focus stays in the labeled ARIA combobox. Debouncing, cancellation, loading, empty/error states and retry keep stale responses from replacing the current query.

New custom tags are staged locally, labeled “new”, and saved with the club. Typing/searching/choosing never creates remote records. Exact normalized names and canonical aliases suppress the create option. Limits include existing custom selections and unsaved drafts: eight tags total, three custom. Pending/inactive drafts may be incomplete; active profiles need an active official tag. Server and PostgreSQL checks remain authoritative when a caller forges the form payload.

Public cards and profiles show provenance via [TagBadge](../components/tag-badge.tsx). Student primary filters contain the 70 official tags. Keywords also match assigned custom tags, official names, and documented canonical aliases. OR within chosen tags and OR within availability slots remain; campus, keyword, tags, and availability combine with AND. University, scheduling, pagination and anonymous browsing retain their existing behavior. Meetings and availability are never tags.

## Relational model and migration

We retain `category_type`, `category`, `club_category`, and `club`: categories already form the required many-to-many model. No second tag database or polymorphic relationship is needed. Existing category IDs and junction rows stay valid.

[0005](../supabase/migrations/0005_searchable_tags.sql) adds origin (`official`, `custom`, `legacy`), status (`active`, `deprecated`), creation time, hidden historical `origin_club_id`, generated `normalized_name`, aliases, and optional `canonical_category_id`. The normalized unique index uses PostgreSQL NFKC normalization, collapsed whitespace, trim and lowercase. Display names retain the creator's cleaned capitalization; identity is normalized. For pre-existing legacy/official rows, `created_at` is the metadata migration time, not a claim about unknown historical creation dates. [TypeScript validation](../lib/tags.ts) mirrors the contract, while SQL resolves authoritative identity and concurrent writes.

The observed baseline has 114 categories. Forty exact normalized official matches retain their IDs; 30 curated entries are added; 74 old rows remain legacy/deprecated. The official set is exactly [70 tags in eight groups](../lib/official-tags.json). All four existing assignments to club IDs 3 and 8 are preserved. No tag is deleted/merged, no junction is remapped, and no club is automatically unpublished. Legacy selections load and can be removed. Known aliases suggest the canonical replacement, and selecting that official filter can discover a club still assigned its corresponding legacy tag. Unmapped legacy names can be exactly reused without being relabeled custom. The complete conservative mapping is [tag-aliases.json](../lib/tag-aliases.json).

Existing profiles are grandfathered at migration time. On the next save, including a later club update, the current limits/publication rules apply. The inspected hosted clubs already satisfy them. A broader migration of legacy assignments would need an explicit future decision; this migration does not silently make that change.

## Frontend → Next.js → PostgreSQL

1. `TagSelector` sends bounded, debounced GET requests to [`/api/tags`](../app/api/tags/route.ts). [catalog.ts](../lib/catalog.ts) uses the anonymous Huddle client and the `search_tags` RPC. The official filter catalog comes from `tag_catalog(p_origin => 'official')`.
2. The existing club form sends selected IDs plus `custom_tags` strings to its authenticated Server Action. [validation.ts](../lib/validation.ts) validates shape, names, raw limits and duplicates. [manager/actions.ts](../app/manager/actions.ts) verifies the SSR user and invokes `save_club` with that user's session.
3. `save_club` verifies ownership and locks the existing club, calls the preserved private CRUD implementation, reuses canonical/exact names or inserts custom tags, assigns them, and validates the final state. New club creation, manager ownership, custom creation and junction inserts commit together or roll back together.
4. A unique index plus `INSERT ... ON CONFLICT DO NOTHING` handles concurrent duplicate creation. The losing request reads the winner; it never overwrites provenance. Parent locks serialize saves to the same club. Deferred constraint triggers enforce limits/publication on final transaction state.
5. Public profile/search RPCs return safe tag metadata. Each profile loads assigned tags through one bulk `tag_catalog` call, rather than one request per tag. Search returns at most 12 tags (256 internal candidates); public club pages retain 12-record pagination. Substring scans are appropriate to this small taxonomy; trigram/full-text indexes should follow measured growth, not speculative indexing.

## Security and provenance

Existing club/child/manager RLS policies and UUID ownership are retained. Anonymous users can read public tag vocabulary but cannot create/assign tags. Authenticated managers have no direct table mutations, category edits, or assignment grants. `save_club` is authenticated-only, uses an empty search path and schema-qualified objects, and checks `auth.uid()` against assigned managers before mutation. The former write function is private with client execution revoked; it cannot bypass the new guard. Private validators/triggers are not client-callable.

Two intentional read functions (`tag_catalog` and `search_tags`) are security definers with static SQL, empty search paths and bounded safe output. Ordinary category SELECT grants are narrowed to safe columns; raw `origin_club_id` is not selectable by anon/authenticated. Origin club names are joined only when currently active; pending/inactive/deleted sources yield null, even for a signed-in manager. The historical origin ID deliberately has no cascading foreign key so it survives source-club deletion. Clients cannot supply or edit it. Public custom names themselves remain reusable even when their origin is pending; the form explicitly tells managers not to put private information in names.

Custom names permit 2–40 Unicode characters after normalization, letters/numbers and limited punctuation; empty names, remaining control characters, HTML, and protocol URL syntax are rejected. A deterministic basic inappropriate-word screen is implemented in both layers. It is not comprehensive multilingual moderation, semantic similarity detection, or a staffed abuse-review workflow. Canonical reuse covers exact normalized names and the explicit alias list, not fuzzy guesses that could merge unrelated interests.

## SQL examples

Run reads with ordinary anonymous/authenticated credentials. The save call needs an assigned manager session; a client must never use an admin key.

```sql
-- Official filter library: safe metadata only.
select * from public.tag_catalog(null, 'official');

-- Bounded name/alias search; includes public-safe provenance.
select public.search_tags('robotics', null, 8);

-- One atomic update: selected existing IDs plus a new reusable name.
-- Replace :owned_club_id, :campus_id and :official_tag_id with actual IDs.
select public.save_club(:owned_club_id, jsonb_build_object(
  'university_id', :campus_id,
  'name', 'Example club',
  'description', 'Example payload, not a verified organization',
  'status', 'pending',
  'categories', jsonb_build_array(:official_tag_id),
  'custom_tags', jsonb_build_array('Robotics Competitions'),
  'meetings', '[]'::jsonb,
  'links', '[]'::jsonb
));

-- Junctions retain the original relationship model and RLS.
select cc.club_id, cc.category_id, c.category_name, c.tag_origin
from public.club_category cc
join public.category c using (category_id);
```

## Verification sources

- [Unit tests](../tests/tags.test.ts): curated uniqueness/counts, validation/limits, provenance and discovery semantics.
- [SQL preservation fixtures](../tests/sql/tags-migration.sql), [role/security tests](../tests/sql/tags.sql), and [two-connection concurrency test](../scripts/test_tag_concurrency.py): actual local PostgreSQL 17 behavior, not a JavaScript database mock.
- [Browser selector tests](../tests/e2e/tags.spec.ts): actual component in a test-only browser fixture, real local demo API, desktop/mobile keyboard/chips/limits/provenance/retry. Fixture is not shipped as an app route and makes no manager writes. Screenshots named `*-demo.png` are explicitly demo evidence.
- [Hosted browser suite](../tests/hosted/huddle.spec.ts): real ordinary manager sessions, persisted creation/removal, reload, limits, private metadata, two-manager denial/reuse, concurrent creation and discovery, plus existing CRUD/Auth/Storage regressions. Uses explicitly authorized disposable accounts and UUID-marked records; no service mocks.
- Hosted cleanup deletes only known run-marked unused custom tags with origins in this run's clubs, then marked accounts. It never removes arbitrary unreferenced tags or other managers' data. Shared tags referenced elsewhere would be retained.

See [validation](validation.md) for final actual outcomes and [release readiness](release-readiness.md) for deployment approval boundaries.


## Completed outcomes

The approved migration is applied and the final baseline comparison passes. Sixteen unit tests, sixteen local desktop/mobile browser tests, the complete real PostgreSQL security/concurrency suite, and five hosted browser scenarios pass, with lint/typecheck/build clean. Hosted test data is cleaned. See the [actual evidence](hosted-crud-evidence.json), [preserved final catalog](tags-after-migration.json), and screenshots of the real manager form: [desktop](screenshots/tags-manager-desktop.png), [mobile](screenshots/tags-manager-mobile.png). Production deployment is intentionally pending separate approval.
