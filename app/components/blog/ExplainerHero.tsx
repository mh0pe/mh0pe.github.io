import type { ReactNode } from "react";
import type { MotionStory } from "../../data/article-motion";
import { explainerHeroes } from "../../data/explainer-heroes";
import { ExplainerEvidenceDrawing } from "./ExplainerEvidenceDrawings";
import { ExplainerModelDrawing } from "./ExplainerModelDrawings";

const ink = "var(--edition-ink)", paper = "var(--edition-paper)";
const material = "var(--edition-material)", spot = "var(--edition-accent)";

function Label({ x, y, children, size = 25, weight = 580, center = false, code = false }: {
  x: number; y: number; children: ReactNode; size?: number; weight?: number; center?: boolean; code?: boolean;
}) {
  return <text x={x} y={y} fill={ink} stroke="none" textAnchor={center ? "middle" : "start"} fontSize={size} fontWeight={weight}
    fontFamily={code ? 'ui-monospace, Menlo, monospace' : '"Instrument Sans", Arial, sans-serif'}>{children}</text>;
}

function Trace({ d, width = 4 }: { d: string; width?: number }) {
  return <path d={d} fill="none" stroke={ink} strokeWidth={width} strokeLinecap="round" pathLength={1} data-explainer-trace="" />;
}

function Diamond({ x, y, size = 12, actor }: { x: number; y: number; size?: number; actor?: string }) {
  return <path d={`M${x} ${y-size}l${size} ${size}-${size} ${size}-${size}-${size}z`} fill={spot} stroke={ink} strokeWidth={2.6} data-explainer-actor={actor} />;
}

function WorkspaceMap() {
  return <>
    <g className="explainer-hero__before" strokeLinejoin="round">
      {/* Three closed contours belong to three different projects. Only one owns the marked file. */}
      <path d="M19 59 116 20 244 31 259 95 251 133 270 179 247 223 197 247 111 218 65 241 24 208 34 158 17 124Z" fill={material} stroke={ink} strokeWidth={3} />
      <path d="M38 71 124 39 226 49 241 91 239 132 250 180 232 207 192 225 115 198 68 220 43 202" fill="none" stroke={ink} strokeOpacity=".45" strokeWidth={2} />
      <path d="M260 33 374 20 451 35 551 24 580 64 552 115 565 151 494 178 386 158 290 178 258 132 280 98Z" fill={paper} stroke={ink} strokeWidth={3} />
      <path d="M282 55 379 39 452 55 542 43 557 67 536 111 545 140 490 158 389 139 300 155" fill="none" stroke={ink} strokeOpacity=".45" strokeWidth={2} />
      <path d="M288 197 386 176 492 197 564 170 583 219 553 255 571 291 481 317 423 296 332 303 267 263 282 237Z" fill={material} stroke={ink} strokeWidth={3} />
      <path d="M303 213 385 195 494 216 551 195 563 215 533 255 545 279 483 297 423 276 338 283 289 255" fill="none" stroke={ink} strokeOpacity=".45" strokeWidth={2} />
      <Label x={48} y={101} size={29}>Application</Label><Label x={423} y={103} center size={29}>Service</Label>
      <Label x={422} y={258} center>Infrastructure</Label>
      <Diamond x={85} y={141} /><Label x={103} y={149} size={21} code>src/api.py</Label>
    </g>
    <g className="explainer-hero__change">
      <Trace d="M85 159V269Q85 286 103 286H173Q191 286 191 306V354" />
      <path d="m179 344 12 13 12-13" fill="none" stroke={ink} strokeWidth={4} />
    </g>
    <g className="explainer-hero__after" strokeLinejoin="round">
      <path d="M28 369 54 344h76l24 25h374l44 39v75H28Z" fill={paper} stroke={ink} strokeWidth={3} />
      <path d="M528 370v38h43M29 420h541" fill="none" stroke={ink} strokeWidth={2} />
      <Label x={57} y={401} size={27}>Combined report</Label>
      <g data-explainer-result=""><Diamond x={62} y={452} size={15} actor="finding-address" /></g>
      <Label x={93} y={461} size={28}>Application</Label><Label x={267} y={461} size={27} code>src/api.py</Label>
    </g>
  </>;
}

