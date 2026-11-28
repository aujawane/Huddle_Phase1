import Link from "next/link";
export type WorkspaceClub = { club_id: number; name: string; status: string; description: string };
type Props = { email: string | undefined; clubs: WorkspaceClub[]; notice?: string };
export function ClubWorkspace({ email, clubs, notice }: Props) {
  return <div className="club-workspace">
    <header className="workspace-heading">
      <div className="workspace-identity"><p className="eyebrow">Your communities</p><h1>Club workspace</h1><p className="workspace-account"><span>Signed in as</span> <strong>{email}</strong></p></div>
      <Link className="primary-button workspace-create" href="/manager/new">+ Create a club</Link>
    </header>
    {notice && <p className="notice workspace-notice" role="status">{notice}</p>}
    {clubs.length ? <section className="workspace-clubs" aria-labelledby="workspace-clubs-title">
      <h2 id="workspace-clubs-title">Your clubs</h2>
      <div className="workspace-grid" data-count={clubs.length}>
        {clubs.map((club) => <article className="workspace-card" key={club.club_id}>
          <span className={`workspace-status workspace-status-${club.status}`}>{club.status}</span>
          <h3>{club.name}</h3><p>{club.description.slice(0, 150) || "Add a description to introduce your community."}</p>
          <Link className="secondary-button" href={`/manager/clubs/${club.club_id}`}>Edit club →<span className="sr-only"> {club.name}</span></Link>
        </article>)}
      </div>
    </section> : <section className="workspace-empty" aria-labelledby="workspace-empty-title"><h2 id="workspace-empty-title">Your first community starts here.</h2><p>Create a club to add its story, tags, and meeting details.</p></section>}
  </div>;
}
