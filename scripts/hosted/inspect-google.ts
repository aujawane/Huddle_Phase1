import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { getSupabaseConfig } from "../../lib/config";
import { management, ref } from "./management";
async function main() {
  const { url, key } = getSupabaseConfig();
  if (url !== `https://${ref}.supabase.co`) throw new Error("Only Huddle Development is allowed.");
  const response = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key } });
  if (!response.ok) throw new Error("Public Auth settings unavailable.");
  const settings = await response.json();
  const [auth, history, policies] = await Promise.all([
    management(`/projects/${ref}/config/auth`), management(`/projects/${ref}/database/migrations`),
    management(`/projects/${ref}/database/query/read-only`, "POST", { query: "SELECT schemaname,tablename,policyname,roles,cmd,qual,with_check FROM pg_catalog.pg_policies WHERE schemaname IN ('public','storage') ORDER BY schemaname,tablename,policyname" }),
  ]);
  const result = {
    project: ref, inspectedAt: new Date().toISOString(), googleEnabled: settings.external?.google === true,
    googleClientConfigured: Boolean(auth.external_google_client_id), emailConfirmationRequired: auth.mailer_autoconfirm === false,
    siteUrl: auth.site_url, redirectAllowlist: auth.uri_allow_list,
    configuredLocalOrigin: process.env.HUDDLE_SITE_URL, localHostedWritesEnabled: process.env.HUDDLE_ENABLE_REMOTE_WRITES === "true",
    migrations: history.map((m: { version: string; name: string }) => ({ version: m.version, name: m.name })),
    policyCount: policies.length, policyDigest: createHash("sha256").update(JSON.stringify(policies)).digest("hex"),
  };
  const postflight = process.argv.includes("--postflight");
  if (postflight) {
    const before = JSON.parse(await readFile("docs/google-oauth-preflight.json", "utf8"));
    if (before.policyDigest !== result.policyDigest || JSON.stringify(before.migrations) !== JSON.stringify(result.migrations)) throw new Error("Hosted policies/history changed; review separately.");
  }
  await writeFile(postflight ? "docs/google-oauth-postflight.json" : "docs/google-oauth-preflight.json", JSON.stringify({ ...result, ...(postflight ? { hostedPoliciesAndHistoryUnchanged: true } : {}) }, null, 2) + "\n");
  console.log(JSON.stringify(result, null, 2));
}
main().catch(() => { console.error("Read-only Huddle Google inspection failed; provider credentials suppressed."); process.exitCode = 1; });
