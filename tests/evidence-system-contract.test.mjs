import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";
import postcss from "postcss";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tsImport } from "tsx/esm/api";

const load = path => tsImport(new URL("../" + path, import.meta.url).href, import.meta.url);
const { default: CaseStudyPage } = await load("app/components/v2/CaseStudyPage.tsx");
const { caseStudies } = await load("app/data/portfolio-v2.ts");
const { pressRun } = await load("app/data/wada-press.ts");
const { ArticleProofLinks, ScanPair } = await load("app/components/AshReaderPath.tsx");
const render = (component, props) => htmlParser.parse(renderToStaticMarkup(createElement(component, props)));
const casePage = render(CaseStudyPage, { caseStudy: caseStudies.find(c => c.id === "automated-security-helper") });
const changes = "https://github.com/awslabs/automated-security-helper/pull/";

function sameTab(scope, number, label) {
  const links = scope.querySelectorAll('a[href="' + changes + number + '"]');
  assert.equal(links.length, 1, label);
  assert.equal(links[0].text.trim(), label);
  assert.equal(links[0].getAttribute("aria-label"), undefined);
  assert.ok([undefined, "_self"].includes(links[0].getAttribute("target")), label + " preserves Back");
}

test("the ASH case and essay preserve the subject, exact record and browsing context", () => {
  sameTab(casePage.querySelector("[data-ash-path=case]"), 462, "Inspect per-project execution in PR #462");
  const separate = casePage.querySelector('.case-choice .source-link[href="' + changes + '640"]');
  assert.ok(separate, "the decision names the specific coverage record");
  assert.equal(separate.querySelector(".source-link__label").text, "Inspect missing checks in ASH PR #640");
  assert.equal(separate.getAttribute("target"), "_blank");
  assert.ok(separate.getAttribute("rel").split(/\s+/).includes("noopener"));
  assert.equal(separate.querySelector(".visually-hidden").text.trim(), "(opens in a new tab)");
  assert.equal(separate.querySelector('[aria-hidden="true"]').text, "↗");

  const essay = render(ArticleProofLinks).querySelector("nav");
  sameTab(essay, 640, "Coverage change: PR #640");
  sameTab(essay, 696, "Data freshness: PR #696");
});

test("ScanPair prints the limits and decisions before either independent inspection mark is checked", () => {
  for (const essay of [false, true]) {
    const pair = render(ScanPair, { essay }).querySelector("figure");
    assert.match(pair.querySelector(".ash-plate__note").text, /Illustrative records, not ASH output/);
    assert.deepEqual(pair.querySelectorAll(".ash-specimens > div").map(scan =>
      ["strong", "span", "b"].map(tag => scan.querySelector(tag).text)), [
      ["Scan A", "3 of 3 checks ran", "Review within scope."],
      ["Scan B", "2 of 3 checks ran", "Investigate or rerun."],
    ]);
    const caption = pair.querySelector("figcaption");
    assert.match(caption.text, /Both reported zero findings/);
    assert.match(caption.text, /Neither zero approves a release/);
    assert.match(caption.querySelector('[data-evidence=coverage]').text, /infrastructure check that never ran/);
    assert.deepEqual(caption.querySelectorAll("[data-evidence=age]").map(n => n.text), [
      "A’s data was within its age limit.", "the hatched band marks stale dependency data",
    ]);
    const controls = pair.querySelectorAll("label input");
    assert.deepEqual(controls.map(input => input.getAttribute("data-ink-mark")), essay ? ["coverage", "age"] : []);
    for (const input of controls) {
      const mark = input.getAttribute("data-ink-mark");
      assert.equal(input.getAttribute("type"), "checkbox");
      assert.equal(input.hasAttribute("checked"), false);
      assert.equal(input.parentNode.text.trim(), mark === "coverage" ? "Check coverage" : "Check data age");
      const ids = input.getAttribute("aria-describedby").split(/\s+/);
      assert.deepEqual(ids, caption.querySelectorAll('[data-evidence="' + mark + '"]').map(n => n.id));
      assert.equal(pair.querySelectorAll('[data-band="' + mark + '"]').length, 1);
    }
  }
});

