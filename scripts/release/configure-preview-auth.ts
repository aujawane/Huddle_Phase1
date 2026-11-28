import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { management, ref } from "../hosted/management";
const origin="https://huddle-phase1-git-feature-searchable-060cc4-aujawanes-projects.vercel.app";
async function main(){
  const project=await management(`/projects/${ref}`);assert.equal(project.id,ref);assert.equal(project.name,"Huddle");
  const before=await management(`/projects/${ref}/config/auth`);
  const existing=(before.uri_allow_list??"").split(",").map((s:string)=>s.trim()).filter(Boolean);
  const required=[`${origin}/auth/callback`,`${origin}/auth/callback?flow=recovery`,`${origin}/auth/confirm`];
  const allowlist=[...new Set([...existing,...required])];
  await management(`/projects/${ref}/config/auth`,"PATCH",{uri_allow_list:allowlist.join(",")});
  const after=await management(`/projects/${ref}/config/auth`);
  const actual=(after.uri_allow_list??"").split(",");assert(existing.every((url:string)=>actual.includes(url)));assert(required.every(url=>actual.includes(url)));
  const unrelated=Object.keys(before).filter(key=>key!=="uri_allow_list" && key!=="updated_at" && JSON.stringify(before[key])!==JSON.stringify(after[key]));
  assert.deepEqual(unrelated,[]);assert.equal(after.mailer_autoconfirm,false);assert.equal(after.external_google_enabled,true);
  const result={project:ref,configuredAt:new Date().toISOString(),previewOrigin:origin,addedExactUrls:required.filter(url=>!existing.includes(url)),previousUrlsPreserved:true,otherAuthSettingsUnchanged:true,siteUrlUnchanged:before.site_url===after.site_url,emailConfirmationRequired:after.mailer_autoconfirm===false,schemaOrMigrationWrites:false};
  await writeFile("docs/preview-auth-configuration.json",JSON.stringify(result,null,2)+"\n");console.log(JSON.stringify(result,null,2));
}
main().catch(()=>{console.error("Huddle Preview callback configuration failed; secrets and response bodies suppressed.");process.exitCode=1;});
