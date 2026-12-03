import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { tsImport } from "tsx/esm/api";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");
const { blogArticles, blogTopics } = await tsImport(new URL("app/data/blog.ts", root).href, import.meta.url);

class Target {
  constructor(dataset = {}) { this.dataset = dataset; this.attributes = new Map(); this.listeners = new Map(); this.hidden = false; this.disabled = true; }
  setAttribute(name, value) { this.attributes.set(name, value); }
  removeAttribute(name) { this.attributes.delete(name); }
  toggleAttribute(name, on) { if (on) this.setAttribute(name, ""); else this.removeAttribute(name); }
  hasAttribute(name) { return this.attributes.has(name); }
  addEventListener(name, handler) { this.listeners.set(name, handler); }
  emit(name, event = {}) { this.listeners.get(name)?.(event); }
  scrollIntoView(options) { this.scrolled = true; this.scrollOptions = options; this.scrollCalls = (this.scrollCalls ?? 0) + 1; }
  focus() { this.focusCalls = (this.focusCalls ?? 0) + 1; }
}

export async function harness({ reduced = false, saved = false, hidden = false, observer = true, hub = true, url = "https://mh0pe.github.io/blog/" } = {}) {
  const document = new Target(); document.hidden = hidden;
  document.documentElement = new Target();
  const window = new Target();
  const media = new Target(); media.matches = reduced;
  const connection = new Target(); connection.saveData = saved;
  const frames = [];
  const figures = [new Target(), new Target()];
  for (const figure of figures) {
    figure.replay = new Target(); figure.replay.hidden = true;
    figure.querySelector = () => figure.replay;
  }
  let observerCallback;
  class Observer {
    constructor(callback) { observerCallback = callback; }
    observe() {}
  }
  if (observer) window.IntersectionObserver = Observer;
  const topicLinks = ["all", ...blogTopics.map((topic) => topic.id)].map((id) => {
    const link = new Target({ journalTopic: id });
    link.textContent = id === "all" ? "All writing" : blogTopics.find((topic) => topic.id === id).label;
    return link;
  });
  const groups = blogTopics.map((topic) => {
    const group = new Target({ journalGroup: topic.id });
    group.entries = blogArticles.filter((article) => article.topic === topic.id).map((article) => new Target({ journalTags: JSON.stringify(article.tags) }));
    group.querySelectorAll = () => group.entries;
    group.heading = new Target();
    group.querySelector = selector => selector === "[data-journal-result-heading]" ? group.heading : null;
    return group;
  });
  const select = new Target(); select.value = "";
  select.options = [{ value: "" }, ...new Set(blogArticles.flatMap((article) => article.tags))].map((value) => typeof value === "string" ? { value } : value);
  const status = new Target(); const empty = new Target(); empty.hidden = true;
  empty.heading = new Target();
  const widen = new Target();
  empty.querySelector = selector => selector === "[data-journal-widen]" ? widen : selector === "[data-journal-result-heading]" ? empty.heading : null;
  const tagWrapper = new Target(); tagWrapper.hidden = true;
  const resets = [new Target(), new Target({ journalReset: "empty" })];
  const journal = {
    querySelectorAll: (selector) => selector === "[data-journal-topic]" ? topicLinks : selector === "[data-journal-group]" ? groups : resets,
    querySelector: (selector) => ({ "[data-journal-tag]": select, "[data-journal-status]": status, "[data-journal-empty]": empty, "[data-journal-tag-control]": tagWrapper })[selector],
  };
  const articles = new Target();
  articles.heading = new Target();
  articles.querySelector = selector => selector === "[data-journal-result-heading]" ? articles.heading : null;
  document.querySelectorAll = () => figures;
  document.querySelector = () => hub ? journal : null;
  document.getElementById = (id) => id === "articles" ? articles : groups.find((group) => "topic-" + group.dataset.journalGroup === id);
  let current = new URL(url);
  const location = { get href() { return current.href; }, get search() { return current.search; } };
  const steps = [current]; let index = 0;
  const history = { pushState: (_, __, path) => { current = new URL(path, current); steps.splice(++index, Infinity, current); } };
  const travel = distance => { const next = index + distance; if (steps[next]) { index = next; current = steps[index]; window.emit("popstate"); } };
  vm.runInNewContext(await read("public/journal.js"), {
    document, window, navigator: { connection }, matchMedia: () => media,
    IntersectionObserver: Observer, URL, URLSearchParams, history, location,
    requestAnimationFrame: (callback) => frames.push(callback),
  });
  const click = (target, extra = {}) => {
    const event = { button: 0, preventDefault() { this.prevented = true; }, ...extra };
    target.emit("click", event); return event;
  };
  const enter = (figure = figures[0], intersecting = true) => observerCallback?.([{ target: figure, isIntersecting: intersecting }]);
  const flush = () => { while (frames.length) frames.shift()(); };
  const navigate = (path) => { current = new URL(path, current); window.emit("popstate"); };
  const visibleCount = () => groups.flatMap((group) => group.entries).filter((entry) => !entry.hidden).length;
  return { document, window, media, connection, figures, groups, topicLinks, select, status, empty, tagWrapper, resets, articles, click, enter, flush, navigate, visibleCount, widen, back: () => travel(-1), forward: () => travel(1), get url() { return current; } };
}
