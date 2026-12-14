import type { ReactNode } from "react";

type Phase = "cover" | "seam" | "source";
type Cut = { phase: Phase; index: number };

// All geometry is local: no <defs> IDs, web fonts, raster assets, or client runtime.
// Ink layers are transform-free wrappers. Keep placement transforms on their children
// so a page-level motion rule can move the plate without displacing its registration.
const ink = "var(--edition-ink, #263631)";
const paper = "var(--edition-paper, #f5f0e3)";
const accent = "var(--edition-accent, #934530)";
const stock = "var(--edition-material, #d2c9b8)";
const marks = (n: number, draw: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
function Far({ children }: { children: ReactNode }) { return <g className="edition-ink-far">{children}</g>; }
function Near({ children }: { children: ReactNode }) { return <g className="edition-ink-near">{children}</g>; }
const rule = (d: string, color = ink, width = 2) => <path d={d} stroke={color} strokeWidth={width} fill="none" />;
const pin = (x: number, y: number, r = 5) => <circle cx={x} cy={y} r={r} fill={paper} stroke={ink} strokeWidth="2" />;
const diamond = (x: number, y: number, size: number) => <path d={`M${x} ${y - size}l${size * .8} ${size} -${size * .8} ${size} -${size * .8} -${size}Z`} />;

function AddressBook({ phase, index }: Cut) {
  const open = phase === "source" ? 37 : phase === "seam" ? 12 + index * 10 : 15;
  return <>
    <Far><g transform="rotate(-7 360 220)">
      <path d="M-46 41Q153-10 337 65Q505-28 765-11V385Q546 362 342 462Q144 389-46 464Z" fill={ink}/>
      <path d={`M-37 26Q154-27 336 53L${335 - open} 424Q140 353-37 430Z`} fill={stock}/>
      <path d={`M${339 + open} 52Q541-39 759-26V354Q535 348 ${341 + open} 425Z`} fill={paper} stroke={ink} strokeWidth="3"/>
      {marks(9, n => <>{rule(`M-25 ${61+n*40}Q132 ${17+n*40} 299 ${77+n*40}`, ink, 1.25)}{rule(`M393 ${68+n*39}Q558 ${4+n*39} 750 ${3+n*39}`, ink, 1.25)}</>)}
      {marks(3, n => <path d={`M666 ${37+n*74}l74 -3v38l-74 1Z`} fill={n===index%3 ? accent : stock} stroke={ink} strokeWidth="2"/>)}
    </g></Far>
    <Near><g transform="rotate(-7 360 220)">
      {rule(`M52 ${120+index*19}q20 -5 32 3l-3 76q-2 16 15 22-20 4-22 22l-4 54q-1 14-26 12`, accent, 10)}
      <path d={phase === "source" ? "M82 248q102-7 197 35l90 45q73-23 148-33v33q-75 11-149 39l-97-48q-93-42-189-38Z" : "M94 216q93-7 186 31l-1 28q-96-38-187-32Z"} fill={accent}/>
      {rule("M342 49l-6 375",paper,2)}
    </g></Near>
  </>;
}

function MasterEditions({ phase, index }: Cut) {
  const fan = phase === "cover" ? 9 : phase === "source" ? 2 : 6 + index * 2;
  return <>
    <Far><g transform="rotate(-9 355 300)">
      {marks(6, n => <g transform={`rotate(${(n-2.5)*fan} 337 451)`}>
        <path d="M176 452V42l228-34 97 85v359Z" fill={n%2 ? paper : stock} stroke={ink} strokeWidth="3"/>
        {rule("M404 8v86h96",ink,2)}
      </g>)}
    </g></Far>
    <Near><g transform={`rotate(${phase === "source" ? 0 : -8} 354 214)`}>
      <path d={index%3===1 ? "M185 393V91h85l22-34h195v336Z" : index%3===2 ? "M185 393V48h302v345ZM213 109v217h220V109Z" : "M185 393V42h227l75 77v274Z"} fill={paper} fillRule="evenodd" stroke={ink} strokeWidth="4"/>
      {index%3===0 && rule("M412 42v78h75")}
      <g fill={accent}>{diamond(331,215,94)}</g><g fill={paper}>{diamond(331,215,59)}</g><g fill={ink}>{diamond(331,215,28)}</g>
      {marks(15,n=>rule(`M${204+n*18} 357v${n%5===0?25:12}`,ink,n%5===0?3:1.6))}
      {phase === "source" && rule("M531 78v265m27-197 22 22 50-66",ink,5)}
    </g></Near>
  </>;
}

function FixedEdge({ phase, index }: Cut) {
  const drift = phase === "source" ? 4 : phase === "seam" ? 23 * index : 35;
  return <>
    <Far><g transform="rotate(-9 315 190)">
      <path d="M53-94h130v676H53Z" fill={stock} stroke={ink} strokeWidth="4"/>
      {marks(31, n=>rule(`M54 ${-70+n*20}h${n%5===0?66:n%2===0?36:19}`,ink,n%5===0?4:2))}
      {rule("M162-94v676",ink,3)}
    </g></Far>
    <Near><g transform="rotate(-9 315 190)">
      <path d="M-15 62h256v66h-51V98H18v130h84v-27h63v72H-15Z" fill={accent} stroke={ink} strokeWidth="4"/>
      <path d="M107 170h121v21H107ZM140 136h20v36h-20Z" fill={ink}/>{pin(16,88,7)}
      {marks(2,n=><g transform={`translate(${244+n*(35+drift)} ${78+n*125}) rotate(${n ? 5 : -3})`}>
        <path d="M0 0h287l22 22v75H0Z" fill={n?stock:paper} stroke={ink} strokeWidth="3"/>
        {rule("M15 25h120m-120 44h258",ink,2)}{marks(5,j=>rule(`M${172+j*21} 15v36`,n?accent:ink,j%2?2:5))}
      </g>)}
      {phase === "source" && rule("M211 313h437m-186-11v22",accent,5)}
    </g></Near>
  </>;
}

function MarginNote({ phase, index }: Cut) {
  const y = phase === "cover" ? 161 : 199;
  return <>
    <Far><g transform="rotate(-4 360 220)">
      <path d="M-18-50h451v574H-18Z" fill={stock}/>
      {rule("M68-20v540M76-20v540",ink,2)}
      {marks(9,n=><>{rule(`M13 ${8+n*47}h${n===4?42:20}`,n===4?accent:ink,4)}
        {rule(`M${98+(n%3)*17} ${8+n*47}h${[165,129,223,91,171,137,195,89,120][n]}`,n===4?accent:ink,n===4?7:2)}</>)}
    </g></Far>
    <Near><g transform={`translate(${phase === "source"? -23:0} ${y}) rotate(-8 440 53)`}>
      <path d="M294 64 356-7h373v157H361Z" fill={ink}/>
      <path d="M285 53 349-18h373v157H354Z" fill={paper} stroke={ink} strokeWidth="3"/>
      {pin(329,54,10)}{rule("M328 53Q280 34 256 66T171 81",accent,4)}
      {index%4===2 ? marks(5,n=><path d={`M${398+n*58} -18v19l10 9 10-9v-19`} fill={accent}/>) : index%4===3 ? <path d="M393 27h264v25H393Z" fill={ink}/> : <>
        {rule("M381 1v117",accent,3)}{rule("M407 36h172m-172 40h230",ink,2)}
        {index%4===0 && rule("M622-16 721 51l-98 85",ink,2)}</>}
    </g></Near>
  </>;
}

function OvernightBook({ phase, index }: Cut) {
  const turned = phase === "source" || index%3===2;
  return <>
    <Far><g transform="rotate(4 360 220)">
      <path d="M-29 33q180-59 371 22 187-86 407-27v333q-216-52-404 30-197-75-374-20Z" fill={ink}/>
      <path d="M-22 12q184-48 360 29v310q-177-70-360-16Z" fill={stock} stroke={ink} strokeWidth="3"/>
      <path d="M348 42Q546-41 752 8v321q-211-43-404 25Z" fill={paper} stroke={ink} strokeWidth="3"/>
      {marks(3,n=><>{rule(`M43 ${94+n*79}q94-22 222 17`,ink,3)}{rule(`M393 ${116+n*79}q114-42 245-32`,ink,3)}</>)}
      <path d="M278 18l31 9v315l-18-20-13 13Z" fill={accent}/>
    </g></Far>
    <Near><g transform={turned?"rotate(-11 523 237)":"rotate(7 519 255)"}>
      <path d={turned ? "M414 190h281v136l-30 29H414Z" : "M385 155q136-44 288-28v144q-157-11-288 28Z"} fill={turned?stock:paper} stroke={ink} strokeWidth="4"/>
      {turned ? <>{rule("M435 278h185",ink,2)}{rule("M666 355v-30h29",ink,2)}</> : <>
        {rule("M408 196q103-34 234-28m-234 72q102-35 200-29",ink,3)}
        <path d="M544 281q61-19 129-80v70q-65-1-129 10Z" fill={stock} stroke={ink} strokeWidth="2"/></>}
      {rule("M356 162q-16-4-17 16v27q0 13-13 16 13 3 13 16v25q0 13 16 14",accent,6)}
    </g></Near>
  </>;
}

function FiveCuts({ phase, index }: Cut) {
  const cuts = "l-19 25-18-25-19 43-20-43-18 15-19-15-19 32-20-32-19 22-20-22";
  const angle = phase==="cover"?-12:phase==="source"?0:[-5,0,3][index%3];
  return <>
    <Far><g transform="rotate(-5 350 260)">
      <path d={`M-35 357h289${cuts}H-35ZM-35 364h485v53H-35Z`} fill={stock} stroke={ink} strokeWidth="3"/>
      {marks(19,n=>rule(`M${-10+n*26} 416v-${n%3===0?27:12}`,ink,2))}
    </g></Far>
    <Near><g transform={`rotate(${angle} 373 205)`}>
      <path d={`M-49 126h435c20-53 68-89 123-89 79 0 143 58 143 131s-60 131-135 131c-52 0-99-28-125-77H266${cuts}H-49Z M514 98a68 68 0 1 0 0 136 68 68 0 1 0 0-136Z`} fill={accent} fillRule="evenodd" stroke={ink} strokeWidth="6"/>
      {rule("M-35 151h407m-393 23h360",ink,4)}
      <circle cx="518" cy="166" r="89" fill="none" stroke={ink} strokeWidth="2.5" strokeDasharray="469 95" transform="rotate(-45 518 166)"/>
      {phase==="seam" && index%3===1 && rule("M174 277v45m-8 0h16",accent,4)}
    </g></Near>
  </>;
}

// Custom slab-serif specimen: a real counter, a swept leg and a squared slab.
const specimenR = "M152 35H368C463 35 504 73 504 127c0 45-28 81-83 96 23 7 38 26 53 51l49 83h42v29H448l-73-129c-13-22-23-30-49-30h-23v130h42v29H151v-29h45V64h-44ZM303 65v133h37c62 0 87-19 87-68 0-48-25-65-83-65Z";
function RaisedLetter({ phase, index }: Cut) {
  const gap = phase==="cover"?5:phase==="source"?8:index%3===0?11:4;
  return <>
    <Far><g transform="rotate(-6 369 236)">
      {marks(7,n=><g transform={`translate(${(6-n)*gap} ${(6-n)*gap})`}>
        <path d="M88 6h479l42 39v342H88Z" fill={n===6?paper:stock} stroke={ink} strokeWidth="2.5"/>{pin(109,27,5)}
      </g>)}
    </g></Far>
    <Near><g transform={phase==="seam" && index%3===1?"translate(-39 -7) scale(1.17) rotate(-6 369 236)":"rotate(-6 369 236)"}>
      <path d={specimenR} fill={ink} fillRule="evenodd"/>
      {rule("M66 390h576m-485 12v-23m410 23v-23",accent,3.5)}
      {phase==="seam" && index%3===1 && <><path d="M294 63h149v133H294Z" fill="none" stroke={accent} strokeDasharray="9 5" strokeWidth="3"/>{pin(443,63,5)}</>}
    </g></Near>
  </>;
}

function Cabinet({ phase, index }: Cut) {
  const openings = [
    "M68 60l249-10-5 135-240 14Z", "M364 49l250 9 5 129-260-7Z",
    "M79 247l227-14 8 129-241 11Z", "M367 235l246 5-3 131-250-5Z",
  ];
  return <>
    <Far><g transform="rotate(-4 350 210)">
      <path d="M18 14 670-8l20 422-669 33Z" fill={ink} />
      {openings.map((d,n)=><path key={d} d={d} fill={phase==="seam" && index%4===n?stock:paper}/>)}
      {marks(4,n=><g transform={`translate(${n%2===0?36:650} ${n<2?32:395})`}>
        <circle r="8" fill={stock}/>{rule("M-4 3l8-6",ink,2)}</g>)}
      {rule("M37 216l612-10",stock,1)}
    </g></Far>
    <Near><g transform="rotate(-4 350 210)">
      <path d="m89 145 87-70 106 49-94 43Z" fill={stock} stroke={ink} strokeWidth="3"/>
      <path d="m176 75 10 69 37-29Z" fill={accent} stroke={ink} strokeWidth="3"/>
      <path d="m387 77 185-3 4 85-184-2Z" fill={stock} stroke={ink} strokeWidth="3"/>
      {rule("m397 147 43-32 27 17 43-36 55 48",ink,3)}<circle cx="423" cy="97" r="9" fill={accent}/>
      <path d="M105 288h64v-25h55v25h44v33h-44v26h-55v-26h-64Z" fill={stock} stroke={ink} strokeWidth="4"/>
      {rule("M185 278v51m16-51v51",ink,4)}
      {marks(phase==="source"||index%4===3?7:4,n=>rule(`M382 ${253+n*14}l210 4`,ink,7))}
      {rule("M374 353l224 3",accent,6)}
    </g></Near>
  </>;
}

function ProofMarks({ phase, index }: Cut) {
  const focus = phase==="seam"?index%4:-1;
  return <>
    <Far><g transform="rotate(5 340 220)">
      <path d="M22-55h580l91 84v453H22Z" fill={stock} stroke={ink} strokeWidth="3"/>
      <path d="M9-71h579l91 87v444H9Z" fill={paper} stroke={ink} strokeWidth="3"/>
      {rule("M588-71v87h91M153-19v470",ink,2)}
      {marks(12,n=>rule(`M185 ${6+n*37}h${[351,302,374,218,319,263][n%6]}`,ink,n===5?3:1.4))}
      {rule("M475 327l80 2-21 17Z",ink,2)}
    </g></Far>
    <Near><g transform="rotate(5 340 220)" fill="none" stroke={accent} strokeLinecap="square" strokeLinejoin="round">
      <path d="M140 14c-45-3-49 19-48 55l2 47c1 37-2 62-47 73 47 6 52 34 54 66l3 50c2 34 17 52 49 49" strokeWidth={focus===0?24:17}/>
      <path d="m205 173 25-46 33 49m-30-44 40-63 45-9" strokeWidth={focus===1?13:7}/>
      <path d="m440 189 28 34 91-109" strokeWidth={focus===2?17:8}/>
      <path d={phase==="source"?"M243 339q113 5 267-1m-257 14q136 5 245-1":"M247 336q118 8 263-2"} strokeWidth={focus===3?13:7}/>
    </g></Near>
  </>;
}

// The printed zero has a slightly asymmetric metal-type counter, not a font dependency.
const zero = "M73 0C119-3 150 28 150 94c0 70-29 117-79 119C24 215-5 173-2 105 1 45 26 3 73 0Zm-6 19c-23 2-35 39-35 93 0 52 11 83 33 82 29-2 47-46 48-98 1-50-18-79-46-77Z";
function CarbonCopy({ phase, index }: Cut) {
  function strip(n: number) {
    const back = n===0;
    const tilt = phase==="cover"?(back?-8:7):phase==="source"?(back?-2:3):(back?-5:2+index);
    return <g transform={`translate(${back?64:350} ${back?8:30}) rotate(${tilt} 145 192)`}>
      <path d="M0-41h277v414l-13 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9-12-9Z" fill={back?stock:paper} stroke={ink} strokeWidth="3"/>
      <path d="M0-40h32v412H0Z" fill={back?ink:accent}/>
      {marks(12,k=><circle cx="16" cy={-24+k*34} r="6.5" fill={paper}/>)}
      <path d="M41-40v406M41 282h219M41 334h219" fill="none" stroke={ink} strokeWidth="2" strokeDasharray="4 5"/>
      <path d={zero} transform="translate(69 36)" fill={ink} fillRule="evenodd"/>
      {marks(3,j=><g transform={`translate(${65+j*67} 305)`}>
        {back || j!==2 ? <circle r="8" fill={ink}/> : <circle r="8" fill="none" stroke={ink} strokeWidth="2" strokeDasharray="3 3"/>}
      </g>)}
      {!back && phase==="seam" && index===2 && <g transform="rotate(-13 167 350)"><path d="M102 332h133v35H102Z" fill="none" stroke={accent} strokeWidth="4"/>{rule("M113 350h108",accent,2)}</g>}
    </g>;
  }
  return <><Far>{strip(0)}</Far><Near>{strip(1)}</Near></>;
}

function CuttingTable({ phase, index }: Cut) {
  const compact = phase==="source" || (phase==="seam" && index>0);
  // The same eighteen pieces appear in either layout. A strip is not elapsed time.
  const lengths = [100,69,83,85,94,115,117,87,65,149,93,88,63,61,75,59,72,62];
  const lanes = compact ? [[9,12,17],[6,3,15],[5,0,14],[4,7,2],[10,11,1],[16,13,8]] : [[4,15,8],[1,17],[9,6,0,5,10],[2,16],[3,12,7],[13,11,14]];
  const x0 = 33;
  const furthest = Math.max(...lanes.map(row=>row.reduce((s,j)=>s+lengths[j]+2,0)));
  return <>
    <Far><g transform="rotate(-6 360 220)">
      <path d="M-85 370H779v70H-85Z" fill={stock} stroke={ink} strokeWidth="3"/>
      {marks(38,n=>rule(`M${-55+n*24} 370v${n%5===0?37:n%2===0?21:11}`,ink,2))}
      {marks(6,n=>rule(`M-58 ${58+n*52}H741`,ink,1))}
    </g></Far>
    <Near><g transform="rotate(-6 360 220)">
      {lanes.map((row,r)=><g key={r} transform={`translate(${x0} ${31+r*52})`}>
        {row.map((j,k)=>{
          const x=row.slice(0,k).reduce((s,v)=>s+lengths[v]+2,0);
          const w=lengths[j];
          return <g key={j} transform={`translate(${x})`}>
            <path d={`M0 0h${w}l-4 7 4 6-4 7 4 5-4 8H0Z`} fill={r===2&&!compact?accent:j%3===0?paper:stock} stroke={ink} strokeWidth="2"/>
            {rule("M9 5v22m6-22v22",ink,2)}
          </g>;
        })}
      </g>)}
      <path d={`M${x0+furthest+4} 5h13v349h-13Z`} fill={accent} stroke={ink} strokeWidth="2"/>
      {phase==="seam" && index===2 && rule("M403 79h221m-221 50h221m-221 52h221m-221 52h221",ink,2)}
    </g></Near>
  </>;
}

function RegistrationMasks({ phase, index }: Cut) {
  const spread=phase==="cover"?15:phase==="source"?3:[8,5,2][index%3];
  function stencil(n: number) {
    const x=85+n*16, y=57+n*10;
    const holes=["M74 69h86v76H74ZM204 77h82v68h-82Z","M75 70h84v75H75ZM210 65l78 41-76 45Z","M77 71h82v73H77ZM235 81a28 28 0 1 0 .1 0Z"];
    return <g transform={`translate(${x} ${y}) rotate(${(n-1)*spread} 224 159)`}>
      <path d={`M-7-15h425l49 53v215H-7Z M15 8a8 8 0 1 0 16 0 8 8 0 1 0-16 0Z ${holes[n]} M328 70h63v21h-63Zm0 40h63v21h-63Z`}
        fill={[stock,paper,accent][n]} fillRule="evenodd" stroke={ink} strokeWidth="3"/>
      {rule("M14 192h427m-424 12h271",ink,2)}
      {marks(3,j=>rule(`M${376+j*16} 214v20`,ink,j===n?5:1.5))}
    </g>;
  }
  return <><Far>{stencil(0)}{stencil(1)}</Far><Near>{stencil(2)}</Near></>;
}

const mapEdge = "M473-55l-4 62 13 28-18 29 15 32-15 31 11 35-17 28 13 38-18 42 13 43-22 49 12 29-15 58 11 61";
function SurveyMap({ phase, index }: Cut) {
  const split=phase==="seam" && index%4===1;
  return <>
    <Far>
      <path d={`${mapEdge}H-27V-55Z`} fill={stock}/>
      {marks(12,n=>rule(`M-43 ${-106+n*44}c78 44 83-21 129-4s58 60 99 37 61-78 115-60 38 67 98 34l34-12`,ink,n%4===0?2:1))}
      <path d="M79-38 53 487M275-22 249 480" fill="none" stroke={paper} strokeWidth="7"/>
      <path d="M84-38 58 487M280-22 254 480" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="7 8"/>
      {rule(mapEdge,ink,4)}
    </Far>
    <Near>
      {rule("M-28 320 81 274 142 292 215 201 281 220 364 157 454 171",accent,7)}
      {[[81,274],[142,292],[215,201],[281,220],[364,157]].map(([x,y])=><g key={x}>
        <circle cx={x} cy={y} r="9" fill={paper} stroke={accent} strokeWidth="4"/><circle cx={x} cy={y} r="2.5" fill={ink}/>
      </g>)}
      {split && <>{rule("M215 201 191 147 232 99m49 121 35 40 57 8",accent,4)}
        <circle cx="232" cy="99" r="7" fill={paper} stroke={accent} strokeWidth="3"/></>}
      {rule("M453 151v40",ink,6)}
      {(phase==="source" || (phase==="seam" && index===3)) && <g stroke={ink} strokeWidth="2" fill="none">
        <path d="M499 210h181m-181 26h181m-181 26h181m-181 26h181m-102-86v89"/>
      </g>}
    </Near>
  </>;
}

// A forme locked in its chase: lines of type, furniture, and one quoin that holds them.
function LockedForme({ phase, index }: Cut) {
  const slack = phase==="source" ? 0 : phase==="seam" ? 9-index*3 : 12;
  return <>
    <Far><g transform="rotate(-5 360 220)">
      <path d="M-40 16H760V424H-40Z" fill={ink}/>
      <path d="M-6 50H726V390H-6Z" fill={stock} stroke={ink} strokeWidth="3"/>
      {marks(7,n=>rule(`M-6 ${92+n*43}H726`,ink,1))}
    </g></Far>
    <Near><g transform="rotate(-5 360 220)">
      {marks(6,n=><g key={n} transform={`translate(22 ${70+n*52})`}>
        <path d={`M0 0h${486-(n%3)*58}v36H0Z`} fill={phase!=="cover"&&n===index%6?accent:paper} stroke={ink} strokeWidth="2"/>
        {rule(`M12 18h${452-(n%3)*58}`,ink,2)}
      </g>)}
      <path d={`M${530+slack} 64h58v312h-58Z`} fill={paper} stroke={ink} strokeWidth="2"/>
      {rule(`M${559+slack} 78v284`,ink,1)}
      <path d={`M${604+slack} 86l56 0-28 268Z`} fill={accent} stroke={ink} strokeWidth="2"/>
      <path d="M690 64h22v312h-22Z" fill={stock} stroke={ink} strokeWidth="2"/>
      {pin(701,92)}{pin(701,348)}
    </g></Near>
  </>;
}

// Two trays of one type case. The upper tray is full; the lower one is still being laid.
function TypeCase({ phase, index }: Cut) {
  const laid = phase==="source" ? 11 : phase==="seam" ? 4+index*2 : 6;
  const tray = (top: number, fill: string) => <>
    <path d={`M-30 ${top}H750V${top+186}H-30Z`} fill={fill} stroke={ink} strokeWidth="3"/>
    {marks(11,n=>rule(`M${35+n*65} ${top}v186`,ink,2))}
    {rule(`M-30 ${top+93}H750`,ink,2)}
  </>;
  return <>
    <Far><g transform="rotate(-6 360 220)">
      {tray(12,stock)}
      {marks(24,n=><path d={`M${-12+(n%12)*65} ${34+Math.floor(n/12)*93}h30v50h-30Z`} fill={ink}/>)}
    </g></Far>
    <Near><g transform="rotate(-6 360 220)">
      {tray(232,paper)}
      {marks(24,n=>n<laid
        ? <path d={`M${-12+(n%12)*65} ${254+Math.floor(n/12)*93}h30v50h-30Z`} fill={accent} stroke={ink} strokeWidth="2"/>
        : <path d={`M${-12+(n%12)*65} ${254+Math.floor(n/12)*93}h30v50h-30Z`} fill="none" stroke={ink} strokeWidth="2" strokeDasharray="4 5"/>)}
    </g></Near>
  </>;
}

const motifs: Record<string, (cut: Cut) => ReactNode> = {
  "workspace-security": AddressBook,
  "one-definition-many-agent-tools": MasterEditions,
  "reproducible-security-checks": FixedEdge,
  "security-feedback-where-you-work": MarginNote,
  "handoffs-that-carry-the-work": OvernightBook,
  "integrity-bound-yarn-pnp-for-bazel": FiveCuts,
  "typed-svg-dom": RaisedLetter,
  "aws-labs-mcp": Cabinet,
  "cloud-runtime": ProofMarks,
  "zero-findings": CarbonCopy,
  "slowest-shard": CuttingTable,
  "support-is-a-matrix": RegistrationMasks,
  "where-the-proof-stops": SurveyMap,
  "ash-github-actions": LockedForme,
  "nix-on-windows": TypeCase,
};

// The opening is a whole object; the seam is a chapter-specific detail; the
// source is a stable impression. Do not scale a 16:9 poster into all three.
// Per-story sight lines keep the carbon impressions, key teeth and other
// distinguishing details inside even a shallow section divider.
const sightLines: Record<string, readonly number[]> = {
  "workspace-security": [191,236,286], "one-definition-many-agent-tools": [158,222,314],
  "reproducible-security-checks":[119,227,298], "security-feedback-where-you-work":[230,257,221,253],
  "handoffs-that-carry-the-work":[194,225,287], "integrity-bound-yarn-pnp-for-bazel":[171,229,259],
  "typed-svg-dom":[134,149,327], "aws-labs-mcp":[121,121,293,308],
  "cloud-runtime":[167,143,190,327], "zero-findings":[168,314,332,355],
  "slowest-shard":[148,203,268], "support-is-a-matrix":[155,174,259],
  "where-the-proof-stops":[213,184,168,248],
  "ash-github-actions":[140,244,296,218], "nix-on-windows":[105,279,372],
};

export function EditionMotif({ slug, phase, index = 0 }: { slug: string; phase: Phase; index?: number }) {
  const Draw = Object.hasOwn(motifs,slug) ? motifs[slug] : undefined;
  if (!Draw) return null;
  const sights = sightLines[slug];
  const n = Number.isFinite(index) ? Math.max(0, Math.trunc(index)) : 0;
  const seamY = sights[n % sights.length];
  const box = phase==="cover" ? "0 0 720 440" : phase==="source" ? `0 ${sights[sights.length-1]-102} 720 204` : `0 ${seamY-65} 720 130`;
  return <svg className={`edition-motif edition-motif--${phase}`} data-edition-plate={slug} data-edition-phase={phase}
    aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox={box}
    preserveAspectRatio={phase==="cover" ? "xMidYMid meet" : "xMidYMid slice"} fill="none">
    <Draw phase={phase} index={n}/>
  </svg>;
}
