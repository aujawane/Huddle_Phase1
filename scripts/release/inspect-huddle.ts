import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { getSupabaseConfig } from "../../lib/config";
import { publicClient } from "../../lib/catalog";
import library from "../../lib/official-tags.json";
import { management, ref } from "../hosted/management";

async function main() {
  const project=await management(`/projects/${ref}`); assert.equal(project.id,ref); assert.equal(project.name,"Huddle");
  const manifest=JSON.parse(await readFile("docs/migration-checksums.json","utf8"));
  const rows=await management(`/projects/${ref}/database/query/read-only`,"POST",{query:"SELECT version,name,statements FROM supabase_migrations.schema_migrations ORDER BY version"});
  const files=(await readdir("supabase/migrations")).filter(f=>f.endsWith(".sql")).sort();
  assert.deepEqual(rows.map((r:{version:string;name:string})=>`${r.version}_${r.name}.sql`),files);
  const migrations=[];
  for(const row of rows) {
    const file=`supabase/migrations/${row.version}_${row.name}.sql`,sql=await readFile(file,"utf8"),sha256=createHash("sha256").update(sql).digest("hex");
    assert.equal(sha256,manifest[file],`Reviewed checksum mismatch: ${file}`);
    assert(Array.isArray(row.statements) && row.statements.length>0);
    let cursor=0;
    for(const statement of row.statements) {
      assert.equal(typeof statement,"string");
      const start=sql.indexOf(statement,cursor); assert(start>=cursor,`Recorded SQL differs: ${file}`);
      assert(/^[;\s]*$/.test(sql.slice(cursor,start)),`Unrecorded SQL: ${file}`); cursor=start+statement.length;
    }
    assert(/^[;\s]*$/.test(sql.slice(cursor)),`Unrecorded SQL tail: ${file}`);
    migrations.push({file,version:row.version,name:row.name,sha256,recordedStatements:row.statements.length,recordedSqlMatchesReviewedFile:true});
  }
  const client=publicClient();
  const [catalog,suggestions,auth,settings,state]=await Promise.all([
    client.rpc("tag_catalog",{p_origin:"official"}),client.rpc("search_tags",{p_query:""}),
    management(`/projects/${ref}/config/auth`),
    fetch(`${getSupabaseConfig().url}/auth/v1/settings`,{headers:{apikey:getSupabaseConfig().key}}).then(r=>{assert(r.ok);return r.json();}),
    management(`/projects/${ref}/database/query/read-only`,"POST",{query:"SELECT jsonb_build_object('official',(select count(*) from public.category where tag_origin='official' and tag_status='active'),'legacy',(select count(*) from public.category where tag_origin='legacy' and tag_status='deprecated'),'custom',(select count(*) from public.category where tag_origin='custom'),'allPublicTablesRls',(select bool_and(relrowsecurity) from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r'),'canAnonSave',pg_catalog.has_function_privilege('anon','public.save_club(bigint,jsonb)','execute'),'canManagerDirectlyUpdateClub',pg_catalog.has_table_privilege('authenticated','public.club','update'),'canManagerAssignOwner',pg_catalog.has_table_privilege('authenticated','public.club_manager','insert'),'canAnonReadRawOrigin',pg_catalog.has_column_privilege('anon','public.category','origin_club_id','select')) as state"})
  ]);
  assert.equal(catalog.error,null); assert.equal(suggestions.error,null);
  const official=catalog.data as {category_name:string;tag_origin:string;tag_status:string;type_id:number}[];
  assert.deepEqual(official.map(t=>t.category_name).sort(),library.flatMap(g=>g.tags).sort());
  assert(official.every(t=>t.tag_origin==='official' && t.tag_status==='active'));
  const groups=[...new Set(official.map(t=>t.type_id))]; assert.equal(groups.length,8);
  const browsed=await Promise.all(groups.map(type=>client.rpc("search_tags",{p_query:"",p_type_id:type,p_limit:12})));
  for(const result of [suggestions,...browsed]) {assert.equal(result.error,null);assert(result.data.tags.length<=12);assert(result.data.tags.every((t:{tag_origin:string;tag_status:string})=>t.tag_origin==='official' && t.tag_status==='active'));}
  const security=state[0].state; assert.equal(security.official,70); assert.equal(security.legacy,74); assert.equal(security.allPublicTablesRls,true);
  for(const denied of ['canAnonSave','canManagerDirectlyUpdateClub','canManagerAssignOwner','canAnonReadRawOrigin']) assert.equal(security[denied],false);
  const result={checkedAt:new Date().toISOString(),project:{ref,name:project.name},migrations,historySynchronized:true,pendingMigrations:[],tags:{...security,officialGroups:groups.length,officialCatalogExact:true,suggestionsAndAllGroupsOfficialOnly:true},auth:{googleEnabled:settings.external?.google===true,emailConfirmationRequired:auth.mailer_autoconfirm===false,passwordMinLength:auth.password_min_length,siteUrl:auth.site_url,redirectAllowlist:auth.uri_allow_list},writesPerformed:false};
  await writeFile("docs/release-database-audit.json",JSON.stringify(result,null,2)+"\n"); console.log(JSON.stringify(result,null,2));
}
main().catch(e=>{console.error("Huddle read-only release audit failed:",e instanceof assert.AssertionError?e.message:"Request failed; response bodies and credentials suppressed.");process.exitCode=1;});
