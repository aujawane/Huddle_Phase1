import { NextRequest, NextResponse } from "next/server";
import { assertWritesEnabled } from "@/lib/config";
import { authOrigin } from "@/lib/auth-input";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: NextRequest) {
  const destination = new URL("/manager/login?error=auth", authOrigin());
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  try {
    assertWritesEnabled();
    if (tokenHash && ["signup","email","recovery"].includes(type ?? "")) {
      const client = await createClient();
      const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: type as "signup" | "email" | "recovery" });
      if (!error) { destination.pathname = type === "recovery" ? "/manager/reset-password" : "/manager"; destination.search = ""; }
    }
  } catch { /* Do not include auth tokens or provider details in the response. */ }
  return NextResponse.redirect(destination, { headers: { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
}
