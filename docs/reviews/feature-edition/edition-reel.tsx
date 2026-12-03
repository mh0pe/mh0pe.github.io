import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, cancelRender, Composition, continueRender, delayRender, Easing, interpolate, registerRoot, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// A self-contained art-direction reel. The camera traverses one continuous
// printed edition; there are no browser screenshots, figure players or cuts.
const T = {
  ink: "#251e20", news: "#f7efd9", edge: "#d5c4a6", slip: "#fffaeb",
  blue: "#a6b9b3", ox: "#762f38", oxDeep: "#602632", chalk: "#fff2d5",
  coral: "#f4a991", muted: "#665a56", hair: "#918473", darkHair: "#bb8680",
  face: '"Edition News", Georgia, serif', sans: '"Edition Instrument", Arial, sans-serif',
  ease: Easing.bezier(0.45, 0.02, 0.27, 1),
};
const FPS = 30, W = 390, H = 740, SHEET = 1980;
const measured = (f: number, fps: number, start: number, end: number) =>
  interpolate(f, [start * fps, end * fps], [0, 1], {easing: T.ease, extrapolateLeft: "clamp", extrapolateRight: "clamp"});

function Fonts() {
  const [gate] = useState(() => delayRender("Load local edition typography"));
  useEffect(() => {
    const faces = ['600 34px "Edition News"', 'italic 500 38px "Edition News"', '600 18px "Edition Instrument"'];
    Promise.all(faces.map((face) => document.fonts.load(face))).then((found) => {
      if (!found.every((f) => f.length > 0) || !faces.every((f) => document.fonts.check(f))) throw new Error("Edition face unavailable");
      continueRender(gate);
    }).catch(cancelRender);
  }, [gate]);
  return <style>{`
    @font-face {font-family:"Edition News";src:url("${staticFile("fonts/newsreader-variable.woff2")}") format("woff2");font-weight:200 800}
    @font-face {font-family:"Edition News";src:url("${staticFile("fonts/newsreader-variable-italic.woff2")}") format("woff2");font-style:italic;font-weight:200 800}
    @font-face {font-family:"Edition Instrument";src:url("${staticFile("fonts/instrument-sans-variable.woff2")}") format("woff2");font-weight:400 700}
  `}</style>;
}

function K({x=30,y,children,end=false,fill=T.ink,size=10.8}: {x?:number;y:number;children:React.ReactNode;end?:boolean;fill?:string;size?:number}) {
  return <text x={x} y={y} textAnchor={end?"end":"start"} fill={fill} fontFamily={T.sans} fontSize={size} fontWeight="650" letterSpacing="1.5">{children}</text>;
}
function Lines({x=30,y,lines,size=20,step=23,weight=450,color=T.ink,italic=false}: {x?:number;y:number;lines:string[];size?:number;step?:number;weight?:number;color?:string;italic?:boolean}) {
  return <text x={x} y={y} fontFamily={T.face} fontSize={size} fontWeight={weight} fontStyle={italic?"italic":"normal"} fill={color}>
    {lines.map((line,i)=><tspan key={line} x={x} dy={i?step:0}>{line}</tspan>)}
  </text>;
}
function Rule({y,from=30,to=363,color=T.hair}: {y:number;from?:number;to?:number;color?:string}) {
  return <path d={`M${from} ${y} H${to}`} stroke={color} strokeWidth=".8"/>;
}

// Hand-drafted guilloché: the same looping line recurs in the cover, gutter
// and source colophon. It is ink printed on the sheet, not a floating UI layer.
function Guilloche({x,y,r,w,h,count=18,ink=T.ox}: {x:number;y:number;r:number;w:number;h:number;count?:number;ink?:string}) {
  return <g transform={`translate(${x} ${y}) rotate(${r})`} stroke={ink} fill="none" strokeWidth=".65">
    {Array.from({length:count}, (_,i)=><ellipse key={i} cx="0" cy="0" rx={w} ry={h} transform={`rotate(${i*180/count})`}/>)}
  </g>;
}

function Receipt({x,y,b,angle}: {x:number;y:number;b:boolean;angle:number}) {
  const serration = Array.from({length:14},()=> "l-4.9 4.7-4.9-4.7").join("");
  const outline = `M0 0h137v157${serration}Z`;
  return <g transform={`translate(${x} ${y}) rotate(${angle} 68 76)`}>
    <path d={outline} fill={T.ink} opacity=".16" transform="translate(2.8 4.4)"/>
    <path d={outline} fill={b?T.news:T.slip} stroke={T.hair} strokeWidth=".7"/>
    <path d="M10 30h117M10 115h117" stroke={T.hair} strokeDasharray="2 2"/>
    <K x={11} y={21} size={12.5}>SCAN {b?"B":"A"}</K>
    <text x="67" y="96" textAnchor="middle" fontFamily={T.face} fontSize="77" fontWeight="480" fill={T.ink}>0</text>
    <text x="67" y="108" textAnchor="middle" fontFamily={T.sans} fontWeight="550" fontSize="10.5" letterSpacing="1.2" fill={T.ink}>FINDINGS</text>
    <text x="11" y="139" fontSize="15.2" fontFamily={T.sans} fontWeight="650" fill={T.ink}>{b?"2":"3"} of 3 ran</text>
    <path d="M35 -5 91 -3 90 5 34 3Z" fill={T.blue} opacity=".9"/>
  </g>;
}

