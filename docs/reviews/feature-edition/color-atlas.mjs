// Run with node --import tsx after the static export. Artwork comes from that
// HTML, so this review prints the same drawing the visitor actually receives.
import {readFile,writeFile} from "node:fs/promises";
import {join,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import parser from "next/dist/compiled/node-html-parser/index.js";
import {editionRuns,pressRun} from "../../../app/data/wada-press.ts";
const root=fileURLToPath(new URL("../../../",import.meta.url)), output=process.argv[2];
if(!output) throw Error("Supply an external review-output directory.");
const artNotes=await readFile(new URL("./wada-council.md",import.meta.url),"utf8");
const notes=new Map(artNotes.split("\n").map(x=>x.match(/^\| ([\w-]+) \| \d+ \| (.+?) \|$/)).filter(Boolean).map(m=>[m[1],m[2]]));
const cases=["automated-security-helper","cloudformation-guard","agent-systems","nix-windows"];
const escape=x=>x.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
const cards=await Promise.all(Object.keys(editionRuns).map(async (id,i)=>{
  const page=i<15?id==="home"?"/":id==="not-found"?"/404.html":cases.includes(id)?"/work/"+id+"/":"/"+id+"/":"/blog/"+id+"/";
  const html=parser.parse(await readFile(join(root,"pages-dist",page,page.endsWith("/")?"index.html":""),"utf8"));
  const svg=html.querySelector(".route-press__art svg, .edition-cover__art svg");
  if(!svg||!notes.has(id))throw Error("Missing print or note: "+id);
  const p=pressRun(id), h1=html.querySelector("h1").textContent;
  return '<article id="'+id+'" style="--stock:'+p.stock+';--ink:'+p.ink+';--mat:'+p.material+';--spot:'+p.spot+';--night:'+p.nightSpot+'"><div class="print" aria-hidden="true">'+svg.outerHTML+'</div><div class="text"><small>Combination '+p.number+' · '+(i<15?'Page':'Essay')+'</small><h2>'+escape(h1)+'</h2><p>'+escape(notes.get(id))+'</p><a href="http://127.0.0.1:4231'+page+'">Open page</a></div></article>';
}));
const style=`
*{box-sizing:border-box}body{margin:0;background:#fbf5eb;color:#34454c;font:16px/1.5 system-ui}main{max-width:94rem;margin:auto;padding:clamp(1rem,4vw,4rem)}header{border-block:2px solid;margin-bottom:1rem;padding-block:1rem 1.8rem}h1,h2{font-family:Georgia,serif;line-height:1.06;font-weight:500;text-wrap:balance}h1{font-size:clamp(2.6rem,6vw,6rem);margin:.18em 0}h2{font-size:1.7rem;margin:.35em 0}p{max-width:65ch}small{color:#635a3a}a{color:#064f6e;text-underline-offset:.18em}header a{margin-inline-end:1rem}.controls{display:flex;gap:.7rem;align-items:center;flex-wrap:wrap}.controls label{padding:.6rem 0;cursor:pointer}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18.4rem),1fr));gap:1.6rem 1rem}article{border-block-end:1px solid;padding-bottom:.8rem}.print{aspect-ratio:1.8;background:var(--stock);overflow:hidden;--press-paper:var(--stock);--press-stock:var(--stock);--edition-paper:var(--stock);--press-ink:var(--ink);--edition-ink:var(--ink);--press-accent:var(--spot);--edition-accent:var(--spot);--press-material:var(--mat);--edition-material:var(--mat)}.print svg{width:100%;height:100%}.text{padding:.8rem .2rem}.text p{margin:.55rem 0}main:has(#night:checked) .print{--press-paper:color-mix(in srgb,var(--ink) 76%,#151518);--press-stock:var(--press-paper);--edition-paper:var(--press-paper);--press-ink:var(--stock);--edition-ink:var(--stock);--press-material:color-mix(in srgb,var(--ink) 62%,var(--mat));--edition-material:var(--press-material);--press-accent:var(--night);--edition-accent:var(--night);background:var(--press-paper)}main:has(#mono:checked) .print{filter:grayscale(1)}a:focus-visible,input:focus-visible{outline:2px solid currentColor;outline-offset:3px}`;
await writeFile(resolve(output,"color-atlas.html"),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The color register | Design review</title><style>'+style+'</style><main><header><small>Madison Hope Steiner · Working color proof</small><h1>The color register</h1><p>One reading desk, eight print runs, twenty-eight drawings. Each note names what its illustration needs to explain without color. The two legacy addresses use their canonical artwork.</p><div class="controls"><label><input type="checkbox" id="night"> Dark ink study</label><label><input type="checkbox" id="mono"> Monochrome proof</label></div><a href="site-press-flipbook.mp4">Play the motion proof</a><a href="council-report-20261202.html">Read the motion council</a></header><div class="grid">'+cards.join("")+'</div></main></html>');
