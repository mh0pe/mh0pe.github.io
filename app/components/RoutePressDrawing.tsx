import { useId, type ReactNode } from "react";

// Intaglio plates, not screenshots: line weight, cut-paper silhouettes and one
// spot ink carry the drawing at both folio and thumbnail sizes.
const ink = "var(--press-ink, #292722)";
const stock = "var(--press-paper, #f6efdc)";
const spot = "var(--press-accent, #aa412d)";
const metal = "var(--press-material, #bbaa87)";
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);
type Marks = { hatch: string; shade: string; dot: string };
type Plate = { far: ReactNode; near: ReactNode };
type Engraver = (p: number, marks: Marks) => Plate;
const striate = (count: number, mark: (i: number) => string) => seq(count).map(mark).join(" ");
const clamp = (x: number) => Math.min(1, Math.max(0, x));
function travel(phase: number, delay = 0) {
  const t = clamp((phase - delay) / (1 - delay));
  return t * t * (3 - 2 * t);
}

function Rivet({ x, y, r = 5 }: { x: number; y: number; r?: number }) {
  return <g transform={`translate(${x} ${y})`}><circle r={r} fill={metal} /><path d={`M${-r * .5} ${r * .5}l${r} ${-r}`} /></g>;
}
function Gauge({ x, y, width = 220 }: { x: number; y: number; width?: number }) {
  return <path transform={`translate(${x} ${y})`} d={`M0 0h${width} ` + striate(Math.floor(width / 8) + 1, i => `M${i * 8} 0v${i % 5 === 0 ? 13 : i % 2 === 0 ? 8 : 4}`)} strokeWidth="1" />;
}
function Guilloche({ x, y, r, fill, turns = 16 }: { x: number; y: number; r: number; fill: string; turns?: number }) {
  const points = seq(192).map(i => {
    const a = i * Math.PI / 96, l = r * (1 + .10 * Math.cos(a * turns));
    return `${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l).toFixed(1)}`;
  }).join(" ");
  return <g transform={`translate(${x} ${y})`}><polygon points={points} fill={fill} />
    <circle r={r * .82} /><circle r={r * .74} strokeWidth=".9" /></g>;
}
function Rules({ x, y, width, rows = 7, gap = 7 }: { x: number; y: number; width: number; rows?: number; gap?: number }) {
  return <path transform={`translate(${x} ${y})`} d={striate(rows, i => `M0 ${gap * i}h${width * [1, .88, .97, .64][i % 4]}`)} strokeWidth="1.55" />;
}

// Collation: a missing impression stays visible between two complete signatures.
const home: Engraver = (p, m) => ({
  far: <><path d="M-20 176 211 83 422 137 182 237Z" fill={m.hatch} />
    {[3, 2, 1, 0].map(i => <g key={i} transform={`translate(${i * -8} ${i * 7})`}>
      <path d="m-32 136 258-96 196 57-254 112z" fill={stock} /><path d="m16 135 203-75 140 38-195 83z" strokeWidth="1"/>
      <path d="m56 132 143-52m-126 60 154-57m-127 58 83-31" /></g>)}
    <path d="m598 147 318-86v77l-312 85z" fill={m.hatch} /><Gauge x={669} y={184} width={210} /></>,
  near: <g data-press-actor="tool" transform={`rotate(${-4 + 7 * p} 495 127) translate(${14 * p} ${-9 * p})`}>
    <path d="m230 118 358-102 166 54-361 121z" fill={stock} />
    <path d="m246 122 148 60 340-110M276 111l283-83" strokeWidth="1" />
    <g transform="matrix(.98,-.29,.72,.42,303,113)">
      {[0,1,2].map(i => <g key={i} transform={`translate(${i * 92} 0)`}>
        <path d="M0-24h70v70H0Z" fill={i === 1 ? stock : m.shade} stroke={i === 1 ? spot : ink} strokeDasharray={i === 1 ? "7 5" : undefined} />
        {i !== 1 && <path d="M18 8 30 23 57-9" stroke={stock} strokeWidth="6" />}</g>)}</g>
    <path d="m460 161 7-20 15 11z" fill={spot} stroke={spot} /></g>,
});

