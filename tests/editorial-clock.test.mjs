import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const script = await readFile(new URL("../public/theme.js", import.meta.url), "utf8");
const stillKey = "portfolio:still-illustrations";
const reduced = "(prefers-reduced-motion: reduce)";
const forced = "(forced-colors: active)";
const short = "(max-height: 32rem), (max-width: 22rem)";
const native = {
  "animation-timeline": "scroll(root block)",
  "view-timeline-name": /^--[\w-]+$/,
  "animation-range": "0px 10px",
};

function events() {
  const handlers = new Map();
  return {
    addEventListener(name, fn) {
      if (!handlers.has(name)) handlers.set(name, new Set());
      handlers.get(name).add(fn);
    },
    removeEventListener(name, fn) { handlers.get(name)?.delete(fn); },
    count(name) { return handlers.get(name)?.size ?? 0; },
    fire(name, detail = {}) { for (const fn of [...(handlers.get(name) || [])]) fn({ type: name, ...detail }); },
  };
}

// Drive the same classic script the static pages load. DOM/observer events and
// animation frames advance independently, so a notification never runs a frame.
function page({ article = false, missing = [], translate = true, observer = true, missingFrameAPI, still = false,
  saveData = false, hidden = false, media = [], buttonPresent = true, pressed = "false" } = {}) {
  const frames = new Map(), observations = new Map(), changed = new Set(), sheets = new Map();
  let nextId = 1, writes = 0;
  const storage = new Map(still ? [[stillKey, "1"]] : []);
  class IntersectionObserver {
    constructor(callback) { this.callback = callback; }
    observe(el) { observations.set(this, el); }
    disconnect() { observations.delete(this); }
  }
  const watchers = new Map();
  class MutationObserver {
    constructor(callback) { this.callback = callback; }
    observe(el, options) { watchers.set(this, { el, options }); }
    disconnect() { watchers.delete(this); }
  }
  function mutate(el, attribute) {
    for (const [watcher, spec] of watchers) {
      if (spec.el === el && (!spec.options.attributeFilter || spec.options.attributeFilter.includes(attribute))) changed.add(watcher);
    }
  }
  function flushMutations() {
    for (const watcher of [...changed]) { changed.delete(watcher); watcher.callback([]); }
  }
  function element(initial = {}) {
    const attrs = new Map(Object.entries(initial)), classes = new Set(), properties = new Map();
    const el = {
      hasAttribute: key => attrs.has(key), getAttribute: key => attrs.get(key) ?? null,
      setAttribute(key, value) { attrs.set(key, String(value)); mutate(el, key); },
      removeAttribute(key) { if (attrs.delete(key)) mutate(el, key); },
      get hidden() { return attrs.has("hidden"); },
      set hidden(value) { if (value) el.setAttribute("hidden", ""); else el.removeAttribute("hidden"); },
      style: { setProperty(key, value) { writes++; properties.set(key, value); },
        getPropertyValue: key => properties.get(key) ?? "", removeProperty: key => properties.delete(key) },
      classList: { contains: value => classes.has(value), add: value => classes.add(value) },
    };
    const attr = prop => "data-" + prop.replace(/[A-Z]/g, char => "-" + char.toLowerCase());
    el.dataset = new Proxy({}, {
      get: (_, prop) => attrs.get(attr(prop)),
      set: (_, prop, value) => { el.setAttribute(attr(prop), value); return true; },
      deleteProperty: (_, prop) => { el.removeAttribute(attr(prop)); return true; },
    });
    return el;
  }
  const root = element(), hero = element(article ? { "data-explainer-hero": "sample" } : {});
  const button = element(pressed === null ? {} : { "aria-pressed": pressed });
  const story = { querySelector: selector => selector === "[data-story-global-control]" && buttonPresent ? button : null };
  hero.closest = selector => selector === "[data-motion-story]" && article ? story : null;
  const heroSelector = "[data-explainer-hero], .route-press-hero > .route-press__art";
  const document = Object.assign(events(), { documentElement: root, readyState: "complete", hidden,
    querySelector: selector => selector === heroSelector ? hero : null,
    querySelectorAll: selector => selector === heroSelector ? [hero] : [] });
  const connection = Object.assign(events(), { saveData });
  const css = { supports(prop, value) {
    if (prop === "translate") return translate;
    if (!(prop in native)) return true;
    const expected = native[prop];
    return !missing.includes(prop) && (typeof expected === "string" ? expected === value : expected.test(value));
  } };
  const window = Object.assign(events(), { scrollY: 0, innerHeight: 800, CSS: css, navigator: { connection },
    matchMedia(query) {
      if (!sheets.has(query)) sheets.set(query, Object.assign(events(), { matches: media.includes(query), media: query }));
      return sheets.get(query);
    },
    localStorage: { getItem: key => storage.get(key) ?? null },
    getComputedStyle: () => ({ fontSize: "16px" }),
    requestAnimationFrame(fn) { const id = nextId++; frames.set(id, fn); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
    MutationObserver, ...(observer && { IntersectionObserver }),
  });
  if (missingFrameAPI) delete window[missingFrameAPI];
  hero.getBoundingClientRect = () => ({ top: 920 - window.scrollY, height: 300 });
  vm.runInNewContext(script, { document, window, navigator: window.navigator, CSS: css, MutationObserver,
    ...(observer && { IntersectionObserver }) }, { filename: "theme.js" });
  const p = { window, document, hero, button, frames,
    intersect(visible) {
      for (const [watcher, el] of observations) watcher.callback([{ target: el, isIntersecting: visible }]);
    },
    scroll(y) { window.scrollY = y; window.fire("scroll"); },
    frame() { for (const [id, fn] of [...frames]) { frames.delete(id); fn(0); } },
    pref(query, value) { const mq = window.matchMedia(query); mq.matches = value; mq.fire("change", { matches: value }); },
    save(value) { connection.saveData = value; connection.fire("change"); flushMutations(); },
    still(value) { storage.set(stillKey, value ? "1" : "0"); window.fire("storage", { key: stillKey }); flushMutations(); },
    get delay() { return parseFloat(hero.style.getPropertyValue("--editorial-offset")); },
    get writes() { return writes; },
    get observed() { return observations.size; },
    get scrub() { return hero.hasAttribute("data-editorial-scrub"); },
    flushMutations,
  };
  flushMutations();
  return p;
}

const unsupported = { missing: ["animation-timeline"] };
function idle(p) {
  assert.equal(p.window.count("scroll"), 0);
  assert.equal(p.frames.size, 0);
  assert.equal(p.scrub, false);
  assert.equal(p.hero.style.getPropertyValue("--editorial-offset"), "");
}
function sampling(p) {
  assert.equal(p.window.count("scroll"), 1);
  assert.equal(p.frames.size, 1);
  p.frame();
  assert.equal(p.frames.size, 0, "a paused animation must not request another frame by itself");
  assert.equal(p.scrub, true);
}

test("the native root timeline, named view timeline and range together bypass all JS sampling", () => {
  for (const article of [false, true]) {
    const p = page({ article }); p.intersect(true); p.scroll(90); idle(p);
    assert.equal(p.observed, 0, "do not install a viewport observer alongside native CSS timelines");
    for (const feature of Object.keys(native)) {
      const fallback = page({ article, missing: [feature] });
      fallback.intersect(true); sampling(fallback);
    }
  }
});

test("a missing drawing, visibility or frame API keeps the completed still", () => {
  for (const options of [{ translate: false }, { observer: false },
    { missingFrameAPI: "requestAnimationFrame" }, { missingFrameAPI: "cancelAnimationFrame" }]) {
    const p = page({ ...unsupported, ...options }); p.intersect(true); p.scroll(90); idle(p);
  }
});

test("fallback batches scroll/resize, clamps and reverses the same one-second paused artwork", () => {
  const p = page(unsupported); p.scroll(120); idle(p);
  p.scroll(0); p.intersect(true); sampling(p); assert.equal(p.delay, 0);
  const atEntry = p.writes;
  p.scroll(40); p.scroll(115); p.window.fire("resize"); p.scroll(156);
  assert.equal(p.frames.size, 1); assert.equal(p.writes, atEntry);
  p.frame(); assert.equal(p.delay, -.5); assert.equal(p.writes, atEntry + 1);
  p.scroll(900); p.frame(); assert.equal(p.delay, -1);
  const atEnd = p.writes;
  p.scroll(895); p.frame(); assert.equal(p.writes, atEnd, "a held end pose does not rewrite its style");
  p.scroll(156); p.frame(); assert.equal(p.delay, -.5);
  p.scroll(-15); p.frame(); assert.equal(p.delay, 0);
  p.scroll(30); p.intersect(false); idle(p);
  p.scroll(156); p.window.fire("resize"); idle(p);
  p.intersect(true); sampling(p); assert.equal(p.delay, -.5);
});

test("short viewports track entry and exit of the figure below a long headline", () => {
  const p = page({ ...unsupported, media: [short] });
  p.window.innerHeight = 400;
  // Figure starts at 920, height 300. Entry 24% is 592; exit 42% is 1046.
  p.scroll(592); p.intersect(true); sampling(p); assert.equal(p.delay, 0);
  p.scroll(819); p.frame(); assert.equal(p.delay, -.5);
  p.scroll(1046); p.frame(); assert.equal(p.delay, -1);
});

test("article enablement requires a visible control explicitly in the moving state", () => {
  const absent = page({ ...unsupported, article: true, buttonPresent: false }); absent.intersect(true); idle(absent);
  const p = page({ ...unsupported, article: true, pressed: null });
  p.intersect(true); idle(p);
  p.button.hidden = true; p.button.setAttribute("aria-pressed", "false"); p.flushMutations(); idle(p);
  p.button.hidden = false; p.flushMutations(); sampling(p);
  p.scroll(70); p.button.setAttribute("aria-pressed", "true"); p.flushMutations(); idle(p);
  p.button.setAttribute("aria-pressed", "false"); p.flushMutations(); sampling(p);
  p.button.hidden = true; p.flushMutations(); idle(p);
});

test("route illustrations follow the saved still preference across reload and storage changes", () => {
  const p = page({ ...unsupported, still: true }); p.intersect(true); idle(p);
  p.still(false); sampling(p);
  p.scroll(70); p.still(true); idle(p);
});

test("reduced motion, forced colors, hidden tabs and save-data suspend sampling and cancel queued work", () => {
  for (const article of [false, true]) {
    for (const initial of [{ media: [reduced] }, { media: [forced] }, { hidden: true }, { saveData: true }]) {
      const p = page({ ...unsupported, article, ...initial }); p.intersect(true); idle(p);
    }
    const p = page({ ...unsupported, article }); p.intersect(true); sampling(p);
    for (const mq of [reduced, forced]) {
      p.scroll(65); p.pref(mq, true); idle(p); p.pref(mq, false); sampling(p);
    }
    p.scroll(70); p.document.hidden = true; p.document.fire("visibilitychange"); idle(p);
    p.document.hidden = false; p.document.fire("visibilitychange"); sampling(p);
    p.scroll(90); p.save(true); idle(p); p.save(false); sampling(p);
    p.scroll(105); p.window.fire("pagehide"); idle(p); p.intersect(true); idle(p);
    p.window.fire("pageshow"); p.flushMutations(); idle(p); p.intersect(true); sampling(p);
  }
});
