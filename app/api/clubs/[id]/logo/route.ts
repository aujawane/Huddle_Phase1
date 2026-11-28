import { NextRequest, NextResponse } from "next/server";
import { publicClient } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";
import { assertWritesEnabled } from "@/lib/config";
import { positiveId } from "@/lib/validation";
import { LOGO_BUCKET } from "@/lib/logos";
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let id;
  try { id = positiveId((await params).id); } catch { return new NextResponse(null, { status: 404 }); }
  let client = publicClient();
  let record = await client.from("club").select("logo_url").eq("club_id", id).maybeSingle();
  if (!record.data) {
    try { assertWritesEnabled(); client = await createClient(); } catch { return new NextResponse(null, { status: 404 }); }
    record = await client.from("club").select("logo_url").eq("club_id", id).maybeSingle();
  }
  const path = record.data?.logo_url;
  if (!path || !path.startsWith(`${id}/`) || !/^\d+\/[a-f0-9-]+\.webp$/.test(path)) return new NextResponse(null, { status: 404 });
  const { data, error } = await client.storage.from(LOGO_BUCKET).download(path);
  if (error || !data) return new NextResponse(null, { status: 404 });
  return new NextResponse(data, { headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
}
