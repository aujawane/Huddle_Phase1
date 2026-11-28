# Workspace and public navigation refinement

November 28, 2026. Local UI changes only; no deployment, push, merge, hosted data operation, SQL/RLS change, or Parfait access.

The Club Workspace now has a compact 30–42 px heading, account information directly beneath it, and the existing Create action aligned in the header. Sign out uses its unchanged Server Action from the shared manager navigation. Dashboard spacing, notice placement, status pills and Edit actions are consistent. Multiple clubs use a bounded responsive grid (three columns on the tested desktop, two on tablet, one on mobile); a single club stays at a readable maximum width and the empty state is an intentional panel. The existing data queries, ownership checks and CRUD actions are unchanged. The new presentational `components/club-workspace.tsx` is used by the existing manager page.

`SiteHeader` remains the shared navigation entry point. Its server wrapper verifies a session through the existing Supabase SSR client before passing only a boolean to the client navigation renderer. The homepage composes this server-rendered header as a slot in its existing interactive content; the finder now uses the same header rather than separate markup. About, profiles and manager pages already use the shared header. Initial HTML contains **Manage a Club → /manager/login** or **Manage Club → /manager**, with no client-side Auth effect or interim signed-out label. About and discovery links remain accessible on public mobile navigation.

Public pages displaying the account-aware header use the existing session-refresh proxy so refreshed cookies are persisted before rendering. The cookie options, canonical callback validation, write gate, getUser verification and authorization checks are unchanged. Anonymous public requests skip Auth refresh/user calls; cookie presence alone never produces an authenticated label. Personalized responses remain private/no-store. A session-dependent public header means those pages render per request when connected, rather than caching an account label into a static page. Public catalog queries still use the anonymous client.

## Checks

- `npm test`: **16 passed** (existing configuration, OAuth/PKCE, validation, image, tagging and matching regressions).
- `npm run test:e2e`: **16 passed** (existing desktop/mobile demo browser suite, including About navigation and tag controls).
- `npx playwright test --config=playwright.ui.config.ts`: **21 passed** across desktop 1440 px, tablet 820 px and mobile 390 px, with additional 320 px navigation bounds checks.
- UI coverage: anonymous and authenticated homepage/finder/About links; authenticated label present in initial server HTML; no hydration page errors; zero Auth requests for anonymous public browsing; invalid-cookie denial; expired-session refresh persistence; one/multiple/empty states; grid sizes and overflow; existing Create/Edit destinations and editor loading; header Sign out and subsequent signed-out navigation.
- Lint, typecheck and final production build pass. All five migration SHA-256 values remain unchanged. No hosted Auth/CRUD suite was run for these UI changes and no Google credential or hosted record was needed.

The UI browser suite starts the real Next production app against an isolated HTTP Auth/catalog fixture on localhost, using the existing Supabase SSR SDK. Fixture users and clubs are not real Supabase accounts or verified organizations. It exercises the session/header integration without remote database writes; it does not claim fresh hosted Google or RLS verification. No fixture route is added to the application and no fixture server is started outside this test command. Build/browser commands share `.next` and must run sequentially; the final ordinary build restores `.env.local` configuration after fixtures.

## Screenshot index

All screenshots are from the isolated UI fixture. Navigation images focus on the requested header; workspace images show the complete page. CSS-pixel capture keeps mobile images readable. Desktop and mobile images were visually inspected for alignment, spacing, control visibility and wrapping; tablet grid behavior is also asserted.

| View | Desktop | Mobile | Tablet |
| --- | --- | --- | --- |
| Homepage, signed out | [Image](screenshots/workspace-navigation/homepage-anonymous-desktop.png) | [Image](screenshots/workspace-navigation/homepage-anonymous-mobile.png) | [Image](screenshots/workspace-navigation/homepage-anonymous-tablet.png) |
| Homepage, signed in | [Image](screenshots/workspace-navigation/homepage-signed-in-desktop.png) | [Image](screenshots/workspace-navigation/homepage-signed-in-mobile.png) | [Image](screenshots/workspace-navigation/homepage-signed-in-tablet.png) |
| Find Clubs, signed out | [Image](screenshots/workspace-navigation/finder-anonymous-desktop.png) | [Image](screenshots/workspace-navigation/finder-anonymous-mobile.png) | [Image](screenshots/workspace-navigation/finder-anonymous-tablet.png) |
| Find Clubs, signed in | [Image](screenshots/workspace-navigation/finder-signed-in-desktop.png) | [Image](screenshots/workspace-navigation/finder-signed-in-mobile.png) | [Image](screenshots/workspace-navigation/finder-signed-in-tablet.png) |
| Workspace, one club | [Image](screenshots/workspace-navigation/workspace-one-desktop.png) | [Image](screenshots/workspace-navigation/workspace-one-mobile.png) | [Image](screenshots/workspace-navigation/workspace-one-tablet.png) |
| Workspace, multiple clubs | [Image](screenshots/workspace-navigation/workspace-multiple-desktop.png) | [Image](screenshots/workspace-navigation/workspace-multiple-mobile.png) | [Image](screenshots/workspace-navigation/workspace-multiple-tablet.png) |
| Workspace, empty | [Image](screenshots/workspace-navigation/workspace-empty-desktop.png) | [Image](screenshots/workspace-navigation/workspace-empty-mobile.png) | [Image](screenshots/workspace-navigation/workspace-empty-tablet.png) |

After Preview inspection, the owner requested **Manage Club** for signed-in navigation in place of My Clubs. Anonymous navigation remains **Manage a Club**. The workspace destination and authentication behavior are unchanged; all 21 local UI checks pass with the revised label.
