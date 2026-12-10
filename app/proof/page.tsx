/* eslint-disable @next/next/no-html-link-for-pages -- Native links work in the static portfolio without hydration. */
import { SourceLink } from "../components/v2/Evidence";
import { RouteFrame, RouteIntro } from "../components/v2/RouteFrame";
import {
  proofVocabulary,
  accountLinkedContributionNote,
  publicRecordSnapshot,
  statusVocabulary,
} from "../data/portfolio-v2";
import { routeMetadata } from "../data/route-metadata";

export const metadata = routeMetadata(
  "/proof/",
  "Public work and direct links",
  "Projects, review history, code changes, implementation state, and direct links behind Madison Hope Steiner's open-source systems portfolio.",
);

export default function ProofPage() {
  return (
    <RouteFrame current="proof">
      <RouteIntro
        pressId="proof"
        code="Evidence / Public work"
        title="Follow each result back to the work."
        summary="Start with a result, then open the supporting releases, reviews, code changes, tests, and documentation."
      >
        <nav className="route-jump" aria-label="Source page sections">
          <a href="#public-record">Project outcomes</a>
          <a href="#proof-language">How to read it</a>
          <a href="#model-lineage">Model collaboration</a>
        </nav>
      </RouteIntro>

      <span className="anchor-alias" id="contribution-lineage" aria-hidden="true" />
      <section className="route-section" id="public-record" aria-labelledby="public-record-title">
        <div className="shell">
          <div className="section-heading">
            <p className="section-code">Start with the work</p>
            <div><h2 id="public-record-title">Four ways to explore the impact.</h2><p>Read the outcome here, then follow the original release or review for the details.</p></div>
          </div>
          <div className="source-principles source-principles--work">
            <article>
              <span>01</span><h3>Security in the tools teams already use.</h3>
              <p>The original ASH transpiler change generated integrations for fifteen coding tools. Its backends map shared input into each format, with separate checks for drift, schemas, and supported native tools.</p>
              <a className="hope-text-link" href="/blog/one-definition-many-agent-tools/">Compare the shared input, generated outputs, and checks</a>
              <SourceLink sourceId="ashPr331">Read the integration review</SourceLink>
              <SourceLink sourceId="ashRelease370">Explore the ASH release</SourceLink>
            </article>
            <article>
              <span>02</span><h3>Live SVG values and geometry queries.</h3>
              <p>Lightpanda contributions add typed SVG objects, live attribute values, and geometry queries. These are document-model capabilities; the article shows the tested behavior and its rendering limits.</p>
              <a className="hope-text-link" href="/blog/typed-svg-dom/">Read the Lightpanda SVG story</a>
              <SourceLink sourceId="lightpandaPr3012">Read the SVG foundation review</SourceLink>
              <SourceLink sourceId="lightpandaPr3033">Explore the geometry work</SourceLink>
            </article>
            <article>
              <span>03</span><h3>Clearer results from policy checks.</h3>
              <p>CloudFormation Guard contributions align reported results with evaluated rules so teams can act on the outcome.</p>
              <a className="hope-text-link" href="/work/cloudformation-guard/">Read the Guard case study</a>
              <SourceLink sourceId="guardPr717">Inspect verdict reporting in Guard PR #717</SourceLink>
              <SourceLink sourceId="guardRelease321">Explore the Guard release</SourceLink>
            </article>
            <article>
              <span>04</span><h3>A practical path to Nix on Windows.</h3>
              <p>A Windows validation harness makes platform work easier to exercise and review alongside the implementation.</p>
              <a className="hope-text-link" href="/work/nix-windows/">Read the Nix on Windows case study</a>
              <SourceLink sourceId="nixValidationPr1">Explore the Windows validation work</SourceLink>
              <SourceLink sourceId="nixFork">Open the implementation</SourceLink>
            </article>
          </div>
          <details className="vocabulary-disclosure" id="contribution-record">
            <summary>Contribution record</summary>
            <div className="proof-record">
              <div>
                <p>Counts cover public work linked to mh0pe and awsmadi across the original projects and public forks.</p>
                <SourceLink sourceId="publicHistorySnapshot">Open the structured record (JSON)</SourceLink>
              </div>
              <dl>
                <div><dt>Merged changes I authored</dt><dd>{publicRecordSnapshot.authoredMergedPullRequests}</dd></div>
                <div><dt>Accepted changes linked to my accounts</dt><dd>{publicRecordSnapshot.attributedMergedPullRequests}</dd></div>
                <div><dt>Projects that accepted contributions</dt><dd>{publicRecordSnapshot.mergedPullRequestTargetRepositories}</dd></div>
                <div><dt>Projects where changes were proposed</dt><dd>{publicRecordSnapshot.allSubmittedPullRequestTargetRepositories}</dd></div>
                <div className="proof-record__note"><dt>Why the counts differ</dt><dd>{accountLinkedContributionNote}</dd></div>
              </dl>
            </div>
          </details>
        </div>
      </section>

      <section className="route-section route-section--paper" id="proof-language" aria-labelledby="proof-language-title">
        <div className="shell">
          <div className="section-heading">
            <p className="section-code">02 / Reading the source</p>
            <div><h2 id="proof-language-title">Choose the level of detail you need.</h2><p>Start with what shipped, then open the review history, exact changes, tests, and documentation.</p></div>
          </div>
          <div className="source-principles">
            <article><span>01</span><h3>Start with the outcome.</h3><p>The portfolio leads with what a team can now do.</p></article>
            <article><span>02</span><h3>Inspect how it works.</h3><p>Open the project, review discussion, exact code change, tests, and documentation only when you need them.</p></article>
            <article><span>03</span><h3>Check where it lives.</h3><p>Direct links show where the work is available and how it was reviewed.</p></article>
          </div>
          <details className="vocabulary-disclosure">
            <summary>Explore source and status language</summary>
            <div className="vocabulary-grid">
              <div>
                <h3>Source types</h3>
                <dl>
                  {proofVocabulary.map((entry) => (
                    <div key={entry.id}>
                      <dt>{entry.label}</dt>
                      <dd>{entry.establishes}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3>Status vocabulary</h3>
                <dl>
                  {statusVocabulary.map((entry) => (
                    <div key={entry.id}>
                      <dt>{entry.label}</dt>
                      <dd>{entry.definition}<span>{entry.dimension}</span></dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </details>
        </div>
      </section>

      <section className="route-section" id="model-lineage" aria-labelledby="model-lineage-title">
        <div className="shell">
          <div className="section-heading">
            <p className="section-code">03 / Model collaboration</p>
            <div>
              <h2 id="model-lineage-title">See another dimension of the build.</h2>
              <p>
                The model view connects model associations to projects and the public work behind them. Filter it when you want to explore how the work was composed.
              </p>
              <a className="text-action" href="/models/#agent-collaboration">
                Explore model composition <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </RouteFrame>
  );
}