// Four tools occupy one long compositing drawer, each with its own silhouette.
const work: Engraver = (p, m) => ({
  far: <><path d="m-25 124 755-108 205 70-752 141z" fill={metal} /><path d="m-25 124 208 103 752-141v17L181 247-25 142z" fill={m.shade} />
    <path d="m18 124 711-99 163 58-702 130z" fill={m.hatch} />
    {[188,359,530].map(x => <path key={x} d={`m${x} ${122 - x * .126} 145 61`} strokeWidth="5" />)}</>,
  near: <><g transform="translate(80 130) rotate(-8)"><path d="m0 0 74-23 50 7-75 23z" fill={m.shade} /><path d={striate(10, i => `M${i * 7 + 51} ${6 - i * 2.2}l11 11`)} /></g>
    <g transform="translate(308 115) rotate(-15)"><path d="m0-5 77-9 20 10-20 10L0 7z" fill={stock}/><path d="m14 2 64-7" /></g>
    <g data-press-actor="tool" transform={`translate(479 ${94 - 19 * p}) rotate(${-13 - 8 * p})`}><path d="M-10 2 11-8l7-23 18 2-6 21 66-2 13 8-14 8-68 2-16 15-14-7 12-12z" fill={spot}/><path d="m40 1 47-1" stroke={stock}/></g>
    <g transform="translate(667 73) rotate(-10)"><path d="M-4 3 21-17l57 3 12 13-20 15-58 1z" fill={stock} /><ellipse cx="28" rx="10" ry="6"/><ellipse cx="63" rx="10" ry="6"/><path d="m18 0 53-1"/></g>
  </>,
});

// A folded broadsheet grows directly from the printer's gutter.
const blog: Engraver = (p, m) => ({
  far: <><path d="m-45 148 326-108 169 28 147-37 318 91-378 113-105-29-132 22z" fill={m.shade} />
    <path d="m-37 135 329-102 161 28 145-38 332 87-387 120-103-29-137 22z" fill={metal} /></>,
  near: <g transform={`rotate(${-2 + 2 * p} 451 143)`}><path d="M-40 115 274 27q100-18 179 34 41-26 122-44l352 85-376 119q-64-17-111-33-52 26-134 24z" fill={stock} />
    <path d={`M452 61Q${449 - 23 * p} 127 440 188`} strokeWidth="4"/><path d="m11 115 274-78 119 29-277 90z" fill={m.hatch}/>
    <g transform="matrix(1,-.30,1,.30,89,150)"><Rules x={0} y={10} width={133}/><Rules x={145} y={10} width={106}/></g>
    <g transform="matrix(1,-.30,1,.30,490,109)"><path d="M-5-10h165v13H-5Z" fill={ink}/><path d="M0 17h73v71H0Z" fill={spot}/><path d="m0 76 28-48 16 33 17-14 12 29" stroke={stock} strokeWidth="3" /><Rules x={91} y={19} width={81} rows={10}/><Rules x={0} y={112} width={174} rows={4}/></g>
    <path data-press-actor="tool" d={`M${744-24*p} ${160+8*p}l${-24-13*p} ${-19-8*p}q${33+15*p} 7 ${83+24*p} ${-1-3*p}z`} fill={m.hatch}/></g>,
});