function Wrapper({ kind, actor }: { kind: number; actor?: string }) {
  return <>
    <path d={kind === 0 ? "M-20-30H5L21-14V30H-20Z" : kind === 1 ? "M-26-19H-8L-2-28H25V27H-26Z" : "M-21-21H-10V-28C-10-38 4-38 4-28V-21H21V-5H26C36-5 36 9 26 9H21V25H-21Z"}
      fill={kind === 1 ? material : paper} stroke={ink} strokeWidth={2.6} strokeLinejoin="round" />
    {kind === 0 && <path d="M5-29v15h15" fill="none" stroke={ink} strokeWidth={2.3} />}
    <Diamond x={0} y={3} size={9} actor={actor} />
  </>;
}

function FifteenWrappers() {
  const wrappers = Array.from({ length: 15 }, (_, i) => {
    const a = (i / 15 - .25) * Math.PI * 2;
    return { x: 300 + 241 * Math.cos(a), y: 221 + 168 * Math.sin(a), a, kind: i % 3 };
  });
  return <>
    <g className="explainer-hero__change">
      {wrappers.map(({ x, y, a }, i) => <Trace key={i} d={`M${300 + Math.cos(a) * 66} ${221 + Math.sin(a) * 53}L${x} ${y}`} width={2.5} />)}
    </g>
    <g className="explainer-hero__before">
      <path d="M300 140 380 221 300 302 220 221Z" fill={material} stroke={ink} strokeWidth={3.5} />
      <path d="M300 156 363 221 300 286 237 221Z" fill={paper} stroke={ink} strokeWidth={2} />
      <Diamond x={300} y={221} size={37} />
      <rect x={196} y={309} width={208} height={38} fill={paper} />
      <Label x={300} y={336} center size={26}>One definition</Label>
    </g>
    <g className="explainer-hero__after">
      {wrappers.map(({ x, y, kind }, i) => <g key={i} transform={`translate(${x} ${y})`}><Wrapper kind={kind} actor={i === 0 ? "native-wrapper" : undefined} /></g>)}
      <path d="M21 434h558" stroke={ink} strokeWidth={1.5} />
      {([['Rules file', 0, 49], ['Directory', 1, 243], ['Plugin', 2, 447]] as const).map(([name, kind, x]) => <g key={name}>
        <g transform={`translate(${x} 463) scale(.57)`}><Wrapper kind={kind} /></g><Label x={x+24} y={473} size={25}>{name}</Label>
      </g>)}
    </g>
  </>;
}

function Database({ cy, name, refreshed = false }: { cy: number; name: string; refreshed?: boolean }) {
  return <g transform={`translate(421 ${cy})`}>
    <path d="M-98-33C-98-65 98-65 98-33V26C98 58-98 58-98 26Z" fill={material} stroke={ink} strokeWidth={3} />
    <ellipse cx={0} cy={-33} rx={98} ry={21} fill={paper} stroke={ink} strokeWidth={2.5} />
    <path d="M-56-33c0-7 112-7 112 0s-112 7-112 0Z" fill={refreshed ? spot : material} stroke={ink} strokeWidth={2}
      data-explainer-actor={refreshed ? "database-refresh" : undefined} />
    <path d="M-98 9c0 32 196 32 196 0" fill="none" stroke={ink} strokeWidth={2} />
    <Label x={0} y={14} center size={26}>{name}</Label>
  </g>;
}

