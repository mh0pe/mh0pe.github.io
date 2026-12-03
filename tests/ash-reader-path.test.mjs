import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";

const page = async path => (await readFile(new URL("../pages-dist/"+path+"index.html",import.meta.url),"utf8")).replaceAll("<!-- -->","");
const project = "/work/automated-security-helper/", essay = "/blog/zero-findings/";
const coverage = "https://github.com/awslabs/automated-security-helper/pull/640";
const freshness = "https://github.com/awslabs/automated-security-helper/pull/696";
function next(markup, step, href, label) {
  const tag = [...markup.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].find(([,attrs])=>attrs.includes('data-reader-next="'+step+'"'));
  assert.ok(tag, "Next step absent: "+step);
  assert.ok(tag[1].includes('href="'+href+'"'),step+" destination");
  assert.match(tag[2],label);
}
test("three static openings lead to the next reader decision, without a menu or script",async()=>{
  const [home,work,article] = await Promise.all(["",project.slice(1),essay.slice(1)].map(page));
  const opening = home.split('data-home-section="selected-work"')[0];
  next(opening,"case",project,/Automated Security Helper case study/);
  next(work.split('id="project-context"')[0],"essay",essay,/two-scan comparison/);
  next(article.split('id="overview"')[0],"pr",coverage,/coverage change.*#640/i);
  assert.ok(article.split('id="overview"')[0].includes('href="'+freshness+'"'));
  for(const html of [opening,article]){
    assert.match(html,/3 of 3 checks ran/); assert.match(html,/2 of 3 checks ran/);
    assert.match(html,/Review within scope/); assert.match(html,/Investigate or rerun/);
    assert.match(html,/Neither zero approves a release/);
  }
  assert.match(work,/Project A scan/);assert.match(work,/Project B scan/);
  assert.match(work,/per-project execution in PR #462/);
  assert.ok(work.indexOf("Follow the two scans through the essay")<work.indexOf('class="claim-ledger-grid"'));
  assert.equal((article.match(/\sdata-story-stage=/g)||[]).length,4);
  for(const html of [home,work,article]){assert.match(html,/href="\/ash-reader\.css/);assert.equal((html.match(/<h1\b/g)||[]).length,1);}
});
