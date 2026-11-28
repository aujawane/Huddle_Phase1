import { NextRequest, NextResponse } from "next/server";
import { assertWritesEnabled } from "@/lib/config";
import { authOrigin } from "@/lib/auth-input";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: NextRequest) {
  const destination = new URL("/manager/login?error=auth", authOrigin());
  try {
    assertWritesEnabled();
    if (request.nextUrl.searchParams.has("error")) {
      destination.searchParams.set("error", "oauth");
      return NextResponse.redirect(destination, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
    }
    const code = request.nextUrl.searchParams.get("code");
    if (code) {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      // Authentication creates no manager rows or club assignments here.
      if (!error && data.session?.user) { destination.pathname = request.nextUrl.searchParams.get("flow") === "recovery" ? "/manager/reset-password" : "/manager"; destination.search = ""; }
    }
  } catch { /* Keep credentials and callback details out of public errors. */ }
  return NextResponse.redirect(destination, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
