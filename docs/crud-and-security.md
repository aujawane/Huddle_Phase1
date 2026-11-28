# Hosted CRUD and security verification

Target: Huddle Development `yftlnxqiqthfzeawxvzb` only. The Supabase dashboard still names it **Huddle**; the CLI calls its primary branch “production.” That CLI branch label is not the Vercel production deployment. No Parfait resource was accessed.

## Current Google OAuth phase

Google is now the primary local manager sign-in using the existing Supabase SSR architecture. The [Google setup guide](google-oauth-setup.md) lists exact free-domain/localhost configuration. Google provider setup and real consent are pending; the existing password/confirmation CRUD runs below are regression evidence, not completed Google OAuth evidence. No hosted setting, migration, RLS policy, UUID, or ownership assignment was changed by this implementation. Manager profile creation remains lazy through the existing authorized new-club RPC.

## Actual implementation

The app uses Next.js Server Actions with the manager's Supabase SSR session. `getUser()` verifies identity; PostgreSQL RLS and ownership checks enforce authorization. Privileged credentials are absent from application environment variables and application code. The separate approved test harness obtains an existing Huddle admin key in process memory only to provision/confirm/remove marked disposable users and remove their marked test accounts. Exact unreferenced test-location cleanup uses a separately constrained Management API data DELETE. It is never printed or persisted. Browser CRUD runs through ordinary manager sessions, not that admin client.

Registration uses `signUp`; password login uses `signInWithPassword`. Email links use PKCE callback exchange; token-hash confirmation and recovery use `verifyOtp`. Recovery updates the verified user's password. Email-link sign-in does not silently create users. Logout revokes the local session and clears SSR cookies. Sessions use HttpOnly, SameSite=Lax cookies, Secure on HTTPS; manager routes and every mutation independently verify the user. Proxy refresh persists cookies and private/no-store headers. Callback redirects use `HUDDLE_SITE_URL`, fixing the localhost/IP origin mismatch found by actual hosted testing. No caller-supplied redirect is accepted.

Email confirmation remains enabled. A real public registration attempt failed with the default mailer and no custom SMTP. The user explicitly chose to leave delivery blocked. The successful token-confirmation/recovery tests use genuine Supabase-generated tokens for disposable accounts; they do not establish email delivery or a successful public-email PKCE exchange. Email delivery remains unavailable for legacy email flows. The class project will use Google and will not configure SMTP; Google configuration/real consent is the current primary-auth gate.

## Lifecycle exercised in Chromium against hosted Supabase

1. Sign in through the actual page; verify HttpOnly session cookies and dashboard persistence after refresh.
2. Create a pending club with a UUID-labeled test name. Verify the backend assigns the caller the owner role.
3. Verify public and second-manager reads cannot see that draft or its meetings, categories, and links.
4. Try second-manager save/delete/assignment takeover and anonymous write requests; verify denials and unchanged ownership.
5. Edit the club name/description, add/remove interests, change meeting day/times and building/room, change contact label/URL; refresh the browser and independently query persisted data with the manager's normal token.
6. Upload a PNG through the real form. The server validates size/format/pixels and re-encodes a square WebP. Reload and verify the image actually decodes in the browser.
7. Replace the logo; confirm the new object is persisted and the prior object removed. Verify outsiders cannot upload, attach, read a draft logo, or delete the owner's object. Anonymous upload is denied.
8. Activate the club; verify anonymous profile and logo access, including the actual image response's WebP type and private/no-store caching.
9. Remove meetings, location associations, categories, and social links; verify empty arrays persist.
10. Remove the logo and delete the club using typed confirmation. Verify the club disappears. Sign out and verify the protected dashboard rejects the signed-out browser.
11. Consume a genuine signup confirmation token once and reject replay. Consume a genuine recovery token, change password, and sign in with it. Force cached session expiry and verify actual refresh-token rotation through the proxy.
12. Browse the retained labeled demonstration record through real campus autocomplete, keyword/category/schedule search, and its public profile.

See [machine-readable run evidence](hosted-crud-evidence.json), `tests/hosted/huddle.spec.ts`, and `test-results-hosted/report.json` (ignored test artifact). Hosted traces, videos, and automatic screenshots are disabled so credentials and one-time links are not captured by those artifacts. The evidence file contains checks and record IDs, never passwords/tokens.

