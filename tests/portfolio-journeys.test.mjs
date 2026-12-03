import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const page = (path) => readFile(new URL("../pages-dist/" + path, import.meta.url), "utf8");
const section = (html, id, nextId) => {
  const start = html.indexOf('id="' + id + '"');
  const end = html.indexOf('id="' + nextId + '"', start + 1);
  assert.ok(start >= 0 && end > start);
  return html.slice(start, end);
};

test("Experience leads with the work and offers context before LinkedIn", async () => {
  const html = section(await page("index.html"), "experience", "credentials");
  const heading = html.indexOf('id="experience-title"');
  const impact = html.indexOf('href="/about/#impact"');
  const contact = html.indexOf('href="https://www.linkedin.com/');
  const picture = html.indexOf("<picture");
  assert.ok(heading > 0 && impact > heading && contact > impact && picture > contact);
  assert.match(await page("about/index.html"), /<section\b[^>]* id="impact"/);
});

test("Selected work leads to the full workbench without opening a disclosure", async () => {
  const html = section(await page("index.html"), "work", "frontier");
  assert.match(html, /<\/article><\/div><p[^>]*>\s*<a[^>]* href="\/work\/"/);
  assert.match(await page("work/index.html"), /\bid="public-workbench"/);
});

test("case studies lead straight to the essays that explain the work", async () => {
  for (const [project, essays] of [
    ["automated-security-helper", ["security-feedback-where-you-work", "zero-findings"]],
    ["agent-systems", ["handoffs-that-carry-the-work"]],
  ]) {
    const html = section(await page("work/" + project + "/index.html"), "source", "case-close-title");
    for (const essay of essays) assert.ok(html.includes('href="/blog/' + essay + '/"'), project + " should link directly to " + essay);
  }
});

test("the organization breakdown links to open-source work before the employer list", async () => {
  const impact = section(await page("about/index.html"), "impact", "about-close-title");
  const ledger = impact.indexOf('class="career-ledger');
  assert.ok(ledger > 0);
  assert.match(impact.slice(0, ledger), /href="\/work\/"[^>]*>Explore my open-source projects/);
});

test("each footer destination is available without duplication on home and supporting routes", async () => {
  for (const path of ["index.html", "about/index.html", "proof/index.html", "work/index.html", "work/automated-security-helper/index.html"]) {
    const html = (await page(path)).match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0] ?? "";
    const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(hrefs).size, hrefs.length, path + " repeats footer links");
    for (const required of ["/work/", "/blog/", "/method/", "/about/", "/capabilities/", "/credentials/", "/proof/", "/decisions/", "/models/"]) {
      assert.ok(hrefs.includes(required), path + " lost " + required);
    }
    assert.equal(hrefs.filter((href) => href.includes("linkedin.com/")).length, 1, path);
    assert.equal(hrefs.filter((href) => href.startsWith("https://github.com/")).length, 2, path);
  }
});

test("the Guard case links its engineering decision where the choice is explained", async () => {
  const html = await page("work/cloudformation-guard/index.html");
  const stage = html.split('id="stage-decision"')[1]?.split('data-case-stage=')[0] ?? "";
  assert.match(stage, /href="\/decisions\/#guard-fail-closed">Why a rejected policy needs a test for the reason it failed<\/a>/);
});

test("the catalog explains availability without applying a single claim's badge to the project", async () => {
  const html = (await page("work/index.html")).match(/<ol class="work-state-list">[\s\S]*?<\/ol>/)?.[0] ?? "";
  assert.doesNotMatch(html, /status-stamp/);
  assert.match(html, /<h3>Nix on Windows<\/h3><p>[^<]*upstream[^<]*public fork and branches/);
  assert.match(html, /<h3>CloudFormation Guard<\/h3><p>Guard 3\.2\.1[^<]*Guard 3\.2\.2/);
  assert.match(html, /<h3>Automated Security Helper<\/h3><p>ASH v3\.7\.0[^<]*main branch/);
});

test("the work catalog names the project in its story, code, and source links", async () => {
  const html = (await page("work/index.html")).replaceAll("<!-- -->", "");
  for (const [slug, project] of [
    ["automated-security-helper", "Automated Security Helper"],
    ["cloudformation-guard", "CloudFormation Guard"],
    ["nix-windows", "Nix on Windows"],
    ["agent-systems", "BASE, CARL, PAUL, and SEED"],
  ]) {
    assert.ok(html.includes('href="/work/' + slug + '/">Read about ' + project));
    assert.ok(html.includes('>View code for ' + project));
    assert.ok(html.includes('href="/work/' + slug + '/#source">Sources for ' + project));
  }
});

test("the homepage leads from work to experience and curates three essays", async () => {
  const html = await page("index.html");
  const stages = ["work", "recent-work-graphics", "experience", "credentials", "philosophy", "writing", "connect"];
  const positions = stages.map(id => html.indexOf('id="' + id + '"'));
  assert.ok(positions.every((position, index) => position >= 0 && (!index || position > positions[index - 1])));
  const writing = section(html, "writing", "connect");
  assert.equal((writing.match(/<article\b/g) ?? []).length, 3);
  assert.equal((section(html, "philosophy", "writing").match(/class="landing-principle"/g) ?? []).length, 3);
  assert.match(html, /href="#work">Explore selected work/);
});

test("Source links lead with outcomes and make the counts and JSON optional", async () => {
  const html = section(await page("proof/index.html"), "public-record", "proof-language");
  const outcomes = html.indexOf("Four ways to explore the impact.");
  const details = html.indexOf('id="contribution-record"');
  assert.ok(outcomes >= 0 && details > outcomes);
  const record = html.slice(details, html.indexOf("</details>", details));
  assert.match(record, /Merged changes I authored/);
  assert.match(record, /Open the structured record \(JSON\)/);
  assert.match(html.slice(outcomes, details), /href="\/blog\/typed-svg-dom\/"/);
});

test("the Work page offers a native shortcut to every project before the stories", async () => {
  const html = await page("work/index.html");
  const shortcuts = html.match(/<nav[^>]*aria-label="Jump to a project"[\s\S]*?<\/nav>/)?.[0] ?? "";
  for (const slug of ["automated-security-helper", "cloudformation-guard", "nix-windows", "agent-systems"]) {
    assert.ok(shortcuts.includes('href="#project-' + slug + '"'), slug);
    assert.ok(html.includes('id="project-' + slug + '"'), slug);
  }
  assert.ok(html.indexOf(shortcuts) < html.indexOf('class="work-index"'));
});

test("the Writing page puts the feature ahead of the filters without hiding native topic links", async () => {
  const html = await page("blog/index.html");
  const feature = html.indexOf('class="journal-feature"');
  const filters = html.indexOf('id="essay-filters"');
  const library = html.indexOf('id="articles"');
  assert.ok(feature > 0 && filters > feature && library > filters);
  assert.match(html.slice(0, feature), /href="#essay-filters">Browse by topic/);
  assert.match(html.slice(filters, library), /href="#topic-security"/);
});
