import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const { personaBootstrap, personaEssay, personaHomeOrder, personaHumanSignals, personaLayoutFlag, personaNames, personaNextStep, personaStorageKey } =
  await tsImport(new URL("app/data/persona-bootstrap.ts", root).href, import.meta.url);

const homeSections = ["work", "experience", "credentials", "philosophy", "writing"];

class Node {
  constructor(tagName, id = "", { top = 5000, bottom = top + 400, text = "", href = null } = {}) {
    this.tagName = tagName.toUpperCase(); this.id = id; this.className = ""; this.textContent = text;
    this.dataset = {}; this.attributes = {}; this.children = []; this.style = {}; this.found = {};
    this.rect = { top, bottom }; this.open = false;
    if (href !== null) this.attributes.href = href;
    if (text) this.firstChild = { textContent: text };
  }
  set href(value) { this.attributes.href = value; }
  get href() { return this.attributes.href; }
  setAttribute(name, value) { this.attributes[name] = value; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  getBoundingClientRect() { return this.rect; }
  querySelector(selector) { const hit = this.found[selector]; return (Array.isArray(hit) ? hit[0] : hit) ?? null; }
  querySelectorAll(selector) { const hit = this.found[selector]; return Array.isArray(hit) ? hit : hit ? [hit] : []; }
  append(...nodes) { this.children.push(...nodes); }
  prepend(node) { this.children.unshift(node); }
  insertBefore(node, reference) {
    this.children = this.children.filter((child) => child !== node);
    const at = reference ? this.children.indexOf(reference) : this.children.length;
    this.children.splice(at, 0, node);
  }
}

/** The home page's top-level children: alias spans travel with the section after them. */
function homeStory({ heroBottom = 1100 } = {}) {
  const story = new Node("div");
  story.children = [
    new Node("span", "top"), new Node("section", "", { top: 60, bottom: heroBottom }),
    new Node("span", "range"), new Node("span", "outcomes"), new Node("span", "atlas"), new Node("section", "work"),
    new Node("span", "record"), new Node("span", "trust"), new Node("section", "experience"),
    new Node("section", "credentials"),
    new Node("span", "frontier"), new Node("span", "practice"), new Node("section", "philosophy"),
    new Node("section", "writing"),
    new Node("span", "connect"),
  ];
  return story;
}

/** An essay with the parts the script arranges. */
function essayPage({ overviewBottom = 1400, sourceCount = 2 } = {}) {
  const essay = new Node("article");
  const overview = new Node("div", "overview", { top: overviewBottom - 200, bottom: overviewBottom });
  const intro = new Node("div");
  const closer = new Node("details");
  const reading = new Node("div");
  const colophon = new Node("div", "colophon");
  const related = new Node("section", "related");
  const sources = [
    new Node("a", "", { text: "ASH #640: make incomplete scanner coverage explicit ", href: "https://github.com/awslabs/automated-security-helper/pull/640" }),
    new Node("a", "", { text: "ASH #696: check the age of supported scanner data ", href: "https://github.com/awslabs/automated-security-helper/pull/696" }),
  ];
  const caseLink = new Node("a", "", { text: "How these checks fit into the wider ASH work ", href: "/work/automated-security-helper/" });
  essay.children = [new Node("div", "cover"), reading, colophon, related];
  essay.found = {
    ".article-overview": overview, ".article-introduction": intro,
    ".article-reading > details.article-implementation": closer,
    ".journal-related": related, ".edition-colophon": colophon,
    "#sources > ul > li": sources.slice(0, sourceCount).map(() => new Node("li")), "#sources > ul > li > a": sources.slice(0, sourceCount), ".article-case-link": caseLink,
  };
  return { essay, intro, closer, colophon, related };
}

/** Runs the inline script for one page load and returns what it left behind. */
function load({
  url = "https://mh0pe.github.io/", referrer = "", storage = new Map(), random = 0.9, now = 1_800_000_000_000,
  webdriver = false, agent = "Mozilla/5.0 (Macintosh) Chrome/140 Safari/537.36", languages = ["en-US"],
  story = null, essay = null, footer = null, person = true,
} = {}) {
  const location = new URL(url);
  const listeners = new Map();
  const announced = [];
  const document = {
    documentElement: { dataset: {} }, referrer, readyState: "complete",
    querySelector: (selector) => ({ ".landing-story": story, "article.article-page": essay, "footer.site-footer": footer })[selector] ?? null,
    createElement: (tag) => new Node(tag),
    addEventListener() {},
    dispatchEvent: (event) => announced.push(event.type),
  };
  const window = {
    innerHeight: 900,
    addEventListener: (name, handler) => listeners.set(name, handler),
    removeEventListener: (name) => listeners.delete(name),
  };
  const sandbox = {
    document, window, location, URL, URLSearchParams, JSON, Object, Array, Number, Boolean,
    CustomEvent: class { constructor(type) { this.type = type; } },
    navigator: { webdriver, userAgent: agent, languages },
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    Date: { now: () => now }, Math: { random: () => random, max: Math.max, min: Math.min },
  };
  vm.runInNewContext(personaBootstrap, sandbox);
  /** Fires one event the way a browser would. Returns whether anything was listening. */
  const fire = (name = "pointermove", isTrusted = true) => {
    const handler = listeners.get(name);
    if (handler) handler({ isTrusted });
    return Boolean(handler);
  };
  const waiting = () => [...listeners.keys()];
  if (person) fire();
  return { visitor: window.mhsPersona, dataset: document.documentElement.dataset, storage, fire, waiting, announced };
}

const stored = (storage) => JSON.parse(storage.get(personaStorageKey));

test("the bootstrap is a self-contained inline script", () => {
  assert.doesNotMatch(personaBootstrap, /<\/script|\$\{|\bCONFIG\b/);
  assert.match(personaBootstrap, /^\(\(\) => \{/);
  assert.deepEqual([...personaNames].sort(), Object.keys(personaHomeOrder).sort());
  assert.deepEqual([...personaNames].sort(), Object.keys(personaEssay).sort());
  assert.ok(!personaHumanSignals.includes("scroll"), "scripts scroll, so a scroll is not a sign of a person");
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

test("a visitor who never shows a sign of a person keeps the base page, even in a normal-looking browser", () => {
  const storage = new Map();
  const story = homeStory();
  const { essay, intro, closer } = essayPage();
  const footer = new Node("footer");
  const before = story.children.map((node) => node.id);
  const page = load({ referrer: "https://kagi.com/", url: "https://mh0pe.github.io/blog/zero-findings/", storage, story, essay, footer, person: false });
  assert.equal(page.visitor.persona, "reader", "the visit is still classified");
  assert.equal(page.visitor.automated, false);
  assert.equal(page.visitor.human, false);
  assert.equal(page.visitor.variant, null);
  assert.equal(page.visitor.enrolled, false);
  assert.equal(page.dataset.layout, "control");
  assert.equal(stored(storage).variant, null, "no arm is assigned");
  assert.deepEqual(page.waiting().sort(), [...personaHumanSignals].sort());

  // Events a script makes, and scrolling, do not count.
  assert.equal(page.fire("scroll"), false);
  page.fire("pointermove", false);
  page.fire("keydown", false);
  assert.equal(page.visitor.human, false);
  assert.deepEqual(story.children.map((node) => node.id), before);
  assert.equal(intro.children.length + footer.children.length, 0);
  assert.equal(closer.open, false);
  assert.deepEqual(page.announced, []);
});

test("the layout arm is assigned when a person first shows up, once, and kept for later visits", () => {
  const storage = new Map();
  const first = load({ referrer: "https://kagi.com/", url: "https://mh0pe.github.io/blog/zero-findings/", storage, random: 0.9, person: false });
  assert.equal(first.dataset.layout, "control");
  first.fire("touchstart");
  assert.equal(first.visitor.variant, "personalized");
  assert.equal(first.visitor.human, true);
  assert.equal(first.visitor.enrolled, true);
  assert.equal(first.dataset.layout, "personalized");
  assert.deepEqual(first.announced, ["mhs:persona"], "the analytics runtime is told so it can report the exposure");
  assert.deepEqual(first.waiting(), [], "it stops listening after the first sign");
  assert.equal(stored(storage).human, 1);

  // The next page is arranged before the first paint: nothing waits for a pointer.
  const later = load({ url: "https://mh0pe.github.io/", storage, random: 0.1, now: 1_800_000_000_000 + 60_000, person: false });
  assert.equal(later.visitor.variant, "personalized");
  assert.equal(later.visitor.applied, true);
  assert.equal(later.visitor.persona, "reader");
  assert.equal(later.visitor.visitor, "new", "a page a minute later is the same visit");
  assert.deepEqual(later.waiting(), []);
  assert.equal(load({ referrer: "https://kagi.com/", random: 0.1 }).visitor.variant, "control");
  assert.equal(load({ referrer: "https://kagi.com/", random: 0.1 }).dataset.layout, "control");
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

test("declared crawlers and automation never get a layout, an arm or stored state", () => {
  for (const options of [{ webdriver: true }, { agent: "Mozilla/5.0 (compatible; Googlebot/2.1)" }, { agent: "HeadlessChrome/140" }, { languages: [] }]) {
    const storage = new Map();
    const story = homeStory();
    const before = story.children.map((node) => node.id);
    const page = load({ referrer: "https://kagi.com/", storage, story, person: false, ...options });
    assert.deepEqual(page.waiting(), [], "they are not even listened for");
    assert.equal(page.visitor.automated, true);
    assert.equal(page.visitor.enrolled, false);
    assert.equal(page.visitor.variant, null);
    assert.equal(page.dataset.layout, "control");
    assert.deepEqual(story.children.map((node) => node.id), before);
    assert.equal(storage.size, 0);
  }
});

test("a preview link shows one layout without storing or enrolling", () => {
  const storage = new Map();
  const { visitor, dataset } = load({ url: "https://mh0pe.github.io/?persona=evaluator&layout=personalized", storage, webdriver: true, person: false });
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

test("a person who shows up after the page is drawn only sees changes below the window", () => {
  // The opening still fills the window: the sections under it can be reordered unseen.
  const below = homeStory({ heroBottom: 1100 });
  load({ referrer: "https://kagi.com/", story: below });
  assert.deepEqual(below.children.map((node) => node.id).filter((id) => homeSections.includes(id)), personaHomeOrder.reader);
  // The next section is already in view: it stays put for this page view.
  const inView = homeStory({ heroBottom: 700 });
  const before = inView.children.map((node) => node.id);
  const page = load({ referrer: "https://kagi.com/", story: inView });
  assert.equal(page.visitor.applied, true);
  assert.deepEqual(inView.children.map((node) => node.id), before);

  const seen = essayPage({ overviewBottom: 600 });
  load({ referrer: "https://www.google.com/", url: "https://mh0pe.github.io/blog/zero-findings/", essay: seen.essay });
  assert.equal(seen.intro.children.length, 0, "no line appears beside text the visitor is reading");
  assert.equal(seen.closer.open, true, "the disclosure further down still opens");
});

test("the personalized arm arranges an essay for each persona", () => {
  const arranged = Object.fromEntries(personaNames.map((name) => {
    const page = essayPage();
    load({ url: `https://mh0pe.github.io/blog/zero-findings/?persona=${name}`, essay: page.essay });
    return [name, page];
  }));
  const linksOf = (line) => line.children.filter((child) => child.tagName === "A").map((link) => [link.textContent, link.href]);

  assert.equal(arranged.reader.intro.children.length, 0);
  assert.deepEqual(arranged.reader.essay.children.map((node) => node.id), ["cover", "", "related", "colophon"], "Read next comes before the sources");
  assert.equal(arranged.reader.closer.open, false);

  for (const name of ["practitioner", "evaluator", "developer"]) {
    const { essay, intro, closer } = arranged[name];
    assert.deepEqual(essay.children.map((node) => node.id), ["cover", "", "colophon", "related"], name);
    assert.equal(intro.children.length, 1, name);
    assert.equal(intro.children[0].dataset.personaLead, name);
    assert.equal(intro.children[0].children[0].textContent, personaEssay[name].lead[0]);
    assert.equal(closer.open, personaEssay[name].open, name);
  }
  assert.deepEqual(linksOf(arranged.practitioner.intro.children[0]), [
    ["How these checks fit into the wider ASH work", "/work/automated-security-helper/"],
    ["All 2 sources for this essay", "#sources"],
  ]);
  const [first, all] = linksOf(arranged.developer.intro.children[0]);
  assert.deepEqual(first, ["ASH #640: make incomplete scanner coverage explicit", "https://github.com/awslabs/automated-security-helper/pull/640"]);
  assert.deepEqual(all, ["All 2 sources for this essay", "#sources"]);
  const outside = arranged.developer.intro.children[0].children.find((child) => child.tagName === "A");
  assert.equal(outside.target, "_blank");
  assert.equal(outside.rel, "noopener");
  assert.deepEqual(linksOf(arranged.evaluator.intro.children[0]).map(([, href]) => href),
    ["/about/", "/credentials/", "https://www.linkedin.com/in/madisonhsteiner"]);

  // An essay with one source names it once.
  const single = Object.fromEntries(["practitioner", "developer"].map((name) => {
    const page = essayPage({ sourceCount: 1 });
    load({ url: `https://mh0pe.github.io/blog/support-is-a-matrix/?persona=${name}`, essay: page.essay });
    return [name, linksOf(page.intro.children[0]).map(([text]) => text)];
  }));
  assert.deepEqual(single.practitioner, ["How these checks fit into the wider ASH work", "The source for this essay"]);
  assert.deepEqual(single.developer, ["ASH #640: make incomplete scanner coverage explicit"]);

  const control = essayPage();
  load({ url: "https://mh0pe.github.io/blog/zero-findings/?persona=practitioner&layout=control", essay: control.essay });
  assert.equal(control.intro.children.length, 0);
  assert.equal(control.closer.open, false);
});

test("the personalized arm adds one next link to a footer that has none", () => {
  for (const name of personaNames) {
    const footer = new Node("footer");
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
  load({ url: "https://mh0pe.github.io/blog/?persona=reader", footer: onBlog });
  assert.equal(onBlog.children[0].children[0].children[1].href, "/feed.xml", "a page never links to itself");
  const existing = new Node("footer");
  existing.found = { ".site-footer__journey": new Node("section") };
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
  assert.match(entry, /persona_shortcut_clicked/);
  assert.match(entry, /addEventListener\("mhs:persona"/);
  assert.equal(personaLayoutFlag, "persona-layout");
});

test("the layout arm on an event is the page's, not the one PostHog's flag service evaluated", async () => {
  const { withPageArm } = await tsImport("../app/components/analytics-model.ts", import.meta.url);
  const key = "$feature/" + personaLayoutFlag;
  const fromSdk = { $pathname: "/", [key]: "personalized", "$feature/other": "on" };

  assert.deepEqual(
    withPageArm(fromSdk, personaLayoutFlag, "control"),
    { $pathname: "/", [key]: "control", "$feature/other": "on" },
    "an enrolled visitor carries the arm the page assigned",
  );
  assert.equal(withPageArm({ $pathname: "/" }, personaLayoutFlag, "personalized")[key], "personalized");

  const outside = withPageArm(fromSdk, personaLayoutFlag, null);
  assert.equal(key in outside, false, "a visitor who is not in the test carries no arm");
  assert.equal(outside["$feature/other"], "on", "other flags are left alone");
  assert.equal(fromSdk[key], "personalized", "the captured properties are not changed in place");

  // The runtime applies it to every event, after the SDK's own properties.
  const entry = await read("app/components/analytics-entry.ts");
  assert.match(entry, /withPageArm\(properties, visitor\.flag, visitor\.enrolled \? visitor\.variant : null\)/);
  assert.match(entry, /event\.properties = \{ \.\.\.context, \.\.\.describe\(event\.properties\) \}/);
  assert.doesNotMatch(entry, /\.\.\.personaProperties\(\), \.\.\.event\.properties/);
});