// Scanner comb: distinct input traces enter a single, physically curled report.
const ash: Engraver = (p, m) => ({
  far: <>{seq(6).map(i => <g key={i}><path d={`M-10 ${24 + i * 32}H${112+i*18}l${53+i*3} ${38-i*7}H553`} strokeWidth={i === 3 ? 3 : 1.3} strokeDasharray={i === 3 ? "8 5" : undefined}/>
    <circle cx={110 + i * 18} cy={24 + i * 32} r="3.5" fill={stock}/></g>)}
    <path d="M600 158q17 27 69 26l259-7v14l-256 26q-63 2-72-59z" fill={m.hatch}/></>,
  near: <><g data-press-actor="tool" transform={`translate(${-24 * p} 0)`}><path d="M374 20h90l-19 21v143l-14 13V43h-57z" fill={m.shade}/>
    {seq(7).map(i => <path key={i} d={`M374 ${38+i*19}h61v7h-61l-9-3z`} fill={i === 3 ? spot : metal}/>)}</g>
    <path d="M469 42q12-22 34-20h211q-21 11-24 38l-18 111q-4 25-27 28H429q19-11 21-27z" fill={stock}/>
    <path d="M504 22q21 5 18 22h-54m180 153q-15-6-16-23h42" fill={m.hatch}/>
    <g transform="matrix(1,0,-.16,1,486,62)"><path d="M0 0h151" strokeWidth="5"/>{seq(5).map(i=><g key={i} transform={`translate(0 ${17+i*18})`}><path d="M0 0h10m9 0h84" strokeDasharray={i===2 ? "4 3" : undefined} stroke={i===2 ? spot : ink}/><circle cx="139" r="4" fill={i===2 ? stock : ink}/></g>)}</g></>,
});

// Rules are cut into a die, not inferred from the envelope around the output.
const guard: Engraver = (p, m) => ({
  far: <><path d="M-18 164h189l46-47h140m-375 61h194l47-48h134m-375 62h200l47-48h128" />
    <path d="M265-15h337l-24 20H291zM287 6h42v148h-42zm250 0h42v147h-42z" fill={m.shade} />
    <path d="M242 187h370l24 16-411 7z" fill={m.hatch}/><path d="M601 163h314m-302 11h301" /></>,
  near: <><path d="M244 173h376l-15 17H228z" fill={metal}/>
    <g data-press-actor="tool" transform={`translate(0 ${25 * p})`}><path d="M401-6h61v59h-61z" fill={m.hatch}/><path d="M351 50h158l17 16-17 34-33 1-13 16h-33l-11-16h-54l-20-21z" fill={metal}/><path d="M350 66h169m-159 12h149"/><Rivet x={372} y={62}/><Rivet x={494} y={62}/></g>
    <path d="m273 164 82-22h251l-23 22z" fill={stock}/><path d="M386 163h40l13-12h24l13 12h43" stroke={spot} strokeWidth="4"/>
    <g transform="translate(685 116)"><path d="M0 24h47L61 1h24l15 23h70" strokeWidth="4"/><path d="M0 33h44m65 0h60" strokeWidth="1"/></g></>,
});

const nix: Engraver = (p,m) => ({
  far: <><path d="M-20 178 295 136l161 32 254-66 209 41v64L0 242z" fill={m.hatch}/>
    <path d="m0 209 253-46 170 32 263-67 230 31m-904 64 239-46 169 32 266-68 213 29"/>
    <path d="m552 158 1-95 90-35 96 29v90l-21 5V72l-75-22-68 26v77z" fill={metal}/><path d="m560 69 82-31 86 25" /></>,
  near: <><path d="m134 198 17-145 167-55 174 51-12 125-46 12 10-113-124-35-123 41-13 111z" fill={stock}/>
    <path d="M151 53l39 26m-38-25 171-45 157 45-36 19M319 38l4-29m157 45-11 124" /><path d="m134 198 17-145 39 26-15 111z" fill={m.shade}/>
    <g data-press-actor="tool" transform={`translate(${24*p} ${-6*p})`}><path d="m250 176 9-83 73-26 84 24-7 77-25 6 5-66-57-17-50 18-7 60z" fill={spot}/>
    <path d="m259 93 23 16m50-42v24m84 0-27 17" stroke={stock} /></g>
    <path d="m63 211 303-80 82 26 185-57 251 48" strokeWidth="2.5" strokeDasharray="3 9" /></>,
});

