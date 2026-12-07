import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const { personaBootstrap, personaHomeOrder, personaLayoutFlag, personaNames, personaNextStep, personaStorageKey } =
  await tsImport(new URL("app/data/persona-bootstrap.ts", root).href, import.meta.url);

const homeSections = ["work", "experience", "credentials", "philosophy", "writing"];

class Node {
  constructor(tagName, id = "") {
    this.tagName = tagName.toUpperCase(); this.id = id; this.className = ""; this.textContent = "";
    this.dataset = {}; this.attributes = {}; this.children = []; this.href = "";
  }
  setAttribute(name, value) { this.attributes[name] = value; }
  append(...nodes) { this.children.push(...nodes); }
  prepend(node) { this.children.unshift(node); }
  insertBefore(node, reference) {
    this.children = this.children.filter((child) => child !== node);
    const at = reference ? this.children.indexOf(reference) : this.children.length;
    this.children.splice(at, 0, node);
  }
}

/** The home page's top-level children: alias spans travel with the section after them. */
function homeStory() {
  const story = new Node("div");
  story.children = [
    new Node("span", "top"), new Node("section"),
    new Node("span", "range"), new Node("span", "outcomes"), new Node("span", "atlas"), new Node("section", "work"),
    new Node("span", "record"), new Node("span", "trust"), new Node("section", "experience"),
    new Node("section", "credentials"),
    new Node("span", "frontier"), new Node("span", "practice"), new Node("section", "philosophy"),
    new Node("section", "writing"),
    new Node("span", "connect"),
  ];
  return story;
}

/** Runs the inline script for one page load and returns what it left behind. */
function load({
  url = "https://mh0pe.github.io/", referrer = "", storage = new Map(), random = 0.9, now = 1_800_000_000_000,
  webdriver = false, agent = "Mozilla/5.0 (Macintosh) Chrome/140 Safari/537.36", languages = ["en-US"],
  story = null, footer = null,
} = {}) {
  const location = new URL(url);
  const document = {
    documentElement: { dataset: {} }, referrer, readyState: "complete",
    querySelector: (selector) => (selector === ".landing-story" ? story : selector === "footer.site-footer" ? footer : null),
    createElement: (tag) => new Node(tag),
    addEventListener() {},
  };
  const window = {};
  const sandbox = {
    document, window, location, URL, URLSearchParams, JSON, Object, Array, Number, Boolean,
    navigator: { webdriver, userAgent: agent, languages },
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    Date: { now: () => now }, Math: { random: () => random, max: Math.max, min: Math.min },
  };
  vm.runInNewContext(personaBootstrap, sandbox);
  return { visitor: window.mhsPersona, dataset: document.documentElement.dataset, storage };
}

