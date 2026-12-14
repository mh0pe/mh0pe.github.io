import { pressRun } from "../../../app/data/wada-press";
import React, { useEffect, useState, type CSSProperties } from "react";
import { AbsoluteFill, cancelRender, Composition, continueRender, delayRender, Easing, interpolate, registerRoot, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { RoutePressDrawing } from "../../../app/components/RoutePressDrawing";
import { EditionMotif } from "../../../app/components/blog/EditionMotif";
import { routePress, type RoutePressKey } from "../../../app/data/route-press";
import { motionStories, motionStorySlugs, type MotionStory } from "../../../app/data/article-motion";
import { articleBySlug } from "../../../app/data/blog";

// Review entry only. Every proof pulls the actual page SVG, not a substitute
// illustration or a captured screenshot. The two aliases are printed on their
// canonical entries; the site-verification token is not an editorial page.
type Key = RoutePressKey | MotionStory;
type Score = readonly [entranceEnd: number, holdUntil: number, transferEnd: number, dx: number, dy: number, degrees: number, action: string, destination: string];
const scores: Record<Key, Score> = {
  home: [.76,1.33,2.05,1,-8,-3,"Lift the top sheet","Expose the unrun check"],
  work: [.88,1.42,2.12,-7,3,-2,"Fan the drawers","Hold four choices"],
  blog: [.65,1.20,1.94,5,-4,4,"Riffle a section","Find the writing index"],
  "automated-security-helper": [.82,1.34,2.12,9,1,-1,"Comb the slips","Keep both project marks"],
  "cloudformation-guard": [.72,1.27,1.92,0,8,0,"Lower the die","Register the matching test"],
  "nix-windows": [.92,1.42,2.03,6,-3,1,"Set the footing","Distinguish the fork"],
  "agent-systems": [.71,1.29,2.18,10,0,0,"Feed the decision","Cross the session break"],
  about: [.88,1.40,2.04,5,4,2,"Lift one crossing","Keep the work in context"],
  credentials: [.67,1.22,1.97,0,7,0,"Press the seal","Leave an issuer impression"],
  proof: [.90,1.41,2.10,9,-3,-2,"Move the loupe","Land on the public record"],
  capabilities: [.75,1.31,2.04,7,2,0,"Open the joint","Fit a named capability"],
  method: [.86,1.40,2.19,-4,5,5,"Swing the compass","Keep its point fixed"],
  decisions: [.77,1.31,2.04,1,3,-5,"Tip the beam","Keep the cost visible"],
  models: [.72,1.26,1.99,5,-6,4,"Align the charts","Separate the two marks"],
  "not-found": [.69,1.24,1.94,-6,4,-5,"Turn the torn sheet","Recover an intact route"],
  "workspace-security": [.81,1.38,2.14,3,8,-2,"Open the address book","Keep the project address"],
  "one-definition-many-agent-tools": [.93,1.48,2.24,4,-3,5,"Fan the editions","Check the receiving form"],
  "reproducible-security-checks": [.73,1.24,2.02,0,8,0,"Slide the inputs","Keep the tool edge fixed"],
  "security-feedback-where-you-work": [.75,1.36,2.13,-8,1,-2,"Move the note","Dock it by the work"],
  "handoffs-that-carry-the-work": [.88,1.41,2.22,6,-3,-6,"Fold the handoff","Carry the reviewed reason"],
  "integrity-bound-yarn-pnp-for-bazel": [.85,1.35,2.18,-7,2,-2,"Separate the cut checks","Verify before loading"],
  "typed-svg-dom": [.97,1.50,2.25,2,-7,6,"Lift the tracing sheets","Keep the typed value"],
  "aws-labs-mcp": [.76,1.29,2.13,0,-7,1,"Open one aperture","Keep capabilities separate"],
  "cloud-runtime": [.79,1.34,2.18,-4,3,-4,"Lift a proof mark","Preserve the contract"],
  "zero-findings": [.69,1.28,2.06,0,-9,2,"Lift the carbon copy","Read the missing check"],
  "slowest-shard": [.95,1.46,2.23,10,0,0,"Move a test block","Keep each test once"],
  "support-is-a-matrix": [.83,1.37,2.15,5,-2,-6,"Register the masks","Name the checked build"],
  "where-the-proof-stops": [.91,1.43,2.23,5,-4,2,"Follow the survey line","Stop at the proof boundary"],
  "ash-github-actions": [.84,1.38,2.14,8,0,0,"Drive the quoin","Lock the forme"],
  "nix-on-windows": [.86,1.40,2.16,0,6,0,"Lay the lower tray","Leave the empty boxes marked"],
};
const keys: Key[] = [...Object.keys(routePress) as RoutePressKey[], ...motionStorySlugs];
if (keys.length !== 28 || new Set(keys).size !== keys.length) throw Error("Expected 28 distinct page artworks");
const isRoute = (k:Key): k is RoutePressKey => Object.hasOwn(routePress,k);
const aliases: Partial<Record<Key,string>> = {about:"/career/",proof:"/evidence/"};
const cases = new Set(["automated-security-helper","cloudformation-guard","nix-windows","agent-systems"]);
const routeFor=(k:Key)=>!isRoute(k)?`/blog/${k}/`: k==="home"?"/":k==="not-found"?"/404.html":cases.has(k)?`/work/${k}/`:`/${k}/`;
const design=(k:Key)=>{
  if(isRoute(k)){const r=routePress[k];return {stock:r.stock,ink:r.ink,accent:pressRun(k).spot,material:r.material,title:r.label};}
  const a=motionStories[k];return {stock:a.paper,ink:a.ink,accent:pressRun(k).spot,material:a.material,title:articleBySlug(k)!.title};
};
const T={paper:"#f7f2e8",ink:"#282a26",rail:"#aba89d",sub:"#545c54",red:"#8d4138",face:'"Press News", Georgia, serif',sans:'"Press Instrument", Arial, sans-serif',ease:Easing.bezier(.47,.03,.23,1)};
const FPS=30, seconds=2.60, frames=Math.round(seconds*FPS);
const positions=[0,1.07,2.43] as const;
const at=(s:number,a:number,b:number)=>interpolate(s,[a,b],[0,1],{easing:T.ease,extrapolateLeft:"clamp",extrapolateRight:"clamp"});
type InkVars = CSSProperties & Record<`--${string}`,string | number>;
function Typeface(){
  const [guard]=useState(()=>delayRender("Wait for local press faces"));
  useEffect(()=>{Promise.all([document.fonts.load('500 44px "Press News"'),document.fonts.load('600 24px "Press Instrument"')]).then(out=>{
    if(out.some(list=>list.length===0))throw Error("Missing press face");continueRender(guard);
  }).catch(cancelRender);},[guard]);
  return <style>{`
  @font-face{font-family:"Press News";src:url("${staticFile("fonts/newsreader-variable.woff2")}") format("woff2");font-weight:200 800}
  @font-face{font-family:"Press Instrument";src:url("${staticFile("fonts/instrument-sans-variable.woff2")}") format("woff2");font-weight:400 700}
  .press-stage svg{display:block;width:100%;height:100%;overflow:visible}
  .press-stage svg.route-press-drawing{height:auto;aspect-ratio:900/220;overflow:visible}
  .press-stage .edition-ink-near,.press-stage .press-near,.press-stage .route-press__near{transform-box:fill-box;transform-origin:50% 65%;transform:translate(var(--plate-dx),var(--plate-dy)) rotate(var(--plate-turn))}
  .press-stage .edition-ink-far,.press-stage .press-far,.press-stage .route-press__far{transform-box:fill-box;transform-origin:50% 65%;transform:translate(var(--plate-far-x),var(--plate-far-y))}
  `}</style>;
}
function Stage({id,s}:{id:Key;s:number}){
  const p=design(id),[entry,hold,finish,dx,dy,angle]=scores[id];
  const e=at(s,.08,entry), t=at(s,hold,finish), phase=.52*e+.48*t;
  const swing=e-t;
  const vars:InkVars={
    "--press-stock":p.stock,"--press-paper":p.stock,"--press-ink":p.ink,"--press-accent":p.accent,"--press-material":p.material,
    "--press-stock-base":p.stock,"--press-ink-base":p.ink,"--press-accent-base":p.accent,"--press-material-base":p.material,
    "--edition-paper":p.stock,"--edition-ink":p.ink,"--edition-accent":p.accent,"--edition-material":p.material,
    "--plate-dx":`${swing*dx}px`,"--plate-dy":`${swing*dy}px`,"--plate-turn":`${swing*angle}deg`,
    "--plate-far-x":`${-dx*swing*.25}px`,"--plate-far-y":`${-dy*swing*.25}px`,
    position:"relative",height:"100%",width:"100%",overflow:"hidden",color:p.ink,
    background:`linear-gradient(110deg,${p.stock},${p.stock} 46%,${p.material}75)`,
  };
  const inset={position:"absolute",inset:"4% 2%",display:"grid",placeItems:"center"} as const;
  return <div className="press-stage" style={vars}>
    {isRoute(id)?<div style={inset}><RoutePressDrawing id={id} phase={phase}/></div>:
      (["cover","seam","source"] as const).map((pose,i)=>{
        const opacity=[1-e,e-t,t][i];if(opacity<.001)return null;
        // The aperture follows the same geometry as the website: the opening
        // is a whole drawing, the chapter a narrow cut, the source an impression.
        const ratio=[720/440,720/130,720/204][i];
        return <div key={pose} style={{...inset,opacity}}><div style={{width:"95%",maxHeight:"100%",height:"auto",aspectRatio:String(ratio),overflow:"hidden"}}><EditionMotif slug={id} phase={pose} index={i===1?1:0}/></div></div>;
      })}
    <div style={{position:"absolute",inset:0,pointerEvents:"none",boxShadow:`inset 1px 0 ${p.ink}20,inset -1px 0 ${p.ink}12`}}/>
  </div>;
}
const tab:CSSProperties={fontFamily:T.sans,fontSize:14,fontWeight:650,letterSpacing:1.4,textTransform:"uppercase"};
function Page({id, s:explicit}:{id:Key;s?:number}){
  const f=useCurrentFrame(),{fps}=useVideoConfig(),s=explicit??f/fps,p=design(id);
  const score=scores[id], cue=s<score[0]? "Opening impression" : s<score[1]? score[6]:score[7];
  return <AbsoluteFill style={{background:p.stock,color:p.ink,fontFamily:T.sans,padding:"4% 5% 3%"}}>
    <div style={{...tab,display:"flex",justifyContent:"space-between",borderBottom:`2px solid ${p.ink}`,paddingBottom:"1%"}}><span>Madison Hope Steiner</span><span>Press {String(keys.indexOf(id)+1).padStart(2,"0")}</span></div>
    <div style={{fontFamily:T.face,fontSize:45,fontWeight:500,letterSpacing:-1.3,lineHeight:1.04,margin:"2.4% 0 1.5%",minHeight:48}}>{p.title}</div>
    <div style={{flex:1,minHeight:0}}><Stage id={id} s={s}/></div>
    <div style={{marginTop:"1.6%",borderTop:`1px solid ${p.ink}80`,paddingTop:"1.7%",display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:12}}>
      <span style={{fontSize:20,fontFamily:T.face}}>{cue}</span><span style={{fontSize:12,color:p.ink}}>{routeFor(id)}</span>
    </div>
  </AbsoluteFill>;
}
function Artwork({id}:{id:Key}){return <><Typeface/><Page id={id}/></>;}
const groups=keys.reduce<Key[][]>((out,k,i)=>{(out[Math.floor(i/4)]??=[]).push(k);return out;},[]);
function Sheet(){
  const group=useCurrentFrame(),items=groups[group];
  return <AbsoluteFill style={{background:T.paper,color:T.ink,fontFamily:T.sans}}>
    <Typeface/><div style={{position:"absolute",left:44,right:44,top:30,display:"flex",justifyContent:"space-between",...tab,borderBottom:`1px solid ${T.ink}`,paddingBottom:13}}><span>Madison Hope Steiner · Site press</span><span>Proof {group+1} / {groups.length}</span></div>
    <div style={{position:"absolute",left:42,top:79,fontFamily:T.face,fontSize:51,letterSpacing:-1.8}}>The motion register</div>
    {["01  /  Opening","02  /  Held impression","03  /  Transfer"].map((v,i)=><div key={v} style={{position:"absolute",top:147,left:384+i*337,...tab,color:T.sub}}>{v}</div>)}
    {items.map((k,i)=>{
      const y=185+i*232,p=design(k);
      return <React.Fragment key={k}><div style={{position:"absolute",top:y,left:44,right:44,borderTop:`1px solid ${T.rail}`}}/>
        <div style={{position:"absolute",top:y+19,left:44,width:309}}>
          <div style={{...tab,fontSize:12,color:T.red}}>{String(group*4+i+1).padStart(2,"0")} / {isRoute(k)?"Page":"Essay"}</div>
          <div style={{fontFamily:T.face,fontSize:p.title.length>47?26:30,letterSpacing:-.5,lineHeight:1.04,margin:"9px 0 6px"}}>{p.title}</div>
          <div style={{fontSize:14,lineHeight:1.4,color:T.sub,overflowWrap:"anywhere"}}>{routeFor(k)}{aliases[k]&&<><br/>Also {aliases[k]}</>}</div>
          <div style={{fontSize:15,color:T.ink,marginTop:10,lineHeight:1.2}}>{scores[k][6]} → {scores[k][7]}</div>
        </div>
        {positions.map((s,j)=><div key={s} style={{position:"absolute",left:384+j*337,top:y+19,width:321,height:185}}><Stage id={k} s={s}/></div>)}
      </React.Fragment>;
    })}
    <div style={{position:"absolute",left:44,right:44,bottom:28,borderTop:`1px solid ${T.ink}`,paddingTop:12,display:"flex",justifyContent:"space-between",fontSize:15,color:T.sub}}><span>Actual page artwork · three authored poses · 28 distinct canonical designs</span><span>Portfolio / Working proofs</span></div>
  </AbsoluteFill>;
}
function Flipbook(){
  const f=useCurrentFrame(),{fps}=useVideoConfig(),group=Math.floor(f/frames),s=(f%frames)/fps;
  return <AbsoluteFill style={{background:T.ink,display:"grid",gridTemplateColumns:"1fr 1fr",gridTemplateRows:"1fr 1fr",gap:2}}>
    <Typeface/>{groups[group].map(k=><div key={k} style={{position:"relative",overflow:"hidden",containerType:"size"}}>
      <div style={{position:"absolute",width:900,height:560,transformOrigin:"0 0",scale:"0.60"}}><Page id={k} s={s}/></div>
    </div>)}
  </AbsoluteFill>;
}
function Root(){return <>
  {keys.map(id=><Composition key={id} id={`Press-${id}`} component={Artwork} defaultProps={{id}} durationInFrames={frames} fps={FPS} width={900} height={560}/>)}
  <Composition id="SitePressSheets" component={Sheet} durationInFrames={groups.length} fps={FPS} width={1440} height={1190}/>
  <Composition id="SitePressFlipbook" component={Flipbook} durationInFrames={groups.length*frames} fps={FPS} width={1080} height={672}/>
</>;}
registerRoot(Root);
