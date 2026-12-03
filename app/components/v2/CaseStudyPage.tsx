/* eslint-disable @next/next/no-html-link-for-pages -- Native links keep the static case-study export useful without hydration. */
import { caseStudies, publicSources, type CaseStudy } from "../../data/portfolio-v2";
import { caseReaderRecords } from "../../data/case-reader-records";
import ProjectLineageField from "../v3/ProjectLineageField";
import { SourceLink, StatusStamp } from "./Evidence";
import { RouteFrame } from "./RouteFrame";
import { CaseStudyData } from "./StructuredData";
import { architectureAreas } from "../../data/architecture-atlas";
import { AtlasMark, ContributionScene } from "../v3/LivingArchitecture";
import { ashEngineeringNotes } from "../../data/recent-public-notes";
import { PublicEngineeringNotes } from "./PublicEngineeringNotes";
import { caseStudyLinkedInThreads } from "../../data/linkedin-writing";
import { LinkedInThreadText, linkedinMentions } from "../LinkedInThreadText";
import { articleBySlug, articlePath } from "../../data/blog";
import { AshCaseLead, ReaderStyles, scanEssayPath } from "../AshReaderPath";
import { pressAttributes, RoutePress } from "../RoutePress";

const diagramTakeaways = {
  "automated-security-helper": "Follow a finding from the application project into the combined report. The infrastructure check in another project can still be incomplete.",
  "cloudformation-guard": "Keep the rule fixed and change the input. A missing value or an evaluation error does not turn into a passing result.",
  "nix-windows": "The shared builder is integrated. The link to the public Windows implementation and the separate validation harness show which later steps were exercised.",
  "agent-systems": "The decision and the work state arrive in the next session together. Recovery can restore context; a person still reviews new guidance.",
} as const;

const stageActions = {
  Pressure: "See the starting point",
  Constraint: "Inspect the boundary",
  Decision: "Review the decision",
  Implementation: "Inspect the build",
  State: "See where it works",
  Proof: "Follow the public work",
} as const;

