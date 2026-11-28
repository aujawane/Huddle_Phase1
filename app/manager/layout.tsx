import { SiteHeader } from "@/components/site-header";
export const dynamic = "force-dynamic";
export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return <><SiteHeader /><main className="section"><div className="section-inner manager-workspace">{children}</div></main></>;
}
