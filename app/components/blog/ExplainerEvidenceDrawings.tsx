import type { ReactNode } from "react";
import type { MotionStory } from "@/app/data/article-motion";

const ink = "var(--edition-ink)";
const paper = "var(--edition-paper)";
const material = "var(--edition-material)";
const accent = "var(--edition-accent)";

function Label({ x, y, children, size = 25, strong = false, center = false }: {
  x: number; y: number; children: ReactNode; size?: number; strong?: boolean; center?: boolean;
}) {
  return <text x={x} y={y} textAnchor={center ? "middle" : "start"} fill={ink}
    stroke="none" fontSize={size} fontWeight={strong ? 680 : 480}
    fontFamily={'"Instrument Sans", Arial, sans-serif'}>{children}</text>;
}

const scans = [
  { name: "Scan A", x: 27, coverage: "3 of 3 ran", infra: "Infra checked", age: "Within age limit" },
  { name: "Scan B", x: 315, coverage: "2 of 3 ran", infra: "Infra not run", age: "Past age limit" },
] as const;

function ScanReceipts() {
  const receiptOutline = "M0 15Q0 4 12 4H244V422l-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8-11-8-13 8Z";
  return <>
    <g className="explainer-hero__before">
      {scans.map(scan => <g key={scan.name} transform={`translate(${scan.x} 23)`}>
        <path d={receiptOutline} fill={paper} stroke={ink} strokeWidth="2.5" />
        <path d="M14 4H244v15H1q1-15 13-15Z" fill={material} stroke={ink} strokeWidth="2" />
        <Label x={22} y={64} strong>{scan.name}</Label>
        <text x="19" y="167" fill={ink} fontFamily={'"Newsreader", Georgia, serif'} fontSize="108">0</text>
        <Label x={92} y={158} size={26}>findings</Label>
        <path d="M12 193h220" fill="none" stroke={ink} strokeWidth="2" strokeDasharray="6 6" />
      </g>)}
    </g>
    <g className="explainer-hero__change">
      {scans.map((scan, i) => <g key={scan.name} transform={`translate(${scan.x} 23)`}>
        <Label x={22} y={239} strong size={31}>{scan.coverage}</Label>
        {i === 0
          ? <path d="m23 268 6 6 12-16" fill="none" stroke={ink} strokeWidth="3" />
          : <path d="M23 269h17" stroke={ink} strokeWidth="3" />}
        <Label x={51} y={276} size={24}>{scan.infra}</Label>
        <path d="M22 300h200" fill="none" stroke={ink} strokeWidth="2" opacity=".36" />
        <path d="M22 300h200" fill="none" stroke={accent} strokeWidth="4" pathLength={1} data-explainer-trace="" />
      </g>)}
    </g>
    <g className="explainer-hero__after">
      {scans.map((scan, i) => <g key={scan.name} transform={`translate(${scan.x} 23)`}>
        <Label x={22} y={340} size={23}>Dependency data</Label>
        <Label x={22} y={379} size={27} strong>{scan.age}</Label>
        {i === 1 && <path d="M21 390h169" fill="none" stroke={accent} strokeWidth="4" data-explainer-result="" />}
      </g>)}
    </g>
    <g data-explainer-actor="receipt-inspection" fill="none" strokeLinejoin="round">
      <path d="M315 274h-12v132h12m-12-107h9m-9 94h9" stroke={ink} strokeWidth="5" />
      <path d="M315 274h-12v132h12" stroke={accent} strokeWidth="2.5" />
    </g>
  </>;
}

// Scaled from the nine illustrative tiles of EngineeringWorlds.ShardWorld.
// Tile identity and estimated duration stay fixed; only the worker changes.
const tests = [260, 232, 220, 148, 126, 120, 100, 82, 62];
const byName = [[0, 1, 2], [3, 4, 5], [6, 7, 8]];
const byTime = [[0, 5, 8], [1, 4, 7], [2, 3, 6]];
const startX = 63, gap = 4, scale = 0.66;
const lastFinish = (rows: number[][]) => startX + Math.max(...rows.map(row =>
  row.reduce((sum, index) => sum + tests[index] * scale, 0) + gap * (row.length - 1)));

