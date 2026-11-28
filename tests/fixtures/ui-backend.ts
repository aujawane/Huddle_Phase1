import { createServer } from "node:http";
import { demoCategories, demoClubs } from "../../lib/demo-data";
import { mockUniversities } from "../../lib/mock-data";
import { fixtureClubs, fixtureSession, fixtureUser, tokenScenario, type Scenario } from "./workspace-data";
let authReads=0, refreshes=0;
const server=createServer(async(req,res)=>{
  const url=new URL(req.url??"/","http://127.0.0.1:3301");
  const json=(value:unknown,status=200)=>{res.writeHead(status,{"Content-Type":"application/json"});res.end(JSON.stringify(value));};
  const chunks:Buffer[]=[];for await(const chunk of req) chunks.push(chunk);
  const raw=Buffer.concat(chunks).toString();const body=raw?JSON.parse(raw):{};
  const scenario=tokenScenario(req.headers.authorization);
  if(url.pathname==="/ready") return json({fixture:true});
  if(url.pathname==="/metrics") return json({authReads,refreshes});
  if(url.pathname==="/reset-metrics") {authReads=0;refreshes=0;return json({ok:true});}
  if(url.pathname==="/auth/v1/user") {authReads++;return scenario?json(fixtureUser(scenario)):json({code:"bad_jwt",message:"Local fixture rejects invalid session"},401);}
  if(url.pathname==="/auth/v1/logout") {res.writeHead(204);return res.end();}
  if(url.pathname==="/auth/v1/token") {
    const target=String(body.refresh_token??"").replace("local-ui-refresh-","") as Scenario;
    if(["one","multiple","empty"].includes(target)){refreshes++;return json(fixtureSession(target));}
    return json({message:"Invalid local fixture refresh"},400);
  }
  if(url.pathname==="/auth/v1/settings") return json({external:{google:true}});
  if(url.pathname==="/rest/v1/club_manager") return json(scenario?fixtureClubs(scenario).filter(c=>!url.searchParams.get("club_id") || `eq.${c.club_id}`===url.searchParams.get("club_id")).map(c=>({club_id:c.club_id})):[]);
  if(url.pathname==="/rest/v1/club") return json(scenario?fixtureClubs(scenario):[]);
  if(url.pathname==="/rest/v1/university") return json(mockUniversities);
  if(url.pathname==="/rest/v1/rpc/tag_catalog") return json(demoCategories);
  if(url.pathname==="/rest/v1/rpc/find_universities") return json(mockUniversities.filter(u=>`${u.name} ${u.domain}`.toLowerCase().includes(String(body.p_query??"").toLowerCase())).slice(0,8));
  if(url.pathname==="/rest/v1/rpc/search_clubs") return json({total:demoClubs.length,clubs:demoClubs});
  if(url.pathname==="/rest/v1/rpc/club_document") {
    const club=scenario?fixtureClubs(scenario).find(c=>c.club_id===body.p_club_id):null;
    return json(club?{...club,university_id:1,university:mockUniversities[0],categories:[demoCategories[0]],meetings:[],links:[],logo_url:null,updated_at:"2026-11-28T00:00:00Z"}:null);
  }
  return json({error:"Unsupported local UI fixture request"},404);
});
server.listen(3301,"127.0.0.1");
