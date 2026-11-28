import { redirect } from "next/navigation";
import { assertWritesEnabled } from "./config";
import { createClient } from "./supabase/server";
export async function managerSession() {
  try { assertWritesEnabled(); } catch { return null; }
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/manager/login");
  return { supabase, user };
}
