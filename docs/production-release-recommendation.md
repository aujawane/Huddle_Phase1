# Production release recommendation — not authorization

Candidate application: `7e7ba014f831f38ab097c276c88bc6f6c4dd5895` on `feature/searchable-club-tags`, including the approved workspace/navigation UI and the owner's signed-in **Manage Club** wording.

Recommend this candidate for a separately approved class-demonstration Production release. The final six deployed tests passed, cleanup completed without errors, and postflight verified unchanged Production/protection and synchronized migration history; see [UI Preview verification](ui-preview-verification.md). The owner confirmed real Google login, homepage account navigation, refresh persistence and sign-out on this updated Preview. No Production action has been executed.

## Exact approvals still required

1. Confirm Production will intentionally use **Huddle Development `yftlnxqiqthfzeawxvzb`** for the class demonstration. Existing test/demo records must retain their labels. No backend switch is implicit.
2. Approve setting these five variables **in Vercel Production only**: `NEXT_PUBLIC_SUPABASE_URL=https://yftlnxqiqthfzeawxvzb.supabase.co`, the existing verified Huddle **public** key as `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (value never printed), `HUDDLE_DEMO_MODE=false`, `HUDDLE_ENABLE_REMOTE_WRITES=true`, and `HUDDLE_SITE_URL=https://huddle-phase1.vercel.app`.
3. Approve merging the verified feature application into main and pushing main. The Git integration can deploy Production automatically, so Production settings must be ready before that push.
4. Approve a **new Production build/deployment** with Production's canonical origin, followed by public URL acceptance. Do not simply promote a Preview artifact retaining its Preview callback configuration.

No new schema migration, repair/reset, RLS edit or Supabase Auth configuration change is proposed. The exact production callback was already allowlisted; verify it read-only before release. Google stays primary, email confirmation remains enabled, and SMTP/password email delivery remains deferred by the class-project decision.

## Acceptance after a future approved release

Check the production domain as an anonymous student on desktop/mobile; verify Manage a Club, finder filters and public profiles. Complete owner Google consent/return on the Production hostname, verify Manage Club and session persistence, then exercise manager Create/Edit/Sign Out and approved disposable CRUD. Check private visibility and ownership boundaries, current logos, and cleanup. Keep the existing Production deployment ID as the rollback reference; never use database resets or migration history repairs as UI rollback.

Preview protection remains enabled. Any broader classroom Preview sharing requires its own approval. Production is not declared deployed or publicly verified by these Preview results.
