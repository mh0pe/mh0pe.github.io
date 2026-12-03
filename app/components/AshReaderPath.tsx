/* eslint-disable @next/next/no-html-link-for-pages, @next/next/no-css-tags -- This reading path works in the static export without hydration. */
import { publicSources } from "../data/portfolio-v2";

export const ashCasePath = "/work/automated-security-helper/";
export const scanEssayPath = "/blog/zero-findings/";

export function ReaderStyles() {
  return <link rel="stylesheet" href="/ash-reader.css?v=1" precedence="ash-reader" />;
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
  </g>{incomplete ? <g clipPath={`url(#${prefix}-base)`}><path d={ring} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="4 4"/></g> : null}</svg>;
}

export function ScanPair({ essay = false }: { essay?: boolean }) {
  return <figure className={"ash-plate"+(essay ? " ash-plate--essay" : "")}>
    <strong className="ash-plate__title">What the zero leaves out</strong>
    <p className="ash-plate__note">Illustrative records, not ASH output</p>
    <div className="ash-specimens">{[false,true].map(b => <div key={String(b)}>
      <Zero incomplete={b} prefix={(essay ? "essay" : "home")+"-zero-"+(b ? "b" : "a")}/>
      <strong>Scan {b ? "B" : "A"}</strong><span>{b ? "2" : "3"} of 3 checks ran</span>
      <b>{b ? "Investigate or rerun." : "Review within scope."}</b>
    </div>)}</div>
    <figcaption>Both reported zero findings. A’s data was within its age limit. In B, the hatched band marks stale dependency data; the dotted band marks the infrastructure check that never ran. Neither zero approves a release.</figcaption>
  </figure>;
}

export function AshCaseLead() {
  return <header id="story" className="ash-lead shell" data-ash-path="case">
    <div className="ash-words">
      <nav className="section-code case-breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/work/">Projects</a></li><li aria-current="page">Automated Security Helper</li></ol></nav>
      <h1>Automated Security Helper</h1>
      <p className="ash-deck">I gave each project its own scan, then brought the results back together without losing which project they belonged to.</p>
      <p>That distinction matters when a report says nothing was found. Did every planned check actually run?</p>
      <a className="ash-action" data-reader-next="essay" href={scanEssayPath}>Read the two-scan comparison</a>
      <a className="ash-source" href={publicSources.ashPr462.href}>Inspect per-project execution in PR #462</a>
    </div>
    <figure className="ash-plate ash-plate--case">
      <strong className="ash-plate__title">Two projects, one report</strong>
      <div className="ash-flow"><div className="ash-lanes"><span><b>A</b> Project A scan</span><span><b>B</b> Project B scan</span></div><svg aria-hidden="true" viewBox="0 0 60 100" preserveAspectRatio="none"><path d="M0 25H24V50H60M0 75H24V50" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg><div className="ash-report"><strong>Report</strong><span><b>A</b> Results</span><span><b>B</b> Results</span></div></div>
      <figcaption>Each result keeps its project label. A missing check in one project doesn’t erase the other project’s findings. Schematic, not scanner output.</figcaption>
    </figure>
  </header>;
}

export function ArticleProofLinks() {
  return <nav aria-label="Changes behind this essay" className="ash-proof-links">
    <a className="ash-action" data-reader-next="pr" href={publicSources.ashPr640.href}>Coverage change: PR #640</a>
    <a className="ash-source" href={publicSources.ashPr696.href}>Data freshness: PR #696</a>
  </nav>;
}
