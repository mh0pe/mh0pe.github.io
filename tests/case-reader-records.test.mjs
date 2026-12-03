import assert from "node:assert/strict";
import test from "node:test";
import parser from "next/dist/compiled/node-html-parser/index.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tsImport } from "tsx/esm/api";

const load = path => tsImport(new URL("../" + path, import.meta.url).href, import.meta.url);
const { caseStudies, publicSources } = await load("app/data/portfolio-v2.ts");
const { caseReaderRecords } = await load("app/data/case-reader-records.ts");
const { default: CaseStudyPage } = await load("app/components/v2/CaseStudyPage.tsx");
const { default: WorkPage } = await load("app/work/page.tsx");
const pages = new Map(caseStudies.map(caseStudy => [
  caseStudy.id,
  parser.parse(renderToStaticMarkup(createElement(CaseStudyPage, { caseStudy }))),
]));
function link(scope, sourceId) {
  const target = scope.querySelector('a[href="' + publicSources[sourceId].href + '"]');
  assert.ok(target, "missing link: " + sourceId);
  return target;
}

test("the project index links each claim to its chosen record without opening the history", () => {
  const catalog = parser.parse(renderToStaticMarkup(createElement(WorkPage)));
  for (const project of caseStudies) {
    const card = catalog.querySelector("#project-" + project.id).closest("article");
    const record = caseReaderRecords[project.id];
    const primary = link(card.querySelector(".work-index__actions"), record.sourceId);
    assert.equal(primary.querySelector(".source-link__label").text, record.label);
    assert.equal(primary.closest("details"), null);
    assert.ok(link(card.querySelector("details"), project.repositorySourceId));
    if (project.id === "nix-windows") assert.match(card.querySelector(".work-index__copy").text, /Nix merged my minimal Windows builder.*usable in my public fork/);
  }
});

test("each case names the record for its decision and states its boundary outside the change history", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(caseReaderRecords).map(([id, record]) => [id, record.sourceId])), {
    "automated-security-helper": "ashPr462",
    "cloudformation-guard": "guardPr717",
    "nix-windows": "nixPr16347",
    "agent-systems": "carlPr2",
  });
  for (const [id, page] of pages) {
    const record = caseReaderRecords[id];
    const passage = page.querySelector('[data-case-record="' + record.sourceId + '"]');
    assert.ok(passage && !passage.closest("details"));
    for (const text of [record.decision, record.establishes, record.limit]) assert.ok(passage.text.includes(text), id);
    const primary = link(passage, record.sourceId);
    assert.match(primary.text, new RegExp(record.label));
    const history = page.querySelector("details.case-history");
    assert.equal(history.hasAttribute("open"), false);
    assert.equal(history.querySelector("summary").text, "Other changes in this project");
  }
});

test("the ASH opening distinguishes project identity, missing checks and scanner data age", () => {
  const lead = pages.get("automated-security-helper").querySelector('[data-ash-path="case"]');
  assert.match(link(lead, "ashPr462").text, /per-project execution/);
  assert.match(link(lead, "ashPr640").text, /missing checks/);
  assert.match(link(lead, "ashPr696").text, /age of supported scanner data/);
  assert.match(lead.text, /A project label does not tell you whether every planned check ran/);
});

test("Guard ties #717 to a named release, not to the individual reversals in review history", () => {
  const guard = pages.get("cloudformation-guard");
  const passage = guard.querySelector(".case-choice");
  assert.match(link(passage, "guardRelease321").text, /3\.2\.1/);
  assert.match(link(passage, "guardPr717").text, /verdict correction/);
  const history = guard.querySelector(".case-history");
  for (const id of [720, 727]) {
    assert.ok(history.text.includes("Historical reversal within PR #" + id));
    assert.ok(link(history, "guardPr" + id).text.includes("#" + id));
    assert.ok(!passage.text.includes("#" + id));
  }
  assert.ok(link(guard.querySelector('[data-claim-id="guard-replacement-test-matching"]'), "guardRelease322"));
});

test("the Nix passage is forwardable and preserves both the upstream and usable fork records", () => {
  const page = pages.get("nix-windows");
  assert.equal(page.querySelectorAll("#windows-build-scope").length, 1);
  const passage = page.querySelector("#windows-build-scope");
  assert.match(passage.text, /I split the Windows build path.*test each one on its own/);
  assert.match(passage.text, /Nix merged my minimal Windows builder in #16347/);
  assert.match(passage.text, /recursive builds, is usable in my public fork/);
  assert.match(link(passage, "nixPr16347").text, /minimal Windows builder/);
  assert.match(link(passage, "nixRecursiveImplementation").text, /recursive builds in the public fork/);
  assert.equal(passage.querySelector('a[href="#windows-build-scope"]').text, "Link to this passage");
});

test("the agent case separates CARL startup and PAUL integration from the broader philosophy", () => {
  const agent = pages.get("agent-systems");
  const passage = agent.querySelector(".case-choice");
  assert.match(link(passage, "carlPr2").text, /session startup in CARL PR #2/);
  assert.match(link(passage, "paulPr1").text, /native-plugin support in PAUL PR #1/);
  assert.match(passage.text, /in my public fork/);
  assert.match(link(agent.querySelector("#stage-decision"), "carlDecisions").getAttribute("href"), /#decisions$/);
  assert.match(agent.querySelector("#stage-decision").text, /I want the reason for a decision to travel with the work/);
  assert.doesNotMatch(agent.text, /helped pioneer/);
});
