import { writeFile } from "node:fs/promises";
import { management, ref } from "./management";
async function main() {
  const [project, auth, history, database] = await Promise.all([
    management(`/projects/${ref}`), management(`/projects/${ref}/config/auth`), management(`/projects/${ref}/database/migrations`),
    management(`/projects/${ref}/database/query/read-only`, "POST", { query: "SELECT jsonb_build_object('clubs',(select coalesce(jsonb_agg(jsonb_build_object('club_id',club_id,'name',name,'status',status)),'[]') from public.club),'buckets',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'public',public,'file_size_limit',file_size_limit,'allowed_mime_types',allowed_mime_types)),'[]') from storage.buckets),'storage_policies',(select coalesce(jsonb_agg(jsonb_build_object('policyname',policyname,'cmd',cmd,'qual',qual,'with_check',with_check)),'[]') from pg_catalog.pg_policies where schemaname='storage')) as state" }),
  ]);
  const fields = ["site_url","uri_allow_list","disable_signup","external_email_enabled","mailer_autoconfirm","password_min_length","security_refresh_token_reuse_interval","jwt_exp","rate_limit_email_sent","mailer_otp_exp"];
  const summary = { project: { id: project.id, name: project.name }, auth: Object.fromEntries(fields.map((k) => [k, auth[k]])), customSmtpConfigured: Boolean(auth.smtp_host), history: history.map((m: { version: string; name: string }) => ({ version: m.version, name: m.name })), database: database[0].state };
  await writeFile("docs/hosted-initial-state.json", JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify(summary, null, 2));
}
main().catch(() => { console.error("Huddle inspection failed; secrets suppressed."); process.exitCode = 1; });
