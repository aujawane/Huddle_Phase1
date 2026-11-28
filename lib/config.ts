export const HUDDLE_PROJECT_REF = "yftlnxqiqthfzeawxvzb";

export function getSupabaseConfig(env: Record<string, string | undefined> = process.env) {
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Huddle is not connected yet.");
  const parsed = new URL(url);
  const local = ["localhost", "127.0.0.1"].includes(parsed.hostname);
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password || (!local && parsed.origin !== `https://${HUDDLE_PROJECT_REF}.supabase.co`)) {
    throw new Error("Supabase must point to the approved Huddle project.");
  }
  if (key.startsWith("sb_secret_")) throw new Error("Use a publishable key, never a secret key.");
  if (!key.startsWith("sb_publishable_")) {
    try {
      const payload = JSON.parse(atob(key.split(".")[1]));
      if (payload.role !== "anon" || (!local && payload.ref !== HUDDLE_PROJECT_REF)) throw new Error();
    } catch { throw new Error("Use the Huddle publishable or legacy anon key."); }
  }
  return { url: parsed.origin, key, local };
}

export function assertWritesEnabled() {
  if (isDemoMode()) throw new Error("Demo mode does not save changes.");
  const config = getSupabaseConfig();
  if (!config.local && process.env.HUDDLE_ENABLE_REMOTE_WRITES !== "true") {
    throw new Error("Manager sign-in and changes are disabled in this environment.");
  }
}

export function isDemoMode() { return process.env.HUDDLE_DEMO_MODE === "true"; }