## Database and Storage boundaries

- `0001`–`0003` remain unchanged. The separately approved `0004_club_logos.sql` adds a private `huddle-club-logos` bucket, four scoped Storage policies, and `set_club_logo`. Its reviewed checksum is in [logo migration review](logo-migration-review.json).
- Tables have no direct client write grants. `save_club` creates ownership from `auth.uid()` and atomically replaces child collections; `delete_club` checks assignment. Existing owner/editor assignments have the same edit/publish/delete scope. Ownership assignment/transfer is not a client operation.
- Meeting edits replace aggregate rows transactionally, so meeting/link row IDs can change. Locations are created/reused by campus/building/room and detached when meetings change. Shared/unreferenced locations are not blindly deleted by managers; unused locations remain hidden. Disposable test locations are cleaned through a narrowly constrained Management API data DELETE after run completion. It accepts only the generated run prefix, exactly matches the two test building names, and excludes referenced locations. No table grants are broadened.
- `logo_url` stores a Storage object key (`club_id/uuid.webp`), never an arbitrary remote URL. Only assigned managers upload/remove objects in that club's prefix and change its pointer. A visible club's currently attached logo is readable; unbound objects require a manager assignment. The bucket is private and limited to WebP / 2 MB. The app accepts PNG/JPEG/WebP up to 2 MB and bounds decoded image pixels at 16 million, strips metadata, and resizes to at most 512 square pixels.
- Each replacement uses a new object, binds it, then removes the old one. A failed pointer update removes the new upload and preserves the old pointer. Storage and PostgreSQL do not share a transaction; failed object cleanup is reported, with private unbound uploads possible after network failures. Club deletion attempts upload cleanup while the ownership association still exists, before deleting the aggregate.
- No reset, migration repair, schema rewrite, ordinary-record deletion, or production deployment occurred. All mutation test records are run-labeled. Their users have `huddle_test=true` and a run UUID. Cleanup verifies those markers before account deletion and restricts locations to that exact UUID prefix.

## Retained demonstration data

The initial catalog contained no actual club records. Under the user's authorization, one active **Huddle Demonstration Club — Test Data** was created through a dedicated ordinary manager session. Its description begins `[DEMONSTRATION]`, its UI badge says it is not a verified club, and meeting/link details explicitly describe fictional examples. It is not a claim about an actual SDSU organization. The landing-page illustration is also labeled as example communities. See [retained demo identifiers](demonstration-data.json) for accountable cleanup.

Campus membership and official organization status are not certified by self-service registration. Managers cannot claim an existing listing; institution approval, manager invitations/transfers, and certification remain product decisions. Application/provider rate limits and platform protections remain relevant before public launch; custom application rate limiting and strict nonce CSP are not represented as verified here.

Final cleanup audit caught an earlier harness error: the privileged Auth test key did not have Data API table grants, and ignored location-cleanup errors left six unreferenced test locations. Those exact UUID-marked unused locations were removed under the existing test-data authorization. The harness now fails on cleanup errors and uses constrained Management API DML for these locations; it does not change schema or grant extra privileges. The final state evidence distinguishes the intentionally retained demo from disposable run artifacts.

## Searchable-tag transaction and privacy

Migration 0005 preserves ownership/RLS and the existing club CRUD implementation behind a private, non-client-callable function. The authenticated public wrapper owns the tag transaction: validate access, save club/children, resolve canonical or normalized tags, create custom rows with immutable historical origin, assign, check eight total/three custom and official-for-active, then commit. Failures roll back parent, tag and assignment changes. Deferred triggers independently check the final club state. Managers retain no direct table/assignment/category mutation grants.

Tag vocabulary is public, including reusable custom names created by pending clubs; origin identity is not. Safe tag read functions return origin names only for active clubs, and ordinary column SELECT excludes raw origin IDs. A unique generated normalized name prevents duplicate races without overwriting the winning origin. Legacy tags retain IDs and assignments and are never mislabeled custom. See [complete security rationale, SQL and limitations](searchable-tags.md), [SQL role tests](../tests/sql/tags.sql), and the hosted evidence for verified results.