function Reel({x,y,r,angle,m}:{x:number;y:number;r:number;angle:number;m:Marks}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}><circle r={r} fill={m.shade}/><circle r={r-5} fill={stock}/>
    {seq(5).map(i=><g key={i} transform={`rotate(${i*72})`}><path d={`M-7 ${-r*.34}Q${-r*.49} ${-r*.46} -12 ${-r*.78}Q4 ${-r*.91} 13 ${-r*.73}Q20 ${-r*.46} 5 ${-r*.34}Z`} fill={m.hatch}/></g>)}<circle r={r*.18} fill={metal}/><circle r={r*.07} fill={ink}/></g>;
}
const agent: Engraver = (p,m) => ({
  far: <><path d="M-10 201h921m-921 6h921" /><Reel x={109} y={111} r={91} angle={-25*p} m={m}/><Reel x={795} y={91} r={74} angle={33*p} m={m}/>
    <path d="M241 198v-48l22-22h42l23 22v48zm361 0v-75l18-19h25l16 19v75z" fill={m.shade}/></>,
  near: <><path d="M89 30C212 3 201 170 316 156S529 57 641 101s84 79 174 60l3-21c-87 15-77-25-174-60S419 121 316 136 215-13 87 8z" fill={metal}/>
    <path d="M90 19C216-7 204 159 316 146S528 47 642 91s86 76 174 59" stroke={stock} strokeWidth="7" strokeDasharray="3 10" strokeDashoffset={-36*p} />
    <g data-press-actor="tool" transform={`translate(${18*p} ${-7*p}) rotate(-18 461 108)`}><path d="M434 90h53v24h-53z" fill={spot}/><path d="M443 96v11m9-11v11m12-11v11m12-11v11" stroke={stock}/></g></>,
});

// Woven experience: explicit over/under crossings rather than an abstract chart.
const about: Engraver = (p,m) => ({
  far: <><path d="M-20 30h170l73 34 420 5 107-31 170 9v17l-171-5-107 31-425-5-72-35H-20z" fill={m.hatch}/>
    {seq(5).map(i=><path key={i} d={`M-15 ${95+i*21}C158 ${105+i*19} 175 ${48+i*8} 322 ${75+i*16}S556 ${159+i*12} 694 ${103+i*19} 800 ${87+i*19} 917 ${105+i*20}`} strokeWidth="2"/>)}</>,
  near: <><path d="M53 218 273 5l30 3L85 219zm189 4L461 5l28 3-213 213zm198 0L656 7l30 1-214 213zm197 0L849 11l31-1-211 211z" fill={m.shade}/>
    <g data-press-actor="tool" transform={`translate(${11*p} ${-3*p})`}><path d="M-20 172c124 11 175-63 296-66s174 68 302 55 170-95 343-70v16c-171-24-220 60-342 71s-187-58-304-54-172 77-295 66z" fill={spot}/>
    <path d="M-19 181c126 9 177-65 293-66s180 66 304 55 172-96 343-71" stroke={stock} strokeWidth="1.1" /></g>
    <path d="m138 136 39-38 30 2-40 40zm359 16 29-30 31 1-31 31zm194-12 45-45 30 1-47 46z" fill={m.shade}/></>,
});

const credentials: Engraver = (p,m) => ({
  far: <><path d="m-20 142 481-77 330 60-440 105z" fill={stock}/><path d="m-10 156 470-77 280 47-398 89z" strokeWidth="1"/>
    <g transform="matrix(1,-.16,1,.23,94,150)"><Rules x={0} y={0} width={210} rows={8} gap={12}/></g>
    <path d="m622 188 88-66 210-7v29l-211 13-57 46z" fill={m.hatch}/></>,
  near: <><path d="m488 160 5 54 22-12 13 10 8-63m10-6 18 55 13-15 21 4-26-53" fill={spot} />
    <g transform="translate(535 145) scale(1 .56)"><Guilloche x={0} y={0} r={57} fill={metal}/><path d="m-20 0 13 13 25-29" strokeWidth="4"/></g>
    <g data-press-actor="tool" transform={`translate(0 ${13*p}) rotate(${-9+7*p} 521 116)`}><path d="M509 12q-19-8-13-28h52q7 19-11 29l-1 47h-26z" fill={m.shade}/>
    <path d="M507 44h35q2 27 24 36l25 9v13H458V90l27-10q20-8 22-36z" fill={metal}/><path d="M458 100q65 20 133 0v8q-62 25-133 0z" fill={m.shade}/><path d="M464 91q63 18 120 0" /></g></>,
});

