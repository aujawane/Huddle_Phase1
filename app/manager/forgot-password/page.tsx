import { AccountForm } from "@/components/account-form";
import { assertWritesEnabled } from "@/lib/config";
export default function ForgotPage() {
  let enabled = true; try { assertWritesEnabled(); } catch { enabled = false; }
  return <div className="login-panel"><h1>Find your way back.</h1><p>We’ll email a secure link to reset your password.</p><AccountForm mode="forgot" enabled={enabled} /></div>;
}
