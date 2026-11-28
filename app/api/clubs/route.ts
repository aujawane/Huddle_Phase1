import { NextRequest, NextResponse } from "next/server";
import { searchClubs } from "@/lib/catalog";
import { parseSearch } from "@/lib/validation";
import { unavailable } from "@/lib/api";
export async function GET(request: NextRequest) {
  let search;
  try { search = parseSearch(request.nextUrl.searchParams); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid filters." }, { status: 400 }); }
  try { return NextResponse.json(await searchClubs(search), { headers: { "Cache-Control": "no-store" } }); }
  catch { return unavailable(); }
}