function FixedToolchain() {
  return <>
    <g className="explainer-hero__before">
      <Label x={151} y={44} center size={27}>Scanner</Label><Label x={418} y={44} center size={27}>Vulnerability data</Label>
      <path d="M147 107H421M147 368H421" fill="none" stroke={ink} strokeWidth={3} />
      <path d="M107 83q40-28 80 0v297q-40 28-80 0Z" fill={material} stroke={ink} strokeWidth={3} />
      <path d="M133 89v280m27-280v280" stroke={ink} strokeWidth={2} strokeOpacity=".45" />
      {[108,368].map(y => <g key={y}><circle cx={147} cy={y} r={19} fill={paper} stroke={ink} strokeWidth={3} /><path d={`M137 ${y+9}l20-18`} stroke={ink} strokeWidth={4} /></g>)}
      <path d="M118 217v-22a29 29 0 0 1 58 0v22" fill="none" stroke={ink} strokeWidth={8} />
      <path d="M79 211h136v79H79Z" fill={paper} stroke={ink} strokeWidth={3} /><Label x={147} y={245} center size={25}>Pinned</Label><Label x={147} y={275} center size={25}>by hash</Label>
      <Database cy={119} name="Earlier" />
    </g>
    <g className="explainer-hero__change">
      <Trace d="M421 180V283" /><path d="m407 272 14 15 14-15" fill="none" stroke={ink} strokeWidth={4} />
      <Label x={492} y={243} size={23}>Refresh</Label>
    </g>
    <g className="explainer-hero__after">
      <Database cy={357} name="Refreshed" refreshed />
      <path data-explainer-result="" d="M82 420v17h438v-17" fill="none" stroke={ink} strokeWidth={2.5} />
      <Label x={300} y={477} center size={27}>Same tools. Result can change.</Label>
    </g>
  </>;
}

function FindingInMargin() {
  return <>
    <g className="explainer-hero__before" strokeLinejoin="round">
      <path d="M26 20h321l42 41v264H26Z" fill={paper} stroke={ink} strokeWidth={3} />
      <path d="M346 21v41h42M27 78h360M98 79v246" fill="none" stroke={ink} strokeWidth={2} />
      <Label x={48} y={60} size={28} code>src/api.py</Label>
      <path d="M28 175h359v50H28Z" fill={material} /><path d="M98 176v49" stroke={ink} strokeWidth={2} />
      {[40,41,42,43,44].map((n, i) => <g key={n}>
        <Label x={50} y={115+i*44} size={24} code weight={n === 42 ? 720 : 450}>{n}</Label>
        <path d={`M${n === 42 ? 147 : 119} ${107+i*44}h${[131,96,165,140,85][i]}`} stroke={ink} strokeWidth={n === 42 ? 6 : 3} strokeOpacity={n === 42 ? 1 : .55} />
      </g>)}
      <path d="M146 207l8 4 8-4 8 4 8-4 8 4 8-4 8 4 8-4 8 4 8-4 8 4" fill="none" stroke={ink} strokeWidth={2} />
      <path d="M224 371h308l40 38v69H224l-39-53Z" fill={material} stroke={ink} strokeWidth={3} />
      <Label x={247} y={410} size={25}>SARIF finding</Label><Label x={247} y={451} size={27} code>src/api.py:42</Label>
      <Diamond x={215} y={425} size={9} />
    </g>
    <g className="explainer-hero__change">
      <Trace d="M497 371v-89c0-47-32-87-81-87h-66" /><path d="m361 182-14 13 14 13" fill="none" stroke={ink} strokeWidth={4} />
      <Label x={410} y={133} size={25}>Locate</Label><Label x={410} y={162} size={25}>the line</Label>
    </g>
    <g className="explainer-hero__after"><g data-explainer-result=""><Diamond x={121} y={195} size={13} actor="line-finding" /></g></g>
  </>;
}

