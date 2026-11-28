import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { management, ref } from "./management";
const applied=process.argv.includes("--applied");
async function main() {
  const baseline=JSON.parse(await readFile("docs/tags-before-migration.json","utf8"));
  const reviewed=JSON.parse(await readFile("docs/tags-migration-checksum.json","utf8"));
  assert.equal(createHash("sha256").update(await readFile(reviewed.file)).digest("hex"),reviewed.sha256);
  const project=await management(`/projects/${ref}`); assert.equal(project.id,ref); assert.equal(project.name,baseline.project.name);
  const history=await management(`/projects/${ref}/database/migrations`);
  assert.deepEqual(history.map((m:{version:string})=>m.version),applied?["0001","0002","0003","0004","0005"]:["0001","0002","0003","0004"]);
  const query=`select jsonb_build_object('categories',(select jsonb_agg(jsonb_build_object('category_id',category_id,'category_name',category_name${applied?",'tag_origin',tag_origin,'tag_status',tag_status":""}) order by category_id) from public.category),'assignments',(select jsonb_agg(jsonb_build_object('club_id',club_id,'category_id',category_id) order by club_id,category_id) from public.club_category),'clubs',(select jsonb_agg(jsonb_build_object('club_id',club_id,'status',status) order by club_id) from public.club)${applied?",'official_groups',(select count(distinct type_id) from public.category where tag_origin='official' and tag_status='active')":""}) as state`;
  const rows=await management(`/projects/${ref}/database/query/read-only`,"POST",{query}); const state=rows[0].state;
  for(const c of baseline.categories) assert(state.categories.some((n:{category_id:number;category_name:string})=>n.category_id===c.category_id && n.category_name===c.category_name),`Changed category identity ${c.category_id}`);
  const pairs=(xs:{club_id:number;category_id:number}[])=>xs.map(x=>`${x.club_id}:${x.category_id}`).sort();
  assert.deepEqual(pairs(state.assignments),pairs(baseline.assignments)); assert.deepEqual(state.clubs,[...baseline.clubs].sort((a,b)=>a.club_id-b.club_id));
  if(applied) {
    assert.equal(state.categories.filter((c:{tag_origin:string})=>c.tag_origin==='official').length,70);
    assert.equal(state.categories.filter((c:{tag_origin:string})=>c.tag_origin==='legacy').length,74);
    assert.equal(state.official_groups,8);
  } else assert.equal(state.categories.length,114);
  const evidence={project:{ref,name:project.name},history:history.map((m:{version:string;name:string})=>({version:m.version,name:m.name})),sha256:reviewed.sha256,baselineCategoryIdsAndNamesPreserved:true,baselineAssignmentsPreserved:true,baselineClubsPreserved:true,...state};
  await writeFile(applied?"docs/tags-after-migration.json":"docs/tags-preflight.json",JSON.stringify(evidence,null,2)+"\n");
  console.log(JSON.stringify({project:ref,mode:applied?'applied':'preflight',history:history.map((m:{version:string})=>m.version),categoryCount:state.categories.length,assignments:state.assignments,preserved:true}));
}
main().catch((error)=>{console.error("Huddle tag verification failed:",error instanceof Error?error.message:"Unknown error");process.exitCode=1;});
