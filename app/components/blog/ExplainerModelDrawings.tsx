import type { MotionStory } from "../../data/article-motion";

const ink = "var(--edition-ink)";
const paper = "var(--edition-paper)";
const stock = "var(--edition-material)";
const accent = "var(--edition-accent)";
// Keep a tint on marked surfaces without placing dark-theme white ink on a pale spot color.
const tintedPaper = "color-mix(in srgb, var(--edition-accent) 24%, var(--edition-paper))";
const face = '"Instrument Sans", Arial, sans-serif';

function Word({ x, y, children, size = 28, weight = 560, align = "start" }: {
  x: number; y: number; children: string; size?: number; weight?: number; align?: "start" | "middle" | "end";
}) {
  return <text x={x} y={y} fontFamily={face} fontSize={size} fontWeight={weight}
    textAnchor={align} fill={ink} stroke="none">{children}</text>;
}

function ModeTicket({ y, executable }: { y: number; executable: boolean }) {
  return <g transform={`translate(33 ${y})`}>
    <path d="M0 0h142l30 30v107H0v-22a8 8 0 0 0 0-16V39a8 8 0 0 0 0-16z"
      fill={executable ? tintedPaper : paper} stroke={ink} strokeWidth="2.5" />
    <path d="M142 0v30h30M17 87h138" fill="none" stroke={ink} strokeWidth="1.5"/>
    <Word x={18} y={69} size={63} weight={650}>{executable ? "+x" : "−x"}</Word>
    <Word x={17} y={122} size={24}>{executable ? "Executable" : "Bit removed"}</Word>
  </g>;
}

function FileMode() {
  return <>
    <g className="explainer-hero__before">
      <Word x={33} y={52}>File mode</Word>
      <ModeTicket y={76} executable />
      <ModeTicket y={270} executable={false} />
      <path d="M38 431v12h161v-12" fill="none" stroke={ink} strokeWidth="2" />
      <Word x={119} y={477} size={25} align="middle">Same bytes</Word>
    </g>
    <g className="explainer-hero__change">
      <path d="M264 76h96l13 13v305l-13 13h-96l-13-13V89z
        M251 128v34h122v-34z" fill={stock} fillRule="evenodd" stroke={ink} strokeWidth="2.5" />
      <path d="M262 91h100m-100 301h100M265 276v105m11-105v105m11-105v105"
        stroke={ink} strokeWidth="2" fill="none" opacity=".55" />
      <path d="M283 191h59l14 14v32l-14 14h-59l-14-14v-32z" fill={paper} stroke={ink} strokeWidth="2"/>
      <Word x={312} y={231} size={36} weight={650} align="middle">+x</Word>
      <path d="M206 145h203" pathLength={1} data-explainer-trace="" fill="none" stroke={ink} strokeWidth="4"/>
      <path d="M206 338h39m-1-15v30" fill="none" stroke={ink} strokeWidth="4"/>
      <g data-explainer-actor="file-through-gate">
        <path d="M392 131h23l12 10v18h-35z" fill={accent} stroke={ink} strokeWidth="2.5"/>
        <path d="M415 131v10h12m-30 8h15" fill="none" stroke={ink} strokeWidth="1.8"/>
      </g>
      <Word x={312} y={52} size={26} align="middle">Required</Word>
    </g>
    <g className="explainer-hero__after">
      <Word x={421} y={52}>Resolver</Word>
      <path d="M438 123h94l16 16v35H438z" fill={tintedPaper} stroke={ink} strokeWidth="2.5"/>
      <path d="m457 149 9 9 19-24m12 11h34m-34 10h23" fill="none" stroke={ink} strokeWidth="3"/>
      <Word x={491} y={212} size={28} align="middle">May load</Word>
      <circle cx="491" cy="337" r="34" fill={paper} stroke={ink} strokeWidth="3" />
      <path d="m477 323 28 28m0-28-28 28" stroke={ink} strokeWidth="5" fill="none" />
      <Word x={491} y={407} size={28} align="middle">Refused</Word>
    </g>
  </>;
}