function HandoffFold() {
  return <>
    <g className="explainer-hero__before">
      <Label x={38} y={56} size={27}>Earlier session</Label><Label x={345} y={56} size={27}>Next session</Label>
      <path d="M300 18v465" stroke={ink} strokeWidth={2} strokeDasharray="7 8" />
      <path d="M36 127 225 101 265 133 323 110 564 132V420L323 395 265 422 225 390 36 430Z" fill={paper} stroke={ink} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="m225 101 40 32v289l-40-32Z" fill={material} stroke={ink} strokeWidth={2} />
      <path d="m265 133 58-23v285l-58 27Z" fill={spot} fillOpacity=".65" stroke={ink} strokeWidth={2} />
      <path d="m36 226 189-29 40 30 58-23 241 21m-528 105 189-35 40 31 58-24 241 22" fill="none" stroke={ink} strokeWidth={2.5} />
      <Label x={59} y={182} size={29}>Decision</Label><Label x={59} y={283} size={29}>Reason</Label><Label x={59} y={382} size={29}>Next step</Label>
    </g>
    <g className="explainer-hero__change">
      <Trace d="M84 465c74 13 125-26 179-22 59 4 123 39 210 8" /><path d="m456 446 21 3-10 18" fill="none" stroke={ink} strokeWidth={4} />
    </g>
    <g className="explainer-hero__after">
      <Label x={344} y={168} size={26}>Keep the</Label><Label x={344} y={198} size={26}>fallback</Label>
      <Label x={344} y={262} size={26}>Older inputs</Label><Label x={344} y={293} size={26}>still exist</Label>
      <Label x={344} y={362} size={26}>Check an</Label><Label x={344} y={391} size={26}>older input</Label>
      <g data-explainer-actor="handoff-decision" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g transform="translate(0 -113)">
          <path d="m529 191-11 45c-6 22 21 29 26 7l14-55c5-17-16-23-20-7l-12 49c-2 7 6 10 8 3l10-41" stroke={paper} strokeWidth={10} />
          <path d="m529 191-11 45c-6 22 21 29 26 7l14-55c5-17-16-23-20-7l-12 49c-2 7 6 10 8 3l10-41" stroke={ink} strokeWidth={4} />
        </g>
      </g>
      <path data-explainer-result="" d="M532 339v55h-18" fill="none" stroke={ink} strokeWidth={3} />
    </g>
  </>;
}

function HeroDrawing({ story }: { story: MotionStory }) {
  switch (story) {
    case "workspace-security": return <WorkspaceMap />;
    case "one-definition-many-agent-tools": return <FifteenWrappers />;
    case "reproducible-security-checks": return <FixedToolchain />;
    case "security-feedback-where-you-work": return <FindingInMargin />;
    case "handoffs-that-carry-the-work": return <HandoffFold />;
    case "integrity-bound-yarn-pnp-for-bazel": case "typed-svg-dom": case "aws-labs-mcp": case "cloud-runtime": return <ExplainerModelDrawing story={story} />;
    case "zero-findings": case "slowest-shard": case "support-is-a-matrix": case "where-the-proof-stops":
    case "ash-github-actions": case "nix-on-windows": return <ExplainerEvidenceDrawing story={story} />;
  }
}

export function ExplainerHero({ story }: { story: MotionStory }) {
  const copy = explainerHeroes[story], base = `explainer-${story}`;
  return <figure className="explainer-hero" data-explainer-hero={story}>
    <svg xmlns="http://www.w3.org/2000/svg" className="explainer-hero__diagram" role="img" aria-labelledby={`${base}-title ${base}-desc`}
      width={600} height={500} viewBox="0 0 600 500" style={{ display: "block", width: "100%", height: "auto" }}>
      <title id={`${base}-title`}>{copy.title}</title><desc id={`${base}-desc`}>{copy.alt}</desc>
      <HeroDrawing story={story} />
    </svg>
    <figcaption className="explainer-hero__caption"><strong className="explainer-hero__title">{copy.title}</strong><span className="explainer-hero__description">{copy.description}</span></figcaption>
  </figure>;
}
