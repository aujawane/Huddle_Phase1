import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { HUDDLE_PROJECT_REF } from "../../lib/config";

export const ref = HUDDLE_PROJECT_REF;
export function assertHuddle() {
  if (readFileSync("supabase/.temp/project-ref", "utf8").trim() !== ref) throw new Error("Unexpected project link.");
}
function token() {
  let value = process.env.SUPABASE_ACCESS_TOKEN ?? execFileSync("security", ["find-generic-password", "-s", "Supabase CLI", "-a", "access-token", "-w"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  if (value.startsWith("go-keyring-encoded:")) value = Buffer.from(value.split(":")[1], "hex").toString();
  if (value.startsWith("go-keyring-base64:")) value = Buffer.from(value.split(":")[1], "base64").toString();
  if (!value.startsWith("sbp_")) throw new Error("Unrecognized CLI credential.");
  return value;
}
export async function management(path: string, method = "GET", body?: unknown) {
  assertHuddle();
  if (!path.startsWith(`/projects/${ref}/`) && path !== `/projects/${ref}`) throw new Error("Only Huddle endpoints are allowed.");
  if (!((method === "GET") || (method === "PATCH" && path === `/projects/${ref}/config/auth`) || (method === "POST" && path === `/projects/${ref}/database/query/read-only`))) throw new Error("Schema/migration mutation is prohibited.");
  const response = await fetch(`https://api.supabase.com/v1${path}`, { method, headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  if (!response.ok) throw new Error(`Huddle management request failed (${response.status}).`);
  return response.json();
}

// Disposable account provisioning/cleanup only; never imported by application code.
export async function testAdminClient() {
  const { createClient } = await import("@supabase/supabase-js");
  const { getSupabaseConfig } = await import("../../lib/config");
  const { url } = getSupabaseConfig();
  if (url !== `https://${ref}.supabase.co`) throw new Error("Test admin requires the exact Huddle hosted URL.");
  const keys = await management(`/projects/${ref}/api-keys?reveal=false`);
  const key = keys.find((k: { type: string; name: string }) => k.type === "secret") ?? keys.find((k: { name: string }) => k.name === "service_role");
  if (!key?.id) throw new Error("A test administrator credential is unavailable.");
  const revealed = await management(`/projects/${ref}/api-keys/${encodeURIComponent(key.id)}?reveal=true`);
  const secret = revealed.api_key;
  if (typeof secret !== "string" || !(secret.startsWith("sb_secret_") || secret.startsWith("eyJ"))) throw new Error("Test administrator credential could not be loaded.");
  return createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function cleanupTestLocations(prefix: string) {
  assertHuddle();
  if (!/^HUDDLE TEST [a-f0-9]{8}$/.test(prefix)) throw new Error("Cleanup requires a run-specific test prefix.");
  // DML only: exact generated names and no meeting references. No schema/grant changes.
  const query = `delete from public.location l where l.building in ('${prefix} Hall A','${prefix} Hall B') and not exists (select 1 from public.meeting m where m.location_id=l.location_id) returning l.location_id`;
  const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method: "POST", headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }) });
  if (!response.ok) throw new Error(`Test location cleanup failed (${response.status}).`);
  return response.json();
}

export async function cleanupTestTags(clubIds: number[], run: string) {
  assertHuddle();
  if (!/^[a-f0-9-]{36}$/.test(run) || clubIds.some((id) => !Number.isSafeInteger(id) || id<1)) throw new Error("Invalid test cleanup identifiers.");
  if (!clubIds.length) return [];
  const query = `delete from public.category c where c.tag_origin='custom' and c.origin_club_id in (${clubIds.join(",")}) and strpos(c.normalized_name,'${run.slice(0,8)}')>0 and not exists(select 1 from public.club_category cc where cc.category_id=c.category_id) returning c.category_id`;
  const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, { method:"POST", headers:{ Authorization:`Bearer ${token()}`,"Content-Type":"application/json" }, body:JSON.stringify({query}) });
  if (!response.ok) throw new Error(`Test tag cleanup failed (${response.status}).`);
  return response.json();
}

// Explicit owner approval is required before invoking either migration mode.
// Pass the decoded existing CLI credential in process memory, never command arguments.
export async function runApprovedTagMigrationCli(binary: string, dryRun: boolean) {
  const { createHash } = await import("node:crypto");
  assertHuddle();
  if (process.env.HUDDLE_APPROVED_TAG_MIGRATION !== "true") throw new Error("Explicit tag-migration approval required.");
  const review=JSON.parse(readFileSync("docs/tags-migration-checksum.json","utf8"));
  if(review.project!==ref || review.file!=="supabase/migrations/0005_searchable_tags.sql" || createHash("sha256").update(readFileSync(review.file)).digest("hex")!==review.sha256) throw new Error("Reviewed migration mismatch.");
  const history=await management(`/projects/${ref}/database/migrations`);
  if(JSON.stringify(history.map((m:{version:string})=>m.version))!==JSON.stringify(["0001","0002","0003","0004"])) throw new Error("Unexpected migration history.");
  execFileSync(binary,["db","push",`--remote=${ref}`,"--skip-vault","--yes",...(dryRun?["--dry-run"]:[])],{env:{...process.env,SUPABASE_ACCESS_TOKEN:token()},stdio:"inherit",timeout:90000});
}