function Cover({settle}: {settle:number}) {
  return <g>
    <K y={27}>MADISON HOPE STEINER</K><K x={363} y={27} end>Nº 01 / SECURITY</K>
    <Rule y={38} color={T.ink}/><Rule y={41} color={T.ink}/>
    <Lines y={72} lines={["Field Notes"]} italic size={30}/>
    <K x={363} y={69} end size={9.9}>ENGINEERING EDITION</K>
    <Lines y={140} lines={["What does"]} size={63} weight={570}/>
    <Lines x={27} y={196} lines={["“zero findings”"]} size={55} italic color={T.ox}/>
    <Lines y={247} lines={["actually mean?"]} size={52} weight={540}/>
    <Rule y={268}/>
    <Lines y={298} size={21} step={24} lines={["Two scans reported the same number.","Only one ran every planned check."]}/>
    <g transform="translate(0 352)">
      <path d="M-6 13Q99 2 195 14T396 4V210Q269 219 176 207T-6 211Z" fill={T.blue}/>
      <g opacity=".36"><Guilloche x={383} y={121} r={12} w={127} h={65} ink={T.ink}/><Guilloche x={-26} y={92} r={-10} w={103} h={46} ink={T.ink}/></g>
      <g transform={`translate(0 ${(1-settle)*-2.7})`}><Receipt x={50} y={22} b={false} angle={-5.5-(1-settle)*1.2}/></g>
      <g transform={`translate(0 ${(1-settle)*3.3})`}><Receipt x={198} y={29} b angle={4.5+(1-settle)*1.5}/></g>
    </g>
    <K y={588} size={9.4}>ILLUSTRATIVE RECORDS, NOT ASH OUTPUT</K>
    <Rule y={604}/>
    <Lines y={640} size={21} italic lines={["First, ask what ran."]}/>
    <path d="M30 653v17m-4-4 4 4 4-4" fill="none" stroke={T.ox} strokeWidth="1.5"/>
  </g>;
}

function Body({mark}: {mark:number}) {
  return <g>
    {/* A full-bleed physical chapter change: a torn ink boundary crosses the
        entire camera aperture. The column and the outer rule keep their register. */}
    <path d="M-8 704q73-22 138-12l74 5q101 10 196-24v688H-8Z" fill="url(#wine)"/>
    <g opacity=".24"><Guilloche x={384} y={740} r={-6} w={124} h={69} ink={T.coral}/></g>
    <K y={742} fill={T.chalk}>01 / COVERAGE</K>
    <Lines y={810} size={50} step={49} weight={550} color={T.chalk} lines={["The check that","never ran."]}/>
    <Rule y={885} color={T.darkHair}/>
    <Lines y={921} color={T.chalk} size={21} step={25} lines={["Scan B ran two planned checks.","The infrastructure check never ran.","Its absence isn’t a clean result."]}/>
    <g transform="translate(30 1010)">
      {[0,1,2].map(i=><g key={i} transform={`translate(${i*23} 0)`}>
        <rect width="16" height="16" fill={i<2?T.chalk:"none"} stroke={i<2?T.chalk:T.coral} strokeDasharray={i<2?"none":"2 2"}/>
      </g>)}
      <path d="M45 21h20" stroke={T.coral} strokeWidth="2.5" strokeDasharray="20" strokeDashoffset={20*(1-mark)}/>
      <text x="90" y="13" fontFamily={T.sans} fontSize="13.5" fill={T.chalk}>2 complete · 1 not run</text>
    </g>
    <Rule y={1063} color={T.darkHair}/>
    <K y={1091} fill={T.coral}>02 / FRESHNESS</K>
    <Lines y={1141} size={42} italic color={T.chalk} lines={["Old data, too."]}/>
    <Lines y={1178} color={T.chalk} size={21} step={25} lines={["A dependency check did run.","Its data was past the configured","age limit. That is a different gap."]}/>
    <Rule y={1264} color={T.darkHair}/>
    <K y={1288} fill={T.chalk} size={9.4}>FIELD NOTES</K>
    <K x={364} y={1288} end fill={T.chalk} size={9.4}>TURN TO SOURCES  ↘</K>
  </g>;
}

