import {NextRequest,NextResponse} from "next/server";
import {revalidatePath} from "next/cache";
import {createClient} from "@/lib/supabase/server";
import {assertWritesEnabled} from "@/lib/config";
import {authOrigin} from "@/lib/auth-input";
import {DEMO_CONFIRMATION,demoOperationId,demoSetupEnabled,demoSetupEntry,matchesDemoPayload} from "@/lib/demo-setup";
import {changeLogo} from "@/app/manager/logo-actions";
import type {Club} from "@/lib/types";
export const runtime="nodejs";
export const maxDuration=60;
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request:NextRequest){
  if(!demoSetupEnabled())return reply({error:"Not found."},404);
  try{assertWritesEnabled();if(request.headers.get("origin")!==authOrigin())return reply({error:"Open setup on the configured Preview hostname."},403);}catch{return reply({error:"Demo setup is unavailable."},503);}
  const client=await createClient();const {data:{user},error:authError}=await client.auth.getUser();
  if(authError||!user)return reply({error:"Sign in with Google before continuing."},401);
  let entry;
  try{
    const raw=await request.text();if(raw.length>150)throw new Error();
    const input=JSON.parse(raw);if(input.confirmation!==DEMO_CONFIRMATION)throw new Error();entry=demoSetupEntry(input.number);
  }catch{return reply({error:"Confirm the demo dataset and choose a valid entry."},400);}
  const p=entry.payload;
  // Use only the ordinary manager client. No admin credentials or assignment writes.
  const existing=await client.from("club").select("club_id").eq("university_id",p.university_id).eq("name",p.name).maybeSingle();
  if(existing.error)return reply({error:"Existing demo records could not be checked. Nothing was changed."},503);
  let id:number|undefined=existing.data?.club_id;let created=false;
  if(!id){
    // Existing transaction creates exactly this new club and its authorized owner.
    const saved=await client.rpc("save_club",{p_club_id:null,p_data:p});
    if(saved.error){
      // A concurrent request may have committed first; reconcile, never create again blindly.
      if(saved.error.code!=="23505")return reply({error:"Creation failed. Stop and review this entry before retrying."},409);
      const conflict=await client.from("club").select("club_id").eq("university_id",p.university_id).eq("name",p.name).maybeSingle();id=conflict.data?.club_id;
      if(!id)return reply({error:"A club with this name already exists. It was not modified or adopted."},409);
    }else{id=Number(saved.data);created=true;}
  }
  const partial={number:entry.number,clubId:id,created};
  const assignment=await client.from("club_manager").select("club_id,manager_id,role").eq("club_id",id).maybeSingle();
  if(assignment.error||!assignment.data||assignment.data.role!=="owner")return reply({error:"This name belongs to a club you do not own. It was not changed.",...(created?{receipt:partial}:{})},409);
  const document=await client.rpc("club_document",{p_club_id:id});
  if(document.error||!document.data||!matchesDemoPayload(document.data as Club,entry.number))return reply({error:"Saved details differ from the prepared dataset. Existing content was not overwritten.",...(created?{receipt:partial}:{})},409);
  const record=document.data as Club;
  let logoError:string|undefined;
  if(entry.logoPngBase64&&!record.logo_url){
    const form=new FormData();form.set("club_id",String(id));form.set("logo",new File([Buffer.from(entry.logoPngBase64,"base64")],`demo-${entry.number}.png`,{type:"image/png"}));
    try{const result=await changeLogo({},form);if(result.error)logoError=result.error;}catch{logoError="Logo upload interrupted.";}
  }
  const final=await client.rpc("club_document",{p_club_id:id});
  if(final.error||!final.data)return reply({error:"Club saved, but final verification is unavailable. Keep this receipt before retrying.",receipt:partial},503);
  const data=final.data as Club;
  if(!matchesDemoPayload(data,entry.number))return reply({error:"Details changed during verification. Stop and review; no existing content was overwritten.",receipt:partial},409);
  const [meetings,links]=await Promise.all([client.from("meeting").select("meeting_id,location_id").eq("club_id",id),client.from("club_link").select("link_id").eq("club_id",id)]);
  if(meetings.error||links.error)return reply({error:"Club saved, but related record receipts could not be checked.",receipt:partial},503);
  revalidatePath("/manager");revalidatePath(`/clubs/${id}`);revalidatePath("/find-clubs");
  const receipt={operationId:demoOperationId,number:entry.number,clubId:id,name:p.name,universityId:p.university_id,status:p.status,created,verifiedAt:new Date().toISOString(),owner:{manager_id:assignment.data.manager_id,club_id:id,role:assignment.data.role},tagIds:data.categories.map(t=>t.category_id),customTags:data.categories.filter(t=>t.tag_origin==="custom").map(t=>({category_id:t.category_id,name:t.category_name})),meetingIds:(meetings.data??[]).map(m=>m.meeting_id),locationIds:[...new Set((meetings.data??[]).map(m=>m.location_id).filter(Boolean))],linkIds:(links.data??[]).map(l=>l.link_id),logoPath:data.logo_url,complete:!logoError&&(!entry.logoPngBase64||Boolean(data.logo_url))};
  if(logoError)return reply({error:"Club created and verified, but logo upload failed. Retry to finish the logo; the club will not be duplicated.",receipt},409);
  return reply({receipt});
}
