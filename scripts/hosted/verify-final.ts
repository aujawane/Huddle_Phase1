import { writeFile } from "node:fs/promises";
import { management, ref } from "./management";
async function main() {
  const rows = await management(`/projects/${ref}/database/query/read-only`, "POST", { query: "SELECT jsonb_build_object('clubs',(select count(*) from public.club),'managers',(select count(*) from public.manager),'meetings',(select count(*) from public.meeting),'locations',(select count(*) from public.location),'leftoverRunClubs',(select count(*) from public.club where name like 'HUDDLE TEST %'),'leftoverRunLocations',(select count(*) from public.location where building like 'HUDDLE TEST %'),'logoObjects',(select count(*) from storage.objects where bucket_id='huddle-club-logos'),'storagePolicies',(select count(*) from pg_catalog.pg_policies where schemaname='storage' and tablename='objects' and policyname in ('Read visible Huddle logos','Managers preview assigned logo uploads','Managers upload assigned club logos','Managers remove assigned club logos')),'allPublicTablesRls',(select bool_and(c.relrowsecurity) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'),'anonymousLogoMutation',pg_catalog.has_function_privilege('anon','public.set_club_logo(bigint,text)','execute')) as state" });
  const result = rows[0].state;
  if (result.leftoverRunClubs || result.leftoverRunLocations || result.storagePolicies !== 4 || !result.allPublicTablesRls || result.anonymousLogoMutation) throw new Error(`Final cleanup/security assertion failed: ${JSON.stringify(result)}`);
  const history = await management(`/projects/${ref}/database/migrations`);
  const output = { project: ref, checkedAt: new Date().toISOString(), ...result, migrations: history.map((m: { version: string; name: string }) => ({ version: m.version, name: m.name })) };
  await writeFile("docs/hosted-final-state.json", JSON.stringify(output, null, 2) + "\n");
  console.log("Final hosted cleanup/security checks passed:", output);
}
main().catch((error) => { console.error(error instanceof Error ? error.message : "Final Huddle verification failed."); process.exitCode = 1; });
