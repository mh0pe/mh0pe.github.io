import { SourceLink } from "../components/v2/Evidence";
import { RouteFrame, RouteIntro } from "../components/v2/RouteFrame";
import ProjectLineageField from "../components/v3/ProjectLineageField";
import { ContributionScene } from "../components/v3/LivingArchitecture";
import { caseStudies } from "../data/portfolio-v2";
import { caseReaderRecords } from "../data/case-reader-records";
import { routeMetadata } from "../data/route-metadata";
import { PublicEngineeringNotes } from "../components/v2/PublicEngineeringNotes";
import { publicWorkbenchNotes } from "../data/recent-public-notes";

export const metadata = routeMetadata(
  "/work/",
  "Selected open-source systems",
  "Contributions to Automated Security Helper, CloudFormation Guard, Nix on Windows, and agent workflows, with implementation scope and public sources.",
);

export default function WorkPage() {
  return (
    <RouteFrame current="work">
      {/* eslint-disable-next-line @next/next/no-css-tags -- Static export stylesheet. */}
      <link rel="stylesheet" href="/living-architecture.css?v=20261022-catalog" />
      <RouteIntro
        pressId="work"
        code="Work / 04 systems"
        title="Four systems, with the changes explained."
        summary="My contributions to security scanning, policy evaluation, Nix on Windows, and agent workflows. Each case identifies the change, its evidence, and where it is available."
      >
        <div className="work-index-lead">
          <p><strong>Automated Security Helper.</strong> Run security checks across projects and keep ownership visible in one report.</p>
          <a className="hope-text-link" href="/work/automated-security-helper/">Read the Automated Security Helper case</a>
        </div>
      </RouteIntro>

      <section className="route-section" id="systems" aria-labelledby="systems-title">
        <div className="shell">
          <h2 id="systems-title">Choose a project.</h2>
          <nav className="route-jump work-project-picker" aria-label="Jump to a project">
            {caseStudies.map((project) => <a key={project.id} href={`#project-${project.id}`}>{project.title}</a>)}
          </nav>
          <ol className="work-index">
            {caseStudies.map((caseStudy, index) => (
              <li key={caseStudy.id}>
                <article>
                  <div className="work-index__copy">
                    <div className="work-index__heading">
                      <p className="micro-label">{caseStudy.eyebrow}</p>
                      <span className="work-index__number" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 id={`project-${caseStudy.id}`} tabIndex={-1}>{caseStudy.cardHeadline}</h3>
                    <p className="work-index__project">{caseStudy.title}</p>
                    <p>{caseStudy.plainResult}</p>
                    <dl className="work-index__facts">
                      <div><dt>Who it helps</dt><dd>{caseStudy.audience}</dd></div>
                      <div><dt>My role</dt><dd>{caseStudy.responsibility}</dd></div>
                    </dl>
                    {caseStudy.id === "nix-windows" ? <p>{caseReaderRecords[caseStudy.id].establishes} {caseReaderRecords[caseStudy.id].limit}</p> : null}
                    <div className="work-index__actions">
                      <a className="button button--primary" href={`/work/${caseStudy.id}/`}>Read about {caseStudy.title}</a>
                      <SourceLink sourceId={caseReaderRecords[caseStudy.id].sourceId}>{caseReaderRecords[caseStudy.id].label}</SourceLink>
                    </div>
                  </div>
                  <div className="work-index__cover">
                    <ContributionScene kind={caseStudy.id === "automated-security-helper" ? "security" : caseStudy.id === "cloudformation-guard" ? "policy" : caseStudy.id === "nix-windows" ? "windows" : "continuity"} />
                    <details className="work-index__history">
                      <summary>Explore the contribution history</summary>
                      <SourceLink sourceId={caseStudy.repositorySourceId}>View code for {caseStudy.title}</SourceLink>
                      <ProjectLineageField caseStudy={caseStudy} compact />
                    </details>
                  </div>
                </article>
              </li>
            ))}
          </ol>
          <nav className="route-jump" aria-label="More from the Work page">
            <a href="#public-workbench">Read the workbench notes</a>
            <a href="#states">See what is available</a>
          </nav>
        </div>
      </section>

      <PublicEngineeringNotes
        id="public-workbench"
        label="Public workbench"
        title="Proof and portability in practice."
        summary="Two smaller pieces of work, with the code and the limits visible."
        notes={publicWorkbenchNotes}
      />

      <section className="route-section route-section--paper" id="states" aria-labelledby="states-title">
        <div className="shell">
          <div className="section-heading">
            <p className="section-code">02 / Availability</p>
            <div><h2 id="states-title">Where the work is available.</h2><p>Find the released capabilities and working public implementations, then follow the sources for each project.</p></div>
          </div>
          <ol className="work-state-list">
            {caseStudies.map((caseStudy) => (
              <li key={caseStudy.id}>
                <div><h3>{caseStudy.title}</h3><p>{caseStudy.proofState}</p></div>
                <a href={`/work/${caseStudy.id}/#source`}>Sources for {caseStudy.title}</a>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </RouteFrame>
  );
}
