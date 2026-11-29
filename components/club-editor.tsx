"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { saveClub, deleteClub } from "@/app/manager/actions";
import { TagSelector } from "./tag-selector";
import { tagSelectionError } from "@/lib/tags";
import { TrashIcon } from "./trash-icon";
import { LogoEditor } from "./logo-editor";
import { dayNames } from "./club-card";
import type { Category, Club, University } from "@/lib/types";
import type { ClubInput } from "@/lib/validation";
export function ClubEditor({ club, universities, categories }: { club?: Club; universities: University[]; categories: Category[] }) {
  const [data, setData] = useState<ClubInput>({
    university_id: club?.university_id ?? universities[0]?.university_id ?? 0, name: club?.name ?? "", description: club?.description ?? "", status: club?.status ?? "pending",
    categories: club?.categories.map((c) => c.category_id) ?? [], custom_tags: [],
    meetings: club?.meetings.map((m) => ({ ...m, start_time: m.start_time.slice(0, 5), end_time: m.end_time?.slice(0, 5) ?? null, building: m.building ?? "", room: m.room ?? "" })) ?? [],
    links: club?.links ?? [],
  });
  const [selectedTags, setSelectedTags] = useState<Category[]>(club?.categories ?? []);
  const tagError = tagSelectionError(selectedTags, data.custom_tags, data.status);
  const groups = Array.from(new Map(categories.map((t) => [t.type_id, { type_id: t.type_id, type_name: t.type_name }])).values());
  const [state, action, pending] = useActionState(saveClub, {});
  const [confirmingDelete,setConfirmingDelete]=useState(false);
  const [deleteText,setDeleteText]=useState("");
  const [showDeleteError,setShowDeleteError]=useState(false);
  const deleteTrigger=useRef<HTMLButtonElement>(null),deleteInput=useRef<HTMLInputElement>(null);
  const [deletion, deleteAction, deleting] = useActionState(async(previous: {error?:string},form:FormData)=>{setShowDeleteError(true);return deleteClub(previous,form);}, {});
  useEffect(()=>{if(confirmingDelete)deleteInput.current?.focus();},[confirmingDelete]);
  function cancelDelete(){setConfirmingDelete(false);setDeleteText("");setShowDeleteError(false);deleteTrigger.current?.focus();}
  const patch = (value: Partial<ClubInput>) => setData((current) => ({ ...current, ...value }));
  return <><Link className="catalog-text-button" href="/manager">← Your clubs</Link><h1>{club ? "Shape your club’s story." : "Start a new huddle."}</h1>
    <p>Choose Active when your club is ready for students. Pending and inactive clubs are visible only to assigned managers.</p>
    <form action={action} className="club-form about-card">
      {club && <input type="hidden" name="club_id" value={club.club_id} />}<input type="hidden" name="payload" value={JSON.stringify(data)} />
      <fieldset className="editor-fields" disabled={pending || deleting}>
        <legend className="sr-only">Club details</legend>
        <div className="field"><label htmlFor="club-name">Club name</label><input id="club-name" className="text-input" value={data.name} maxLength={120} required onChange={(e) => patch({ name: e.target.value })} /></div>
        <div className="field"><label htmlFor="campus">University</label><select id="campus" className="text-input" value={data.university_id} disabled={Boolean(club)} required onChange={(e) => patch({ university_id: Number(e.target.value) })}>{universities.map((u) => <option key={u.university_id} value={u.university_id}>{u.name}</option>)}</select></div>
        <div className="field"><label htmlFor="club-description">Tell students about your community</label><textarea className="text-input" id="club-description" rows={7} maxLength={5000} value={data.description} onChange={(e) => patch({ description: e.target.value })} /></div>
        <div className="field"><label htmlFor="club-status">Listing status</label><select className="text-input" id="club-status" value={data.status} onChange={(e) => patch({ status: e.target.value as ClubInput["status"] })}><option value="pending">Pending · draft</option><option value="active">Active · public</option><option value="inactive">Inactive · hidden</option></select></div>
        <TagSelector selected={selectedTags} drafts={data.custom_tags} groups={groups} status={data.status} onChange={(tags, drafts) => { setSelectedTags(tags); patch({ categories: tags.map((t) => t.category_id), custom_tags: drafts }); }} />
        <section className="editor-fields" aria-labelledby="meetings-heading"><h2 id="meetings-heading">Weekly meetings</h2><p className="helper-text">Use campus local time. Overnight meetings must be split across days.</p>
          {data.meetings.map((m, i) => <fieldset className="catalog-time-slot" key={i}><legend>Meeting {i + 1}</legend>
            <div className="editor-row"><div className="field"><label htmlFor={`meeting-day-${i}`}>Day</label><select className="text-input" id={`meeting-day-${i}`} value={m.day_of_week} onChange={(e) => patch({ meetings: data.meetings.map((item, j) => j === i ? { ...item, day_of_week: Number(e.target.value) } : item) })}>{dayNames.map((d, day) => <option value={day} key={day}>{d}</option>)}</select></div>
            <div className="field"><label htmlFor={`meeting-start-${i}`}>Start</label><input className="text-input" id={`meeting-start-${i}`} type="time" required value={m.start_time} onChange={(e) => patch({ meetings: data.meetings.map((item, j) => j === i ? { ...item, start_time: e.target.value } : item) })} /></div>
            <div className="field"><label htmlFor={`meeting-end-${i}`}>End (optional)</label><input className="text-input" id={`meeting-end-${i}`} type="time" value={m.end_time ?? ""} onChange={(e) => patch({ meetings: data.meetings.map((item, j) => j === i ? { ...item, end_time: e.target.value || null } : item) })} /></div></div>
            <div className="editor-row"><div className="field"><label htmlFor={`meeting-building-${i}`}>Building (optional)</label><input id={`meeting-building-${i}`} className="text-input" maxLength={120} value={m.building} onChange={(e) => patch({ meetings: data.meetings.map((item, j) => j === i ? { ...item, building: e.target.value } : item) })} /></div><div className="field"><label htmlFor={`meeting-room-${i}`}>Room (optional)</label><input id={`meeting-room-${i}`} className="text-input" maxLength={80} value={m.room} onChange={(e) => patch({ meetings: data.meetings.map((item, j) => j === i ? { ...item, room: e.target.value } : item) })} /></div></div>
            <button type="button" className="catalog-text-button" onClick={() => patch({ meetings: data.meetings.filter((_, j) => j !== i) })}>Remove meeting {i + 1}</button>
          </fieldset>)}
          <button type="button" className="secondary-button" disabled={data.meetings.length >= 20} onClick={() => patch({ meetings: [...data.meetings, { day_of_week: 1, start_time: "", end_time: null, building: "", room: "" }] })}>+ Add a meeting</button>
        </section>
        <section className="editor-fields" aria-labelledby="links-heading"><h2 id="links-heading">Ways to connect</h2>
          {data.links.map((link, i) => <fieldset className="catalog-time-slot" key={i}><legend>Link {i + 1}</legend><div className="field"><label htmlFor={`link-label-${i}`}>Label</label><input id={`link-label-${i}`} className="text-input" required maxLength={60} placeholder="Website or Instagram" value={link.link_type} onChange={(e) => patch({ links: data.links.map((l, j) => j === i ? { ...l, link_type: e.target.value } : l) })} /></div><div className="field"><label htmlFor={`link-url-${i}`}>URL</label><input id={`link-url-${i}`} className="text-input" type="url" required maxLength={2000} placeholder="https://" value={link.url} onChange={(e) => patch({ links: data.links.map((l, j) => j === i ? { ...l, url: e.target.value } : l) })} /></div><button type="button" className="catalog-text-button" onClick={() => patch({ links: data.links.filter((_, j) => j !== i) })}>Remove link {i + 1}</button></fieldset>)}
          <button type="button" className="secondary-button" disabled={data.links.length >= 10} onClick={() => patch({ links: [...data.links, { link_type: "", url: "" }] })}>+ Add a link</button>
        </section>
        <button className="primary-button" disabled={!universities.length || Boolean(tagError)}>{pending ? "Saving…" : "Save club"}</button>
      </fieldset>
      {state.error && <p className="catalog-error" role="alert">{state.error}</p>}
    </form>
    {club && <LogoEditor key={club.club_id} id={club.club_id} path={club.logo_url} version={club.updated_at} />}
    {!club && <p className="helper-text">Save the club first, then add its logo.</p>}
    {club && <section className="about-card club-danger-zone" aria-labelledby="delete-club-title">
      <div className="danger-zone-heading"><span className="danger-zone-icon"><TrashIcon/></span><div><h2 id="delete-club-title">Delete club</h2><p>Permanently delete this listing, its meetings, links and logo. This cannot be undone.</p></div></div>
      <button ref={deleteTrigger} type="button" className="danger-button" disabled={pending||deleting} aria-expanded={confirmingDelete} aria-controls="club-delete-panel" onClick={()=>{setConfirmingDelete(true);setShowDeleteError(false);}}><TrashIcon/>Delete club</button>
      <div id="club-delete-panel" className="club-delete-confirmation" hidden={!confirmingDelete} role="region" aria-labelledby="delete-confirm-title" onKeyDown={e=>{if(e.key==="Escape"&&!deleting){e.preventDefault();cancelDelete();}}}>
        <h3 id="delete-confirm-title">Confirm permanent deletion</h3><p id="delete-confirm-help">Type DELETE to permanently remove this club. Cancel to keep it.</p>
        <form action={deleteAction} className="club-form"><input type="hidden" name="club_id" value={club.club_id}/><div className="field"><label htmlFor="delete-confirmation">Type DELETE to confirm</label><input ref={deleteInput} id="delete-confirmation" className="text-input" name="confirmation" required pattern="DELETE" autoComplete="off" aria-describedby="delete-confirm-help" value={deleteText} onChange={e=>setDeleteText(e.target.value)} disabled={pending||deleting}/></div>
          <div className="logo-editor-buttons"><button type="submit" className="danger-button danger-button-solid" disabled={pending||deleting||deleteText!=="DELETE"}>{deleting?"Deleting…":"Permanently delete club"}</button><button type="button" className="secondary-button" disabled={pending||deleting} onClick={cancelDelete}>Cancel</button></div>
          {showDeleteError&&deletion.error&&<p className="catalog-error" role="alert">{deletion.error}</p>}
        </form>
      </div>
    </section>}
  </>;
}
