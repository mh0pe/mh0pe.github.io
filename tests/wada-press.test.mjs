import assert from "node:assert/strict";
import test from "node:test";
import {tsImport} from "tsx/esm/api";
const get = name => tsImport(new URL("../app/data/"+name+".ts",import.meta.url).href,import.meta.url);
const {editionRuns,pressRun} = await get("wada-press"), {motionStories}=await get("article-motion"), {routePress}=await get("route-press");
const lum = x => x.slice(1).match(/../g).map(v=>parseInt(v,16)/255).reduce((n,v,i)=>n+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0);
const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test("each editorial page, graphic and storyboard consumes a numbered print run",()=>{
 assert.deepEqual(Object.keys(editionRuns).sort(),[...Object.keys(motionStories),...Object.keys(routePress)].sort());
 assert.equal(new Set(Object.values(editionRuns)).size,8);
 for(const id of Object.keys(editionRuns)){
  const p=pressRun(id),d=routePress[id]??motionStories[id];
  assert.equal(d.ink,p.ink,id);assert.equal(d.material,p.material,id);
  for(const bg of [p.paper,p.material,p.accent])assert.ok(ratio(p.ink,bg)>=4.5,id+" ink on "+bg);
 }
 assert.equal(editionRuns.home,editionRuns["zero-findings"]);assert.equal(editionRuns["automated-security-helper"],editionRuns["workspace-security"]);
});
test("functional type, links, visited links and controls survive the least favorable shared stock",()=>{
 for(const [stocks,fg,border] of [[["#fbf5eb","#fdfbf6","#f6ebd5"],["#34454c","#635a3a","#064f6e","#884320"],"#827652"],[["#111314","#1e2528","#273338"],["#f9f1e1","#c5b185","#aac3ce","#d9ac7c"],"#af9e74"]]){
   for(const bg of stocks){for(const ink of fg)assert.ok(ratio(ink,bg)>=4.5,ink+" on "+bg);assert.ok(ratio(border,bg)>=3);}
 }
});
