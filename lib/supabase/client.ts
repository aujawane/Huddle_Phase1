import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/config";

export function createClient() {
  const { url, key } = getSupabaseConfig({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  return createBrowserClient(
    url, key,
  );
}
