import Link from "next/link";
export function ManagerUnavailable() {
  return <div className="about-card"><h2>Manager workspace</h2><p>Club management will be available once Huddle’s database setup is approved.</p><Link className="secondary-button" href="/find-clubs">Explore clubs →</Link></div>;
}
