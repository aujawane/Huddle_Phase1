# Production release preflight

November 28, 2026. Final Production release is authorized subject to all prerequisites passing. Preview and Production will intentionally share Huddle Development `yftlnxqiqthfzeawxvzb` for the university class project. Changes through either application affect the same club records, user identities and Storage objects; Preview is not a separate test database.

## Final preflight: passed (historical gate before release)

The owner explicitly approved correcting the five missing variables in Huddle Vercel Production only. The correction succeeded, all five values were read back, and the former configuration blocker is resolved. That checkpoint stopped before merging, pushing main or deploying, as then instructed. No outstanding predeployment blocker was found; the subsequent final release is recorded below.

Required Production-only values:

- `NEXT_PUBLIC_SUPABASE_URL=https://yftlnxqiqthfzeawxvzb.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: existing verified Huddle public key, transferred only in process memory; never printed or documented.
- `HUDDLE_DEMO_MODE=false`
- `HUDDLE_ENABLE_REMOTE_WRITES=true`
- `HUDDLE_SITE_URL=https://huddle-phase1.vercel.app`

Only the five approved Production environment variables changed. Preview and Development entries were compared before/after and remained identical; no merge, push or deployment occurred. At that preflight checkpoint Production was `dpl_2ZBcqUABvmcJ7rfxjbiv1avXKoJu`, now retained as the application rollback reference. Anonymous homepage HTTP 200 was confirmed then and again after release. A new Production build must use the Production origin; do not promote a Preview artifact with a Preview callback.

## Completed checks

- Verified application `5dc0122be2459d1d49e32e7e122ae6cd5899385e`; feature HEAD/evidence `5b2ee88455026fe6f26cf18a76a363e57d8bf9b3` changes only Huddle test tooling/evidence/documentation/screenshots. App, components, libraries, package and migrations are byte-identical to the application candidate. No unreviewed application changes exist.
- Remote feature `5dc0122`; remote main `577ad4d6b65e2becd394e0dafebfe253fb539cd6`. No merge performed.
- Credential-pattern scan found no suspected secrets; ignored private artifacts remain excluded. Screenshot contents are public catalog data and existing labeled demonstration records; no passwords, sessions or private account data were captured in the evidence commit. Scan limitations remain documented in [Git audit](release-git-audit.json).
- Hosted migration history is exactly `0001`–`0005`; every local migration matches its reviewed SHA-256. All 144 tag identities and four baseline assignments are preserved. No additional migration exists or is needed.
- Google provider and client are configured; exact `https://huddle-phase1.vercel.app/auth/callback` is allowlisted. Google redirects through `https://yftlnxqiqthfzeawxvzb.supabase.co/auth/v1/callback`. Supabase's fallback Site URL is still localhost, but the existing implementation supplies an explicit trusted callback from `HUDDLE_SITE_URL`; the Production value is therefore required. No Auth setting change is proposed. Password-account email confirmation remains enabled.
- All public tables have RLS enabled, with 15 public/Storage policies. Existing ownership checks and private Storage remain unchanged. Actual Production owner/outsider tests will use the approved disposable accounts after release.
- Unit tests: 16 passed. Lint, typecheck and a local production build using the Production canonical origin/live flags passed. Earlier same-source Preview/browser acceptance remains recorded separately; no hosted write tests were run in this configuration-only step.

[Auth/database inspection](production-preflight-auth-database.json), [Vercel environment inspection](release-vercel-audit.json), [tag/migration preservation](tags-after-migration.json), [reviewed release recommendation](production-release-recommendation.md).

[Environment readback](production-environment-verification.json) confirms all five Production settings, the Preview-key match, successful Huddle gateway authentication with that public key, unchanged Preview/Development variables and unchanged deployment/protection. The Supabase fallback Site URL remains localhost; this is not a blocker because the allowlisted Production callback is supplied explicitly from the now-correct Production canonical origin. Actual Google consent/return must still be checked after the new Production build exists.

No predeployment blockers remained. The owner subsequently authorized release; main merge `1cce03c` is deployed. See [actual Production acceptance](production-release.md). A future release must push the reviewed evidence, integrate the verified feature into main, create a fresh Production build with the Production environment and perform public-URL acceptance. Real Google consent/session/logout on the public Production hostname requires an account-owner browser step; report it separately from automated password-manager tests. Never reset or roll back the shared database. For an application-only failure, retain the previous Production deployment as the rollback target; ensure its configuration supports the intended behavior before any rollback and document the result.

## Final release authorization

The owner subsequently approved the final main merge, push and Production deployment. Source and all five Production settings were rechecked before integration. No application changes are added: release preparation affects tests, tooling and evidence only. Final outcomes will be recorded in the Production release report.
