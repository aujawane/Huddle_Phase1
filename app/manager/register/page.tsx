import { GoogleSignIn } from "@/components/google-sign-in";
import { AccountForm } from "@/components/account-form";
import { assertWritesEnabled } from "@/lib/config";
export default function RegisterPage() {
  let enabled = true; try { assertWritesEnabled(); } catch { enabled = false; }
  return <div className="login-panel"><p className="eyebrow">For club organizers</p><h1>Make room for your people.</h1><p>Continue with Google to create your manager account or return to your existing workspace. Signing in does not grant access to someone else’s clubs.</p>{!enabled && <p className="notice">Account registration is disabled in this environment.</p>}<GoogleSignIn enabled={enabled} /><details className="about-card"><summary>Create a password account instead</summary><p className="helper-text">Password registration still requires email confirmation. Email delivery is unavailable for this class setup; use Google to get started.</p><AccountForm mode="register" enabled={enabled} /></details></div>;
}
