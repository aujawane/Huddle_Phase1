"use client";
import { useActionState } from "react";
import { signInWithGoogle } from "@/app/manager/google-action";
export function GoogleSignIn({ enabled }: { enabled: boolean }) {
  const [state, action, pending] = useActionState(signInWithGoogle, {});
  return <form action={action} className="club-form about-card google-sign-in">
    <button type="submit" className="secondary-button google-button" disabled={!enabled || pending}>
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285f4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.18v5.14h6.61c3.87-3.56 6.08-8.8 6.08-14.82Z"/><path fill="#34a853" d="M24 44c5.5 0 10.12-1.82 13.49-4.92l-6.61-5.14c-1.83 1.22-4.17 1.96-6.88 1.96-5.32 0-9.84-3.59-11.46-8.42H5.72v5.3A20.38 20.38 0 0 0 24 44Z"/><path fill="#fbbc05" d="M12.54 27.48a12.25 12.25 0 0 1 0-7.76v-5.3H5.72a20 20 0 0 0 0 18.36l6.82-5.3Z"/><path fill="#ea4335" d="M24 11.3c3 0 5.67 1.03 7.8 3.05l5.84-5.84C34.1 5.2 29.5 3.2 24 3.2A20.38 20.38 0 0 0 5.72 14.42l6.82 5.3C14.16 14.89 18.68 11.3 24 11.3Z"/></svg>
      {pending ? "Connecting to Google…" : "Continue with Google"}
    </button>
    <p className="helper-text">Use your Google account to sign in or create a manager account. Students can browse without signing in.</p>
    {state.error && <p className="catalog-error" role="alert">{state.error}</p>}
  </form>;
}