function Lanes({ rows, top, heading, headingX = 24 }: { rows: number[][]; top: number; heading: string; headingX?: number }) {
  return <g transform={`translate(0 ${top})`}>
    <Label x={headingX} y={0} size={30} strong>{heading}</Label>
    {rows.map((row, r) => {
      const y = 19 + 43 * r;
      let x = startX;
      return <g key={r}>
        <Label x={28} y={y + 28} size={23}>{r + 1}</Label>
        <path d={`M${startX} ${y + 32}h505`} stroke={ink} strokeWidth="1" opacity=".3" />
        {row.map(index => {
          const width = tests[index] * scale, begin = x;
          x += width + gap;
          return <g key={index} data-explainer-test={String.fromCharCode(65 + index)}>
            <rect x={begin} y={y} width={width} height="33" fill={paper} />
            <rect x={begin} y={y} width={width} height="33" fill={index < 3 ? accent : material}
              fillOpacity={index < 3 ? ".43" : ".55"} stroke={ink} strokeWidth="2" />
            <Label x={begin + width / 2} y={y + 25} size={23} center strong>{String.fromCharCode(65 + index)}</Label>
          </g>;
        })}
      </g>;
    })}
    <path d={`M${lastFinish(rows)} 12v136`} fill="none" stroke={ink} strokeWidth="2.5" strokeDasharray="5 5" />
  </g>;
}

function WorkerLanes() {
  const earlier = lastFinish(byTime), later = lastFinish(byName);
  return <>
    <g className="explainer-hero__before"><Lanes rows={byName} top={49} heading="Split by name" /></g>
    <g className="explainer-hero__change">
      <path d={`M${later} 203v17H${earlier}m11-8-11 8 11 8`} fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
      <path d={`M${later} 203v17H${earlier}m11-8-11 8 11 8`} fill="none" stroke={accent} strokeWidth="2.5"
        pathLength={1} data-explainer-trace="" />
    </g>
    <g className="explainer-hero__after">
      <Lanes rows={byTime} top={272} heading="Longest tests first" headingX={324} />
      <path d={`M${earlier-9} 426h18`} stroke={ink} strokeWidth="3.5" fill="none" data-explainer-result="" />
      <Label x={24} y={472} size={25}>Same nine tests. One copy of each.</Label>
    </g>
    <g data-explainer-actor="reassigned-shard" fill="none">
      <path d="M75 331H60v39h15m129-39h15v39h-15" stroke={ink} strokeWidth="4.5" />
      <path d="M75 331H60v39h15m129-39h15v39h-15" stroke={accent} strokeWidth="2.5" />
    </g>
  </>;
}

const fixtures = [{ sdk: "Older", csi: false }, { sdk: "Newer", csi: true }, { sdk: "Newer", csi: false }];
function CompatibilityMatrix() {
  return <>
    <g className="explainer-hero__before">
      <path d="M24 57h528l24 24v301H24Z" fill={paper} stroke={ink} strokeWidth="2.5" />
      <path d="M552 57v24h24" fill={material} stroke={ink} strokeWidth="2" />
      <path d="M24 117h552M24 202h552M24 289h552" stroke={ink} strokeWidth="1.5" fill="none" />
      <path d="M151 73v293M268 73v293M392 73v293" stroke={ink} strokeWidth="1" opacity=".32" fill="none" />
      {[["SDK", 67], ["Camera", 166], ["Chip CSI", 281], ["CSI check", 408]].map(([name, x]) =>
        <Label key={name} x={Number(x)} y={99} size={23} strong>{name}</Label>)}
      {fixtures.map((fixture, row) => <g key={row}>
        <circle cx="44" cy={162 + row * 87} r="5" fill={material} stroke={ink} strokeWidth="1.5" />
        <Label x={65} y={171 + row * 87} size={25}>{fixture.sdk}</Label>
        <Label x={178} y={171 + row * 87}>On</Label>
      </g>)}
    </g>
    <g className="explainer-hero__after">
      {fixtures.map((fixture, row) => <g key={row}>
        {fixture.csi && <path d="m405 244 7 7 13-17" fill="none" stroke={ink} strokeWidth="3" data-explainer-result="" />}
        <Label x={fixture.csi ? 433 : 406} y={171 + row * 87} size={23} strong={fixture.csi}>{fixture.csi ? "Included" : "Not checked"}</Label>
      </g>)}
      <Label x={27} y={453} size={27}>Not checked is not a failed build.</Label>
    </g>
    <g className="explainer-hero__change">
      {fixtures.map((fixture, row) => <Label key={row} x={295} y={171 + row * 87} size={25} strong={fixture.csi}>{fixture.csi ? "Yes" : "No"}</Label>)}
      <g data-explainer-actor="fixture-selector" fill={accent} stroke={ink} strokeWidth="2.5">
      {/* Hold the row bookmark in its own gutter throughout the move, clear of the table copy. */}
      <circle cx="44" cy="249" r="11" fill="none" stroke={ink} strokeWidth="4.5" />
      <path d="M44 238a11 11 0 1 1 0 22 11 11 0 1 1 0-22Z" fill="none" stroke={accent} strokeWidth="2" pathLength={1} data-explainer-trace="" />
      <path d="m352 249 13-9v6h17v6h-17v6Z" />
      </g>
    </g>
  </>;
}

