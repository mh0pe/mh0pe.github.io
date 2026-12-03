import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";
import postcss from "postcss";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const exported = async path => htmlParser.parse(await read("pages-dist/" + path));

test("directory introductions expose native destinations with an always-visible underline", async () => {
  const rules = postcss.parse(await read("public/journey-polish.css"));
  const restingSelectors = [];
  rules.walkRules(rule => {
    // Hover, focus or narrow-screen rules alone cannot signal a link at rest.
    if (rule.parent.type !== "root") return;
    if (!rule.nodes.some(node => /^text-decoration(-line)?$/.test(node.prop) && /\bunderline\b/.test(node.value))) return;
    restingSelectors.push(...rule.selectors.filter(selector => !/:(hover|focus|active|visited)|\[aria-current/.test(selector)));
  });
  for (const [route, hashCount] of Object.entries({proof: 3, models: 2, capabilities: 3, credentials: 1})) {
    const document = await exported(route + "/index.html");
    const links = document.querySelectorAll(".route-intro a[href]");
    const underlined = new Set(restingSelectors.flatMap(selector => document.querySelectorAll(selector)));
    const page = new URL(`/${route}/`, "https://mh0pe.github.io");
    const jumps = links.map(link => new URL(link.getAttribute("href"), page))
      .filter(url => url.origin === page.origin && url.pathname === page.pathname && url.hash);
    assert.ok(jumps.length >= hashCount, route + " exports its section navigation");
    for (const link of links) {
      assert.ok(underlined.has(link), route + ": " + link.text + " has a resting underline");
      assert.ok(!link.hasAttribute("target") || link.getAttribute("target") === "_self");
      assert.doesNotMatch(link.text, /↗/);
    }
    for (const url of jumps) {
      const id = decodeURIComponent(url.hash.slice(1));
      assert.ok(document.getElementById(id), route + " has a native target for #" + id);
    }
    if (route === "proof") {
      assert.equal(links[0].getAttribute("href"), "#public-record");
      assert.equal(links[0].text.trim(), "Project outcomes");
    }
  }
});

test("404 recovery links distinguish internal navigation from opening a public profile", async () => {
  const document = await exported("404.html");
  const routes = document.querySelectorAll(".not-found__routes a");
  assert.deepEqual(routes.map(link => link.getAttribute("href")), ["/", "/work/", "/proof/"]);
  for (const link of routes) {
    assert.ok(!link.hasAttribute("target") || link.getAttribute("target") === "_self");
    assert.equal(link.querySelector(".not-found__route-arrow")?.text.trim(), "→");
  }
  const profiles = document.querySelectorAll(".not-found__profiles a");
  assert.deepEqual(profiles.map(link => link.getAttribute("href")), ["https://github.com/mh0pe", "https://github.com/awsmadi"]);
  for (const link of profiles) {
    assert.equal(link.getAttribute("target"), "_blank");
    assert.ok(link.getAttribute("rel")?.split(/\s+/).includes("noopener"));
    assert.match(link.text, /↗/);
    assert.match(link.getAttribute("aria-label") ?? link.text, /opens in a new tab/i);
  }
});
