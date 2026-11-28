import { NextRequest, NextResponse } from "next/server";
import { searchTags } from "@/lib/catalog";
import { positiveId } from "@/lib/validation";
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  let group: number | null = null;
  try { if (q.length > 120) throw new Error(); if (request.nextUrl.searchParams.get("group")) group = positiveId(request.nextUrl.searchParams.get("group")); }
  catch { return NextResponse.json({ error: "Check your tag search." }, { status: 400 }); }
  try { return NextResponse.json(await searchTags(q, group), { headers: { "Cache-Control": "no-store" } }); }
  catch { return NextResponse.json({ error: "Tag search is unavailable. Please try again." }, { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
