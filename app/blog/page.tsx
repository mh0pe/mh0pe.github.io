/* eslint-disable @next/next/no-html-link-for-pages -- Native links keep this journal useful without hydration. */
import { ArtDrawing, EditorialBeat } from "../components/blog/EditorialArt";
import { artFor, artStyle } from "../data/article-art";
import { RouteFrame } from "../components/v2/RouteFrame";
import { pressAttributes, RoutePress } from "../components/RoutePress";
import { StructuredData, breadcrumbList, sectionBreadcrumb } from "../components/v2/StructuredData";
import { articleBySlug, articlePath, blogArticles, blogTopics, legacyEntryPoints } from "../data/blog";
import { articleDates, formatDay, modifiedDate, newestByPublished, schemaDateTime } from "../data/article-dates";
import { routeMetadata } from "../data/route-metadata";
import { socialImageData } from "../data/social";
import { ashEngineeringNotes } from "../data/recent-public-notes";

export const metadata = routeMetadata("/blog/", "AI and software engineering essays", "Engineering essays by Madison Hope Steiner with code, worked examples, recorded results, and source links across security, AI, infrastructure, and browsers.");

export default function BlogPage() {
  const featured = articleBySlug("zero-findings") ?? blogArticles[0];
  const featuredArt = artFor(featured.slug);
  const sharedArt = artFor(blogArticles[1].slug);
  const recent = newestByPublished(blogArticles).filter(article => article.slug !== featured.slug).slice(0, 3);
  const tags = [...new Set(blogArticles.flatMap((article) => article.tags))].sort();
  return (
    <RouteFrame current="blog">
      <StructuredData value={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Blog", "@id": "https://mh0pe.github.io/blog/#journal",
            url: "https://mh0pe.github.io/blog/", name: "Notes from the work",
            image: socialImageData("/blog/"), mainEntityOfPage: "https://mh0pe.github.io/blog/",
            author: { "@id": "https://mh0pe.github.io/#madison-hope-steiner" },
            blogPost: blogArticles.map((article) => ({
              "@type": "BlogPosting", headline: article.title, description: article.deck,
              url: "https://mh0pe.github.io" + articlePath(article),
              datePublished: schemaDateTime(articleDates(article.slug).published), dateModified: schemaDateTime(modifiedDate(articleDates(article.slug))),
              author: { "@id": "https://mh0pe.github.io/#madison-hope-steiner" },
            })),
          },
          breadcrumbList([sectionBreadcrumb("blog")]),
        ],
      }} />
      <div className="journal journal-index" data-journal>
        <div className="shell journal-masthead"><span>Ideas in practice</span><span>By Madison Hope Steiner</span></div>
        <header className="shell journal-opening route-press-hero route-press-paired" {...pressAttributes("blog")}>
          <RoutePress id="blog" />
          <div>
            <a className="journal-back" href="/">← The portfolio</a>
            <p className="journal-eyebrow">Writing</p>
            <h1>Notes from the work.</h1>
            <p className="journal-opening__lead">The decisions behind the systems I build, explained through code, worked examples, and results.</p>
            <a className="hope-text-link" href="#essay-filters">Browse by topic</a>
            <p className="journal-question">Start with what a clean security report can hide. For a configuration walkthrough, <a href="/blog/one-definition-many-agent-tools/">follow one MCP definition into Claude and OpenCode</a>. Or <a href="/blog/?topic=ai-workflows#topic-ai-workflows">browse AI workflows</a>.</p>
          </div>
          <div className="journal-feature" data-topic={featured.topic} style={artStyle(featuredArt)}>
            <p className="journal-eyebrow">Start here <span aria-hidden="true">/</span> Security</p>
            <h2><a className="journal-feature__link" href={articlePath(featured)}>{featured.title} <span aria-hidden="true">→</span></a></h2>
            <figure className="journal-feature__diagram">
              <ArtDrawing direction={featuredArt} id="journal-feature" />
              <figcaption>
                <ul className="journal-feature__legend" role="list">
                  {featured.diagram.steps.map((step) => <li key={step.label}>{step.label}</li>)}
                </ul>
              </figcaption>
            </figure>
            <p>{featured.overview}</p>
          </div>
        </header>
        <div className="shell journal-browse" id="essay-filters" tabIndex={-1}>
          <nav className="journal-topics" aria-label="Writing topics">
            <a href="#articles" data-journal-topic="all">All writing</a>
            {blogTopics.map((topic) => <a key={topic.id} href={"#topic-" + topic.id} data-journal-topic={topic.id}>{topic.label}</a>)}
          </nav>
          <div className="journal-filter" data-journal-tag-control hidden>
            <label htmlFor="journal-focus">A closer focus</label>
            <select id="journal-focus" data-journal-tag disabled>
              <option value="">All focus areas</option>
              {tags.map((tag) => <option value={tag} key={tag}>{tag}</option>)}
            </select>
            <a href="#articles" data-journal-reset>Clear filters</a>
          </div>
          <p className="journal-status" data-journal-status role="status" aria-live="polite" aria-atomic="true" />
        </div>
        <section className="shell journal-library" id="articles" aria-labelledby="articles-title">
          <div className="journal-library__heading">
            <h2 id="articles-title" tabIndex={-1} data-journal-result-heading>Find a thread to follow.</h2>
            <p>Choose a topic, or explore the whole collection.</p>
          </div>
          {blogTopics.map((topic) => (
            <section className="journal-topic" key={topic.id} id={"topic-" + topic.id} data-journal-group={topic.id} data-topic={topic.id} aria-labelledby={"topic-title-" + topic.id}>
              <header><h2 id={"topic-title-" + topic.id} tabIndex={-1} data-journal-result-heading>{topic.label}</h2><p>{topic.description}</p></header>
              <div className="journal-entries">
                {blogArticles.filter((article) => article.topic === topic.id).map((article) => (
                  <article className="journal-entry" key={article.slug} data-journal-entry data-journal-tags={JSON.stringify(article.tags)}>
                    <div className="journal-entry__art" aria-hidden="true" style={artStyle(artFor(article.slug))}>
                      <ArtDrawing direction={artFor(article.slug)} id={"preview-" + article.slug} compact />
                      <span className="journal-entry__cover-label">{topic.label}</span>
                    </div>
                    <div className="journal-entry__copy">
                      <p className="journal-eyebrow">{article.project}</p>
                      <h3><a className="journal-entry__link" href={articlePath(article)}>{article.title} <span aria-hidden="true">→</span></a></h3>
                      <p>{article.deck}</p>
                      <p className="journal-entry__date">Posted <time dateTime={articleDates(article.slug).published}>{formatDay(articleDates(article.slug).published)}</time></p>
                      <ul className="journal-tags" aria-label={"Topics in " + article.title}>{article.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
          <div className="journal-empty" data-journal-empty hidden>
            <h3 tabIndex={-1} data-journal-result-heading>Try a wider view.</h3>
            <p>No essay matches this topic and focus area together.</p>
            <a href="#articles" data-journal-widen>Keep this topic and remove the focus area</a>
            {" · "}
            <a href="#articles" data-journal-reset="empty">Show all writing</a>
          </div>
        </section>
        <section className="shell journal-recent" aria-labelledby="journal-recent-title">
          <h2 id="journal-recent-title">New essays</h2>
          <ul>{recent.map(article => <li key={article.slug}><a href={articlePath(article)}>{article.title}</a><p>{article.deck}</p></li>)}</ul>
        </section>
        <section className="shell journal-recent" aria-labelledby="journal-field-notes-title">
          <h2 id="journal-field-notes-title">New engineering notes</h2>
          <ul>
            {ashEngineeringNotes.slice(0, 2).map(note => <li key={note.id}>
              <a href={"/work/automated-security-helper/#" + note.id}>{note.title}</a><p>{note.deck}</p>
            </li>)}
          </ul>
        </section>
        <section className="shell journal-cases" aria-labelledby="journal-cases-title">
          <h2 id="journal-cases-title">See the systems behind the ideas.</h2>
          <p>For the scope of a contribution and its direct source links, explore the full project stories.</p>
          <ul>
            {legacyEntryPoints.filter((entry) => entry.kind === "case").map((entry) => <li key={entry.id}><a href={entry.href}>{
              entry.id === "automated-security-helper" ? "Automated Security Helper" :
              entry.id === "cloudformation-guard" ? "CloudFormation Guard" :
              entry.id === "nix-windows" ? "Nix on Windows" : "Organizational agent systems"
            } <span aria-hidden="true">→</span></a></li>)}
          </ul>
        </section>
        <section className="shell journal-explanation" aria-labelledby="journal-explanation-section-title">
          <h2 id="journal-explanation-section-title">Inspect the example and its limits.</h2>
          <p>Code excerpts link to their source. Recorded results state what was measured. Illustrations explain a mechanism without claiming to be a benchmark or a production capture.</p>
          <EditorialBeat direction={sharedArt} beat={sharedArt.beats[0]} id="journal-explanation" />
        </section>
      </div>
    </RouteFrame>
  );
}
