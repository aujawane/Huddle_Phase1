import { NextResponse } from "next/server";
import { categories } from "@/lib/catalog";
import { unavailable } from "@/lib/api";
export async function GET() {
  try { return NextResponse.json(await categories(), { headers: { "Cache-Control": "no-store" } }); }
  catch { return unavailable(); }
}
