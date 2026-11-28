"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = { signedIn: boolean; signOutAction: () => Promise<void> };
export function SiteNavigation({ signedIn, signOutAction }: Props) {
  const pathname = usePathname();
  const isManager = pathname.startsWith("/manager");
  const managerLabel = signedIn ? "Manage Club" : "Manage a Club";
  const managerHref = signedIn ? "/manager" : "/manager/login";
  const managerLink = <Link className="nav-manager-link" href={managerHref} aria-current={signedIn && isManager ? "page" : undefined}>{managerLabel}</Link>;
  const signOut = signedIn && isManager ? <form action={signOutAction} className="nav-account-action"><button className="nav-signout" type="submit">Sign out</button></form> : null;
  return <nav className="site-nav" aria-label="Main navigation" data-account-actions={Boolean(signOut)}>
    <Link className="logo" href="/" aria-label="Huddle home">huddle<span>.</span></Link>
    <div className="nav-links">
      <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
      <Link className="nav-context-link" href="/#how">How it works</Link>
      <Link className="nav-context-link" href="/#explore">Explore</Link>
      {managerLink}{signOut}
      <Link className="nav-button" href="/find-clubs" aria-current={pathname === "/find-clubs" ? "page" : undefined}>Find your club →</Link>
    </div>
    <div className="mobile-nav-actions">
      <Link className="mobile-about-link" href="/about" aria-current={pathname === "/about" ? "page" : undefined}>About</Link>
      {managerLink}{signOut}
      <Link className="mobile-menu" aria-label="Find your club" href="/find-clubs" aria-current={pathname === "/find-clubs" ? "page" : undefined}>⌕</Link>
    </div>
  </nav>;
}
