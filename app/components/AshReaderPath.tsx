/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-css-tags -- This reading path works in the static export without hydration. */
import { publicSources } from "../data/portfolio-v2";
import { caseReaderRecords } from "../data/case-reader-records";
import { pressAttributes, RoutePress } from "./RoutePress";

export const ashCasePath = "/work/automated-security-helper/";
export const scanEssayPath = "/blog/zero-findings/";

export function ReaderStyles() {
  return <link rel="stylesheet" href="/ash-reader.css?v=2" precedence="ash-reader" />;
}

function InkControl({ mark, children, description }: {
  mark: "project" | "coverage" | "age"; children: string; description: string;
}) {
  return <label className="ash-ink-control"><input type="checkbox" data-ink-mark={mark} aria-describedby={description} />{children}</label>;
}

// The complete, hatched and absent bands correspond to the three illustrative
// checks. Their meaning is also printed below, so neither colour nor SVG is required.
function Zero({ incomplete, prefix }: { incomplete: boolean; prefix: string }) {
  const ring = "M90 6C141 6 169 39 169 88S141 170 90 170 11 137 11 88 39 6 90 6ZM90 34C71 34 63 52 63 88S71 142 90 142 117 124 117 88 109 34 90 34Z";
  return <svg viewBox="0 0 180 178" aria-hidden="true" focusable="false"><defs>
    <clipPath id={prefix}><path clipRule="evenodd" d={ring}/></clipPath>
    <pattern id={prefix+"-hatch"} patternUnits="userSpaceOnUse" width="6" height="6"><path d="m-1 1 2-2m-1 7 6-6m-1 7 2-2" stroke="currentColor" strokeWidth="2"/></pattern>
    <clipPath id={prefix+"-base"}><rect y="119" width="180" height="60"/></clipPath>
  </defs><g clipPath={`url(#${prefix})`} fill="currentColor">
    <rect width="180" height="57"/><rect y="62" width="180" height="52" fill={incomplete ? `url(#${prefix}-hatch)` : "currentColor"}/>
    {incomplete ? null : <rect y="119" width="180" height="59"/>}
  </g>{incomplete ? <g clipPath={`url(#${prefix}-base)`}><path d={ring} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="4 4"/></g> : null}
    {incomplete && prefix.startsWith("essay-") ? <g className="ash-band-marks" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="square">
      <path data-band="age" d="M12 74H4v27h8" pathLength="1"/>
      <path data-band="coverage" d="M22 122H12v23h10" pathLength="1"/>
    </g> : null}
  </svg>;
}

export function ScanPair({ essay = false }: { essay?: boolean }) {
  const prefix = essay ? "essay" : "home";
  return <figure className={"ash-plate"+(essay ? " ash-plate--essay" : "")}>
    <strong className="ash-plate__title">What the zero leaves out</strong>
    <p className="ash-plate__note">Illustrative records, not ASH output</p>
    <div className="ash-specimens">{[false,true].map(b => <div key={String(b)}>
      <Zero incomplete={b} prefix={prefix+"-zero-"+(b ? "b" : "a")}/>
      <strong>Scan {b ? "B" : "A"}</strong><span>{b ? "2" : "3"} of 3 checks ran</span>
      <b>{b ? "Investigate or rerun." : "Review within scope."}</b>
    </div>)}</div>
    {essay ? <div className="ash-ink-controls" role="group" aria-label="Inspect the scan records">
      <InkControl mark="coverage" description="essay-coverage">Check coverage</InkControl>
      <InkControl mark="age" description="essay-age-a essay-age-b">Check data age</InkControl>
    </div> : null}
    <figcaption>Both reported zero findings. <span id={prefix+"-age-a"} data-evidence="age">A’s data was within its age limit.</span> In B, <span id={prefix+"-age-b"} data-evidence="age">the hatched band marks stale dependency data</span>; <span id={prefix+"-coverage"} data-evidence="coverage">the dotted band marks the infrastructure check that never ran.</span> Neither zero approves a release.</figcaption>
  </figure>;
}

function ProjectRoute({ project }: { project: "A" | "B" }) {
  // The two lines share a short trunk at the seam between rows, then separate again.
  const trunk = project === "B" ? 0 : 100;
  const route = `M0 50H14L24 ${trunk}H36L46 50H60`;
  return <div className="ash-flow__row" data-project={project}>
    <span className="ash-lane"><b>{project}</b> Project {project} scan</span>
    <span className="ash-route"><svg aria-hidden="true" focusable="false" viewBox="0 0 60 100" preserveAspectRatio="none" fill="none" stroke="currentColor">
      <path d={route} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {project === "B" ? <path className="ash-route__ink" d={route} pathLength="1" strokeWidth="4" vectorEffect="non-scaling-stroke" /> : null}
    </svg></span>
    <span className="ash-result"><span><b>{project}</b> Results</span></span>
  </div>;
}

export function AshCaseLead() {
  const record = caseReaderRecords["automated-security-helper"];
  return <header id="story" className="ash-lead shell route-press-hero route-press-paired"
    data-ash-path="case" {...pressAttributes("automated-security-helper")}>
    <RoutePress id="automated-security-helper" />
    <div className="ash-words">
      <nav className="section-code case-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/work/">Projects</a></li><li aria-current="page">Automated Security Helper</li></ol></nav>
      <h1>Automated Security Helper</h1>
      <p className="ash-deck">I gave each project its own scan, then brought the results back together without losing which project they belonged to.</p>
      <p>{record.limit} <a href={publicSources.ashPr640.href}>PR #640 records missing checks</a>; <a href={publicSources.ashPr696.href}>PR #696 records the age of supported scanner data</a>.</p>
      <a className="ash-action" data-reader-next="essay" href={scanEssayPath}>Read the two-scan comparison</a>
      <a className="ash-source" href={publicSources[record.sourceId].href}>{record.label}</a>
    </div>
    <figure className="ash-plate ash-plate--case">
      <strong className="ash-plate__title">Two projects, one report</strong>
      <div className="ash-flow">
        <div className="ash-flow__row ash-flow__head"><strong>Projects</strong><strong>Report</strong></div>
        <ProjectRoute project="A" /><ProjectRoute project="B" />
      </div>
      <div className="ash-ink-controls"><InkControl mark="project" description="ash-project-label">Follow Project B</InkControl></div>
      <figcaption><span id="ash-project-label">Each result keeps its project label.</span> A missing check in one project doesn’t erase the other project’s findings. Schematic, not scanner output.</figcaption>
    </figure>
  </header>;
}

export function ArticleProofLinks() {
  return <nav aria-label="Changes behind this essay" className="ash-proof-links">
    <a className="ash-action" data-reader-next="pr" href={publicSources.ashPr640.href}>Coverage change: PR #640</a>
    <a className="ash-source" href={publicSources.ashPr696.href}>Data freshness: PR #696</a>
  </nav>;
}
