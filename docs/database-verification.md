# Huddle database verification and approval plan

**Current status:** migrations `0001`–`0004` are applied. The user separately approved `0004` logo support, hosted Development Auth/CRUD, local Auth settings, and scoped in-memory test-admin use. Actual hosted browser tests passed. The historical pre-migration observations below remain as provenance; see [hosted CRUD/security](crud-and-security.md) for current implementation and [validation](validation.md) for results.

Inspected November 28, 2026 (America/Los_Angeles). Target: **Huddle**, project reference **`yftlnxqiqthfzeawxvzb`**, organization `ytljqughurnsorikedun`, region **us-west-2**, status **ACTIVE_HEALTHY**.

## Evidence and method

The local `supabase/.temp/project-ref` and `linked-project.json` agree with the Supabase project identity returned by the authenticated Management API. The initial read-only [snapshot](database-before-migrations.json) records the identity, schemas/relations, public columns/policies/grants/routines, extensions, server version, and migration history.

After the user explicitly authorized using the CLI's stored credential for Huddle-only read-only inspection, queries ran through `POST /v1/projects/yftlnxqiqthfzeawxvzb/database/query/read-only`. This endpoint enforces the `supabase_read_only_user` database role. Migration history was fetched via the GET migrations endpoint. The token remained in memory, passed to curl through stdin, and was neither printed nor persisted. The repository inspection script hard-codes Huddle and checks the local link before connecting.

Earlier, `supabase migration list --linked` attempted the CLI's temporary login-role initialization and then failed Postgres password authentication. No SQL migration ran. Because that CLI path may initialize an internal login role, it was discontinued; all subsequent database inspection used the enforced read-only API. Before migration approval, no reset, repair, application table/data write, migration application, auth change, or Storage change was issued. Parfait was not linked, queried, or modified; its name appeared only in the account-level projects list used to establish Huddle's identity.

## Observed database state before migrations

- PostgreSQL **17.12** (hosted aarch64 build).
- **Zero public tables, views, or materialized views**; zero public RLS policies, application columns, or anon/authenticated table grants.
- `supabase_migrations.schema_migrations` **does not exist**. Management API migration history is **`[]`**.
- Supabase's managed auth/storage/realtime schemas already exist. `auth.users` exists.
- `citext` is available but not installed. Existing extensions: `pg_stat_statements`, `pgcrypto`, `plpgsql`, `supabase_vault`, `uuid-ossp`.
- The only existing public routine is Supabase's `rls_auto_enable` security-definer helper. The application migrations do not replace it.

There is no Huddle schema to reconcile, no partial initial migration, and no version drift to repair.

## Initial SQL compatibility

`supabase/migrations/0001_initial_schema.sql` is unchanged. It uses supported PostgreSQL identity columns, `citext`, foreign keys, checks, indexes, RLS, and `auth.uid()`. It references the existing `auth.users`. All ten application relation names are absent remotely, so its CREATE TABLE statements do not collide. Installing `citext` is compatible with the observed extension state.

The actual initial SQL and both follow-ups were applied successfully to disposable PostgreSQL **17.12** locally with a minimal `auth.users`/`auth.uid()` test contract. Role-based tests then exercised their behavior. This establishes SQL/authorization compatibility, not a guarantee of managed platform behavior; an approved hosted application must still be followed by read-only verification and approved auth smoke tests.

The initial migration alone is insufficient for the application: child-table SELECT policies would disclose draft/inactive meetings, locations, links, and category memberships; manager ownership has no write workflow; timestamps are not maintained; and there are no catalog RPCs or reference rows. The follow-up migration closes those gaps before application traffic is enabled.

## Exact proposed migration order

| Order / version | File | Why it is required |
| --- | --- | --- |
| 1 / `0001` | [`0001_initial_schema.sql`](../supabase/migrations/0001_initial_schema.sql) | Install `citext`; create university, club, category_type, category, club_category, location, meeting, manager, club_manager, club_link; foreign keys, indexes and initial RLS. None of these tables exists remotely. |
| 2 / `0002` | [`0002_catalog_and_manager_security.sql`](../supabase/migrations/0002_catalog_and_manager_security.sql) | Tighten related-record visibility to visible clubs; allow managers to read their assigned drafts; grant explicit read privileges and deny direct client writes; add validated invoker read RPCs and authenticated-only atomic save/delete RPCs; constrain manager roles and content; enforce campus consistency and timestamps; add relationship indexes. Required by the application and by its security model. |
| 3 / `0003` | [`0003_reference_data.sql`](../supabase/migrations/0003_reference_data.sql) | Insert the ten prototype universities and the existing interest taxonomy. Without these records, the campus/category selectors have no real data. Uses natural-key lookups and conflict-safe inserts; does not seed any clubs, meetings, managers, or auth accounts. |

All three were **explicitly approved and applied** later in this session; the table above preserves the reviewed plan. Apply them in order before enabling public traffic or manager actions. Their exact SHA-256 hashes are in [migration-checksums.json](migration-checksums.json). Any change to these files requires an updated review/checksum before application.

There are **no required repairs, resets, drops, baselines, or destructive data operations**. `0002` deliberately replaces four overly broad policies; it does not delete application data. `0003` is replay-safe; schema migrations are tracked and must not be reapplied manually.

