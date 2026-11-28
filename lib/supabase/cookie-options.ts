import { authOrigin } from "@/lib/auth-input";
// Huddle authenticates exclusively through server routes/actions.
export function authCookieOptions() {
  return { httpOnly: true, secure: authOrigin().startsWith("https:"), sameSite: "lax" as const, path: "/" };
}
