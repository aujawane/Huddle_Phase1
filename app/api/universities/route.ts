import { NextRequest, NextResponse } from "next/server";
import { universities } from "@/lib/catalog";
import { unavailable } from "@/lib/api";
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return NextResponse.json([]);
  if (query.length > 120) return NextResponse.json({ error: "Search must be at most 120 characters." }, { status: 400 });
  try { return NextResponse.json(await universities(query), { headers: { "Cache-Control": "no-store" } }); }
  catch { return unavailable(); }
}