export default function CaseStudyPage({ caseStudy }: { readonly caseStudy: CaseStudy }) {
  const caseIndex = caseStudies.findIndex((candidate) => candidate.id === caseStudy.id);
  const layer = architectureAreas.find(area => area.caseId === caseStudy.id);
  const previous = caseStudies[(caseIndex - 1 + caseStudies.length) % caseStudies.length];
  const next = caseStudies[(caseIndex + 1) % caseStudies.length];
  const engineeringNotes = caseStudy.id === "automated-security-helper" ? ashEngineeringNotes : [];
  const record = caseReaderRecords[caseStudy.id];
  const essaySlugs = caseStudy.id === "automated-security-helper" ? ["zero-findings", "security-feedback-where-you-work"]
    : caseStudy.id === "agent-systems" ? ["handoffs-that-carry-the-work"] : [];
  const essays = essaySlugs.map((slug) => {
    const article = articleBySlug(slug);
    if (!article) throw new Error("Missing related case study essay: " + slug);
    return article;
  });
  const sourceUrls = [...new Set(
    [...caseStudy.claims, ...engineeringNotes].flatMap((claim) => claim.sourceIds.map((sourceId) => publicSources[sourceId].href)),
  )];
  const linkedinThread = caseStudyLinkedInThreads[caseStudy.id];
  const mentions = linkedinMentions(linkedinThread ? [linkedinThread] : []);
  const ContextElement = caseStudy.id === "automated-security-helper" ? "section" : "header";

  return (
    <RouteFrame current="work" motif="case-study" pressId={caseStudy.id}>
      <CaseStudyData
        path={`/work/${caseStudy.id}/`}
        title={caseStudy.title}
        description={caseStudy.plainResult}
        sources={sourceUrls}
        mentions={mentions}
      />
      <article className="case-study" data-area={layer?.id}>
        {layer ? <>
          {/* eslint-disable-next-line @next/next/no-css-tags */}
          <link rel="stylesheet" href="/living-architecture.css" />
        </> : null}
        {caseStudy.id === "automated-security-helper" ? <><ReaderStyles /><AshCaseLead /></> : null}
        <ContextElement className={caseStudy.id === "automated-security-helper" ? "case-hero" : "case-hero route-press-hero"}
          {...(caseStudy.id === "automated-security-helper" ? {} : pressAttributes(caseStudy.id))}
          id={caseStudy.id === "automated-security-helper" ? "project-context" : "story"}>
          {caseStudy.id !== "automated-security-helper" ? <RoutePress id={caseStudy.id} /> : null}
          <div className="shell case-hero__grid">
            <div className="case-hero__rail" aria-hidden="true">
              <span>RESULT</span>
              <span>SYSTEM</span>
              <span>WORK</span>
            </div>
            <div className="case-hero__body">
              {caseStudy.id !== "automated-security-helper" && <nav className="section-code case-breadcrumb" aria-label="Breadcrumb">
                <ol>
                  <li><a href="/">Home</a></li>
                  <li><a href="/work/">Projects</a></li>
                  <li aria-current="page">{caseStudy.family}</li>
                </ol>
              </nav>}
              {caseStudy.id !== "automated-security-helper" && <p className="micro-label case-hero__eyebrow">{layer ? <AtlasMark mark={layer.mark} /> : null}{caseStudy.title}</p>}
              {caseStudy.id === "automated-security-helper" ? <h2 className="case-hero__plain">{caseStudy.cardHeadline}</h2> : <h1 className="case-hero__plain">{caseStudy.cardHeadline}</h1>}
              <p className="case-hero__result">{caseStudy.operatingResult}</p>
              <div className="case-choice" data-case-record={record.sourceId} id={caseStudy.id === "nix-windows" ? "windows-build-scope" : undefined}>
                <p><strong>My decision.</strong> {record.decision}</p>
                <p>{record.establishes} {record.limit}</p>
                <SourceLink sourceId={record.sourceId}>{record.label}</SourceLink>
                {caseStudy.id === "automated-security-helper" ? <SourceLink sourceId="ashPr640">Inspect missing checks in ASH PR #640</SourceLink> : null}
                {caseStudy.id === "cloudformation-guard" ? <SourceLink sourceId="guardRelease321">Find the verdict fix in the Guard 3.2.1 release</SourceLink> : null}
                {caseStudy.id === "nix-windows" ? <>
                  <SourceLink sourceId="nixRecursiveImplementation">Inspect recursive builds in the public fork</SourceLink>
                  <a className="hope-text-link" href="#windows-build-scope">Link to this passage</a>
                </> : null}
                {caseStudy.id === "agent-systems" ? <>
                  <p>In my PAUL fork, I also added native-plugin support so the planning tools could be installed across coding environments.</p>
                  <SourceLink sourceId="paulPr1">Inspect native-plugin support in PAUL PR #1</SourceLink>
                </> : null}
                {essays[0] ? <a className="hope-text-link" href={articlePath(essays[0])}>{essays[0].title}</a> : null}
              </div>
              <div className="case-hero__code"><SourceLink sourceId={caseStudy.repositorySourceId}>{publicSources[caseStudy.repositorySourceId].label}</SourceLink></div>
              <dl className="case-hero__facts">
                <div>
                  <dt>Who this helps</dt>
                  <dd>{caseStudy.audience}</dd>
                </div>
                <div>
                  <dt>My role</dt>
                  <dd>{caseStudy.responsibility}</dd>
                </div>
                <div>
                  <dt>Current state</dt>
                  <dd>{caseStudy.proofState}</dd>
                </div>
                <div>
                  <dt>Public activity</dt>
                  <dd>{caseStudy.period}</dd>
                </div>
              </dl>
              <details className="case-history">
                <summary>Other changes in this project</summary>
                <ProjectLineageField caseStudy={caseStudy} />
              </details>
            </div>
          </div>
        </ContextElement>

        <nav className="case-jump shell" aria-label={`${caseStudy.title} sections`}>
          <a href="#story">Result</a>
          <a href="#architecture">How it works</a>
          <a href="#source">Public work</a>
        </nav>

        {engineeringNotes.length ? <PublicEngineeringNotes
          id="recent-engineering"
          label="Recent engineering"
          title="What exactly did we inspect?"
          summary="Changes on the upstream ASH main branch make it easier to identify what ran, what it saw, and what a fair comparison looks like."
          notes={engineeringNotes}
        /> : null}

        <section className="case-path" id="architecture" aria-labelledby="case-path-title">
          <div className="shell">
            <div className="section-heading">
              <p className="section-code">How it works / {String(caseStudy.stages.length).padStart(2, "0")} stages</p>
              <div>
                <h2 id="case-path-title">From constraint to a system a team can own.</h2>
                <p>Six stages connect the original pressure to the system that now exists.</p>
              </div>
            </div>
            {layer ? <div className="case-path__mechanism"><ContributionScene kind={layer.kind} caption={diagramTakeaways[caseStudy.id]} /></div> : null}
            <ol className="case-path__list">
              {caseStudy.stages.map((stage) => {
                const [primary, ...secondary] = stage.sourceIds;
                return (
                  <li data-case-stage={stage.name.toLowerCase()} id={`stage-${stage.name.toLowerCase()}`} key={stage.name}>
                    <article>
                      <div className="case-path__marker" aria-hidden="true"><span>{stage.index}</span></div>
                      <div className="case-path__copy">
                        <p className="micro-label">{stage.name === "Proof" ? "Source" : stage.name}</p>
                        <h3>{stage.title}</h3>
                        <p>{stage.body}</p>
                        {caseStudy.id === "cloudformation-guard" && stage.name === "Decision" ? (
                          <p><a className="hope-text-link" href="/decisions/#guard-fail-closed">Why a rejected policy needs a test for the reason it failed</a></p>
                        ) : null}
                        {stage.points ? <ul>{stage.points.map((point) => <li key={point}>{point}</li>)}</ul> : null}
                        <div className="case-path__proof">
                          <SourceLink sourceId={primary}>{stageActions[stage.name]}</SourceLink>
                          {secondary.length > 0 ? (
                            <details>
                              <summary>More links from this decision</summary>
                              <ul>
                                {secondary.map((sourceId) => (
                                  <li key={sourceId}><SourceLink sourceId={sourceId}>{publicSources[sourceId].label}</SourceLink></li>
                                ))}
                              </ul>
                            </details>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="case-verification" id="source" aria-labelledby="case-source-title">
          <div className="shell">
            <div className="section-heading">
              <p className="section-code">Public work / Implementation trail</p>
              <div>
                <h2 id="case-source-title">Inspect the work behind the result.</h2>
                <p>Open the working code, review discussions, exact changes, and documentation behind each part.</p>
                {linkedinThread ? <LinkedInThreadText thread={linkedinThread} className="case-linkedin" /> : null}
              </div>
            </div>
            {caseStudy.id === "automated-security-helper" ? <aside className="ash-inline-note">
              <h3>Why two clean-looking scans call for different decisions</h3>
              <p>The <a href={publicSources.ashPr640.href}>coverage change</a> preserves missing checks. The <a href={publicSources.ashPr696.href}>freshness change</a> records the age of supported inputs. Those are different reasons to revisit a zero.</p>
              <a className="ash-source" href={scanEssayPath}>Follow the two scans through the essay</a>
            </aside> : null}
            <div className="claim-ledger-grid">
              {caseStudy.claims.map((claim) => (
                <article className="claim-ledger" data-claim-id={claim.id} id={`claim-${claim.id}`} key={claim.id}>
                  <div className="claim-ledger__heading">
                    <p className="micro-label">What changed</p>
                    <StatusStamp state={claim.state} />
                  </div>
                  <h3>{claim.outcome}</h3>
                  <p>{claim.contribution}</p>
                  <details className="claim-ledger__context">
                    <summary>Where this work lives</summary>
                    <dl>
                      <div><dt>Available now</dt><dd>{claim.availability}</dd></div>
                      <div><dt>Integration</dt><dd>{claim.adoption}</dd></div>
                      <div><dt>What supports it</dt><dd>{claim.maturity}</dd></div>
                    </dl>
                  </details>
                  <div className="claim-ledger__proofs" role="group" aria-label={`Links for ${claim.outcome}`}>
                    {claim.sourceIds.map((sourceId) => <SourceLink sourceId={sourceId} key={sourceId} />)}
                  </div>
                </article>
              ))}
            </div>
            {essays.length ? <nav className="case-related-reading" aria-labelledby="case-related-reading-title">
              <h3 id="case-related-reading-title">Related essays</h3>
              <ul>{essays.map((essay) => (
                <li key={essay.slug}><a className="hope-text-link" href={articlePath(essay)}>{essay.title}</a></li>
              ))}</ul>
            </nav> : null}
          </div>
        </section>

        <section className="case-close" aria-labelledby="case-close-title">
          <div className="shell case-close__grid">
            <p className="section-code">Continue exploring</p>
            <div>
              <h2 id="case-close-title">Compare the decisions across systems.</h2>
              <p>Move to another result, or return to the complete work collection.</p>
              <nav className="case-neighbors" aria-label="Adjacent case studies">
                <a href={`/work/${previous.id}/`}><span>Previous</span><strong>{previous.cardHeadline}</strong></a>
                <a href={`/work/${next.id}/`}><span>Next</span><strong>{next.cardHeadline}</strong></a>
              </nav>
              <div className="button-row">
                <a className="text-action" href="/work/">Explore all work <span aria-hidden="true">→</span></a>
                <a className="text-action" href="/method/">Read my philosophy <span aria-hidden="true">→</span></a>
                <a className="text-action" href="/proof/">Follow the public work <span aria-hidden="true">→</span></a>
              </div>
              {caseStudy.id === "automated-security-helper" ? <p>If your team is facing a similar reporting problem, <SourceLink sourceId="linkedinMadison">you can find me on LinkedIn</SourceLink>.</p> : null}
            </div>
          </div>
        </section>
      </article>
    </RouteFrame>
  );
}