function ProofBoundary() {
  return <>
    <g className="explainer-hero__before">
      <Label x={25} y={66} size={29} strong>Modeled runs</Label>
      <Label x={421} y={66} size={24} strong>Outside proof</Label>
      <path d="M400 87v341" fill="none" stroke={ink} strokeWidth="2.5" strokeDasharray="8 8" />
      <g fill={material} stroke={ink} strokeWidth="2.75">
        <path d="M30 136h96l31 31v91H30Z" />
        <path d="M126 136v31h31" fill={paper} />
      </g>
      <g fill={paper} stroke={ink} strokeWidth="2.5">
        <path d="m92 174-29 48m29-48 26 48" fill="none" />
        <circle cx="92" cy="174" r="7" /><circle cx="63" cy="222" r="7" /><circle cx="118" cy="222" r="7" />
      </g>
      <Label x={93} y={304} size={28} center strong>LCNF</Label>
      <g fill={paper} stroke={ink} strokeWidth="2.5">
        <rect x="447" y="152" width="103" height="100" rx="8" />
        <rect x="462" y="167" width="73" height="70" rx="2" />
        {[0, 1, 2, 3].map(n => <path key={n} d={`M${463 + n * 22} 141v11m0 100v11M436 ${168 + n * 22}h11m103 0h11`} fill="none" />)}
        <path d="m483 186-9 14 9 13m29-27 9 14-9 13" fill="none" />
      </g>
      <Label x={499} y={304} size={26} center>Native code</Label>
    </g>
    <g className="explainer-hero__change">
      <path d="M165 202h54m-12-10 12 10-12 10" fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
      <path d="M165 202h54m-12-10 12 10-12 10" fill="none" stroke={accent} strokeWidth="2.5" pathLength={1} data-explainer-trace="" />
      <g fill={material} stroke={ink} strokeWidth="2.75">
        <path d="M232 136h96l31 31v91H232Z" />
        <path d="M328 136v31h31" fill={paper} />
        <path d="M252 179h52m-52 22h79m-79 22h62" fill="none" />
      </g>
      <Label x={295} y={304} size={28} center strong>LNIR</Label>
    </g>
    <g className="explainer-hero__after">
      <path d="M39 326v31h138l17 12 17-12h140v-31" fill="none" stroke={ink} strokeWidth="3.5" data-explainer-result="" />
      <Label x={194} y={414} center strong size={26}>Same value and heap</Label>
      <Label x={194} y={452} center size={23}>Under the theorem’s conditions</Label>
    </g>
    <g data-explainer-actor="modeled-program" stroke={ink} strokeWidth="2.5">
      <path d="m295 234 10 10-10 10-10-10Z" fill={accent} />
      <circle cx="295" cy="244" r="3" fill={paper} stroke="none" />
    </g>
  </>;
}

function JobBox({ x, y, h, name, grants }: { x: number; y: number; h: number; name: string; grants: readonly string[] }) {
  return <g>
    <rect x={x} y={y} width="262" height={h} fill={paper} />
    <rect x={x} y={y} width="262" height={h} fill={material} fillOpacity=".4" stroke={ink} strokeWidth="2" />
    <Label x={x + 14} y={y + 36} size={27} strong>{name}</Label>
    {grants.map((grant, i) => <Label key={grant} x={x + 14} y={y + 70 + i * 29} size={22}>{grant}</Label>)}
  </g>;
}

