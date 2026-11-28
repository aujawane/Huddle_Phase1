# Huddle release preparation

**Latest phase:** the separately approved protected Preview is deployed. See [actual Preview release and verification](preview-release.md). Its five branch-scoped Preview variables and exact callbacks are configured; the missing-variable state below describes the earlier checkpoint. Production remains unchanged and unapproved.

**Current checkpoint:** [release-checkpoint.md](release-checkpoint.md) is the authoritative integration/Preview plan. Fresh audits confirm synchronized migrations 0001–0005 and an enabled Google provider, but **no Vercel project environment variables**. Local tests/build pass; source publication, hosted configuration and Preview/public Google acceptance remain gated. See [test results](release-test-results.json), [Vercel audit](release-vercel-audit.json), and [database audit](release-database-audit.json).

## Verified destination

- Existing Vercel project: **huddle-phase1** (`prj_moZRnJvNomJ6oniB04bW7bFI5p4x`).
- Owner: `aujawanes-projects`; GitHub: `aujawane/Huddle_Phase1`; production branch: `main`.
- Runtime: Node **24.x**, Next.js. `vercel.json` prepares the framework, `npm ci`, and `npm run build`; package engines match the existing runtime.
- Local `.vercel/project.json` links only that existing project and is ignored. [Read-only production snapshot](vercel-readiness.json) records its existing deployment and aliases.
- Supabase: the user-designated **Development** project `yftlnxqiqthfzeawxvzb`. Do not silently select a different project or treat development test data as production club data.

No Vercel project/environment setting, deployment, alias, repository branch, or production artifact was modified. No Git push was performed; a push to the linked `main` branch may deploy automatically and also requires release approval.

## Local verified configuration

Ignored `.env.local` contains Huddle's public key, `HUDDLE_DEMO_MODE=false`, `HUDDLE_ENABLE_REMOTE_WRITES=true` (explicitly approved for Development), and `HUDDLE_SITE_URL=http://localhost:3000`. No service-role/admin key is in application configuration. Run `npm run dev`, or `npm run build && npm start`. Hosted browser tests use a separately launched production build at `127.0.0.1:3200`.

The environment example deliberately defaults hosted writes off. A future deployment must explicitly select its approved backend and settings; tests do not authorize writing production configuration.

## Release gate

Core application flows and hosted browser CRUD are verified separately from Google. The class-project decision is **Google sign-in through Supabase**, with no purchased domain or SMTP. Google is now enabled. The remaining public-release auth gate is the exact Preview callback allowlist and a real Google account-owner consent/return on the deployed canonical origin. Follow [Google setup](google-oauth-setup.md). The earlier OAuth preflight observed Google disabled; the later tag suite observes it enabled in public Auth settings. Account-owner consent was not repeated by that suite. No hosted setting was changed in this phase.

Password-account email confirmation stays enabled. Email-based registration/recovery are compatibility paths; they are not the primary class-project flow or a reason to require SMTP for the Google release. Do not claim a successful Google login until the account owner has completed the actual flow and its session/CRUD checks.

Before any release, obtain separate approval for:

1. The deployment/backend destination: retain Development for an approved demonstration release, or prepare a separately authorized production backend. No backend switch is implicit.
2. Exact environment changes: public Supabase URL/key; `HUDDLE_DEMO_MODE=false`; the approved remote-write setting; canonical HTTPS `HUDDLE_SITE_URL`.
3. Exact Supabase HTTPS callback/confirmation/recovery allowlist entries for the selected Vercel preview or production origin. Local testing added only exact localhost/IP entries.
4. A preview deployment and its verification if desired, then the production promotion/deployment. No deployment command was executed here.
5. Whether the labeled demonstration club remains in a demonstration release or is removed before real onboarding. Do not present it as a verified club.

Once approved and Google is configured/verified: configure only the selected Huddle environment, validate its canonical callback origin and secure cookies, run the relevant authenticated smoke tests, inspect the preview, and request the final production release approval. Do not print environment values or include privileged test credentials in Vercel variables.

## Repeatable checks

```bash
npm test
npm run test:db
npm run test:e2e
# Explicit authorization required: creates/removes marked records in hosted Development.
HUDDLE_RUN_HOSTED_TESTS=true npm run test:hosted
npm run typecheck
npm run lint
npm run build
```

Run Next builds/browser suites sequentially because they use the same build output. After fixture-demo tests, build once with `.env.local` so the normal start command uses the intended real-backend presentation. Hosted test traces are disabled to avoid retaining session credentials. See [validation](validation.md) and [hosted lifecycle/security](crud-and-security.md).


## Searchable-tag release readiness

Approved migration 0005 is applied to the exact Huddle Development backend; no tag migrations remain pending. The feature branch preserves existing records and the prior design, and adds the compact selector, official filters and custom keyword discovery. [Current validation](validation.md) distinguishes local fixture tests from five real hosted browser tests. [Feature guide](searchable-tags.md) documents architecture, SQL, RLS, limits and legacy handling. No extra environment variable or provider credential is required for tags.

Deploy the application version containing this feature together with the already applied schema contract; an older browser form that tries to publish without an official tag is now correctly rejected by the database. Keep the pinned Huddle URL/public key, canonical Vercel site URL, demo off and the separately approved Development write flag. No production deploy, Git push, Vercel environment update or domain change was performed. A release still needs the owner's explicit approval and selected backend destination.
