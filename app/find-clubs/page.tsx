import type { Metadata } from "next";
import Link from "next/link";
import { isDemoMode } from "@/lib/config";
import { ClubFinder } from "@/components/club-finder";

export const metadata: Metadata = {
  title: "Find your club | Huddle",
  description: "Choose your university, interests, and availability to start discovering your campus community with Huddle.",
};

export default function FindClubsPage() {
  return (
    <>
      <header className="site-nav">
        <Link className="logo" href="/" aria-label="Huddle home">huddle<span>.</span></Link>
      <Link href="/manager" className="catalog-text-button">Manage a club</Link>
      </header>
      <main className="finder-page">
        <h1 className="sr-only">Find your club</h1>
        <ClubFinder demo={isDemoMode()} />
      </main>
    </>
  );
}