function WorkflowJobs() {
  const handoff = "M155 196v62h290v32m-10-12 10 12 10-12";
  return <>
    <g className="explainer-hero__before">
      <JobBox x={24} y={46} h={150} name="Scan job" grants={["contents: read", "exit 2 on findings"]} />
      <JobBox x={314} y={46} h={150} name="Reporting job" grants={["checks: write", "pull-requests: write"]} />
    </g>
    <g className="explainer-hero__change">
      <path d={handoff} fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
      <path d={handoff} fill="none" stroke={accent} strokeWidth="2.5" pathLength={1} data-explainer-trace="" />
    </g>
    <g className="explainer-hero__after">
      <JobBox x={314} y={290} h={150} name="SARIF upload job" grants={["security-events: write"]} />
      <path d="M328 372h150" stroke={ink} strokeWidth="3.5" fill="none" data-explainer-result="" />
      <Label x={24} y={330} size={23}>Runs when the scan</Label>
      <Label x={24} y={359} size={23}>fails, skipped only</Label>
      <Label x={24} y={388} size={23}>when it is cancelled.</Label>
      <Label x={24} y={472} size={25}>The report reaches code scanning either way.</Label>
    </g>
    <g data-explainer-actor="report-artifact" fill="none" strokeLinejoin="round">
      <path d="M516 378h20l12 12v42h-32Zm6 26h20m-20 12h20" stroke={ink} strokeWidth="4.5" />
      <path d="M516 378h20l12 12v42h-32Zm6 26h20m-20 12h20" stroke={accent} strokeWidth="2.5" />
    </g>
  </>;
}

const wslRoute = ["Windows", "WSL2", "Linux Nix", "Linux binary"], nativeRoute = ["Windows", "nix.exe", "cmd.exe", "store path"];
function Route({ steps, top, heading, output = false }: { steps: readonly string[]; top: number; heading: string; output?: boolean }) {
  return <g transform={`translate(0 ${top})`}>
    <Label x={24} y={0} size={30} strong>{heading}</Label>
    {steps.map((step, i) => {
      const x = 24 + i * 140, last = output && i === steps.length - 1;
      return <g key={step} data-explainer-step={step}>
        <rect x={x} y={20} width="132" height="52" fill={paper} />
        <rect x={x} y={20} width="132" height="52" fill={last ? accent : material} fillOpacity={last ? ".43" : ".55"} stroke={ink} strokeWidth="2" />
        <Label x={x + 66} y={54} size={20} center strong>{step}</Label>
      </g>;
    })}
  </g>;
}

function TwoRoutes() {
  const turn = "M300 142v58m-10-12 10 12 10-12";
  return <>
    <g className="explainer-hero__before"><Route steps={wslRoute} top={49} heading="Through WSL2, supported" /></g>
    <g className="explainer-hero__change">
      <path d={turn} fill="none" stroke={ink} strokeWidth="6" strokeLinejoin="round" />
      <path d={turn} fill="none" stroke={accent} strokeWidth="2.5" pathLength={1} data-explainer-trace="" />
    </g>
    <g className="explainer-hero__after">
      <Route steps={nativeRoute} top={246} heading="Native, on master" output />
      <path d="M492 330h36" stroke={ink} strokeWidth="3.5" fill="none" data-explainer-result="" />
      {["no sandbox", "no fixed-output", "no builtin fetch"].map((gap, i) => <g key={gap}>
        <rect x={24 + i * 187} y={360} width="178" height="44" fill="none" stroke={ink} strokeWidth="2" strokeDasharray="5 5" />
        <Label x={113 + i * 187} y={390} size={20} center>{gap}</Label>
      </g>)}
      <Label x={24} y={472} size={25}>It builds on Windows. Nixpkgs needs the rest.</Label>
    </g>
    <g data-explainer-actor="store-output" fill="none">
      <path d="M455 262h-13v60h13m106-60h13v60h-13" stroke={ink} strokeWidth="4.5" />
      <path d="M455 262h-13v60h13m106-60h13v60h-13" stroke={accent} strokeWidth="2.5" />
    </g>
  </>;
}

export function ExplainerEvidenceDrawing({ story }: { story: MotionStory }) {
  switch (story) {
    case "zero-findings": return <ScanReceipts />;
    case "slowest-shard": return <WorkerLanes />;
    case "support-is-a-matrix": return <CompatibilityMatrix />;
    case "where-the-proof-stops": return <ProofBoundary />;
    case "ash-github-actions": return <WorkflowJobs />;
    case "nix-on-windows": return <TwoRoutes />;
    default: return null;
  }
}
