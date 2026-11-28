# Integrate hosted Huddle authentication, club management, and searchable tags

The main branch still serves the original discovery prototype. This integration connects it to Huddle Development and adds Google OAuth through Supabase SSR, authorized manager club/meeting/link/logo CRUD, public discovery/profiles, and the compact official/custom tag selector. Students remain anonymous; managers receive ownership only of clubs they create and can edit only assigned clubs.

The reviewed migrations 0001–0005 are already applied to Huddle Development. Migration 0005 reuses 40 curated category IDs, adds 30 official tags, and preserves all 74 legacy rows and existing assignments. Normalized uniqueness, atomic custom-tag assignment and SQL limits protect against forged/concurrent requests; column grants and safe read RPCs hide pending origin identities. Existing club/child/Storage RLS remains intact. No migration should be rerun or repaired during deployment.

Validation: 16 unit tests, 16 desktop/mobile browser tests, five actual hosted Auth/PostgREST/Storage browser scenarios, and the full PostgreSQL migration/security/concurrency suite pass. Lint, typecheck, production build and whitespace checks pass. Disposable hosted accounts and records are cleaned. Human Google consent through the eventual public Preview is a separate release acceptance check.

Release gates: configure the five currently missing Vercel environment variables, add the exact verified Preview callback to Huddle Supabase, verify same-origin Google/CRUD on Preview, and obtain explicit approval before merging/pushing main or deploying Production. The existing Vercel deployment is unchanged. See [release checkpoint](release-checkpoint.md) for the exact configuration and acceptance checklist.