const proof: Engraver = (p,m) => ({
  far: <><path d="m-25 82 252-60 684 82v83l-488 55z" fill={stock}/><path d="m-19 97 245-58 657 81" />
    <g transform="matrix(1,.11,-.59,.6,143,69)"><Rules x={0} y={0} width={340} rows={10} gap={12}/><Rules x={390} y={0} width={180} rows={7} gap={13}/></g></>,
  near: <g data-press-actor="tool" transform={`translate(${43*p} ${-5*p})`}><path d="m568 118 220 64q21 6 16 19-4 14-29 9l-223-66z" fill={m.shade} /><path d="m581 124 210 68" stroke={stock} />
    <g transform="rotate(9 470 104)"><ellipse cx="472" cy="109" rx="109" ry="76" fill={m.shade}/><ellipse cx="467" cy="99" rx="108" ry="75" fill={metal}/><ellipse cx="467" cy="99" rx="96" ry="64" fill={stock}/>
    <path d="M395 76h134m-148 20h105m-99 20h140m-116 18h83" strokeWidth="3.1"/><path d="M407 105h78" stroke={spot} strokeWidth="4"/><path d="M384 83q13-36 52-40m-45 43q11-25 31-34" strokeWidth="1"/></g></g>,
});

const caps: Engraver = (p,m) => ({
  far: <><path d="M-20 173 308 91l170 41 188-43 255 52v72H-20z" fill={m.hatch}/>
    <path d="m66 177 636-118" strokeDasharray="4 8" /><Gauge x={625} y={190} width={244}/></>,
  near: <><g data-press-actor="tool" transform={`translate(${21*p} ${-4*p})`}><path d="m-16 138 231-48 40 12 48-10 73 22-78 19-40-11-35 8-1 15-237 61z" fill={metal}/><path d="M-16 138l94 29 222-54m-222 54v17m145-54 34-8" /><path d="m-15 190 235-56v12l-235 61z" fill={m.shade}/></g>
    <g transform={`translate(${-23*p} ${6*p})`}><path d="m426 94 88-23 47 10 60-14 34 9 127-27 111 30-173 48-40-9-53 14-51-12-61 17z" fill={stock}/>
    <path d="m426 94 89 43v24l-89-42zm89 43 61-17 51 12 53-14 40 9 173-48v24l-174 49-39-10-53 14-51-12-61 17z" fill={m.shade}/></g>
    <path d="m328 112 61-16 42 12-64 17z" fill={spot} /><path d="m344 112 40-10" stroke={stock} /></>,
});

// The compass leg is rigid; its pencil, arc and shadow share the same pivot.
const method: Engraver = (p,m) => {
  const angle = -.35 + .54*p, x = 329 + 236*Math.cos(angle), y = 160 + 87*Math.sin(angle);
  return {
    far: <><path d="m-28 144 246-110 714 60v115L274 240z" fill={stock}/>
      <g transform="translate(329 160) scale(1 .37)"><circle r="234" stroke={metal} strokeWidth="3"/><circle r="170" stroke={metal} strokeDasharray="9 9"/>
      <path d="M-320 0h734m-414-279v407" stroke={metal}/></g>
      <Gauge x={53} y={193} width={151}/>
      <path data-press-actor="trace" pathLength={1} d={`M328 73A236 87 0 0 1 ${x} ${y}`} stroke={spot} strokeWidth="3"/></>,
    near: <><path d="m321 156 43 16 92-22 103-5" strokeWidth="5" stroke={metal}/>
      <path d="m326 163 10-28 88-122 14 7-86 124z" fill={m.shade}/>
      <path d={`M430 15L${x+7} ${y-19}l-11 6L420 25z`} fill={metal}/>
      <path d={`M${x-8} ${y-27}l13-6 10 22-11 9z`} fill={m.hatch}/><path d={`M${x+2} ${y-13}l8-3-4 17z`} fill={ink}/>
      <path d="m392 73 72 4-2 8-76-2z" fill={stock}/><circle cx="427" cy="18" r="18" fill={metal}/><Rivet x={427} y={18} r={8}/>
      <path d="m422 0-3-13 12-5 5 19" fill={m.shade}/><path d="M315 160h27m-13-7v14" stroke={spot}/></>,
  };
};

