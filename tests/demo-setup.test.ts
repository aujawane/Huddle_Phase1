import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import data from '../lib/demo-setup-data.json';import {demoSetupEnabled,demoSetupEntry,matchesDemoPayload} from '../lib/demo-setup';import type {Club} from '../lib/types';
test('demo setup is Preview only and rejects unplanned entries',()=>{assert.equal(demoSetupEnabled({VERCEL_ENV:'production'}),false);assert.equal(demoSetupEnabled({}),false);assert.equal(demoSetupEnabled({VERCEL_ENV:'preview'}),true);for(const n of [0,25,'1',1.5,null])assert.throws(()=>demoSetupEntry(n));});
test('all 24 payloads and six logos exactly reuse the prepared manifest',()=>{
 const m=JSON.parse(readFileSync('docs/demo-data-manifest.json','utf8'));assert.equal(data.clubs.length,24);let logos=0;
 for(const c of data.clubs){const old=m.clubs.find((e:{number:number})=>e.number===c.number);assert.deepEqual(demoSetupEntry(c.number).payload,old.payload);if(c.logoPngBase64){logos++;assert.equal(createHash('sha256').update(Buffer.from(c.logoPngBase64,'base64')).digest('hex'),old.logo.sourceSha256);}}
 assert.equal(logos,6);assert.equal(data.clubs.filter(c=>c.payload.university_id===1&&c.payload.status==='active').length,14);
});
test('resume comparison refuses existing baseline IDs and modified data',()=>{
 const e=demoSetupEntry(2);const r={...e.payload,club_id:999,logo_url:null,updated_at:'',university:e.university,categories:e.payload.categories.map((category_id,i)=>({category_id,category_name:['Robotics','Engineering'][i],tag_origin:'official'}))} as unknown as Club;
 assert.equal(matchesDemoPayload(r,2),true);assert.equal(matchesDemoPayload({...r,club_id:3},2),false);assert.equal(matchesDemoPayload({...r,description:r.description+' modified'},2),false);assert.equal(matchesDemoPayload({...r,status:'pending'},2),false);assert.equal(matchesDemoPayload({...r,meetings:[]},2),false);
});