## Approval scope and next execution

The user granted approval solely to apply **versions 0001, 0002, and 0003** to Huddle **`yftlnxqiqthfzeawxvzb`**, recording them in normal migration history. It does not authorize actions against another project, a reset/repair, enabling hosted auth/manager writes, creating users or clubs, changing Auth settings, or deployment.

After explicit approval, recheck the linked ref, exact checksums, and remote history/schema. If still empty, use the normal migration application path scoped to Huddle. Do not run `db push` or a migration dry-run before approval: the installed CLI's linked connection path attempts temporary role setup. If direct database authentication remains unavailable, use the documented Management API apply-migration endpoint for each approved version; confirm each recorded version before continuing. Stop and report any drift or application failure instead of repairing or resetting automatically. After all three, verify table definitions, RLS, function grants, seed counts, and history with the enforced read-only endpoint.

Keep `HUDDLE_ENABLE_REMOTE_WRITES=false` until separately approved auth setup and two-account smoke tests. Real club onboarding is also separate from reference seeding.

## Approved application and verified result

The user selected **“Approve these three Huddle migrations”** after reviewing the exact three-file plan. Before application, all SHA-256 hashes still matched, `0001` had no changes from Git, and a fresh enforced read-only inspection still showed an empty application schema and history.

The current official CLI **3.4.0** established the managed connection successfully. Its dry-run named exactly the three reviewed files and target **Huddle (`yftlnxqiqthfzeawxvzb`) · production**. The subsequent authorized `db push --remote --yes` applied `0001`, then `0002`, then `0003` successfully. No repair/reset was used and no additional migration was applied. Temporary CLI login-role setup occurred as part of that approved normal migration path.

A post-application read-only inspection confirms all three original versions/names in migration history and all ten tables with RLS enabled. See the [current metadata snapshot](database-snapshot.json) and [post-migration assertions](database-verification-results.json) for exact counts and grants. No clubs, meetings, or manager accounts were created. No further SQL migrations are currently required. Auth settings and application remote-write enablement were not changed.

## Approved application read connection

The user separately selected **“Configure Huddle public reads”**. API-key metadata was read with `reveal=false`, and only an existing public publishable/anon key was written to ignored `.env.local` (mode 0600). No secret/service-role key was revealed, used, printed, or saved. `HUDDLE_DEMO_MODE=false` and `HUDDLE_ENABLE_REMOTE_WRITES=false` select the real catalog while keeping hosted Auth and manager changes gated.

The actual anonymous Supabase client successfully queried SDSU, all 114 categories, the empty active-club search, and a missing profile; manager-table access was denied. See [public read verification](public-read-verification.json). This did not create a user, session, club, or meeting.

## Hosted integration phase

The user authorized authenticated CRUD and disposable test data against Huddle Development, while retaining separate approval for schema changes and production deployment. `0004_club_logos.sql` was separately reviewed, locally tested, explicitly approved, checksum-checked, and applied through the normal CLI migration path. It adds only the reviewed private bucket, four Storage policies, and logo pointer function; `0001`–`0003` remain unchanged.

The user also explicitly approved the exact local callback additions and password minimum in Auth settings and an existing admin key kept only in test-process memory for disposable account provisioning/confirmation/cleanup. Runtime authentication and CRUD use the public key and normal manager cookies. The user deferred SMTP. Email confirmation was not disabled.

Actual hosted browser tests created and removed run-labeled test clubs, uploads, locations, and accounts, checking both authorized actions and denials. One separately identified demonstration club/owner is retained because the initial catalog was empty; this is disclosed fictional test data. See [demonstration identifiers](demonstration-data.json), [current database counts/grants](database-verification-results.json), and [hosted test evidence](hosted-crud-evidence.json). No reset, repair, ordinary-record deletion, or production deployment occurred.

## Approved searchable-tag migration 0005

The owner separately approved the exact checksum in [tags-migration-checksum.json](tags-migration-checksum.json). A fresh [preflight](tags-preflight.json) rechecked Huddle identity, versions 0001–0004, all 114 category IDs/names, both existing clubs and four assignments. The CLI's initial native credential lookup stalled; it was stopped. Retrying with the existing decoded CLI credential passed only in child-process memory succeeded. No secret was printed/saved. The explicit remote target and `--skip-vault` prevented unrelated configuration writes; dry-run listed only `0005_searchable_tags.sql`, then normal push applied it. No reset or history repair was used. The CLI calls this project's main branch “production”; the verified ref remains the owner's Huddle Development project, not a Vercel deployment.

[Post-migration verification](tags-after-migration.json) confirms versions 0001–0005, 144 total categories: 70 official/active across eight groups and 74 legacy/deprecated. All original category IDs/names, existing club statuses and four assignments are unchanged. The migration reuses 40 existing IDs and inserts 30 curated rows. No user data was deleted or assigned to another manager. Full reconciliation and privileges: [migration review](tags-migration-review.md), [feature architecture/SQL examples](searchable-tags.md). Original migrations 0001–0004 retain their hashes. Migration 0005 is now included in the applied checksum manifest.
