import { AccountForm } from "@/components/account-form";
import { ManagerUnavailable } from "@/components/manager-unavailable";
import { managerSession } from "@/lib/manager";
export default async function ResetPage() {
  if (!await managerSession()) return <ManagerUnavailable />;
  return <div className="login-panel"><h1>A fresh start.</h1><p>Choose a new password for your Huddle account.</p><AccountForm mode="reset" /></div>;
}
