// Private editorial contact sheets. Geometry is drawn in printer's points, not
// browser coordinates. Nested SVG viewports crop the artwork without shared IDs.
import a from "./folio-a.json" with { type: "json" };
import b from "./folio-b.json" with { type: "json" };
import c from "./folio-c.json" with { type: "json" };

const folios = [...a, ...b, ...c];
const escape = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"',"&quot;");
const serif = "Georgia,'Times New Roman',serif", sans = "Arial,Helvetica,sans-serif";
const repeat = (n, fn) => Array.from({ length:n }, (_,i) => fn(i)).join("");
const text = (x,y,s,n=11,opts="") => `<text x="${x}" y="${y}" font-size="${n}" ${opts}>${escape(s)}</text>`;
const small = (x,y,s,n=8,opts="") => text(x,y,s,n,`font-family="${sans}" font-weight="700" letter-spacing=".75" ${opts}`);
const path = (d,fill="none",stroke="none",w=1,opts="") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${opts}/>`;
const line = (d,k,w=1,opts="") => path(d,"none",k,w,opts);
const rect = (x,y,w,h,k,opts="") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${k}" ${opts}/>`;
const circle = (x,y,r,k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${k}"/>`;
const group = (t,s) => `<g transform="${t}">${s}</g>`;
const words = (s,n) => s.split(/\s+/).reduce((rows,w) => {const last=rows.length-1;if(!rows.length || (rows[last]+" "+w).length>n)rows.push(w);else rows[last]+=" "+w;return rows;},[]);
const typeset = (lines,x,y,size,leading,opts="") => lines.map((s,i)=>text(x,y+i*leading,s,size,opts)).join("");
const strokes = (x,y,n,w,ink,step=7) => repeat(n,i=>line(`M${x} ${y+i*step}h${w*[1,.91,.97,.64,.94,.79][i%6]}`,ink,.7));

// Every specimen has its own silhouette and its own internal state between
// proof sheets. All content is illustrative; these are not real run records.
const motifs = {
  "workspace-security"({i,p,h,m},f){
    const leaf=(x,name)=>group(`translate(${x} 0)`,path("M0 17Q43 6 95 16V103Q47 92 0 103Z",p,i,1.4)+small(8,32,name,7)+line("M8 36h77",i)+text(8,54,"src/api.py",12)+strokes(8,65,4,70,i,6));
    return path("M0 27Q46 10 99 22Q145 9 200 22V114Q143 103 99 113Q48 100 0 113Z",m,i)+leaf(3,"APPLICATION")+leaf(100,"SERVICE")+line("M99 18v87",i,2)+path(`M1 ${37+f*10}h14v11H1Z`,h)+line(`M17 ${53+f*7}h61`,h,1.8);
  },
  "one-definition-many-agent-tools"({i,p,h,m},f){
    const sheets=repeat(6,n=>group(`rotate(${(5-n)*(3+f)} 93 92)`,path("M35 3h109l19 17v85H35Z",n===5?p:m,i,1)+line("M144 3v17h18",i)));
    return sheets+path("M96 23l16 19-16 19-16-19Z",h,i)+path("M96 30l10 12-10 12-10-12Z",p)+small(49,77,["MASTER COPY","ONE DEFINITION","PROOF COPY","THE IMPRINT"][f],8)+line("M49 85h81",i)+repeat(15,n=>line(`M${37+n*8} 101v${n%5?5:9}`,i,1.1));
  },
  "reproducible-security-checks"({i,p,h,m},f){
    const slip=(x,y,n,a)=>group(`translate(${x} ${y}) rotate(${a})`,path("M0 0h84v40H0Z",p,i)+small(6,12,"DATA / SPECIMEN",6.7)+text(6,31,n,16));
    return group("rotate(-5 90 55)",rect(12,-8,29,145,m)+line("M13 -8v145M40 -8v145",i,1.6)+repeat(18,n=>line(`M13 ${n*7}h${n%4?6:15}`,i))+path("M4 20h49v13H31v19H18V33H4Z",h,i)+slip(59,18,"Date A",1)+slip(79+f*4,65,"Date B",-4)+line("M45 106h135",i,1.8));
  },
  "security-feedback-where-you-work"({i,p,h,m},f){
    return path("M9 3h133v112H9Z",p,i)+repeat(6,n=>small(18,19+n*16,String(n+39),8)+line(`M39 ${17+n*16}h${[74,49,81,66,52,59][n]}`,i,.8))+
      path(`M103 ${36+f*4}l13 -9h78v47h-79l-12-8Z`,m,i,1.4)+small(120,51+f*2,"LINE 42",9)+strokes(120,60+f*2,2,55,i,4)+circle(110,54+f*3,2.5,h)+line("M35 66h47",h,3)+line("M83 66Q101 65 106 56",h,1.4);
  },
  "handoffs-that-carry-the-work"({i,p,h,m},f){
    const leaf=(x,name)=>group(`translate(${x} 0)`,path("M0 18Q40 9 89 18v76Q40 84 0 94Z",p,i)+small(6,30,name,6.8)+["Why","Now","Next"].map((s,n)=>text(6,45+n*15,s,9)+line(`M31 ${44+n*15}h45`,i,.7)).join(""));
    return path("M0 25Q50 11 99 23q46-13 100 0v79q-49-12-100-1Q49 91 0 104Z",m,i,2)+leaf(7,"SHIFT / OUT")+leaf(100,"SHIFT / IN")+line("M98 16v84",i,2)+path("M77 14l9-1 1 75-5-4-4 7Z",h)+group(`rotate(${-9+f*3} 159 91)`,rect(125,81,69,25,m,`stroke="${i}"`)+small(129,92,"PROPOSED",6)+line("M129 99h46",i,.6));
  },
  "integrity-bound-yarn-pnp-for-bazel"({i,p,h,m},f){
    const teeth="l-7 9-6-9-7 15-6-15-6 7-7-7-6 12-6-12-7 6-5-6";
    return group(`rotate(${[-13,-4,0,7][f]} 105 55)`,path("M8 38h122c12-30 61-29 65 5 5 31-35 50-58 24H92"+teeth+"H8Z",h,i,2)+circle(169,47,11,p)+line("M16 46h111",i,1.4))+path("M7 91h113l10-9h62v21H7Z",m,i)+repeat(5,n=>line(`M${23+n*17} 91v8`,i));
  },
  "typed-svg-dom"({i,p,h,m},f){
    return repeat(7,n=>group(`translate(${41-n*(1.2+f*.25)} ${8+n*1.2})`,path("M0 0h120l12 11v82H0Z",n===6?p:m,i,.8)+circle(8,8,2,i)))+
      text(46,98,"R",112,`fill="${i}" font-family="Georgia,serif" font-weight="bold"`)+line("M36 100h137",h,3)+small(177,84,"07",9);
  },
  "aws-labs-mcp"({i,p,h,m},f){
    const cut=(d)=>path(d,p);
    return group(`rotate(${[-4,1,0,-2][f]} 100 55)`,path("M7 9l181-6 7 103-184 7Z",i)+cut("M19 22l63-4 2 34-62 5Z")+cut("M102 18h70l3 34-72-2Z")+cut("M22 66l65-5 1 33-65 4Z")+cut("M107 61l68 1-3 32-64 3Z")+
    path("M34 41l21-14 17 14-22 7Z",m,i)+path("M51 37l3-10 9 13Z",h,i)+rect(119,25,37,19,m,`stroke="${i}"`)+circle(127,31,2,i)+line("M120 42l10-8 6 3 6-6 12 10",i,1.3)+path("M36 76h24v-7h8v7h8v8h-8v6h-8v-6H36Z",m,i)+repeat(5,n=>line(`M113 ${68+n*5}l49 -2`,i,2)));
  },
  "cloud-runtime"({i,p,h,m},f){
    return group(`rotate(${[-6,0,4,-2][f]} 90 56)`,path("M25 -4h140v124H25Z",p,i)+strokes(49,18,4,97,i,7)+strokes(49,60,5,101,i,7)+text(27,46,"{",49,`fill="${i}"`)+line("M79 47l7-10 7 10M125 55l5 4 11-15M103 83l47 1",h,3))+path("M151 89l17-3-6 7Z",m,i);
  },
  "zero-findings"({i,p,h,m},f){
    const holes=(x)=>repeat(6,n=>circle(x,15+17*n,2.6,p));
    const form=(x,y,back)=>group(`translate(${x} ${y}) rotate(${back?-5:3} 60 54)`,path("M0 0h92v104l-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4-5 4-7-4Z",back?m:p,i,1.2)+rect(0,0,11,104,back?i:h)+holes(5.5)+small(19,15,back?"SCAN / A":"SCAN / B",7)+text(24,83,"0",79,`fill="${i}"`)+line("M15 90h69",i,.9,'stroke-dasharray="2 2"')+small(21,101,back?"3 OF 3":"2 OF 3",6.6));
    return form(9,0,true)+form(91+f*2,4,false);
  },
  "slowest-shard"({i,p,h,m},f){
    const len=f<2?[80,90,162,50,65]:[100,110,105,117,96];
    return group(`rotate(${f===0?-6:0} 105 60)`,repeat(5,n=>path(`M15 ${15+n*15}h${len[n]}l-3 4 3 3-3 4H15Z`,n===2?h:m,i,1)+repeat(4,j=>line(`M${22+j*9} ${17+n*15}v7`,i,.65)))+rect(f<2?178:132,8,4,87,i)+line("M13 97h176",i,1.6)+repeat(26,n=>line(`M${14+n*7} 97v${n%5?4:9}`,i,.7)));
  },
  "support-is-a-matrix"({i,p,h,m},f){
    const spread=[12,8,3,0][f];
    return repeat(3,n=>group(`translate(${24+n*8} ${6+n*4}) rotate(${(n-1)*spread} 71 48)`,path("M0 0H135V89H0ZM12 12v7h7v-7ZM28 28v33h32V28ZM78 28v33h33V28Z",[m,p,h][n],i,1.2,'fill-rule="evenodd"')+line("M8 73h117",i,.8)+small(9,83,["SDK LOCATION","COMPONENT","CAPABILITY"][n],6.7)));
  },
  "where-the-proof-stops"({i,p,h,m},f){
    const coast="M0 0H132l-4 14 6 12-7 13 5 12-6 12 4 14-8 12 6 12-5 14H0Z";
    return path(coast,m)+repeat(9,n=>line(`M-10 ${3+n*12}C13 ${20+n*10} 24 ${-20+n*13} 46 ${11+n*10}S75 ${22+n*9} 106 ${4+n*12}`,i,.55))+
    line("M132 0l-4 14 6 12-7 13 5 12-6 12 4 14-8 12 6 12-5 14",i,1.7)+line("M5 81l35-22 20 7 24-30 20 9 23-6",h,3)+[[40,59],[60,66],[84,36],[104,45],[127,39]].map(([x,y])=>circle(x,y,3,h)).join("")+small(139,55,"OUTSIDE",6.6)+small(139,66,"THE MODEL",6.6)+(f>1?line("M130 40h15v5",i,1):"");
  }
};

const copy = {
  "workspace-security":["Ownership","An identical path can belong to two different projects.","Keep the project and its path together."],
  "one-definition-many-agent-tools":["Editions","A shared definition takes a different shape in each receiving tool.","Generating a wrapper is not testing its installation."],
  "reproducible-security-checks":["Registration","Hold the scanner still. Check what else changed between runs.","The tool environment is one input, not the whole result."],
  "security-feedback-where-you-work":["Correspondence","A finding needs an address before an editor can put it beside the work.","The editor reads a result; the configured scanner produces it."],
  "handoffs-that-carry-the-work":["Shift notes","A decision can cross the fold without carrying the entire transcript.","Pass on the reason, the present state and the next action."],
  "integrity-bound-yarn-pnp-for-bazel":["Specimens","A matching filename is not proof that the same file was loaded.","The cut profile compares more than content."],
  "typed-svg-dom":["Anatomy","The outline of one letter sits above several layers of document structure.","A typed document model is not a complete renderer."],
  "aws-labs-mcp":["Cabinet study","Four public contributions occupy four different rooms.","Each room has its own source and its own boundary."],
  "cloud-runtime":["Corrections","A preview, an update, an export and a runtime name each need their own mark.","Read each contribution against its own source."],
  "zero-findings":["Run records","Two records print the same number. They do not support the same decision.","Neither zero approves a release."],
  "slowest-shard":["Timing paper","The last lane sets the wait even when every lane has the same number of files.","A modeled peak load is not elapsed build time."],
  "support-is-a-matrix":["Registration","The SDK, the component and the chip answer different questions.","Compilation on a listed target is a bounded check."],
  "where-the-proof-stops":["Survey sheet","The line ends where the theorem stops describing execution.","Native execution lies outside the modeled boundary."]
};

const stages = ["Opening","Running margin","Chapter","Source colophon"];
// Final printer's marks are not repeat thumbnails of the covers. The object
// has become a rule, a cut edge, a punch, or an address filed at the source.
const imprint={
  "workspace-security":({i,h})=>path("M7 1v32h14v74h-14l-6 9V1Z",h)+small(31,32,"PROJECT ADDRESS")+text(30,66,"Application",22)+line("M32 75h132",i,1)+text(32,94,"src/api.py",13),
  "one-definition-many-agent-tools":({i,h})=>path("M8 39l15-20 15 20-15 20Z",h)+small(52,34,"DEFINITION  /  ADAPTER")+small(52,51,"RECEIVING CHECK")+line("M7 73h183",i,1)+repeat(15,k=>small(8+(k%8)*23,86+Math.floor(k/8)*15,String(k+1).padStart(2,"0"),7)),
  "reproducible-security-checks":({i,h})=>rect(3,9,8,96,i)+repeat(14,k=>line(`M13 ${12+k*7}h${k%3?5:11}`,i))+small(37,36,"SCANNER TOOLS")+text(37,62,"Same environment.",15)+line("M36 75h122",h,2)+small(37,94,"CHECK THE OTHER INPUTS",6.6),
  "security-feedback-where-you-work":({i,h})=>text(0,70,"42",58)+line("M65 47h19l7-9h92",h,2)+small(92,32,"SOURCE / LINE")+small(89,61,"WORKSPACE TRUST",7)+rect(89,69,94,8,i)+small(89,91,"EXECUTION STOPS",6.4),
  "handoffs-that-carry-the-work":({i,p,h,m})=>path("M7 7h125v91H7Z",m,i)+path("M16 1h126v91H16Z",p,i)+small(23,25,"NEXT SHIFT")+text(24,45,"Test the older inputs.",11)+line("M24 56h98",i,.7)+group("rotate(-7 140 78)",rect(97,61,94,34,m,`stroke="${h}"`)+small(104,75,"PROPOSED",6.7)+line("M104 86h65",i,.7)),
  "integrity-bound-yarn-pnp-for-bazel":({i,h})=>path("M3 8h187v23l-14 9-12-9-17 17-12-17-12 11-15-11-13 20-13-20-13 9-10-9H3Z",h,i)+small(7,70,"FIVE CUTS   /   BEFORE LOAD",7.3)+repeat(5,k=>line(`M${8+k*36} 83v13h27`,i,1.3)),
  "typed-svg-dom":({i,h})=>text(1,84,"R",91,`fill="${i}" font-weight="bold"`)+repeat(7,k=>line(`M${91+k*3} ${14+k*8}h${96-k*3}`,i,k===6?2:1))+small(93,87,"DOCUMENT MODEL",7)+rect(93,93,93,2,h),
  "aws-labs-mcp":({i,p})=>path("M0 23l188-10 2 46L2 68Z",i)+repeat(4,k=>path(`M${11+k*45} 32l31-2 1 16-31 2Z`,p))+small(6,87,"FOUR INDEPENDENT REVIEWS",7),
  "cloud-runtime":({i,h})=>text(0,78,"{",80,`fill="${i}"`)+line("M45 60l16-27 14 27M97 56l10 9 20-29M148 61l37-3",h,4)+line("M4 88h183",i,.8)+small(5,103,"CORRESPONDING SOURCES",7.3),
  "zero-findings":({i,p,h,m})=>path("M5 19h180v67l-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-4 3Z",m,i)+rect(5,19,13,67,i)+repeat(5,k=>circle(11.5,26+k*13,2,p))+small(25,38,"ILLUSTRATIVE TEAR-OFF",6.7)+text(25,55,"A  /  Review within scope.",10.8)+text(25,75,"B  /  Investigate or rerun.",10.8)+line("M24 62h149",h,.85),
  "slowest-shard":({i,h})=>rect(5,22,162,8,i)+rect(5,36,107,8,i)+rect(169,12,4,42,h)+line("M4 56h183",i,1.3)+repeat(23,k=>line(`M${5+k*8} 57v${k%4?5:10}`,i))+small(5,88,"MODELED LOAD  ≠  ELAPSED TIME",7),
  "support-is-a-matrix":({i,p,h,m})=>path("M0 16h189v66H0ZM15 31v34h34V31ZM74 31v34h34V31ZM133 31v34h34V31Z",m,i,1.2,'fill-rule="evenodd"')+path("M72 29h38v38H72Z",h)+path("M148 31l17 28h-34Z",p,i)+small(1,103,"NAMED CONDITIONS   /   EXCLUSIONS",7),
  "where-the-proof-stops":({i,h,m})=>path("M0 8h101l-6 9 4 11-5 10 5 8-5 9 3 8-3 12 5 10-3 10 3 10H0Z",m)+line("M0 74l26-23 18 8 25-29 26 9",h,3)+circle(95,39,3,h)+small(104,46,"NATIVE EXECUTION",6.3)+small(104,60,"OUTSIDE THEOREM",6.3)+line("M4 104h180",i,.7)
};
const mimeSource = url => {
  const [,owner,repo,kind,ref] = new URL(url).pathname.split("/");
  return [owner+"/"+repo,kind==="pull"?"Review / #"+ref:"Pinned source / "+ref.slice(0,8)];
};

/** A static, light-paper miniature. Use in HTML, srcdoc, or as an SVG document. */
export function plate(slug, phase, width=340) {
  const j=folios.findIndex(s=>s.slug===slug), f=folios[j];
  if(!f || !Number.isInteger(phase) || phase<0 || phase>3) throw new RangeError("Unknown editorial plate or phase");
  if(!Number.isFinite(width)||width<=0)throw new RangeError("Plate width must be positive");
  const {ink:i,paper:p,accent:h}=f, m=/^#[0-9a-f]{6}$/i.test(f.material)?f.material:["#dccba7","#d6d6c8","#bdd2c7","#c4ced4"][j-9];
  const colors={i,p,h,m}, [topic,thesis,limit]=copy[slug], no=String(j+1).padStart(2,"0");
  const art=(x,y,w,height,view="0 0 200 115")=>`<svg x="${x}" y="${y}" width="${w}" height="${height}" viewBox="${view}" preserveAspectRatio="xMidYMid meet" overflow="hidden">${motifs[slug](colors,phase)}</svg>`;
  const left=17,right=303, label=(x,y,s)=>small(x,y,s,8), rule=(y,w=1)=>line(`M17 ${y}H303`,i,w);
  const headline=(s,y,n=25,max=25,leading=26)=>typeset(words(s,max),left,y,n,leading,'letter-spacing="-.8"');
  const caption=(s,x,y,max=42)=>typeset(words(s,max),x,y,10,13,`font-family="${sans}"`);
  const paragraph=(s,x,y,max=24)=>typeset(words(s,max),x,y,13.2,17);
  const mast=small(left,17,"MADISON HOPE STEINER",8)+small(right,17,"FIELD NOTES / "+no,7.2,'text-anchor="end"')+rule(23,1.4);
  const end=rule(414)+small(left,429,topic.toUpperCase()+"   /   DESIGN PROOF",7)+small(right,429,no+"."+String(phase+1).padStart(2,"0"),7,'text-anchor="end"');
  const chapter=f.chapters[Math.min(1,f.chapters.length-1)], [repository,reference]=mimeSource(f.source);
  let page="";
  if(phase===0){
    const highArt=[1,5,6,8,10,12].includes(j);
    page=label(17,43,"FEATURE ESSAY    /    "+topic.toUpperCase());
    if(highArt) page+=art(0,56,320,164)+rule(225)+headline(f.title,254,25,26,26);
    else page+=headline(f.title,77,25,26,26)+art(0,147,320,175);
    page+=rule(326)+small(17,343,"BY MADISON HOPE STEINER",7)+paragraph(thesis,17,366,44)+small(right,403,"ILLUSTRATED PROOF",6.7,'text-anchor="end"');
  }else if(phase===1){
    page+=small(17,47,"RUNNING HEAD    /    "+topic.toUpperCase(),7.8)+headline(f.artTitle,79,23,26,25)+rule(127)+
      line("M157 137v247",i,.7)+label(17,151,"MARGIN NOTE")+paragraph(thesis,17,178,20)+strokes(17,277,5,119,i,6)+
      art(162,141,158,187,"18 2 150 105")+small(166,345,"SPECIMEN  /  "+no,7)+caption(limit,166,366,24)+
      small(17,396,"READING COLUMN",7);
  }else if(phase===2){
    page+=text(12,125,"02",105,`fill="${i}" letter-spacing="-9"`)+small(156,61,"CHAPTER TWO",8)+
      typeset(words(chapter.title,21),156,83,15,17)+rule(137,2)+art(0,151,320,170)+rule(329)+
      small(17,347,topic.toUpperCase()+"   /   PLATE DETAIL",7.7)+paragraph(limit,17,373,43);
  }else{
    page+=small(17,47,"END MATTER   /   "+topic.toUpperCase(),7.8)+text(16,90,"Source colophon",34,'letter-spacing="-1.3"')+rule(105,2)+
      paragraph(limit,17,131,43)+group("translate(25 179) scale(1.33)",imprint[slug](colors))+
      rect(0,323,320,82,i)+group("",small(17,344,"SOURCE     /     "+no,8,`fill="${p}"`)+text(17,366,repository,12,`fill="${p}" font-family="${sans}"`)+text(17,389,reference,15,`fill="${p}"`));
  }
  const desc=f.artTitle+" — "+stages[phase]+". "+[f.opening,thesis+" The specimen continues in the outer margin.",chapter.action,f.ending][phase];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width*440/320}" viewBox="0 0 320 440" style="display:block;max-width:100%;height:auto" role="img" aria-label="${escape(desc)}"><title>${escape(desc)}</title>${rect(0,0,320,440,p)}<g fill="${i}" font-family="${serif}">${mast}${page}${end}</g></svg>`;
}
