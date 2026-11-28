"use client";
import Image from "next/image";
import { useActionState } from "react";
import { changeLogo } from "@/app/manager/logo-actions";
export function LogoEditor({ id, path, version }: { id: number; path: string | null; version: string }) {
  const [state, action, pending] = useActionState(changeLogo, {});
  return <section className="about-card"><h2>Club logo</h2><p>Use a still PNG, JPEG, or WebP up to 2 MB. We crop it to a square.</p>
    {path && <Image unoptimized width={96} height={96} className="club-logo" src={`/api/clubs/${id}/logo?v=${encodeURIComponent(version)}`} alt="Current club logo" />}
    <form action={action} className="club-form"><input type="hidden" name="club_id" value={id} /><div className="field"><label htmlFor="club-logo">Choose a logo</label><input id="club-logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp" disabled={pending} /></div><button className="primary-button" disabled={pending}>{pending ? "Updating…" : "Upload logo"}</button>{path && <button className="secondary-button" name="remove" value="true" disabled={pending}>Remove logo</button>}{state.error && <p className="catalog-error" role="alert">{state.error}</p>}{state.message && <p className="notice" role="status">{state.message}</p>}</form>
  </section>;
}
