"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="section"><div className="section-inner"><h2>Club details are unavailable.</h2><p>Please try again in a moment.</p><button className="primary-button" onClick={reset}>Try again</button> <Link href="/find-clubs">Back to clubs</Link></div></main>;
}
