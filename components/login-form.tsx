"use client";
import { useActionState } from "react";
import Link from "next/link";
import { passwordSignIn } from "@/app/manager/auth-actions";
import { requestSignIn } from "@/app/manager/actions";
export function LoginForm({ enabled }: { enabled: boolean }) {
  const [state, action, pending] = useActionState(passwordSignIn, {});
  const [linkState, linkAction, linkPending] = useActionState(requestSignIn, {});
  return <><form action={action} className="club-form about-card">
    <div className="field"><label htmlFor="email">Email address</label><input className="text-input" id="email" name="email" type="email" maxLength={254} autoComplete="email" required disabled={!enabled || pending} /></div>
    <div className="field"><label htmlFor="password">Password</label><input className="text-input" id="password" name="password" type="password" autoComplete="current-password" maxLength={128} required disabled={!enabled || pending} /></div>
    <button className="primary-button" disabled={!enabled || pending}>{pending ? "Signing in…" : "Sign in"}</button>
    {state.error && <p className="catalog-error" role="alert">{state.error}</p>}{state.message && <p className="notice" role="status">{state.message}</p>}
    <Link href="/manager/register" className="catalog-text-button">Create a manager account</Link><Link href="/manager/forgot-password" className="catalog-text-button">Forgot your password?</Link>
  </form><details className="about-card"><summary>Sign in with an email link instead</summary><form action={linkAction} className="club-form"><div className="field"><label htmlFor="link-email">Email for sign-in link</label><input id="link-email" name="email" className="text-input" type="email" autoComplete="email" required disabled={!enabled || linkPending} /></div><button className="secondary-button" disabled={!enabled || linkPending}>{linkPending ? "Sending…" : "Email me a sign-in link"}</button>{linkState.error && <p className="catalog-error" role="alert">{linkState.error}</p>}{linkState.message && <p className="notice" role="status">{linkState.message}</p>}</form></details></>;
}
