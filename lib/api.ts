import { NextResponse } from "next/server";
export function unavailable() {
  return NextResponse.json({ error: "Huddle’s database is not ready yet. Please try again later." }, { status: 503, headers: { "Cache-Control": "no-store" } });
}
