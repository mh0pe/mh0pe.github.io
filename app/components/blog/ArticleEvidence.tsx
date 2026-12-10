import type { ArticleSource } from "../../data/blog";
import { articleBlockSources, articleProvenanceLabels, type ArticleBlock } from "../../data/article-content";

export function ArticleEvidence({ block, sources }: {
  readonly block: ArticleBlock;
  readonly sources: readonly ArticleSource[];
}) {
  const titleId = `evidence-${block.id}-title`;
  const captionId = `evidence-${block.id}-caption`;
  const citations = articleBlockSources(block, sources);
  return (
    <figure className={`article-evidence article-evidence--${block.kind}`} id={`evidence-${block.id}`} data-provenance={block.provenance}>
      <figcaption className="article-evidence__heading" id={titleId}>
        <strong>{block.title}</strong>{" "}
        <span className="article-evidence__provenance">{articleProvenanceLabels[block.provenance]}</span>
      </figcaption>
      {block.kind === "table" ? (
        <div className="article-evidence__scroll" role="region" tabIndex={0} aria-labelledby={titleId}>
          <table aria-describedby={captionId}>
            <caption className="visually-hidden">{block.title}</caption>
            <thead><tr>{block.columns.map((column, index) => <th scope="col" key={index}>{column}</th>)}</tr></thead>
            <tbody>{block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>{row.map((cell, columnIndex) => columnIndex === 0
                ? <th scope="row" key={columnIndex}>{cell}</th>
                : <td key={columnIndex}>{cell}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      ) : (
        <pre tabIndex={0} aria-labelledby={titleId} aria-describedby={captionId}>
          <code className={block.language ? `language-${block.language}` : undefined}>{block.kind === "code" ? block.code : block.text}</code>
        </pre>
      )}
      <p className="article-evidence__caption" id={captionId}>{block.caption}</p>
      {citations.length ? (
        <ul className="article-evidence__sources" aria-label={`Sources for ${block.title}`}>
          {citations.map(source => <li key={source.id}><a href={source.href}>{source.label}</a></li>)}
        </ul>
      ) : null}
    </figure>
  );
}