function Pan({x,y,weight,m}:{x:number;y:number;weight:boolean;m:Marks}) {
  return <g transform={`translate(${x} ${y})`}><path d="M0 0-74 74M0 0l70 74M0 0v73" strokeWidth="1.5"/>
    {weight ? <g data-press-actor="tool"><path d="M-15 70-8 41q-7-6-2-12t11-3q11 4 5 13l17 30z" fill={m.shade}/><circle cy="32" r="3" fill={stock}/></g>
    : <><path d="m-34 66 46-13 29 8-47 15z" fill={stock}/><path d="m-29 62 42-13 20 6-43 13z" fill={stock}/></>}
    <path d="M-80 74q77 41 158 0z" fill={weight ? metal : m.hatch}/><path d="M-80 74h158" strokeWidth="3"/></g>;
}
const decisions: Engraver = (p,m) => {
  const a = (-4+8*p)*Math.PI/180;
  return { far: <><path d="M-12 177q178-34 367-1t559-4v53H-12z" fill={m.hatch}/><path d="M68 202h201m398-11h193" />
      <path d="M381 197q28-13 33-39l18-89h28l13 97q7 17 35 26l24 10H363z" fill={metal}/><path d="M382 193h121m-58-109-9 89" /></>,
    near: <><g transform={`rotate(${-4 + 8*p} 445 69)`}><path d="M169 62q127-12 257-1l19-13 19 13q127-14 257-1l-1 10q-144-5-249 5l-26 17-25-16q-137-10-251-3z" fill={m.shade}/></g>
      <Pan x={445-269*Math.cos(a)} y={69-269*Math.sin(a)} weight={false} m={m}/><Pan x={445+268*Math.cos(a)} y={69+268*Math.sin(a)} weight m={m}/>
      <circle cx="445" cy="69" r="11" fill={spot}/><circle cx="445" cy="69" r="4" fill={stock}/></> };
};

const stars = [[-360,30],[-310,-13],[-256,45],[-210,-37],[-133,-9],[-98,49],[-46,-31],[18,5],[55,-46],[105,27],[161,-16],[218,40],[266,-34],[320,12],[379,-7]];
const models: Engraver = (p,m) => ({
  far: <><g transform="translate(450 118) rotate(-7)"><ellipse rx="382" ry="103" fill={m.dot}/><ellipse rx="382" ry="72" strokeWidth=".8"/><ellipse rx="299" ry="103" strokeWidth=".8"/>
    <ellipse rx="147" ry="103" strokeWidth=".8"/><path d="M-381 0h762m-384-104v206" strokeWidth="1"/>
    <path d="m-310-13 54 58 123-54 151 14 143-21 159 28" strokeDasharray="7 6"/>
    {stars.map(([x,y],i)=><circle key={x} cx={x} cy={y} r={i%3===0 ? 5 : 3} fill={stock}/>)}</g></>,
  near: <g data-press-actor="tool" transform={`translate(${453-3*p} ${115+3*p}) rotate(${-16+9*p})`}>
    <ellipse rx="286" ry="106" strokeWidth="4"/><ellipse rx="279" ry="100" strokeWidth="1"/>
    {seq(36).map(i=>{const a=i*Math.PI/18; return <path key={i} d={`M${Math.cos(a)*278} ${Math.sin(a)*100}l${-Math.cos(a)*(i%3===0?12:6)} ${-Math.sin(a)*(i%3===0?10:4)}`} strokeWidth="1.15"/>;})}
    <path d="m-210-37 77 28 87-22 64 36 87 22 56-43 57 56" stroke={spot} strokeWidth="2.5"/>
    {[3,4,6,7,9,10,11].map(i=><path key={i} transform={`translate(${stars[i][0]} ${stars[i][1]})`} d="m0-6 5 6-5 6-5-6z" fill={spot} stroke={stock} strokeWidth="1"/>)}</g>,
});

