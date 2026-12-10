/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve the static portfolio's navigation. */
import type { Metadata } from "next";
import { Fragment, type CSSProperties } from "react";
import Image from "next/image";
import { ashCasePath, ReaderStyles, ScanPair } from "./components/AshReaderPath";
import { pressAttributes, RoutePress } from "./components/RoutePress";
import { CredentialBadge } from "./components/v2/CredentialBadge";
import { SourceLink } from "./components/v2/Evidence";
import { RouteFrame } from "./components/v2/RouteFrame";
import { ProfilePageData } from "./components/v2/StructuredData";
import ProjectLineageField from "./components/v3/ProjectLineageField";
import { ArchitectureHero, AtlasMark, ContributionScene } from "./components/v3/LivingArchitecture";
import { RecentWorkGraphics } from "./components/v3/RecentWorkGraphics";
import { architectureAreas } from "./data/architecture-atlas";
import { developmentPhilosophy } from "./data/philosophy";
import { credentialsByCategory } from "./data/credentials";
import professionalHistory from "./data/professional-history.json";
import { articleBySlug, articlePath, legacyEntryPoints, topicFor } from "./data/blog";
import { articleDates, formatDay } from "./data/article-dates";
import { articleLinkedInThreads, linkedinPieces } from "./data/linkedin-writing";
import { ArtDrawing } from "./components/blog/EditorialArt";
import { artFor, artStyle } from "./data/article-art";
import { caseReaderRecords } from "./data/case-reader-records";
import {
  agentSystemsCaseStudy,
  automatedSecurityHelperFlagship,
  cloudFormationGuardCaseStudy,
  nixWindowsCaseStudy,
  organizationContexts,
  publicSources,
} from "./data/portfolio-v2";

export const metadata: Metadata = {
  alternates: { canonical: "https://mh0pe.github.io/" },
};

const stories = [
  { project: automatedSecurityHelperFlagship, kind: "security", title: "One report, with every finding in context.", description: "I helped bring security checks across multiple projects into one report without losing where each finding came from.", layer: "Security & delivery" },
  { project: cloudFormationGuardCaseStudy, kind: "policy", title: "Keep the failing rule visible.", description: cloudFormationGuardCaseStudy.operatingResult, layer: "Developer tools" },
  { project: nixWindowsCaseStudy, kind: "windows", title: "Give Nix a Windows build path.", description: "Nix merged my minimal Windows builder. The wider runtime, including builds that start other builds, is in my public fork.", layer: "Infrastructure" },
  { project: agentSystemsCaseStudy, kind: "continuity", title: "Give a new session its configuration.", description: caseReaderRecords["agent-systems"].decision, layer: "AI workflows" },
] as const;

const legacyWritingEntries = legacyEntryPoints.filter((entry) => entry.kind === "article").map((entry) => ({
  id: entry.id,
  article: articleBySlug(entry.href.split("/")[2])!,
}));
const legacyWriting = [...legacyWritingEntries, ...["where-the-proof-stops", "slowest-shard", "support-is-a-matrix"].map(id => ({ id, article: articleBySlug(id)! }))];
const featuredWriting = [
  { id: "zero-findings", article: articleBySlug("zero-findings")! },
  { id: "handoffs-that-carry-the-work", article: articleBySlug("handoffs-that-carry-the-work")! },
  { id: "lightpanda-svg", article: articleBySlug("typed-svg-dom")! },
];
const homePrinciples = developmentPhilosophy.filter(({ id }) => id === "constraints" || id === "meaning" || id === "judgment");