test("the Project B trace keeps run 229's original ink, a text equivalent and the system-color override", async () => {
  const hero = casePage.querySelector("[data-route-press=automated-security-helper]");
  const plate = hero.querySelector(".ash-plate--case");
  const control = plate.querySelector('label input[data-ink-mark="project"]');
  assert.equal(control.getAttribute("type"), "checkbox");
  assert.equal(control.hasAttribute("checked"), false);
  assert.equal(control.parentNode.text.trim(), "Follow Project B");
  assert.match(plate.querySelector("#" + control.getAttribute("aria-describedby")).text, /Each result keeps its project label/);
  assert.equal(plate.querySelectorAll('[data-project=A] .ash-route__ink').length, 0);
  assert.equal(plate.querySelectorAll('[data-project=B] .ash-route__ink').length, 1);
  const run = pressRun("automated-security-helper");
  assert.equal(run.number, 229);
  assert.equal(run.spot, "#f3a257");
  assert.ok(hero.getAttribute("style").split(";").includes("--press-spot:" + run.spot));

  const css = postcss.parse(await readFile(new URL("../public/ash-reader.css", import.meta.url), "utf8"));
  const values = (selector, prop, context = css) => {
    const found = [];
    for (const rule of context.nodes.filter(n => n.type === "rule" && n.selectors.includes(selector))) {
      rule.walkDecls(prop, decl => found.push(decl.value));
    }
    return found;
  };
  const group = label => css.nodes.find(n => n.type === "atrule" && n.params.replaceAll(" ", "") === label);
  const support = group("selector(:has(input:checked))");
  assert.ok(support, "controls enhance a self-sufficient still only on browsers supporting :has");
  assert.deepEqual(values(".hope-brand .ash-ink-controls", "display"), ["none"]);
  assert.deepEqual(values(".hope-brand .ash-ink-controls", "display", support), ["flex"]);
  for (const mark of ["coverage", "age"]) {
    const selected = '.hope-brand .ash-plate--essay:has([data-ink-mark="' + mark + '"]:checked) ';
    const label = mark === "coverage" ? ':is([data-evidence="coverage"],.ash-specimens span)' : '[data-evidence="age"]';
    assert.deepEqual(values(selected + label, "text-decoration", support), ["underline"]);
    assert.deepEqual(values(selected + '[data-band="' + mark + '"]', "opacity", support), ["1"]);
  }
  const baseline = ".hope-brand .ash-route__ink";
  const checked = '.hope-brand .ash-plate--case:has([data-ink-mark="project"]:checked) ';
  assert.deepEqual(values(".hope-brand .ash-plate--case", "--ash-project-trace"), ["var(--press-spot)"]);
  assert.deepEqual(values(baseline, "opacity"), ["0"]);
  assert.deepEqual(values(checked + ".ash-route__ink", "opacity", support), ["1"]);
  assert.deepEqual(values(checked + ".ash-route__ink", "stroke", support), ["var(--ash-project-trace)"]);
  assert.deepEqual(values(checked + '[data-project="B"] :is(.ash-lane b,.ash-result>span)', "text-decoration", support), ["underline"]);
  assert.deepEqual(values(checked + ".ash-route__ink", "stroke", group("(forced-colors:active)")), ["Highlight"]);
  assert.deepEqual(values(baseline, "transition", group("(prefers-reduced-motion:no-preference)")), ["stroke-dashoffset .32s ease-out"]);
  const stillInk = group("(prefers-reduced-motion:reduce)").nodes.find(rule => rule.selectors?.includes(baseline));
  assert.ok(stillInk?.nodes.some(decl => decl.prop === "transition" && decl.value === "none" && decl.important),
    "native check and evidence ink must change together despite the shared reduced-motion duration reset");
});
