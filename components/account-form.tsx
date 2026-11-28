"use client";
import { useActionState } from "react";
import Link from "next/link";
import { registerManager, requestPasswordReset, updatePassword } from "@/app/manager/auth-actions";
export function AccountForm({ mode, enabled = true }: { mode: "register" | "forgot" | "reset"; enabled?: boolean }) {
  const [state, action, pending] = useActionState(mode === "register" ? registerManager : mode === "forgot" ? requestPasswordReset : updatePassword, {});
  return <form action={action} className="club-form about-card"><fieldset className="editor-fields" disabled={!enabled || pending}><legend className="sr-only">Account details</legend>
    {mode !== "reset" && <div className="field"><label htmlFor="account-email">Email address</label><input id="account-email" name="email" className="text-input" type="email" autoComplete="email" maxLength={254} required /></div>}
    {mode !== "forgot" && <><div className="field"><label htmlFor="account-password">Password</label><input id="account-password" name="password" className="text-input" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /><p className="helper-text">Use at least 12 characters.</p></div><div className="field"><label htmlFor="confirm-password">Confirm password</label><input id="confirm-password" name="confirm_password" className="text-input" type="password" autoComplete="new-password" minLength={12} maxLength={128} required /></div></>}
    <button className="primary-button">{pending ? "Please wait…" : mode === "register" ? "Create account" : mode === "forgot" ? "Send reset link" : "Update password"}</button>
  </fieldset>{state.error && <p className="catalog-error" role="alert">{state.error}</p>}{state.message && <p className="notice" role="status">{state.message}</p>}<Link href="/manager/login" className="catalog-text-button">Back to sign in</Link></form>;
}