test("the bootstrap is a self-contained inline script", () => {
  assert.doesNotMatch(personaBootstrap, /<\/script|\$\{|\bCONFIG\b/);
  assert.match(personaBootstrap, /^\(\(\) => \{/);
  assert.deepEqual([...personaNames].sort(), Object.keys(personaHomeOrder).sort());
  for (const name of personaNames) {
    assert.deepEqual([...personaHomeOrder[name]].sort(), [...homeSections].sort(), name);
    // Credentials read as the continuation of experience in every layout.
    assert.equal(personaHomeOrder[name].indexOf("credentials"), personaHomeOrder[name].indexOf("experience") + 1, name);
    assert.ok(personaNextStep[name].length >= 2, name);
    assert.notEqual(personaNextStep[name][0][1], personaNextStep[name][1][1], name);
  }
});

test("a first visit is classified from its referrer and the page it opened", () => {
  const cases = [
    ["https://kagi.com/", "/blog/where-the-proof-stops/", "reader", "referrer"],
    ["https://www.feedspot.com/", "/", "reader", "referrer"],
    ["https://news.ycombinator.com/", "/blog/zero-findings/", "reader", "referrer"],
    ["https://www.google.com/", "/work/automated-security-helper/", "practitioner", "search"],
    ["https://www.bing.com/search?q=nix+windows", "/blog/slowest-shard/", "practitioner", "search"],
    ["https://www.google.co.uk/", "/", "evaluator", "search"],
    ["https://chatgpt.com/", "/about/", "evaluator", "search"],
    ["https://www.linkedin.com/", "/about/", "evaluator", "referrer"],
    ["https://www.linkedin.com/", "/blog/zero-findings/", "reader", "referrer"],
    ["https://www.credly.com/", "/credentials/", "evaluator", "referrer"],
    ["https://github.com/mh0pe", "/", "developer", "referrer"],
    ["https://awslabs.github.io/automated-security-helper/", "/work/automated-security-helper/", "developer", "referrer"],
    ["", "/blog/zero-findings/", "reader", "page"],
    ["", "/work/nix-windows/", "practitioner", "page"],
    ["", "/credentials/", "evaluator", "page"],
    ["", "/proof/", "developer", "page"],
  ];
  for (const [referrer, path, persona, source] of cases) {
    const { visitor, dataset } = load({ url: "https://mh0pe.github.io" + path, referrer });
    assert.equal(visitor.persona, persona, `${referrer} -> ${path}`);
    assert.equal(visitor.source, source, `${referrer} -> ${path}`);
    assert.equal(visitor.visitor, "new");
    assert.equal(visitor.enrolled, true);
    assert.equal(dataset.persona, persona);
  }
});

test("a visit with no signal stays unknown, keeps the standard layout and is not counted in the test", () => {
  for (const referrer of ["", "https://mh0pe.github.io/blog/", "https://example.org/links"]) {
    const { visitor, dataset } = load({ referrer });
    assert.equal(visitor.persona, "unknown", referrer);
    assert.equal(visitor.enrolled, false, referrer);
    assert.equal(visitor.applied, false, referrer);
    assert.equal(dataset.layout, "control", referrer);
  }
  assert.equal(load({ url: "https://mh0pe.github.io/?utm_source=rss" }).visitor.persona, "reader");
  assert.equal(load({ url: "https://mh0pe.github.io/?utm_source=linkedin" }).visitor.source, "campaign");
});

test("the layout arm is assigned once and kept for later visits", () => {
  const storage = new Map();
  const first = load({ referrer: "https://kagi.com/", url: "https://mh0pe.github.io/blog/zero-findings/", storage, random: 0.9 });
  assert.equal(first.visitor.variant, "personalized");
  assert.equal(first.dataset.layout, "personalized");
  const later = load({ url: "https://mh0pe.github.io/", storage, random: 0.1, now: 1_800_000_000_000 + 60_000 });
  assert.equal(later.visitor.variant, "personalized");
  assert.equal(later.visitor.persona, "reader");
  assert.equal(later.visitor.visitor, "new", "a page a minute later is the same visit");
  assert.equal(load({ referrer: "https://kagi.com/", random: 0.1 }).visitor.variant, "control");
  assert.equal(load({ referrer: "https://kagi.com/", random: 0.1 }).dataset.layout, "control");
  assert.equal(JSON.parse(storage.get(personaStorageKey)).variant, "personalized");
});

test("a returning visitor is recognised and reclassified as their visits change", () => {
  const storage = new Map();
  const hour = 60 * 60 * 1000;
  let now = 1_800_000_000_000;
  load({ referrer: "https://kagi.com/", url: "https://mh0pe.github.io/blog/zero-findings/", storage, now });
  now += 26 * hour;
  const second = load({ url: "https://mh0pe.github.io/", storage, now });
  assert.equal(second.visitor.visitor, "returning");
  assert.equal(second.visitor.visits, 2);
  assert.equal(second.visitor.persona, "reader", "the stored persona applies on a page with no signal");
  now += 26 * hour;
  load({ referrer: "https://www.linkedin.com/", url: "https://mh0pe.github.io/about/", storage, now });
  now += 60_000;
  const fourth = load({ url: "https://mh0pe.github.io/credentials/", storage, now });
  assert.equal(fourth.visitor.persona, "evaluator");
  assert.equal(fourth.visitor.source, "referrer");
  assert.equal(fourth.visitor.visits, 3);
});

test("automated visitors are never enrolled, personalized or stored", () => {
  for (const options of [{ webdriver: true }, { agent: "Mozilla/5.0 (compatible; Googlebot/2.1)" }, { agent: "HeadlessChrome/140" }, { languages: [] }]) {
    const storage = new Map();
    const { visitor, dataset } = load({ referrer: "https://kagi.com/", url: "https://mh0pe.github.io/blog/zero-findings/", storage, ...options });
    assert.equal(visitor.automated, true);
    assert.equal(visitor.enrolled, false);
    assert.equal(visitor.variant, null);
    assert.equal(dataset.layout, "control");
    assert.equal(storage.size, 0);
  }
});

test("a preview link shows one layout without storing or enrolling", () => {
  const storage = new Map();
  const { visitor, dataset } = load({ url: "https://mh0pe.github.io/?persona=evaluator&layout=personalized", storage, webdriver: true });
  assert.equal(visitor.persona, "evaluator");
  assert.equal(visitor.source, "preview");
  assert.equal(visitor.applied, true);
  assert.equal(visitor.enrolled, false);
  assert.equal(dataset.layout, "personalized");
  assert.equal(storage.size, 0);
  assert.equal(load({ url: "https://mh0pe.github.io/?persona=reader&layout=control" }).dataset.layout, "control");
});

test("the personalized arm orders the home sections for each persona and leaves the control arm alone", () => {
  for (const name of personaNames) {
    const story = homeStory();
    load({ url: `https://mh0pe.github.io/?persona=${name}`, story });
    const ids = story.children.map((node) => node.id);
    assert.deepEqual(ids.slice(0, 2), ["top", ""], name);
    assert.equal(ids.at(-1), "connect", name);
    assert.deepEqual(ids.filter((id) => homeSections.includes(id)), personaHomeOrder[name], name);
    assert.equal(ids.indexOf("atlas") + 1, ids.indexOf("work"), name);
    assert.equal(ids.indexOf("trust") + 1, ids.indexOf("experience"), name);
    assert.equal(ids.indexOf("practice") + 1, ids.indexOf("philosophy"), name);
    assert.equal(ids.length, 15, name);
  }
  const untouched = homeStory();
  const before = untouched.children.map((node) => node.id);
  load({ referrer: "https://kagi.com/", random: 0.1, story: untouched });
  assert.deepEqual(untouched.children.map((node) => node.id), before);
  const linked = homeStory();
  load({ url: "https://mh0pe.github.io/?persona=reader#credentials", story: linked });
  assert.deepEqual(linked.children.map((node) => node.id), before, "a link to one section keeps the page as linked");
});

test("the personalized arm adds one next link to a footer that has none", () => {
  for (const name of personaNames) {
    const footer = new Node("footer");
    footer.querySelector = () => null;
    load({ url: `https://mh0pe.github.io/blog/zero-findings/?persona=${name}`, footer });
    assert.equal(footer.children.length, 1, name);
    const [section] = footer.children;
    assert.equal(section.className, "site-footer__journey");
    assert.equal(section.dataset.personaNext, name);
    const link = section.children[0].children[1];
    assert.equal(link.href, personaNextStep[name][0][1], name);
    assert.equal(link.children[0].children[0].textContent, personaNextStep[name][0][2], name);
  }
  const onBlog = new Node("footer");
  onBlog.querySelector = () => null;
  load({ url: "https://mh0pe.github.io/blog/?persona=reader", footer: onBlog });
  assert.equal(onBlog.children[0].children[0].children[1].href, "/feed.xml", "a page never links to itself");
  const existing = new Node("footer");
  existing.querySelector = () => new Node("section");
  load({ url: "https://mh0pe.github.io/about/?persona=reader", footer: existing });
  assert.equal(existing.children.length, 0, "a page with its own next chapter keeps it");
});

test("every exported page carries the bootstrap once, and the analytics runtime reports it", async () => {
  for (const page of ["index.html", "blog/zero-findings/index.html", "work/nix-windows/index.html", "about/index.html", "404.html"]) {
    const html = await read("pages-dist/" + page);
    const scripts = [...html.matchAll(/<script data-static-runtime="persona-bootstrap">([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length, 1, page);
    assert.equal(scripts[0][1], personaBootstrap, page);
    assert.ok(html.indexOf('data-static-runtime="persona-bootstrap"') < html.indexOf("</head>"), page);
  }
  const entry = await read("app/components/analytics-entry.ts");
  assert.match(entry, /\$feature_flag_called/);
  assert.match(entry, /persona_next_clicked/);
  assert.equal(personaLayoutFlag, "persona-layout");
});