function LiveRadius() {
  return <>
    <g className="explainer-hero__before">
      <Word x={33} y={51}>Circle radius</Word>
      <circle cx="197" cy="246" r="160" fill={stock} fillOpacity=".46"/>
      <path d="M25 246h346M197 74v348" stroke={ink} strokeWidth="1.5" opacity=".46"/>
      <circle cx="197" cy="246" r="80" fill={paper} stroke={ink} strokeWidth="2.5" strokeDasharray="6 7"/>
      <path d="M197 246V166m-7 0h14" fill="none" stroke={ink} strokeWidth="3"/>
      <circle cx="197" cy="246" r="5.5" fill={ink}/>
      <Word x={209} y={212} size={25}>12</Word>
      <path d="M48 452h34" fill="none" stroke={ink} strokeWidth="2.5" strokeDasharray="5 5"/>
      <Word x={93} y={461} size={24}>Before</Word>
    </g>
    <g className="explainer-hero__change">
      <circle cx="197" cy="246" r="160" fill="none" stroke={ink} strokeWidth="2.5"
        data-explainer-actor="radius-growth" style={{ transformBox: "fill-box", transformOrigin: "center" }}/>
      <path d="M197 246h160m0-10v20" fill="none" stroke={ink} strokeWidth="4" pathLength={1} data-explainer-trace="" />
      <path d="M197 86a160 160 0 0 1 160 160" fill="none" stroke={accent} strokeWidth="10" />
      <path d="M197 86a160 160 0 0 1 160 160" fill="none" stroke={ink} strokeWidth="2"
        pathLength={1} data-explainer-trace="" />
      <Word x={297} y={281} size={31} weight={700}>24</Word>
      <path d="M216 452h34" fill="none" stroke={ink} strokeWidth="3.5" />
      <Word x={261} y={461} size={24}>After</Word>
    </g>
    <g className="explainer-hero__after">
      <path d="M364 246h18v-92h19m-19 92v93h19" fill="none" stroke={ink} strokeWidth="2"/>
      <circle cx="364" cy="246" r="5.5" fill={ink}/>
      <Word x={414} y={128} size={26}>Attribute r</Word>
      <Word x={411} y={201} size={70} weight={600}>24</Word>
      <path d="M414 218h133" stroke={ink} strokeWidth="1.5" />
      <Word x={414} y={313} size={26}>Typed value</Word>
      <Word x={411} y={387} size={70} weight={600}>24</Word>
      <path d="M414 405h133" stroke={ink} strokeWidth="1.5" />
    </g>
  </>;
}

