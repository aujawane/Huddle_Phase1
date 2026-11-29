import {createServer} from 'node:http';import data from '../../lib/demo-setup-data.json';import {fixtureUser,tokenScenario} from './workspace-data';import {readFileSync} from 'node:fs';
const official=JSON.parse(readFileSync('docs/demo-data-baseline.json','utf8')).officialTags;
const records=new Map<number,Record<string,unknown>>();const owners=new Map<number,number>();const objects=new Map<string,Buffer>();let saves=0,uploads=0;let mode='normal';
const server=createServer(async(req,res)=>{
 const url=new URL(req.url??'/','http://127.0.0.1:3501');const chunks=[];for await(const c of req)chunks.push(c);const raw=Buffer.concat(chunks);const body=raw.length&&req.headers['content-type']?.includes('application/json')?JSON.parse(raw.toString()):{};
 const scenario=tokenScenario(req.headers.authorization),owner=scenario==='one'?1:2;const json=(v:unknown,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(v));};
 const match=(r:Record<string,unknown>)=>Object.entries(r).every(([key,value])=>!url.searchParams.has(key)||url.searchParams.get(key)===`eq.${value}`);
 if(url.pathname==='/ready')return json({fixture:true});
 if(url.pathname==='/reset'){records.clear();owners.clear();objects.clear();saves=0;uploads=0;mode=url.searchParams.get('mode')??'normal';return json({ok:true});}
 if(url.pathname==='/mode'){mode=url.searchParams.get('mode')??'normal';return json({ok:true});}
 if(url.pathname==='/metrics')return json({saves,uploads,clubs:records.size});
 if(url.pathname==='/auth/v1/user')return scenario?json(fixtureUser(scenario)):json({message:'Unauthenticated fixture'},401);
 if(url.pathname==='/rest/v1/university')return json([...new Map(data.clubs.map(e=>[e.university.university_id,e.university])).values()]);
 if(url.pathname==='/rest/v1/club')return json([...records.values()].filter(match).map(r=>({club_id:r.club_id,name:r.name,logo_url:r.logo_url})));
 if(url.pathname==='/rest/v1/club_manager')return json([...owners.entries()].filter(([id,o])=>scenario&&o===owner&&match({club_id:id})).map(([id,o])=>({club_id:id,manager_id:o,role:'owner'})));
 if(url.pathname==='/rest/v1/meeting'){const id=Number(url.searchParams.get('club_id')?.slice(3));const r=records.get(id);return json((r?.meetings??[] as unknown[]) as unknown);}
 if(url.pathname==='/rest/v1/club_link'){const id=Number(url.searchParams.get('club_id')?.slice(3));return json(records.get(id)?.links??[]);}
 if(url.pathname==='/rest/v1/rpc/club_document'){const id=body.p_club_id;return json(owners.get(id)===owner?records.get(id):null);}
 if(url.pathname==='/rest/v1/rpc/save_club'){
  if(!scenario)return json({code:'42501',message:'No session'},403);
  if(mode==='deny')return json({code:'42501',message:'Fixture authorization failure'},403);
  const entry=data.clubs.find(e=>e.payload.name===body.p_data.name)!;const id=1000+entry.number;
  if(records.has(id))return json({code:'23505',message:'Already exists'},409);
  saves++;const p=body.p_data;const categories=p.categories.map((id:number)=>official.find((t:{category_id:number})=>t.category_id===id));
  for(const name of p.custom_tags)categories.push({category_id:5000+entry.number,category_name:name,tag_origin:'custom',tag_status:'active'});
  records.set(id,{...p,club_id:id,logo_url:null,university:entry.university,categories,meetings:p.meetings.map((m:unknown,i:number)=>({...m as object,meeting_id:id*10+i,location_id:id})),links:p.links.map((l:unknown,i:number)=>({...l as object,link_id:id*10+i}))});owners.set(id,mode==='outsider'?2:owner);
  if(mode==='changed')records.get(id)!.description='Existing modified content';
  return json(id);
 }
 if(url.pathname==='/rest/v1/rpc/set_club_logo'){const r=records.get(body.p_club_id);if(owners.get(body.p_club_id)!==owner)return json({code:'42501'},403);if(r)r.logo_url=body.p_path;return json(null);}
 if(url.pathname.startsWith('/storage/v1/object/')){
  const key=url.pathname.slice('/storage/v1/object/'.length);if(req.method==='POST'){if(mode==='logo-fail')return json({message:'Fixture upload failed'},503);objects.set(key,raw);uploads++;return json({Key:key});}
  if(req.method==='GET'){const bytes=objects.get(key);if(!bytes){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':'image/webp'});return res.end(bytes);}
 }
 return json({error:'Unsupported fixture path'},404);
});server.listen(3501,'127.0.0.1');
