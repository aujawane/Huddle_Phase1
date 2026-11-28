import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { TagSelector } from "../../components/tag-selector";
import type { Category } from "../../lib/types";
import { demoCategories } from "../../lib/demo-data";
function Fixture() {
  const [selected,setSelected]=useState<Category[]>([]);
  const [drafts,setDrafts]=useState<string[]>([]);
  const [status,setStatus]=useState("pending");
  const groups=Array.from(new Map(demoCategories.map(t=>[t.type_id,{type_id:t.type_id,type_name:t.type_name}])).values());
  return <main className="manager-workspace" style={{maxWidth:820,margin:"32px auto",padding:"0 20px"}}><h1>Club tags</h1><p>Local component verification · example data only · no manager writes</p><div className="field"><label htmlFor="fixture-status">Profile status</label><select className="text-input" id="fixture-status" value={status} onChange={e=>setStatus(e.target.value)}><option value="pending">Pending</option><option value="active">Active</option></select></div><TagSelector selected={selected} drafts={drafts} groups={groups} status={status} onChange={(tags,names)=>{setSelected(tags);setDrafts(names);}}/></main>;
}
createRoot(document.getElementById("fixture")!).render(<Fixture/>);
