import type { PublicNote } from "../../data/recent-public-notes";
import { SourceLink } from "./Evidence";

export function PublicEngineeringNotes({
  id, label, title, summary, notes,
}: {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  readonly summary: string;
  readonly notes: readonly PublicNote[];
}) {
  return (
    <section className="route-section work-notes" id={id} aria-labelledby={id + "-title"}>
      <div className="shell">
        <div className="section-heading">
          <p className="section-code">{label}</p>
          <div><h2 id={id + "-title"}>{title}</h2><p>{summary}</p></div>
        </div>
        <div className="work-notes__list">
          {notes.map((note) => (
            <article key={note.id} id={note.id} aria-labelledby={note.id + "-title"}>
              <header>
                <p className="micro-label">{note.label}</p>
                <h3 id={note.id + "-title"}>{note.title}</h3>
                <p className="work-notes__deck">{note.deck}</p>
              </header>
              <div className="work-notes__body">
                {note.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {note.essayPath ? <p><a className="text-action" href={note.essayPath}>Read the illustrated essay <span aria-hidden="true">→</span></a></p> : null}
                {note.comparison ? <figure className="work-notes__comparison">
                  <figcaption>{note.comparison.title}</figcaption>
                  <dl>{note.comparison.rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.result}</dd></div>)}</dl>
                  <p>{note.comparison.note}</p>
                </figure> : null}
                <ul aria-label={"Sources for " + note.title}>
                  {note.sourceIds.map((sourceId) => <li key={sourceId}><SourceLink sourceId={sourceId} /></li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
