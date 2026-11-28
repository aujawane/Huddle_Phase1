# Production release recommendation — approved and executed

Historical recommendation; the owner approved the final release, and main merge `1cce03c` is deployed. See [Production acceptance, limits and rollback reference](production-release.md). The approval list below records the original gate, not outstanding requests.

Candidate application: **`5dc0122be2459d1d49e32e7e122ae6cd5899385e`** on `feature/searchable-club-tags`, including the approved workspace/navigation UI, signed-in **Manage Club** wording and public discovery filter refinement.

Recommend this candidate for a separately approved class-demonstration Production release. [Discovery Preview acceptance](discovery-preview-verification.md) verifies the exact READY source, six deployed read-only browser scenarios, live Supabase category/keyword/schedule matching and desktop/tablet/mobile screenshots. Unit tests (16), lint, typecheck and the production build pass. The same application source previously passed 24 local discovery/tag and 21 workspace/navigation browser tests.

The earlier six deployed CRUD/security tests and owner-confirmed real Google login, navigation, refresh persistence and sign-out on `7e7ba01` remain [prior integration evidence](ui-preview-verification.md). Those flows are unchanged; they were not repeated during this read-only discovery checkpoint. Temporary access is revoked; Production/protection are unchanged. No Production action has been executed.

## Exact approvals still required

1. Confirm Production will intentionally use **Huddle Development `yftlnxqiqthfzeawxvzb`** for the class demonstration. Existing test/demo records must retain their labels. No backend switch is implicit.
2. Approve setting these five variables **in Vercel Production only**: `NEXT_PUBLIC_SUPABASE_URL=https://yftlnxqiqthfzeawxvzb.supabase.co`, the existing verified Huddle **public** key as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (value never printed), `HUDDLE_DEMO_MODE=false`, `HUDDLE_ENABLE_REMOTE_WRITES=true`, and `HUDDLE_SITE_URL=https://huddle-phase1.vercel.app`.
3. Approve merging the verified feature application into main and pushing main. The Git integration can deploy Production automatically, so Production settings must be ready before that push.
4. Approve a **new Production build/deployment** with Production's canonical origin, followed by public URL acceptance. Do not simply promote a Preview artifact retaining its Preview callback configuration.

No new schema migration, repair/reset, RLS edit or Supabase Auth configuration change is proposed. The exact production callback was already allowlisted; verify it read-only before release. Google stays primary, email confirmation remains enabled, and SMTP/password email delivery remains deferred by the class-project decision.

## Acceptance after a future approved release

Check the production domain as an anonymous student on desktop/mobile; verify Manage a Club, finder filters and public profiles. Complete owner Google consent/return on the Production hostname, verify Manage Club and session persistence, then exercise manager Create/Edit/Sign Out and approved disposable CRUD. Check private visibility and ownership boundaries, current logos, and cleanup. Keep the existing Production deployment ID as the rollback reference; never use database resets or migration history repairs as UI rollback.

Preview protection remains enabled. Any broader classroom Preview sharing requires its own approval. Production is not declared deployed or publicly verified by these Preview results.
