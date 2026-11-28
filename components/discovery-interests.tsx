"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Category } from "@/lib/types";
import { normalizeTagName } from "@/lib/tags";

// Public discovery only: never offer creation, custom or legacy recommendations.
export function DiscoveryInterests({ options, selected, error, onToggle, onClear, onRetry }: {
  options: Category[]; selected: string[]; error: string;
  onToggle: (name: string) => void; onClear: () => void; onRetry: () => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [position, setPosition] = useState({ left: 0, top: 0, width: 0, maxHeight: 280 });
  const input = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const official = useMemo(() => options.filter(t => t.tag_origin === "official" && t.tag_status === "active"), [options]);
  const groups = useMemo(() => Array.from(new Set(official.map(t => t.type_name))), [official]);
  const matches = useMemo(() => {
    const q = normalizeTagName(query);
    function rank(t: Category) {
      const names = [t.category_name, ...(t.search_aliases ?? [])].map(normalizeTagName);
      return names.includes(q) ? 0 : names.some(n => n.startsWith(q)) ? 1 : 2;
    }
    return official.filter(t => !selected.includes(t.category_name) && (!q || [t.category_name, ...(t.search_aliases ?? [])].some(n => normalizeTagName(n).includes(q))))
      .sort((a,b) => rank(a)-rank(b) || a.category_name.localeCompare(b.category_name));
  }, [official, query, selected]);
  const active = Math.min(highlight, Math.max(0, matches.length-1));

  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const el = input.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vv = window.visualViewport;
      const top = vv?.offsetTop ?? 0, bottom = top + (vv?.height ?? innerHeight);
      const below = bottom-r.bottom-12, above = r.top-top-12;
      const flip = below < 180 && above > below;
      const height = Math.max(0, Math.min(300, flip ? above : below));
      setPosition({ left: r.left, width: r.width, top: flip ? r.top-6 : r.bottom+6, maxHeight: height });
      if (popup.current) popup.current.style.transform = flip ? "translateY(-100%)" : "none";
      const sidebar = el.closest("aside")?.getBoundingClientRect();
      if (popup.current) popup.current.style.visibility = r.bottom <= top || r.top >= bottom || (sidebar && (r.bottom <= sidebar.top || r.top >= sidebar.bottom)) ? "hidden" : "visible";
    }
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    window.visualViewport?.addEventListener("resize", place);
    window.visualViewport?.addEventListener("scroll", place);
    const observer = new ResizeObserver(place); if(input.current) observer.observe(input.current);
    return () => { window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); window.visualViewport?.removeEventListener("resize", place); window.visualViewport?.removeEventListener("scroll", place); observer.disconnect(); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) { if (!input.current?.contains(e.target as Node) && !popup.current?.contains(e.target as Node)) setOpen(false); }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    const list = popup.current, option = document.getElementById(`interest-option-${active}`);
    if (!list || !option) return;
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    else if (option.offsetTop+option.offsetHeight > list.scrollTop+list.clientHeight) list.scrollTop = option.offsetTop+option.offsetHeight-list.clientHeight;
  }, [active, open, query]);
  function choose(tag: Category) { onToggle(tag.category_name); setQuery(""); setHighlight(0); setOpen(false); input.current?.focus({ preventScroll: true }); }
  return <>
    <label className="sr-only" htmlFor="interest-search">Search interests</label>
    <input ref={input} id="interest-search" className="text-input" placeholder="Try software, hiking, volunteering…" autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={open ? "interest-options" : undefined} aria-activedescendant={open && matches.length && !error ? `interest-option-${active}` : undefined} value={query}
      onFocus={() => setOpen(true)} onBlur={e => { if (!popup.current?.contains(e.relatedTarget)) setOpen(false); }} onChange={e => {setQuery(e.target.value); setOpen(true); setHighlight(0);}}
      onKeyDown={e => {
        if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); setHighlight(i => !open ? (e.key === "ArrowUp" ? Math.max(0,matches.length-1) : 0) : (i+(e.key === "ArrowDown" ? 1 : -1)+matches.length)%Math.max(1,matches.length)); }
        if (e.key === "Enter") { e.preventDefault(); if(open && !error && matches[active]) choose(matches[active]); else setOpen(true); }
      }} />
    {open && createPortal(<div ref={popup} className="discovery-popover" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget !== input.current) setOpen(false); }} onKeyDown={e => { if (e.key === "Escape") { setOpen(false); input.current?.focus({preventScroll:true}); } }} style={{position:"fixed",...position}} onMouseDown={e => e.preventDefault()}>
      {error ? <p className="tag-status" role="alert">{error} <button className="catalog-text-button" type="button" onClick={onRetry}>Try again</button></p> : !options.length ? <p className="tag-status" role="status">Loading official interests…</p> : !matches.length ? <p className="tag-status" role="status">No matching interests. Try another term or use club search.</p> : null}
      <ul id="interest-options" role="listbox" aria-label="Official interests">
        {!error && matches.map((tag,index) => <li id={`interest-option-${index}`} key={tag.category_id} role="option" aria-selected={active===index} onMouseEnter={() => setHighlight(index)} onClick={() => choose(tag)}><strong>{tag.category_name}</strong><small>{tag.type_name}</small></li>)}
      </ul>
    </div>, document.body)}
    {selected.length > 0 && <div className="discovery-selection">
      <div className="field-header"><span className="helper-text">{selected.length} selected</span><button type="button" className="catalog-text-button" onClick={onClear}>Clear</button></div>
      <div className="chip-row">{selected.map(name => <button className="selected-tag" type="button" key={name} aria-label={`Remove ${name} filter`} onClick={() => onToggle(name)}>{name}<span aria-hidden="true">×</span></button>)}</div>
    </div>}
    <details className="discovery-browse"><summary>Browse by category <span aria-hidden="true">⌄</span></summary>
      {error && <p role="alert" className="catalog-error">{error} <button type="button" className="catalog-text-button" onClick={onRetry}>Try again</button></p>}
      {groups.map(group => <details key={group} className="discovery-group"><summary>{group}<span aria-hidden="true">⌄</span></summary><div className="chip-row">{official.filter(t => t.type_name===group).map(tag => <button type="button" className={`choice-chip ${selected.includes(tag.category_name) ? "selected" : ""}`} key={tag.category_id} aria-pressed={selected.includes(tag.category_name)} onClick={() => onToggle(tag.category_name)}>{tag.category_name}</button>)}</div></details>)}
    </details>
  </>;
}
