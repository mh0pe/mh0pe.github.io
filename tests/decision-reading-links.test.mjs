import assert from "node:assert/strict";
import test from "node:test";
import parser from "next/dist/compiled/node-html-parser/index.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { tsImport } from "tsx/esm/api";

const load = path => tsImport(new URL("../" + path, import.meta.url).href, import.meta.url);
const { default: DecisionsPage } = await load("app/decisions/page.tsx");
const { architectureDecisions, publicSources } = await load("app/data/portfolio-v2.ts");
const page = parser.parse(renderToStaticMarkup(createElement(DecisionsPage)));

const expectedReading = {
  "guard-fail-closed": ["/work/cloudformation-guard/", /Madison’s role in the Guard fix/],
  "generate-agent-integrations": ["/blog/one-definition-many-agent-tools/", /one MCP input through two outputs and their validation/],
  "reviewable-svg-stack": ["/blog/typed-svg-dom/", /SVG work was divided into seven changes/],
};

for (const decision of architectureDecisions) {
  test(decision.id + " links the explanation separately from the original public sources without JavaScript", () => {
    const section = page.querySelector("#" + decision.id);
    const [href, label] = expectedReading[decision.id];
    const readings = section.querySelectorAll('a[href^="/"]');
    assert.equal(readings.length, 1);
    assert.equal(readings[0].getAttribute("href"), href);
    assert.match(readings[0].text, label);
    assert.equal(readings[0].hasAttribute("target"), false);
    const group = section.querySelector('[role="group"]');
    assert.equal(section.querySelector("#" + group.getAttribute("aria-labelledby")).text, "Public sources");
    assert.deepEqual(group.querySelectorAll("a").map(a => [a.getAttribute("href"), a.getAttribute("data-proof-kind")]),
      decision.sourceIds.map(id => [publicSources[id].href, publicSources[id].kind]));
  });
}