export default function HomePage() {
  return (
    <RouteFrame>
      {/* Route styles follow the shared theme in the static export. */}
      {/* eslint-disable @next/next/no-css-tags */}
      <link rel="stylesheet" href="/living-architecture.css?v=20261003-palette" />
      {/* eslint-disable @next/next/no-css-tags */}
      <link rel="stylesheet" href="/landing-story.css?v=20261007-journal-targets" />
      {/* eslint-disable @next/next/no-css-tags */}
      <link rel="stylesheet" href="/editorial-art.css?v=20261010-writing-previews" />
      <ProfilePageData />
      <ReaderStyles />
      <div className="landing-story">
        <span className="anchor-alias" id="top" aria-hidden="true" />
        <section className="ash-lead shell route-press-hero route-press-paired" {...pressAttributes("home")}
          data-ash-path="home" data-home-section="opening" aria-labelledby="home-title">
          <RoutePress id="home" />
          <div className="ash-words">
            <h1 id="home-title">I made missing checks <em>visible.</em></h1>
            <p className="ash-deck">I’m Madison Hope Steiner (Madison Steiner; mh0pe and awsmadi on GitHub), a Principal AI Architect, CISSP, and holder of 12 AWS certifications. I changed Automated Security Helper to flag checks that never ran, and to tell an operator when supported scanner data is too old.</p>
            <a className="ash-action" data-reader-next="case" href={ashCasePath}>Read the Automated Security Helper case study</a>
            <a className="ash-source" href="#work">Explore selected work in security, infrastructure and AI</a>
            <p className="ash-signature">Bringing <em>Hope</em> to distributed systems.</p>
          </div>
          <ScanPair />
        </section>

        <span className="anchor-alias" id="range" aria-hidden="true" />
        <span className="anchor-alias" id="outcomes" aria-hidden="true" />
        <span className="anchor-alias" id="atlas" aria-hidden="true" />
        <section className="landing-work" id="work" data-home-section="selected-work" aria-labelledby="work-title">
          <header className="shell landing-work__heading">
            <h2 id="work-title">Selected work</h2>
            <p className="landing-work__examples">Four systems, from <a href="/work/automated-security-helper/">shared security checks</a> to <a href="/work/nix-windows/">native Windows builds in Nix</a>.</p>
          </header>
          <div className="shell landing-projects">
            {stories.map(({ project, kind, title, description, layer }, index) => (
              <article className="landing-project" key={project.id} id={`project-${project.id}`} data-story-kind={kind} aria-labelledby={`story-${project.id}`}>
                <div className="landing-project__copy">
                  <span className="anchor-alias" id={`post-${project.id === "agent-systems" ? "portable-frameworks" : project.id}`} aria-hidden="true" />
                  <p className="landing-project__identity">{project.title}</p>
                  <h3 id={`story-${project.id}`}>{title}</h3>
                  <p className="landing-project__description">{description}</p>
                  {index === 0 ? <a className="landing-link" href={`/work/${project.id}/`}>Read the project story<span className="visually-hidden">: {project.title}</span></a> : null}
                </div>
                <div className="landing-project__visual"><ContributionScene kind={kind} /></div>
                <div className="landing-project__follow-through">
                  <p className="landing-project__contribution"><strong>My contribution</strong> {project.contributionSummary}</p>
                  <span className="landing-project__layer"><AtlasMark mark={architectureAreas.find(area => area.kind === kind)!.mark} />{layer}</span>
                  <div className="landing-project__actions">
                    {index !== 0 ? <a className="landing-link" href={`/work/${project.id}/`}>Read the project story<span className="visually-hidden">: {project.title}</span></a> : null}
                    <SourceLink sourceId={caseReaderRecords[project.id].sourceId}>{caseReaderRecords[project.id].label}</SourceLink>
                  </div>
                </div>
                <div className="landing-project__depth">
                  <details className="landing-details">
                    <summary>Explore the changes and source history</summary>
                    <div className="landing-details__body">
                      {index === 0 ? (
                        <>
                          <h4>One definition, tool-specific configurations.</h4>
                          <p>The original ASH integration change targeted fifteen coding tools. The transpiler maps shared guidance and MCP settings into each tool’s format; the article follows one input through two outputs and their different checks.</p>
                          <a className="landing-link" href="/blog/one-definition-many-agent-tools/">Follow the configuration example</a>
                          <SourceLink sourceId="ashPr331">Integrations for 15 coding tools: ASH PR #331</SourceLink>
                          <ContributionScene kind="guidance" />
                          <section className="landing-recent" aria-label="Recent contributions to Automated Security Helper">
                            <h4>Recent work</h4>
                            <ul>{automatedSecurityHelperFlagship.recentWork.map((work) => (
                              <li key={work.sourceId}><h5>{work.title}</h5><p>{work.summary}</p><SourceLink sourceId={work.sourceId}>{work.linkLabel}</SourceLink></li>
                            ))}</ul>
                          </section>
                        </>
                      ) : null}
                      <ProjectLineageField caseStudy={project} compact inlineSources />
                    </div>
                  </details>
                </div>
              </article>
            ))}
          </div>
          <p className="shell landing-work__more"><a className="landing-link" href="/work/">Browse all projects and shorter write-ups</a></p>
          <div className="shell ash-stack-context">
            <div><h3>Where the projects fit</h3><p>I help teams make AI, security, and cloud platforms work together at enterprise scale.</p>
              <p className="opening-proof">In Automated Security Helper I also built a generator for <a href="/blog/one-definition-many-agent-tools/">tool-specific agent configurations</a>. The original change targeted fifteen platforms.</p>
              <a className="ash-source" href={publicSources.linkedinMadison.href}>Connect on LinkedIn</a></div>
            <ArchitectureHero />
          </div>
          <div className="shell"><RecentWorkGraphics /></div>
        </section>

        <span className="anchor-alias" id="record" aria-hidden="true" />
        <span className="anchor-alias" id="trust" aria-hidden="true" />
        <section className="landing-experience" id="experience" data-home-section="context" aria-labelledby="experience-title">
          <div className="shell">
            <div className="landing-experience__intro">
              <div>
                <h2 id="experience-title">What I’ve built across industries.</h2>
                <p>I’ve designed a platform for tokenized assets, helped address security and regulatory requirements during a banking acquisition, worked on shared data platforms for automotive teams, and streamlined how investment teams get AWS accounts.</p>
                <div className="landing-experience__links">
                  <a className="landing-link" href="/about/#impact">See my work by organization</a>
                  <a className="landing-link" href={publicSources.linkedinMadison.href} target="_blank" rel="noopener">Talk with me about an architecture role on LinkedIn<span className="visually-hidden">, opens in a new tab</span></a>
                </div>
              </div>
              <picture className="landing-portrait">
                <source type="image/avif" srcSet="/portraits/madison-outdoor-480.avif 480w, /portraits/madison-outdoor-720.avif 720w" sizes="(max-width: 760px) min(70vw, 260px), 320px" />
                <img src="/portraits/madison-outdoor-720.webp" width="720" height="960" alt="Madison Hope Steiner outdoors" loading="lazy" decoding="async" />
              </picture>
            </div>
            <h3 className="landing-employers-title">Organizations where I have worked</h3>
            <div className="landing-employers">
              {professionalHistory.employers.map((employer) => (
                <details className="landing-employer" key={employer.logo_key}>
                  <summary>
                    <span className="landing-employer__logo" aria-hidden="true" style={{ "--employer-optical-scale": employer.optical_scale ?? 1 } as CSSProperties}>
                      {employer.logo ? <Image src={employer.logo} alt="" width={employer.width ?? 240} height={employer.height ?? 96} loading="lazy" unoptimized /> : <span>F.T.</span>}
                    </span>
                    <span>{employer.name}</span>
                    <span className="landing-employer__plus" aria-hidden="true">+</span>
                  </summary>
                  <p>{"context_label" in employer && employer.context_label ? <strong>{String(employer.context_label)}: </strong> : null}{employer.scope}</p>
                </details>
              ))}
            </div>
            <details className="landing-details landing-contexts">
              <summary>Work across payments, banking, mobility, and investment</summary>
              <div className="landing-contexts__grid">
                {organizationContexts.map((context) => <div key={context.id}><h4>{context.label}</h4><p>{context.scope}</p></div>)}
              </div>
            </details>
          </div>
        </section>

        <section className="shell landing-credentials" id="credentials" aria-labelledby="credentials-title">
          <div className="landing-section-heading">
            <p className="landing-label">Always learning</p>
            <h2 id="credentials-title">Breadth built through practice and study.</h2>
            <p>Certifications and training badges earned across security, architecture, AI, and platforms.</p>
            <a className="landing-link" href="#writing">Skip to writing</a>
          </div>
          <div className="landing-credential-groups">
            {credentialsByCategory.map((category) => (
              <section className="landing-credential-group" key={category.id} aria-labelledby={`badges-${category.id}`}>
                <h3 id={`badges-${category.id}`}>{category.label}</h3>
                <ul className="landing-credential-gallery">
                  {category.credentials.map((credential) => (
                    <li key={credential.id}>
                      <a href={credential.href} target="_blank" rel="noopener">
                        <CredentialBadge id={credential.id} slot="home" />
                        <span>
                          <strong>{credential.name}</strong>
                          <small>Earned {credential.issued}</small>
                          <span className="visually-hidden">View Credly record, opens in a new tab</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>
        <span className="anchor-alias" id="frontier" aria-hidden="true" />
        <span className="anchor-alias" id="contribution-lineage" aria-hidden="true" />
        <span className="anchor-alias" id="practice" aria-hidden="true" />
        <span className="anchor-alias" id="agent-collaboration" aria-hidden="true" />
        <section className="shell landing-philosophy" id="philosophy" data-home-section="philosophy" aria-labelledby="philosophy-title">
          <div className="landing-philosophy__intro">
            <p className="landing-label">Development &amp; AI philosophy</p>
            <h2 id="philosophy-title">Extend what a team can do.</h2>
            <p>I use AI to explore further and build more. Responsibility for the architecture and the result stays with me.</p>
            <a className="landing-link" href="/models/#agent-collaboration">Explore how I work with models</a>
            <br />
            <a className="landing-link" href="/method/">Read my development and AI philosophy</a>
            <br />
            <a className="landing-link" href="/capabilities/">See how my work fits across the stack</a>
          </div>
          <div className="landing-principles">
            {homePrinciples.map((principle) => (
              <details className="landing-principle" key={principle.id}>
                <summary><h3>{principle.title}<span aria-hidden="true">+</span></h3></summary>
                <div><p>{principle.body}</p><a className="landing-link" href={principle.href}>{principle.example}</a></div>
              </details>
            ))}
          </div>
        </section>

        <section className="shell landing-writing" id="writing" data-home-section="writing" aria-labelledby="writing-title">
          <header>
            <p className="landing-label">Writing</p>
            <h2 id="writing-title">The decisions behind the work.</h2>
            <p>Engineering essays with the code, inputs, and results behind each design decision. Follow a configuration through a generator, inspect a scan record, or trace a live SVG value.</p>
            <a className="landing-link" href="/blog/">Explore all writing</a>
          </header>
          <div className="landing-writing__entries">
            {featuredWriting.map(({ id, article }) => {
              const dates = articleDates(article.slug);
              const linkedin = linkedinPieces(articleLinkedInThreads[article.slug]);
              return <article id={`post-${id}`} key={id}>
              <div className="landing-writing__art" aria-hidden="true" style={artStyle(artFor(article.slug))}>
                <ArtDrawing direction={artFor(article.slug)} id={`home-preview-${article.slug}`} compact />
              </div>
              <div className="landing-writing__copy">
                <p className="landing-writing__topic">{topicFor(article).label}</p>
                <h3><a href={articlePath(article)}>{article.title}</a></h3>
                <p className="landing-writing__deck">{article.deck}</p>
                <p className="landing-writing__meta">
                  Posted <time dateTime={dates.published}>{formatDay(dates.published)}</time>
                  {dates.updated ? <>, updated <time dateTime={dates.updated}>{formatDay(dates.updated)}</time></> : null}
                </p>
                {linkedin.length ? (
                  <p className="landing-writing__meta">
                    On LinkedIn:{" "}
                    {linkedin.map((piece, index) => (
                      <Fragment key={piece.href}>
                        {index ? ", " : null}
                        <a href={piece.href} target="_blank" rel="noopener" data-linkedin-kind={piece.kind}>
                          {piece.title}<span className="visually-hidden">, opens in a new tab</span>
                        </a>
                      </Fragment>
                    ))}
                  </p>
                ) : null}
              </div>
              </article>;
            })}
          </div>
          {legacyWriting.filter(({ id }) => !featuredWriting.some((entry) => entry.id === id)).map(({ id, article }) => (
            <p className="landing-writing__legacy" id={`post-${id}`} key={id}><a className="landing-link" href={articlePath(article)}>{article.title}</a></p>
          ))}
        </section>
        <span className="anchor-alias" id="connect" aria-hidden="true" />
      </div>
    </RouteFrame>
  );
}