function Sources({underline}: {underline:number}) {
  return <g>
    <path d="M-8 1329q85 9 166-3t240 2v662H-8Z" fill="url(#news)"/>
    <K y={1374}>03 / THE PUBLIC RECORD</K>
    <Lines y={1436} size={47} step={45} weight={550} lines={["Read behind","the number."]}/>
    <Rule y={1507}/>
    <Lines y={1543} size={21} step={24} lines={["Review A within its stated scope.","Investigate or rerun B. Neither zero","approves a release."]}/>
    <K y={1644} size={10.2} fill={T.ox}>AUTOMATED SECURITY HELPER / GITHUB</K>
    <Rule y={1659} color={T.ink}/>
    <SourceRow y={1674} number="640" title="Scanner coverage" description="Make incomplete runs visible."/>
    <SourceRow y={1762} number="696" title="Data freshness" description="Check the age of supported inputs."/>
    <path d="M30 1842H363" stroke={T.ox} strokeWidth="2.4" strokeDasharray="333" strokeDashoffset={333*(1-underline)}/>
    <K y={1876} size={9.1}>AWSLABS / AUTOMATED-SECURITY-HELPER</K>
    <Lines y={1918} size={18.5} italic lines={["These changes document the mechanisms,","not the illustrative scan records."]}/>
    <g opacity=".23"><Guilloche x={396} y={1987} r={7} w={97} h={48}/></g>
    <Rule y={1966}/><Rule y={1969}/>
  </g>;
}

function SourceRow({y,number,title,description}:{y:number;number:string;title:string;description:string}) {
  return <g transform={`translate(30 ${y})`}>
    <text y="23" fontSize="16" fontFamily={T.sans} fontWeight="650" fill={T.ox}>#{number}</text>
    <Lines x={71} y={24} size={24} lines={[title]}/>
    <text x="71" y="48" fontFamily={T.sans} fontSize="13.5" fill={T.muted}>{description}</text>
    <path d="M0 68H333" stroke={T.hair} strokeWidth=".75"/>
  </g>;
}

// A very short, self-contained paper brush: seeded, band-limited noise.
// No generated media files, network services, stock music or external credits.
function paperBrush() {
  const rate=16000, n=6400, buf=new Uint8Array(44+n*2), v=new DataView(buf.buffer);
  const tag=(i:number,s:string)=>{for(let j=0;j<s.length;j++)buf[i+j]=s.charCodeAt(j);};
  tag(0,"RIFF");v.setUint32(4,36+n*2,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);
  v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);
  v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,n*2,true);
  let seed=104729, lp=0, prev=0;
  for(let i=0;i<n;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;const u=seed/2147483648-1;
    lp+=.46*(u-lp);const high=lp-prev;prev+=.075*(lp-prev);const t=i/n;
    const env=Math.sin(Math.PI*t)**2*(.62+.28*Math.sin(t*14+1)**2);
    v.setInt16(44+i*2,Math.round(2850*env*high),true);}
  return "data:audio/wav;base64,"+btoa(String.fromCharCode(...buf));
}
const brush=paperBrush();
const noise = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='164' height='164'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.74' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)' opacity='.50'/%3E%3C/svg%3E\")";
function Film() {
  const f=useCurrentFrame(), {fps}=useVideoConfig();
  const first=measured(f,fps,1.25,2.79), next=measured(f,fps,4.13,5.73);
  const camera=644*first+(SHEET-H-644)*next, settle=measured(f,fps,0,.4);
  return <AbsoluteFill style={{background:T.news, overflow:"hidden"}}>
    <Fonts/>
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display:"block"}} role="img" aria-label="A camera follows an illustrated edition about coverage and data freshness.">
      <defs>
        <radialGradient id="news" cx="33%" cy="24%" r="110%"><stop stopColor={T.slip}/><stop offset="1" stopColor={T.news}/></radialGradient>
        <linearGradient id="wine" x1="0" x2="1" y1="0" y2="1"><stop stopColor={T.ox}/><stop offset="1" stopColor={T.oxDeep}/></linearGradient>
      </defs>
      <g transform={`translate(0 ${-camera})`}>
        <rect width={W} height={SHEET} fill="url(#news)"/>
        <Cover settle={settle}/><Body mark={measured(f,fps,2.59,3.21)}/><Sources underline={measured(f,fps,5.55,6.04)}/>
        <path d={`M13 0V${SHEET}`} stroke={T.hair} strokeWidth=".65" />
        {[100,708,1340].map(y=><path key={y} d={`M9 ${y}h8m-4 -4v8`} stroke={y===708?T.chalk:T.muted} strokeWidth="1"/>)}
      </g>
    </svg>
    <AbsoluteFill style={{pointerEvents:"none",background:`linear-gradient(90deg,${T.ink}0c,transparent 5%,transparent 91%,${T.ink}09)`}}/>
    <AbsoluteFill style={{pointerEvents:"none",backgroundImage:noise,backgroundPosition:`0px ${-camera*.8}px`,opacity:.15,mixBlendMode:"multiply"}}/>
    <Sequence from={Math.round(1.71*fps)} durationInFrames={Math.ceil(.4*fps)}><Audio src={brush} volume={.58}/></Sequence>
    <Sequence from={Math.round(4.65*fps)} durationInFrames={Math.ceil(.4*fps)}><Audio src={brush} volume={.47}/></Sequence>
  </AbsoluteFill>;
}
function EditionRoot(){return <Composition id="FieldNotesEdition" component={Film} width={624} height={1184} fps={FPS} durationInFrames={Math.round(6.9*FPS)}/>;}
registerRoot(EditionRoot);
