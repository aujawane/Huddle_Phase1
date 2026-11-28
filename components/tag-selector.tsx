"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { Category } from "@/lib/types";
import { cleanTagName, customTagError, MAX_CLUB_TAGS, MAX_CUSTOM_TAGS, normalizeTagName, tagProvenance, tagSelectionError } from "@/lib/tags";

type Props = { selected: Category[]; drafts: string[]; groups: { type_id: number; type_name: string }[]; status: string; onChange: (tags: Category[], drafts: string[]) => void };
export function TagSelector({ selected, drafts, groups, status, onChange }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [open, setOpen] = useState(false);
  const [browse, setBrowse] = useState(false);
  const [results, setResults] = useState<{ key: string; tags: Category[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [highlight, setHighlight] = useState(0);
  const [retry, setRetry] = useState(0);
  const key = `${query.trim()}|${group}`;
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true); setError("");
      try {
        const response = await fetch(`/api/tags?${new URLSearchParams({ q: query.trim(), group })}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setResults({ key, tags: data.tags }); setHighlight(0);
      } catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Tag search failed."); }
      finally { if (!controller.signal.aborted) setLoading(false); }
    }, 180);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [open, key, query, group, retry]);
  const tags = results?.key === key ? results.tags : [];
  const name = cleanTagName(query);
  const normalized = normalizeTagName(name);
  const selectedNames = new Set([...selected.map((t) => t.normalized_name), ...drafts.map(normalizeTagName)]);
  const customCount = selected.filter((t) => t.tag_origin === "custom").length + drafts.length;
  const selectionError = tagSelectionError(selected, drafts, status);
  const ready = !loading && !error && results?.key === key;
  const canCreate = ready && name && !tags.some((t) => t.exact_match || t.normalized_name === normalized) && !selectedNames.has(normalized) && !customTagError(name);
  const options = [...tags.map((tag) => ({ tag, create: false })), ...(canCreate ? [{ tag: null, create: true }] : [])];
  const full = selected.length + drafts.length >= MAX_CLUB_TAGS;
  useEffect(() => {
    if (open && ready) document.getElementById(`${id}-option-${highlight}`)?.scrollIntoView({ block: "nearest" });
  }, [highlight, id, open, ready]);
  function label(value: string) {
    const needle = query.trim().toLowerCase(); const index = needle ? value.toLowerCase().indexOf(needle) : -1;
    return index < 0 ? value : <>{value.slice(0,index)}<mark>{value.slice(index,index+needle.length)}</mark>{value.slice(index+needle.length)}</>;
  }

  function choose(index: number) {
    const option = options[index]; if (!option || full) return;
    if (option.create) {
      if (customCount >= MAX_CUSTOM_TAGS) return;
      onChange(selected, [...drafts, name]);
    } else if (option.tag && !selected.some((t) => t.category_id === option.tag!.category_id)) {
      if (option.tag.tag_origin === "custom" && customCount >= MAX_CUSTOM_TAGS) return;
      onChange([...selected, option.tag], drafts);
    } else return;
    setQuery(""); setGroup(""); setHighlight(0); setOpen(false); input.current?.focus();
  }
  return <section className="tag-selector" aria-labelledby={`${id}-title`}>
    <div className="field-header"><h2 id={`${id}-title`}>Club tags</h2><span className="helper-text">{selected.length + drafts.length} / 8</span></div>
    <p className="helper-text">Choose up to 8 tags, including an official Huddle tag when publishing. Up to 3 can be club-created.</p>
    <div className="tag-selected" aria-label="Selected club tags">
      {selected.map((tag) => <button type="button" className={`tag-chip tag-${tag.tag_origin}`} key={tag.category_id} aria-label={`Remove ${tag.category_name} tag`} onClick={() => onChange(selected.filter((t) => t.category_id !== tag.category_id), drafts)}><span>{tag.category_name}<small>{tagProvenance(tag)}</small></span><span aria-hidden="true">×</span></button>)}
      {drafts.map((draft) => <button type="button" className="tag-chip tag-custom" key={normalizeTagName(draft)} aria-label={`Remove ${draft} tag`} onClick={() => onChange(selected, drafts.filter((name) => name !== draft))}><span>{draft}<small>Club-created · new</small></span><span aria-hidden="true">×</span></button>)}
      {!selected.length && !drafts.length && <p className="helper-text">No tags selected yet. Start with an official tag.</p>}
    </div>
    <div className="tag-combobox" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <label className="sr-only" htmlFor={`${id}-input`}>Search or create tags</label>
      <input ref={input} className="text-input" id={`${id}-input`} role="combobox" autoComplete="off" placeholder="Search or create tags..." maxLength={120} aria-autocomplete="list" aria-expanded={open} aria-controls={`${id}-options`} aria-activedescendant={open && ready && options.length ? `${id}-option-${Math.min(highlight, options.length-1)}` : undefined} value={query}
        onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setGroup(""); setOpen(true); setError(""); setLoading(true); setHighlight(0); }}
        onKeyDown={(e) => {
          if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setOpen(true); if (options.length) setHighlight((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length); }
          if (e.key === "Enter") { e.preventDefault(); if (open && ready) choose(highlight); else setOpen(true); }
        }} />
      {open && <div className="tag-dropdown">
        <div className="tag-dropdown-heading"><span>{query.trim() ? "Matching tags" : group ? "Official category" : "Suggested official tags"}</span><button type="button" className="catalog-text-button" onClick={() => setBrowse(!browse)}>Browse categories</button></div>
        {browse && <div className="field tag-group"><label htmlFor={`${id}-group`}>Category group</label><select className="text-input" id={`${id}-group`} value={group} onChange={(e) => { setGroup(e.target.value); setQuery(""); setLoading(true); }}><option value="">Suggestions</option>{groups.map((g) => <option value={g.type_id} key={g.type_id}>{g.type_name}</option>)}</select></div>}
        {loading && <p className="tag-status" role="status">Searching tags…</p>}
        {error && <div className="tag-status" role="alert">{error} <button type="button" className="catalog-text-button" onClick={() => setRetry(retry+1)}>Try again</button></div>}
        <ul role="listbox" id={`${id}-options`} aria-label="Tag search results" className="tag-options">
          {ready && options.map((option, index) => {
            const tag = option.tag;
            const chosen = tag ? selected.some((t) => t.category_id === tag.category_id) : false;
            const disabled = full || chosen || ((option.create || tag?.tag_origin === "custom") && customCount >= MAX_CUSTOM_TAGS);
            return <li key={tag?.category_id ?? "create"} role="option" id={`${id}-option-${index}`} aria-selected={chosen} aria-disabled={disabled} className={`tag-option ${highlight === index ? "highlighted" : ""}`} onMouseEnter={() => setHighlight(index)}>
              <button type="button" tabIndex={-1} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(index)}>
                <span><strong>{tag ? label(tag.category_name) : `Create “${name}”`}</strong><small>{tag ? `${tagProvenance(tag)}${tag.tag_origin === "official" ? ` · ${tag.type_name}` : ""}` : "Club-created · saved with your club"}</small></span><span aria-hidden="true">{chosen ? "✓" : "+"}</span>
              </button>
            </li>;
          })}
        </ul>
        {ready && !options.length && <p className="tag-status" role="status">No matching tags. Try another term.</p>}
        {ready && name && !tags.some((t) => t.exact_match) && customTagError(name) && <p className="tag-status">{customTagError(name)}</p>}
      </div>}
    </div>
    <p className="helper-text">Club-created tags are public and reusable. Avoid private club details or personal information. New tags are created only when you save the club.</p>
    {customCount >= 3 && <p className="helper-text">You’ve selected the maximum of 3 club-created tags.</p>}
    {full && <p className="helper-text" role="status">8-tag limit reached. Remove a tag to add another.</p>}
    {selectionError && <p className="catalog-error" role="status">{selectionError}</p>}
  </section>;
}
