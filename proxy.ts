import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authCookieOptions } from "@/lib/supabase/cookie-options";
import { assertWritesEnabled, getSupabaseConfig } from "@/lib/config";
export async function proxy(request: NextRequest) {
  // Refresh can write an auth session: honor the approval gate before any auth call.
  try { assertWritesEnabled(); } catch { return NextResponse.next(); }
  const { url, key } = getSupabaseConfig();
  const sessionCookie = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
  if (!request.nextUrl.pathname.startsWith("/manager") && !request.cookies.getAll().some((cookie) => cookie.value && (cookie.name === sessionCookie || cookie.name.startsWith(`${sessionCookie}.`)))) return NextResponse.next();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, { cookieOptions: authCookieOptions(), cookies: {
    getAll: () => request.cookies.getAll(),
    setAll(cookies, headers) {
      cookies.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
    },
  } });
  await supabase.auth.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = { matcher: ["/", "/about", "/find-clubs", "/clubs/:path*", "/manager/:path*"] };
