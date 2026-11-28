"use client";
export default function ManagerError({ reset }: { reset: () => void }) {
  return <div className="about-card"><h2>Your workspace is unavailable.</h2><p>Please try again in a moment.</p><button className="primary-button" onClick={reset}>Try again</button></div>;
}