// The selected asset has the same contour and veins on both sides of the boundary.
function Leaf({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={ink} strokeLinejoin="round">
    <path d="M7 75C5 34 37 6 107 5c-5 47-36 84-92 74Z" fill={accent} strokeWidth="2.8"/>
    <path d="M1 86C24 59 53 36 93 15M25 61l3-24m11 10 27-1M52 39l5-19m10 11 19-1"
      fill="none" strokeWidth="2.3"/>
  </g>;
}

function SelectedImage() {
  return <>
    <g className="explainer-hero__before">
      <Word x={34} y={51}>Inspect 3 images</Word>
      <path d="M53 89h208l41 42v324H53z" fill={stock} stroke={ink} strokeWidth="1.5"/>
      <path d="M34 73h217l38 38v329H34z" fill={paper} stroke={ink} strokeWidth="2.5"/>
      <path d="M251 73v38h38M58 89v332" fill="none" stroke={ink} strokeWidth="1.4"/>
      {[112, 155, 199, 242, 286, 329, 373, 416].map(y =>
        <circle key={y} cx="46" cy={y} r="3.2" fill={stock} stroke={ink} strokeWidth="1.1" />)}
      <g stroke={ink}>
        <path d="M73 103h144v87H73z" fill={stock} strokeWidth="1.5"/>
        <circle cx="185" cy="124" r="9" fill={paper} />
        <path d="m75 188 39-48 20 23 20-31 49 56z" fill={paper} strokeWidth="2"/>
        <path d="m114 140 7 16 7 1m26-25 8 21 8-2" fill="none" strokeWidth="1.5"/>
        <rect x="73" y="213" width="187" height="94" fill={stock} strokeWidth="1.5" />
        <Leaf x={116} y={218} scale={.9} />
        <rect x="73" y="331" width="144" height="86" fill={stock} strokeWidth="1.5"/>
        <path d="M74 358q17-18 35 0t35 0 35 0 35 0m-140 18q17-18 35 0t35 0 35 0 35 0m-140 18q17-18 35 0t35 0 35 0 35 0"
          fill="none" strokeWidth="2"/>
      </g>
    </g>
    <g className="explainer-hero__change">
      <path d="M68 235v-28h28m142 0h28v28m0 51v27h-28m-142 0H68v-27"
        fill="none" stroke={ink} strokeWidth="4.5"/>
      <path d="M270 260h75q13 0 13-13v-9q0-13 14-13h27" fill="none"
        stroke={ink} strokeWidth="3.5" pathLength={1} data-explainer-trace=""/>
      <path d="m388 215 12 10-12 10" fill="none" stroke={ink} strokeWidth="3.5"/>
    </g>
    <g className="explainer-hero__after">
      <Word x={491} y={152} size={26} align="middle">Write 1 image</Word>
      <path d="M411 172h158v137H411z" fill={paper} stroke={ink} strokeWidth="2.5"/>
      <path d="M421 182h138v117H421z" fill={stock} stroke={ink} strokeWidth="1.5"/>
      <g data-explainer-actor="selected-image"><Leaf x={430} y={192} scale={1.1}/></g>
      <path d="M411 322v10h158v-10" fill="none" stroke={ink} strokeWidth="2"/>
      <Word x={490} y={371} size={25} align="middle">Selected leaf</Word>
    </g>
  </>;
}

function LoopPreview() {
  return <>
    <g className="explainer-hero__before">
      <Word x={36} y={52}>Template</Word>
      <path d="m36 89 234-15 36 19v324l-36-18-234 15z" fill={paper} stroke={ink} strokeWidth="2.5"/>
      <path d="m270 74 36 19v324l-36-18z" fill={stock} stroke={ink} strokeWidth="1.5"/>
      <path d="m62 92 0 318" fill="none" stroke={ink} strokeDasharray="4 6" strokeWidth="1.5"/>
      {[111, 150, 189, 228, 267, 306, 345, 384].map(y =>
        <circle key={y} cx="49" cy={y} r="4.1" fill={stock} stroke={ink} strokeWidth="1.2"/>)}
      <Word x={80} y={142} size={29} weight={650}>Fn::ForEach</Word>
      <path d="M181 255h-37a36 36 0 0 1 0-72h37a36 36 0 0 1 33 50"
        fill="none" stroke={ink} strokeWidth="7"/>
      <path d="m199 222 13 18 18-14" stroke={ink} strokeWidth="6" fill="none"/>
      <Word x={81} y={313} size={26}>Collection</Word>
      <Word x={80} y={376} size={57} weight={620}>?</Word>
    </g>
    <g className="explainer-hero__after">
      <path d="m306 93 235-16 23 12v323l-23-12-235 17z" fill={paper} stroke={ink} strokeWidth="2.5"/>
      <path d="m541 77 23 12v323l-23-12z" fill={stock} stroke={ink} strokeWidth="1.5"/>
      <Word x={314} y={52}>Change preview</Word>
      <path d="m320 160 207-14v82l-207 14z" fill={tintedPaper} stroke={ink} strokeWidth="1.5" />
      <g data-explainer-actor="loop-in-diff">
        <path d="M336 200h24m-12-12v24" fill="none" stroke={ink} strokeWidth="4"/>
      </g>
      <Word x={369} y={204} size={25} weight={680}>Loop added</Word>
      <Word x={332} y={313} size={26}>Item count</Word>
      <Word x={331} y={376} size={57} weight={620}>?</Word>
    </g>
    <g className="explainer-hero__change">
      <path d="M83 157h110c31 0 42 12 54 25 13 14 29 18 61 18h10"
        fill="none" stroke={ink} strokeWidth="2.5" pathLength={1} data-explainer-trace=""/>
      <path d="M110 356h208" fill="none" stroke={ink} strokeWidth="1.8" strokeDasharray="4 7"/>
      <path d="M99 429v12h249v-12" fill="none" stroke={ink} strokeWidth="1.6"/>
      <Word x={224} y={477} size={25} align="middle">Still unknown</Word>
    </g>
  </>;
}

export function ExplainerModelDrawing({ story }: { story: MotionStory }) {
  switch (story) {
    case "integrity-bound-yarn-pnp-for-bazel": return <FileMode />;
    case "typed-svg-dom": return <LiveRadius />;
    case "aws-labs-mcp": return <SelectedImage />;
    case "cloud-runtime": return <LoopPreview />;
    default: return null;
  }
}
