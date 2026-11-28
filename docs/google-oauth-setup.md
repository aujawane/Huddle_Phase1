# Google sign-in for Huddle (free class-project setup)

Target: **Huddle Development `yftlnxqiqthfzeawxvzb`**. Existing free Vercel URL: **https://huddle-phase1.vercel.app**. No custom domain, SMTP service, Clerk integration, or SQL migration is required for this flow.

Google is now configured and enabled for Huddle. The owner confirmed real Production Google login returns to `/manager` on `huddle-phase1.vercel.app`, homepage Manage Club, refresh persistence and sign-out. [Production Google evidence](production-google-verification.json) is owner-confirmed; automated password-session tests are recorded separately. Email confirmation remains required. The exact Production callback is allowlisted, and the app supplies it explicitly from its Production canonical origin even though Supabase's fallback Site URL remains localhost. The instructions below remain the setup reference; no further hosted change is needed for the release.

## 1. Google Cloud / Google Auth Platform

Open [Google Cloud Console](https://console.cloud.google.com/), select or create a **Huddle-specific** project, then open **Google Auth Platform** (older UI: APIs & Services → OAuth consent screen / Credentials).

- **Branding:** app name `Huddle`; choose your support email and developer contact email. Keep optional custom branding/domain verification out of this classroom setup. A Supabase project hostname may appear on Google's consent screen; that is the expected free hosted callback.
- **Audience:** choose **External** unless your university Workspace administrator intentionally restricts this to an internal app. Keep **Testing** for the class demo; add each manager/test Google account in **Test users**, including the instructor if they will sign in. Institution-managed accounts may have administrator restrictions.
- **Data Access:** use only `openid`, `https://www.googleapis.com/auth/userinfo.email`, and `https://www.googleapis.com/auth/userinfo.profile`. Do not request Gmail, Drive, Calendar, or offline access.
- **Clients → Create client → Web application**; name it `Huddle Web`.

Enter these **Authorized JavaScript origins**, without paths or trailing slashes:

```text
http://localhost:3000
http://127.0.0.1:3200
https://huddle-phase1.vercel.app
```

The second origin is for our hosted browser-test server. Add a different local port or Vercel alias only if you deliberately use it. Always start and finish a login on the same configured hostname.

Enter this single **Authorized redirect URI**:

```text
https://yftlnxqiqthfzeawxvzb.supabase.co/auth/v1/callback
```

This is Google's return address to **Supabase**, even when the app runs locally. Do not substitute the Next.js `/auth/callback` here, and do not use a local Supabase port: this project uses hosted Supabase.

Create the client. Copy its **Client ID** and **Client secret** directly into the Supabase provider screen in step 2. Do not paste the secret into chat, source files, `.env.local`, or Vercel environment variables. Do not download/commit a credentials JSON file.

## 2. Supabase Dashboard

Open [Huddle Google provider settings](https://supabase.com/dashboard/project/yftlnxqiqthfzeawxvzb/auth/providers), choose **Google**, enable it, paste the Web client ID and secret, and save. Keep nonce checking and verified-email checks enabled; do not enable skipping email verification. Leave password-account email confirmation enabled. Manual identity linking is not required by the app.

Open **Authentication → URL Configuration**. For the eventual Vercel classroom release, set **Site URL** to:

```text
https://huddle-phase1.vercel.app
```

Add these **Redirect URLs**, preserving existing entries:

```text
http://localhost:3000/auth/callback
http://127.0.0.1:3200/auth/callback
https://huddle-phase1.vercel.app/auth/callback
```

Use exact URLs, not a wildcard over all Vercel projects. The explicit callback in each login request lets localhost continue working when Site URL points to Vercel. Existing confirmation/recovery callback entries can stay for password-account compatibility. No Auth user, UUID, manager assignment, or policy needs to be edited.

## 3. Application environment

This workspace already has Huddle's public Supabase URL/key and hosted Development writes approved/enabled locally. Local canonical origin stays:

```dotenv
HUDDLE_SITE_URL=http://localhost:3000
HUDDLE_DEMO_MODE=false
HUDDLE_ENABLE_REMOTE_WRITES=true
```

After separately approving a Vercel deployment/environment update, its existing project needs the same Huddle public URL/key and flags, with:

```dotenv
HUDDLE_SITE_URL=https://huddle-phase1.vercel.app
```

Do not use a service-role key or Google's client secret in the app. Google credentials belong only in Google Cloud and Supabase. A deployment is needed before the new button exists on Vercel; existing hosted code is not changed by this local implementation.

## 4. Real verification once configured

Tell the agent **“Google configured”** after saving the Google client/provider and redirect settings. The first real Google login requires the account owner to select their Google account and complete any consent or MFA in their own browser; do not send passwords or Google tokens in chat.

1. On `http://localhost:3000/manager/login`, use **Continue with Google**, then confirm the redirect returns to `/manager` on localhost. New Google users see an empty workspace. No existing club assignment is created by login.
2. Reload and reopen the browser to verify the persisted Supabase session; sign out and confirm `/manager` returns to sign-in.
3. Create a clearly labeled test club: the existing `save_club` RPC creates the manager profile and assigns ownership of **that new club only**. Edit it and verify persisted data after reload.
4. With a second Google account, confirm it cannot edit/read the other manager's pending club or claim an existing club.
5. After an approved deployment, repeat on the exact Vercel origin, checking Secure cookies and callback origin. Record actual Google verification separately from password-based regression tests.

The current schema deliberately creates a `manager` row on the first authorized club creation, not on every login. This preserves the existing database design without a migration or privileged callback writes.

Supabase can automatically link verified same-email identities to one existing Auth user. In that case, existing UUID-based assignments remain accessible to that same user; this is not a new club grant. A different Auth UUID gets no assignments. Huddle never matches club ownership by a typed email, Google profile field, campus domain, or OAuth success.

## Troubleshooting

- `redirect_uri_mismatch`: Google's client must contain the hosted **Supabase** callback above, exactly.
- `access_denied` / app access restricted: add the account as a Testing user or ask the university's Workspace administrator about restrictions; do not weaken the app's RLS.
- Returns to the wrong app origin: check Supabase's exact app redirect URL and that server's `HUDDLE_SITE_URL`.
- Provider unavailable: check Google enabled/client values in this Huddle project. Never paste error URLs containing codes/tokens into public issue reports.
- No owned clubs after a new Google login: expected for a new UUID. Existing clubs cannot be claimed through login. Do not rewrite existing manager UUIDs to work around account mismatches.

Primary configuration references: [Supabase Google provider setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), [Google OAuth consent/scopes](https://developers.google.com/workspace/guides/configure-oauth-consent), [Google Web OAuth clients and redirect rules](https://developers.google.com/identity/protocols/oauth2/web-server), [Supabase redirect configuration](https://supabase.com/docs/guides/auth/redirect-urls), and [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking).
