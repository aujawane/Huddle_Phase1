import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
export default function NotFound() { return <><SiteHeader /><main className="section"><h2>We couldn’t find that page.</h2><p>The club may no longer be listed.</p><Link href="/find-clubs" className="primary-button">Find your club →</Link></main></>; }
