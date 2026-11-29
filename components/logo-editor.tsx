"use client";
import Image from "next/image";
import {useActionState,useEffect,useRef,useState} from "react";
import {changeLogo,type LogoActionState} from "@/app/manager/logo-actions";
import {LOGO_ACCEPT,logoFileError} from "@/lib/logo-input";
import {TrashIcon} from "./trash-icon";
type Selection={file:File;url:string;ready:boolean};
export function LogoEditor({id,path,version}:{id:number;path:string|null;version:string}){
  const input=useRef<HTMLInputElement>(null);
  const [selection,setSelection]=useState<Selection|null>(null);
  const [committed,setCommitted]=useState({path,version});
  const [operation,setOperation]=useState<"upload"|"remove"|null>(null);
  const [clientError,setClientError]=useState("");const [showFeedback,setShowFeedback]=useState(false);
  const [state,action,pending]=useActionState<LogoActionState,FormData>(async(previous,form)=>{
    const removing=form.get("remove")==="true";setShowFeedback(true);
    // React resets uncontrolled file inputs after an action, including a handled error.
    // Keep the selected File available for an explicit retry without asking for it again.
    if(!removing){if(!selection?.ready)return {error:"Choose a valid image first."};form.set("logo",selection.file);}
    let result:LogoActionState;
    try{result=await changeLogo(previous,form);}catch{return {error:"The request was interrupted. Check the saved logo before retrying."};}
    setShowFeedback(true);
    if(result.logo&&!result.error){setCommitted(result.logo);setSelection(null);setClientError("");if(input.current)input.current.value="";}
    return result;
  },{});
  const previewUrl=selection?.url;
  useEffect(()=>()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);},[previewUrl]);
  function choose(file:File|undefined){
    if(!file)return;setShowFeedback(false);setClientError("");
    const error=logoFileError(file);if(error){setSelection(null);setClientError(error);if(input.current)input.current.value="";return;}
    setSelection({file,url:URL.createObjectURL(file),ready:false});
  }
  function cancel(){setSelection(null);setClientError("");setShowFeedback(false);if(input.current)input.current.value="";}
  return <section className="about-card logo-editor" aria-labelledby={`logo-title-${id}`} aria-busy={pending}>
    <div><h2 id={`logo-title-${id}`}>Club logo</h2><p className="helper-text" id={`logo-help-${id}`}>PNG, JPEG or WebP · up to 2 MB. Images are cropped to a square.</p></div>
    <div className="logo-editor-body">
      <div className="logo-editor-preview">
        {selection?<Image unoptimized width={104} height={104} src={selection.url} alt="Selected logo preview" onLoad={()=>setSelection(current=>current?.url===selection.url?{...current,ready:true}:current)} onError={()=>{setSelection(null);setClientError("This image could not be previewed. Choose a valid PNG, JPEG, or WebP.");if(input.current)input.current.value="";}}/>:committed.path?<Image unoptimized width={104} height={104} src={`/api/clubs/${id}/logo?v=${encodeURIComponent(committed.version)}`} alt="Current club logo"/>:<span className="logo-editor-placeholder" role="img" aria-label="No club logo"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><path d="m4 19 6-6 4 4 3-4 4 5"/></svg></span>}
      </div>
      <div className="logo-editor-controls">
        <form action={action} className="logo-upload-form" onSubmit={()=>setOperation("upload")}><input type="hidden" name="club_id" value={id}/>
          <input ref={input} id={`club-logo-${id}`} className="sr-only" type="file" name="logo" accept={LOGO_ACCEPT} aria-label="Choose a logo" aria-describedby={`logo-help-${id}`} tabIndex={-1} disabled={pending} onChange={e=>choose(e.target.files?.[0])}/>
          <div className="logo-editor-buttons"><button type="button" className="secondary-button" disabled={pending} onClick={()=>input.current?.click()}>Choose image</button><button type="submit" className="primary-button" disabled={pending||!selection?.ready}>{pending&&operation!=="remove"?(committed.path?"Replacing…":"Uploading…"):committed.path?"Replace logo":"Upload logo"}</button></div>
          {selection&&<div className="logo-selection"><span className="logo-filename">{selection.file.name}</span><button type="button" className="catalog-text-button" disabled={pending} onClick={cancel}>Cancel selection</button></div>}
          {selection&&!selection.ready&&<p className="helper-text" role="status">Checking image…</p>}
        </form>
        {committed.path&&<form action={action} className="logo-remove-form" onSubmit={()=>setOperation("remove")}><input type="hidden" name="club_id" value={id}/><input type="hidden" name="remove" value="true"/><button type="submit" className="danger-link" disabled={pending}><TrashIcon/>{pending&&operation==="remove"?"Removing…":"Remove logo"}</button></form>}
      </div>
    </div>
    {selection&&<p className="helper-text">Preview · not saved</p>}
    {pending&&<p role="status" className="helper-text">{operation==="remove"?"Removing logo…":"Saving logo…"}</p>}
    {clientError&&<p className="catalog-error" role="alert">{clientError}</p>}
    {showFeedback&&!pending&&state.error&&<p className="catalog-error" role="alert">{state.error}</p>}
    {showFeedback&&!pending&&state.message&&<p className="logo-feedback" role="status">{state.message}</p>}
    {showFeedback&&!pending&&state.warning&&<p className="helper-text" role="status">{state.warning}</p>}
  </section>;
}