const torn: Engraver = (p,m) => ({
  far: <><path d="M-8 41 213 16 481 45l208-23 224 30v145l-231-33-202 38-264-28-224 33z" fill={m.hatch}/>
    <path d="m0 25 217-25 266 32 207-26 214 29v151l-221-34-205 36-263-28L0 194z" fill={stock}/>
    <path d="m482 32-4 156m212-182-7 146" stroke={metal} strokeWidth="2"/>
    <path d="m503 139 48-38 75 7 43-34 44 3 66-42m-153 73 42 19 58-15m-57-38 8-41" />
    <path d="m548 101 77 8 43-36" stroke={spot} strokeWidth="3"/>
    {[[779,35],[726,112],[677,33]].map(([x,y])=><circle key={x} cx={x} cy={y} r="5" fill={stock}/>)}</>,
  near: <g data-press-actor="tool" transform={`rotate(${-2 - 3*p} 235 139) translate(${-11*p} 0)`}><path d="m-12 39 217-24 273 31-3 15 15 10-10 12 8 11-14 11 7 9-18 14 8 11-14 13 8 9-14 21-237-19-228 35z" fill={metal}/>
    <path d="m205 15 10 149m258-105-10 16 10 9-12 12 6 14-11 9" strokeWidth="1"/>
    <path d="M-5 149q62-32 100-38t71-28 80-8 70-28m-314 122q58-38 107-42t67-23 80-10 68-30m-314 121q52-40 105-42t69-25 78-8 68-29" strokeWidth="1"/>
    <path d="m65 155 62-39 77 3 61-45 57 12 58 29 98-28" strokeWidth="4" strokeDasharray="11 5" />
    <path d="m432 65 47-19-3 15 14 10-10 12 7 11-32 9z" fill={m.hatch}/></g>,
});

const plates: Readonly<Record<string, Engraver>> = {
  home, work, blog, "automated-security-helper": ash, "cloudformation-guard": guard,
  "nix-windows": nix, "agent-systems": agent, about, credentials, proof, capabilities: caps,
  method, decisions, models, "not-found": torn,
};

/** Rendered as HTML/SVG on the page and as the identical engraved plate in Remotion. */
export function RoutePressDrawing({id,phase=0}:{id:string;phase?:number}) {
  const uid = `rp-${useId().replace(/[^a-zA-Z0-9_-]/g,"")}`;
  const marks = {hatch:`url(#${uid}-cut)`,shade:`url(#${uid}-cross)`,dot:`url(#${uid}-dots)`};
  const {far,near} = (plates[id] ?? torn)(travel(Number.isFinite(phase) ? phase : 0),marks);
  return <svg xmlns="http://www.w3.org/2000/svg" className="route-press-drawing" data-press-drawing={id} viewBox="0 0 900 220"
    preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <pattern id={uid+"-cut"} patternUnits="userSpaceOnUse" width="6" height="6"><path d="M0 0h6v6H0z" fill={metal} stroke="none" />
        <path d="M-1 1l2-2m-2 8 8-8m-2 8 2-2" strokeWidth=".8"/></pattern>
      <pattern id={uid+"-cross"} patternUnits="userSpaceOnUse" width="7" height="7"><path d="M0 0h7v7H0z" fill={metal} stroke="none"/>
        <path d="m-1 1 2-2m-2 9 9-9m-2 9 2-2M-1 5l3 3m2-9 4 4" strokeWidth="1.1"/></pattern>
      <pattern id={uid+"-dots"} patternUnits="userSpaceOnUse" width="10" height="8"><path d="M0 0h10v8H0z" fill={stock} stroke="none"/>
        <path d="M1 2h.4m5 4h.5" stroke={metal} strokeWidth="1.4"/></pattern>
    </defs>
    <g className="press-far">{far}</g>
    <g className="press-near">{near}</g>
  </svg>;
}
