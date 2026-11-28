import { cookies } from "next/headers";
import { SiteNavigation } from "./site-navigation";
import { signOut } from "@/app/manager/actions";
import { assertWritesEnabled, getSupabaseConfig } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";

export async function SiteHeader() {
  try { assertWritesEnabled(); }
  catch { return <SiteNavigation signedIn={false} signOutAction={signOut} />; }
  const cookieStore = await cookies();
  let signedIn = false;
  try {
    const { url } = getSupabaseConfig();
    const name = `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;
    // Anonymous students do not make an Auth request. Cookie presence alone never authenticates.
    const hasSessionCookie = cookieStore.getAll().some((cookie) => cookie.value && (cookie.name === name || cookie.name.startsWith(`${name}.`)));
    if (hasSessionCookie) {
      const client = await createClient();
      const { data: { user }, error } = await client.auth.getUser();
      signedIn = !error && Boolean(user);
    }
  } catch { /* Catalog navigation stays available if Auth is unavailable or gated. */ }
  return <SiteNavigation signedIn={signedIn} signOutAction={signOut} />;
}
