import {createServer} from 'node:http';import {fixtureUser,tokenScenario} from './workspace-data';import {demoCategories} from '../../lib/demo-data';import {mockUniversities} from '../../lib/mock-data';import sharp from 'sharp';
async function main(){
const original='501/11111111-1111-4111-8111-111111111111.webp';const originalBytes=await sharp({create:{width:64,height:64,channels:3,background:'#c8f169'}}).webp().toBuffer();
let path:string|null=null,mode='normal',deleted=false,uploads=0,rpcs=0,deletes=0,removes=0;const objects=new Map<string,Buffer>();
const club=()=>({club_id:501,university_id:1,name:'Fixture: Logo and deletion club',description:'Isolated local fixture. Never stored in hosted Huddle.',status:'pending',logo_url:path,updated_at:path??'no-logo',university:mockUniversities[0],categories:[demoCategories[0]],meetings:[],links:[]});
createServer(async(req,res)=>{
 const url=new URL(req.url??'/','http://127.0.0.1:3601');const chunks:Buffer[]=[];for await(const c of req)chunks.push(c);const raw=Buffer.concat(chunks);const body=raw.length&&req.headers['content-type']?.includes('application/json')?JSON.parse(raw.toString()):{};const scenario=tokenScenario(req.headers.authorization);const own=scenario==='one';
 const json=(v:unknown,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(v));};const failure=(message:string)=>json({code:'42501',message},403);
 if(url.pathname==='/ready')return json({fixture:true});
 if(url.pathname==='/reset'){mode=url.searchParams.get('mode')??'normal';path=url.searchParams.get('logo')==='yes'?original:null;deleted=false;uploads=0;rpcs=0;deletes=0;removes=0;objects.clear();if(path)objects.set(path,originalBytes);return json({ok:true});}
 if(url.pathname==='/mode'){mode=url.searchParams.get('mode')??'normal';return json({ok:true});}
 if(url.pathname==='/metrics')return json({path,deleted,uploads,rpcs,deletes,removes,objectPaths:[...objects.keys()]});
 if(url.pathname==='/auth/v1/user')return scenario?json(fixtureUser(scenario)):json({message:'Fixture rejects unauthenticated user'},401);
 if(url.pathname==='/rest/v1/university')return json([mockUniversities[0]]);
 if(url.pathname==='/rest/v1/club_manager')return json(own&&!deleted?[{club_id:501,manager_id:1,role:'owner'}]:[]);
 if(url.pathname==='/rest/v1/club'){const rows=own&&!deleted?[club()]:[];if(req.headers.accept?.includes('vnd.pgrst.object'))return rows.length?json(rows[0]):json({code:'PGRST116'},406);return json(rows);}
 if(url.pathname==='/rest/v1/rpc/tag_catalog')return json(demoCategories);
 if(url.pathname==='/rest/v1/rpc/club_document')return json(own&&!deleted?club():null);
 if(url.pathname==='/rest/v1/rpc/set_club_logo'){
  if(!own||deleted)return failure('No ownership');if(mode==='slow-remove')await new Promise(resolve=>setTimeout(resolve,700));rpcs++;
  if(mode==='rpc-fail')return json({code:'42501',message:'Fixture logo database failure'},403);
  path=body.p_path;return json(null);
 }
 if(url.pathname==='/rest/v1/rpc/delete_club'){if(!own)return failure('No ownership');if(mode==='delete-fail')return failure('Fixture delete denied');if(mode==='slow-delete')await new Promise(resolve=>setTimeout(resolve,700));deletes++;deleted=true;return json(null);}
 if(url.pathname.startsWith('/storage/v1/object/list/')){if(!own)return failure('No ownership');return json([...objects.keys()].map(p=>({name:p.split('/')[1]})));}
 if(url.pathname.startsWith('/storage/v1/object/')){
  if(!own)return failure('No ownership');let key=url.pathname.slice('/storage/v1/object/'.length);key=key.replace(/^authenticated\//,'');key=key.replace(/^huddle-club-logos\//,'');
  if(req.method==='POST'){if(mode==='slow')await new Promise(resolve=>setTimeout(resolve,700));if(mode==='upload-fail')return json({message:'Fixture Storage failure'},503);uploads++;objects.set(key,raw);return json({Key:key});}
  if(req.method==='DELETE'){if(mode==='cleanup-fail')return json({message:'Fixture cleanup failure'},503);for(const p of body.prefixes??[]){objects.delete(p);removes++;}return json([]);}
  if(req.method==='GET'){const bytes=objects.get(key);if(!bytes){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':'image/webp'});return res.end(bytes);}
 }
 return json({error:'Unsupported fixture request'},404);
}).listen(3601,'127.0.0.1');

}
main().catch(()=>{console.error("Local logo fixture startup failed.");process.exitCode=1;});
