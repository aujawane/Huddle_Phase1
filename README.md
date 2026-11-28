# Huddle

Campus club discovery with Next.js, TypeScript, and Supabase. Google OAuth is the primary manager sign-in for the class project. The existing Huddle landing page, About page, palette, cards, and responsive finder are preserved.

## CS 514 Production release

Public application: **https://huddle-phase1.vercel.app**. Release merge `1cce03c` contains approved application `5dc0122`. Preview and Production intentionally share **Huddle Development `yftlnxqiqthfzeawxvzb`**, including users, clubs and Storage. Google login/refresh/logout on Production is owner-confirmed. Final deployed test results, screenshots, limitations and application-only rollback instructions are in [the Production release report](docs/production-release.md).

The application is **feature-frozen for the CS 514 presentation**. No additional features or redesigns are planned; fixes require explicit scope and verification. Preserve existing records, ownership and security. Never reset or roll back the shared database.

## Local preview

```bash
npm install
cp .env.example .env.local
# Set HUDDLE_DEMO_MODE=true in .env.local for the explicit local demo.
npm run dev
```

Open `http://localhost:3000/find-clubs`. The demo has two clearly labeled example clubs at San Diego State University. It never saves changes. Without demo mode or valid database configuration, database-dependent views show an unavailable state.

## Hosted connection and approval boundary

The linked project is **Huddle**, `yftlnxqiqthfzeawxvzb` (`us-west-2`). The application rejects other hosted Supabase project URLs, including Parfait. This workspace now has approved real public reads configured in ignored `.env.local`; hosted Development auth/CRUD are now explicitly approved and enabled locally. Set only Huddle's publishable/anon key in `.env.local`; never use a service-role/secret key.

**Do not apply migrations or enable remote writes without the user's explicit approval.** The original three migrations and the separately approved `0004_club_logos.sql` are recorded remotely. Migrations `0001`–`0005` are applied; none remain pending. The separately approved searchable-tag migration preserves all existing category IDs and assignments; see [feature guide](docs/searchable-tags.md) and [migration evidence](docs/tags-after-migration.json). Read the [database inspection and exact migration plan](docs/database-verification.md) before any hosted action. No reset, repair, or baseline reconciliation is needed.

`HUDDLE_ENABLE_REMOTE_WRITES=false` remains the safe default in `.env.example`; this local Development workspace uses `true` under explicit authorization. Auth callbacks, SSR refresh, manager CRUD, and logo upload/replacement have passed actual hosted browser tests. Google uses the same Supabase SSR session and does not require SMTP or a custom domain. The current hosted tag regression observes Google enabled; [Google setup](docs/google-oauth-setup.md) remains the setup reference. Real Production account-owner Google login/refresh/logout is now confirmed in the release report. Password-account confirmation remains enabled; legacy email delivery is outside the class-project setup. No hosted setting or deployment was changed by the Google implementation. Application startup never retrieves privileged/provider secrets or changes Auth settings. The explicitly authorized disposable-account regression harness uses a separate in-memory test-admin credential, never application credentials.

## Application

- `/` and `/about`: existing informational Huddle experience.
- `/find-clubs`: live university autocomplete, keyword, interests, availability, results and pagination.
- `/clubs/[id]`: public club description, recurring campus-local meetings, locations, and safe contact links.
- `/manager/register`, `/manager/login`, recovery/reset pages: account flows; `/auth/callback` and `/auth/confirm`: PKCE/token confirmation.
- `/manager`: own club dashboard; `/manager/new` and `/manager/clubs/[id]`: transactional club editing and confirmed deletion, plus private logo upload/replacement.
- `/api/universities`, `/api/categories`, `/api/tags`, `/api/clubs`: validated public catalog reads and bounded searchable tags.

Club managers create only their own listings. RLS protects manager records, private drafts, and ownership assignments. Public discovery always uses anonymous reads. Existing owners and editors can maintain their assigned clubs. One explicitly labeled demonstration club is retained in Development under user approval; it is not a verified real organization.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
# Requires local PostgreSQL 17 binaries; never connects to a remote database.
npm run test:db
# Installs a local browser once, then runs against an isolated demo production server.
npx playwright install chromium
npm run test:e2e
# Requires explicit permission to create/remove disposable hosted Development data.
HUDDLE_RUN_HOSTED_TESTS=true npm run test:hosted
```

Set `HUDDLE_TEST_PG_BIN` if PostgreSQL 17 binaries are outside `/opt/homebrew/opt/postgresql@17/bin`. Database tests use only a new temporary cluster over a private Unix socket, with no TCP listener.

For a repeatable read-only live smoke check after configuration, run `node --env-file=.env.local --import tsx scripts/smoke-public.ts`.

See [architecture, backend, SQL, and security decisions](docs/architecture.md), [verification evidence](docs/validation.md), and the [read-only database snapshot](docs/database-snapshot.json). See [hosted CRUD/security evidence](docs/crud-and-security.md) and [release preparation](docs/release-readiness.md). Google is enabled according to current hosted settings; this suite verifies authenticated CRUD separately from account-owner Google consent.

Managers now select searchable official/custom tags instead of a checkbox grid. The official library contains 70 tags in eight groups; pending custom names are created atomically on Save, with eight total/three custom limits and one official required to publish. Public keyword search includes assigned custom tags. [Architecture and SQL examples](docs/searchable-tags.md) document normalization, legacy preservation and private provenance.

Release checkpoint: [integration audit, current Git preparation, exact missing Vercel settings, Preview OAuth plan and approval checklist](docs/release-checkpoint.md). That historical checkpoint was followed by the separately approved [protected Preview release](docs/preview-release.md). All five variables are now configured only for the feature-branch Preview; Production is unchanged.

Protected Preview: [open Huddle](https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app). Start Google sign-in on this stable origin. Vercel access is required while Preview protection remains enabled. [Deployment and verification evidence](docs/preview-release.md).
