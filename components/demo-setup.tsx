"use client";
import Link from "next/link";
import {useRef,useState} from "react";
import {DEMO_CONFIRMATION} from "@/lib/demo-setup-confirmation";
type Item={number:number;name:string;university:string;status:string;meetings:number;logo:boolean};
type Receipt={number:number;clubId:number;complete?:boolean;[key:string]:unknown};
export function DemoSetup({inventory}:{inventory:Item[]}){
  const [confirmation,setConfirmation]=useState("");const [running,setRunning]=useState(false);
  const [receipts,setReceipts]=useState<Record<number,Receipt>>({});const [error,setError]=useState("");const [current,setCurrent]=useState<number|null>(null);const stop=useRef(false);const [paused,setPaused]=useState(false);
  const complete=Object.values(receipts).filter(r=>r.complete).length;
  async function run(){
    if(running||confirmation!==DEMO_CONFIRMATION)return;
    stop.current=false;setPaused(false);setRunning(true);setError("");
    try{
      for(const item of inventory){
        if(stop.current)break;
        if(receipts[item.number]?.complete)continue;
        setCurrent(item.number);
        const response=await fetch("/manager/demo-setup/import",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({number:item.number,confirmation})});
        const data=await response.json();
        if(data.receipt)setReceipts(previous=>({...previous,[item.number]:data.receipt}));
        if(!response.ok||!data.receipt?.complete){setError(`${item.name}: ${data.error??"Setup stopped. Keep the receipts and retry after checking access."}`);break;}
      }
    }catch{setError("Connection interrupted. Your saved clubs remain intact. Retry to reconcile existing records without duplicating them.");}
    finally{setRunning(false);setCurrent(null);}
  }
  function download(){
    const blob=new Blob([JSON.stringify({operationId:"huddle-cs514-demo24-v1",exportedAt:new Date().toISOString(),applicationOrigin:location.origin,receipts:Object.values(receipts)},null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download="huddle-demo-receipts.json";link.click();URL.revokeObjectURL(url);
  }
  return <div className="demo-setup">
    <Link href="/manager" className="catalog-text-button">← Club workspace</Link>
    <h1>CS 514 demo setup</h1>
    <p>Create 24 fictional demonstration clubs owned by your signed-in manager account.</p>
    <div className="notice"><strong>Preview and Production share the same database.</strong> These persistent demo clubs will appear on the public Huddle website. Pending and inactive clubs stay private. Existing clubs are preserved; no cleanup runs automatically.</div>
    <section className="about-card demo-setup-confirm" aria-labelledby="demo-confirm-title">
      <h2 id="demo-confirm-title">Create the prepared dataset</h2>
      <p>22 active clubs, two private clubs, 30 meetings, eight example links and six original demo logos. Two clearly labeled club-created tags are included. No real university affiliation or reserved room is claimed.</p>
      <p>Run this once from one browser tab. You can pause between clubs and resume. A retry checks ownership and saved details; it never overwrites an unrelated club.</p>
      <div className="field"><label htmlFor="demo-confirm">Type {DEMO_CONFIRMATION} to confirm</label><input id="demo-confirm" className="text-input" autoComplete="off" value={confirmation} onChange={e=>setConfirmation(e.target.value)} disabled={running}/></div>
      <div className="demo-setup-actions"><button className="primary-button" disabled={running||confirmation!==DEMO_CONFIRMATION} onClick={run}>{running?"Creating demo clubs…":complete?"Resume demo setup":"Create demo clubs"}</button><button className="secondary-button" disabled={!running} onClick={()=>{stop.current=true;setPaused(true);}}>Pause after this club</button><button className="secondary-button" disabled={!Object.keys(receipts).length} onClick={download}>Download receipts</button></div>
      <p role="status" aria-live="polite">{complete} of 24 verified{current?` · Working on club ${current}`:""}{paused&&!running?" · Paused":""}.</p>
      {error&&<p className="catalog-error" role="alert">{error}</p>}
      {complete===24&&<p className="notice">All 24 clubs are saved and verified. Download your receipts, then check public discovery on Production. Your demo data will remain in place.</p>}
    </section>
    <section aria-label="Prepared demonstration clubs" className="demo-setup-list">
      {inventory.map(item=><article key={item.number} className="about-card"><h2>{item.number}. {item.name}</h2><p>{item.university} · {item.status} · {item.meetings} meetings{item.logo?" · demo logo":""}</p><p>{receipts[item.number]?<>Club ID {receipts[item.number].clubId} · {receipts[item.number].complete?"Verified":"Saved; needs review"} <Link href={`/manager/clubs/${receipts[item.number].clubId}`}>Open editor →</Link></>:"Not checked in this session"}</p></article>)}
    </section>
    <p className="helper-text">After a reload, run setup again to reconcile the saved records. No credentials or session tokens are included in downloaded receipts. This tool is available only on Preview.</p>
  </div>;
}
