import { pressRun } from "../../data/wada-press";
/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-css-tags -- Native links and stylesheet preserve the non-hydrated static article export. */
import { articlePath, relatedArticles, topicFor, type BlogArticle } from "../../data/blog";
import { articleSectionContent } from "../../data/article-content";
import { ArticleEvidence } from "./ArticleEvidence";
import { StructuredData, breadcrumbList, sectionBreadcrumb } from "../v2/StructuredData";
import { RouteFrame } from "../v2/RouteFrame";
import { artFor, artStyle } from "../../data/article-art";
import { StoryStage } from "@/app/components/blog/StoryStage";
import { isMotionStory, motionStories } from "@/app/data/article-motion";
import { EditionPaper, editionColors } from "./EditionPaper";
import { ExplainerHero } from "./ExplainerHero";
import { socialImageData } from "@/app/data/social";
import { articleDates, formatDay, formatWorkRange, modifiedDate, schemaDateTime, workCoverage } from "@/app/data/article-dates";
import ArticleSourceTrail from "./ArticleSourceTrail";
import { ArtDrawing } from "./EditorialArt";
import { articleLinkedInThreads } from "@/app/data/linkedin-writing";
import { LinkedInThreadText, linkedinMentions } from "../LinkedInThreadText";
import SocialIcon from "../SocialIcon";
import { pendingCopyLabel, syndicatedCopies } from "@/app/data/syndication";
import { ArticleProofLinks, ReaderStyles, ScanPair } from "../AshReaderPath";

const site = "https://mh0pe.github.io";

