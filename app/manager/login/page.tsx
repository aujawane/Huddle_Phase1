import { GoogleSignIn } from "@/components/google-sign-in";
import { LoginForm } from "@/components/login-form";
import { assertWritesEnabled } from "@/lib/config";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  let enabled = true;
  try { assertWritesEnabled(); } catch { enabled = false; }
  const { error } = await searchParams;
  return <div className="login-panel"><p className="eyebrow">For club organizers</p><h1>Bring your community together.</h1><p>Create and update your club’s profile, interests, and weekly meetings. Students can explore without an account.</p>
    {!enabled && <p className="notice">Manager sign-in is disabled in this environment.</p>}
    {error && <p className="catalog-error" role="alert">{error === "oauth" ? "Google sign-in was canceled or could not be completed. Please try again." : "Sign-in could not be verified. Start again in this browser."}</p>}
    <GoogleSignIn enabled={enabled} />
    <details className="about-card"><summary>Use an existing password account</summary><p className="helper-text">Google is the recommended sign-in for this class project. Email links and password recovery require email delivery.</p><LoginForm enabled={enabled} /></details>
  </div>;
}