export default function ArticlePage({ article }: { readonly article: BlogArticle }) {
  const topic = topicFor(article);
  const direction = artFor(article.slug);
  if (!isMotionStory(article.slug)) throw new Error("Missing motion story: " + article.slug);
  const story = article.slug;
  const chapters = motionStories[story].chapters;
  const coverSource = article.sources.find(source => source.id === chapters[0].sourceIds[0]);
  // A prose-only section holds the preceding chapter's composition. Section
  // permalinks therefore land on the correct print even on a first, static read.
  const sectionPoses = article.sections.reduce<number[]>((poses, section) => {
    const firstChapter = chapters.findIndex(chapter => chapter.section === section.id);
    return [...poses, firstChapter < 0 ? (poses[poses.length - 1] ?? 0) : firstChapter];
  }, []);
  const url = site + articlePath(article);
  const dates = articleDates(article.slug);
  const coverage = workCoverage(dates.work);
  const linkedinThreads = articleLinkedInThreads[article.slug] ?? [];
  const mentions = linkedinMentions(linkedinThreads);
  const copies = syndicatedCopies(article.slug);
  const projectLink = article.relatedCase ?? article.relatedCapability ?? { href: "/work/", label: "Browse all four projects" };
  return (
    <RouteFrame current="blog" nested>
      {/* React places these in the document head. Vinext's current metadata
          shim does not emit the Open Graph article section/tag fields. */}
      <meta property="article:section" content={topic.label} />
      {article.tags.map((tag) => <meta property="article:tag" content={tag} key={tag} />)}
      <meta property="article:published_time" content={dates.published} />
      <meta property="article:modified_time" content={modifiedDate(dates)} />
      <StructuredData value={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "BlogPosting", "@id": url + "#article", url, headline: article.title,
            description: article.deck, author: { "@id": site + "/#madison-hope-steiner" },
            datePublished: schemaDateTime(dates.published), dateModified: schemaDateTime(modifiedDate(dates)), temporalCoverage: coverage,
            image: socialImageData(articlePath(article)), mainEntityOfPage: url,
            isPartOf: { "@id": site + "/blog/#journal" }, articleSection: topic.label,
            keywords: article.tags, citation: article.sources.map((source) => source.href),
            ...(article.linkedinPost ? { discussionUrl: article.linkedinPost.href } : {}),
            ...(mentions.length ? { mentions } : {}),
          },
          breadcrumbList([sectionBreadcrumb("blog"), { name: article.title, path: articlePath(article) }]),
        ],
      }} />
      <link rel="stylesheet" href="/living-feature.css?v=20261202-linkedin-threads" precedence="living-feature" />
      <link rel="stylesheet" href="/article-mobile-labels.css" precedence="article-mobile-labels" />
      <link rel="stylesheet" href="/article-evidence.css" precedence="article-evidence" />
      {story === "zero-findings" ? <ReaderStyles /> : null}
      <link rel="stylesheet" href="/edition-paper.css" precedence="edition-paper" />
      <link rel="stylesheet" href="/editorial-motion.css" precedence="editorial-motion" />
      <script data-static-runtime="article-scroll" src="/article-scroll.js?v=20261007-living-feature" defer />
      <article className="journal article-page edition-sheet" data-motion-story={story} data-story-runtime="/article-motion.js" data-story-layout="inline"
        data-story-focus={direction.beats[0].section} data-story-resolve={direction.beats[1].section}
        data-topic={article.topic} data-art={direction.family} data-edition-motif={direction.family}
        style={{ ...artStyle(direction), ...editionColors, ...{ "--edition-spot":pressRun(story).spot, "--edition-night-spot":pressRun(story).nightSpot } }}>
        <div className="article-opening-band edition-cover">
          <div className="edition-utility">
            <a className="journal-back" href="/blog/">← All writing</a>
            <button id="illustration-settings" type="button" className="article-story__quiet" data-story-quiet data-story-global-control hidden>Still view for all illustrations</button>
          </div>
          <header className="article-opening">
            <div className="edition-spread">
              <h1 className="edition-cover__headline">{article.title}</h1>
              <div className="edition-cover__plate"><ExplainerHero story={story} /></div>
              <div className="edition-cover__context">
                <p className="article-deck">{article.deck}</p>
                {story === "zero-findings" ? <ArticleProofLinks /> : coverSource ? (
                  <p className="edition-cover__source"><a href={coverSource.href}>{coverSource.label}</a></p>
                ) : null}
                <div className="edition-cover__credit">
                  <p className="article-byline">By <a href="/about/">Madison Hope Steiner</a></p>
                  <p className="edition-cover__subject">{article.project} <span aria-hidden="true">/</span> {topic.label}</p>
                </div>
              </div>
            </div>
          </header>
        </div>
        <div className="shell article-layout">
          <div className="article-reading">
          <aside className="article-contents">
            <details>
              <summary>In this article</summary>
              <p className="edition-contents__theme">{motionStories[story].name}</p>
              <nav aria-label="Article contents">
                <a href="#overview">At a glance</a>
                {article.sections.map((section) => <a key={section.id} href={"#" + section.id}>{section.title}</a>)}
                <a href="#takeaway">What I take from it</a>
                <a href="#sources">Code and further reading</a>
              </nav>
            </details>
          </aside>
            <div className="article-overview" id="overview">
              <p className="journal-eyebrow">At a glance</p>
              <p>{article.overview}</p>
            </div>
            <div className="article-introduction">{article.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            {article.sections.map((section, sectionIndex) => {
              const visualBeats = chapters.filter(chapter => chapter.section === section.id);
              const otherSources = section.sources?.filter(id =>
                !visualBeats.some(chapter => chapter.sourceIds.includes(id))
                && !section.blocks?.some(block => block.sourceIds?.includes(id)));
              const pose = sectionPoses[sectionIndex];
              return (
              <section className="article-section edition-section" id={section.id} key={section.id} aria-labelledby={section.id + "-title"}
                data-edition-chapter={section.id} data-edition-index={pose} data-edition-moment={chapters[pose].moment}>
                <EditionPaper slug={story} phase="seam" index={pose} />
                <h2 id={section.id + "-title"}>{section.title}</h2>
                {articleSectionContent(section).map(item => item.kind === "block"
                  ? <ArticleEvidence block={item.block} sources={article.sources} key={item.block.id} />
                  : <div className="article-section__beat" key={`paragraph-${item.paragraphIndex}`}>
                    <p>{item.paragraph}</p>
                    {visualBeats[item.paragraphIndex] ? <StoryStage story={story} moment={visualBeats[item.paragraphIndex].moment} sources={article.sources} /> : null}
                  </div>)}
                {section.detail ? <details className="article-implementation"><summary>{section.detail.title}</summary>
                  <ol>{section.detail.steps.map((item) => <li key={item}>{item}</li>)}</ol><p>{section.detail.caption}</p>
                </details> : null}
                {story === "zero-findings" && section.id === "freshness" ? (
                  <details className="article-implementation edition-inspect">
                    <summary>Inspect coverage and data age in the two records</summary>
                    <ScanPair essay />
                  </details>
                ) : null}
                {linkedinThreads.filter((thread) => thread.at === section.id).map((thread, index) => (
                  <LinkedInThreadText thread={thread} className="article-linkedin" key={section.id + "-linkedin-" + index} />
                ))}
                {otherSources?.length ? <ul className="article-section__sources" aria-label={"Related code for " + section.title}>
                  {otherSources.map((id) => {
                    const source = article.sources.find((entry) => entry.id === id)!;
                    return <li key={id}><a href={source.href} target="_blank" rel="noopener">{source.label} <span aria-hidden="true">↗</span><span className="visually-hidden">, opens in a new tab</span></a></li>;
                  })}
                </ul> : null}
              </section>
            ); })}
            <details className="article-implementation">
              <summary>For a closer technical look</summary>
              <ul>{article.implementationNotes.map((note) => <li key={note}>{note}</li>)}</ul>
            </details>
            <section className="article-takeaway" id="takeaway" aria-labelledby="takeaway-title">
              <h2 id="takeaway-title">What I take from it</h2>
              <p>{article.takeaway}</p>
              {linkedinThreads.filter((thread) => thread.at === "takeaway").map((thread, index) => (
                <LinkedInThreadText thread={thread} className="article-linkedin" key={"takeaway-linkedin-" + index} />
              ))}
            </section>
          </div>
        </div>
        <div className="edition-colophon">
          <EditionPaper slug={story} phase="source" index={chapters.length - 1} />
          <div className="shell article-reference-layout">
            <section className="article-sources article-reading" id="sources" aria-labelledby="sources-title">
              <h2 id="sources-title">Code and further reading</h2>
              <ul>{article.sources.map((source) => (
                <li id={"source-" + source.id} key={source.id}>
                  <a href={source.href} target="_blank" rel="noopener">{source.label} <span aria-hidden="true">↗</span><span className="visually-hidden">, opens in a new tab</span></a>
                  {source.note ? <p>{source.note}</p> : null}
                  {article.slug === "workspace-security" ? <ArticleSourceTrail sourceHref={source.href} label={source.label} /> : null}
                </li>
              ))}</ul>
              {article.linkedinPost ? <a className="article-discussion" href={article.linkedinPost.href} target="_blank" rel="noopener">{article.linkedinPost.label} <span aria-hidden="true">↗</span><span className="visually-hidden">, opens in a new tab</span></a> : null}
              <div className="edition-publication">
              <p className="article-dates">
                Covers work from {formatWorkRange(dates.work)}
                <span aria-hidden="true"> · </span>Posted <time dateTime={dates.published}>{formatDay(dates.published)}</time>
                {dates.updated ? <><span aria-hidden="true"> · </span>Updated <time dateTime={dates.updated}>{formatDay(dates.updated)}</time></> : null}
              </p>
              {copies.length ? (
                <div className="article-syndication">
                  <span className="article-syndication__label" id="article-syndication-label">Also on</span>
                  <ul aria-labelledby="article-syndication-label">
                    {copies.map((copy) => (
                      <li key={copy.platform}>
                        {copy.status === "live" && copy.href ? (
                          <a href={copy.href} target="_blank" rel="noopener syndication" title={"Read on " + copy.name}>
                            <SocialIcon id={copy.platform} />
                            <span>{copy.name}</span><span className="visually-hidden">, opens in a new tab</span>
                          </a>
                        ) : (
                          <span className="article-syndication__pending" title={pendingCopyLabel(copy)} data-live-from={copy.liveFrom ?? undefined}>
                            <SocialIcon id={copy.platform} />
                            <span>{pendingCopyLabel(copy)}</span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <ul className="journal-tags" aria-label="Article topics">
                {article.tags.map((tag) => <li key={tag}><a href={"/blog/?tag=" + encodeURIComponent(tag) + "#topic-" + article.topic}>{tag}</a></li>)}
              </ul>
              </div>
              <a className="article-case-link" href={projectLink.href}>{projectLink.label} <span aria-hidden="true">→</span></a>
            </section>
          </div>
        </div>
        <section className="shell journal-related" aria-labelledby="related-writing-title">
          <h2 id="related-writing-title">Read next.</h2>
          <div>
            {relatedArticles(article).slice(0, 1).map((related) => <article className="journal-related__card" key={related.slug} data-topic={related.topic}>
              <div className="journal-related__cover" style={artStyle(artFor(related.slug))}>
                <ArtDrawing direction={artFor(related.slug)} id={"related-" + related.slug} compact />
              </div>
              <p className="journal-eyebrow">{topicFor(related).label}</p>
              <h3><a className="journal-related__link" href={articlePath(related)}>{related.title} <span aria-hidden="true">→</span></a></h3>
              <p>{related.deck}</p>
            </article>)}
          </div>
        </section>
      </article>
    </RouteFrame>
  );
}
