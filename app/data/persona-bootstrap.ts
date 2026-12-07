// Visitor personas for the static export. The pages do not hydrate React, so
// this script runs inline in <head>, before the first paint, and:
//   1. scores the visit from its referrer, utm_source and the page opened, and
//      adds that to what earlier visits left in localStorage;
//   2. assigns the visitor to one arm of the layout test, once;
//   3. for the personalized arm, puts the home sections in the persona's order
//      and adds one "next" link to the footer of pages that have none.
// Every visitor and crawler receives the same HTML. Only the order of the home
// sections and one footer link differ, and only after classification.
// analytics-entry.ts reads window.mhsPersona and reports it to PostHog.

export const personaNames = ["reader", "practitioner", "evaluator", "developer"] as const;
export type Persona = (typeof personaNames)[number];
export const personaLayoutFlag = "persona-layout";
export const personaStorageKey = "mhs-persona";

/** Home sections after the opening, in the order each persona sees them. */
export const personaHomeOrder: Readonly<Record<Persona, readonly string[]>> = {
  reader: ["writing", "work", "philosophy", "experience", "credentials"],
  practitioner: ["work", "writing", "experience", "credentials", "philosophy"],
  evaluator: ["experience", "credentials", "work", "philosophy", "writing"],
  developer: ["work", "philosophy", "writing", "experience", "credentials"],
};

/** The footer link each persona is offered: [label, href, title, description, action]. */
export const personaNextStep: Readonly<Record<Persona, readonly (readonly [string, string, string, string, string])[]>> = {
  reader: [
    ["More writing", "/blog/", "The decisions behind the work.", "Illustrated essays on how a platform comes together, where a boundary belongs, and what makes software useful to the next person.", "Explore all writing"],
    ["More writing", "/feed.xml", "New essays as they are published.", "Follow the writing in any feed reader.", "Subscribe by RSS"],
  ],
  practitioner: [
    ["The projects", "/work/", "Four systems, built for the next team.", "Four open-source projects that make systems easier to secure, extend, or hand off.", "Browse the projects"],
    ["Public work", "/proof/", "Follow each result back to the work.", "Start with a result, then open the supporting releases, reviews, code changes, tests, and documentation.", "Open the source links"],
  ],
  evaluator: [
    ["Background", "/about/", "Experience across industries.", "The organizations I have worked with, the environments they operate in, and selected areas where I contributed.", "See my experience"],
    ["Background", "/credentials/", "Breadth built through practice and study.", "Certifications and training badges earned across security, architecture, AI, and platforms.", "See my credentials"],
  ],
  developer: [
    ["Public work", "/proof/", "Follow each result back to the work.", "Start with a result, then open the supporting releases, reviews, code changes, tests, and documentation.", "Open the source links"],
    ["The projects", "/work/", "Four systems, built for the next team.", "Four open-source projects that make systems easier to secure, extend, or hand off.", "Browse the projects"],
  ],
};

const config = JSON.stringify({ key: personaStorageKey, flag: personaLayoutFlag, order: personaHomeOrder, next: personaNextStep });

// String.raw keeps the regular expressions' backslashes. The script must stay
// self-contained and must not contain a template placeholder or a closing
// script tag.
export const personaBootstrap = String.raw`(() => {
  const config = CONFIG;
  const root = document.documentElement;
  const personas = Object.keys(config.order);
  const hostOf = (value) => { try { return new URL(value).hostname.toLowerCase().replace(/^www\./, ""); } catch { return ""; } };
  const within = (name, list) => list.some((entry) => name === entry || name.endsWith("." + entry));
  const readerHosts = ["kagi.com", "feedspot.com", "feedly.com", "inoreader.com", "newsblur.com", "theoldreader.com", "daily.dev", "dev.to", "hashnode.com", "hashnode.dev", "hackernoon.com", "ycombinator.com", "lobste.rs", "reddit.com", "t.co", "x.com", "twitter.com", "bsky.app", "medium.com", "substack.com", "ooh.directory"];
  const professionalHosts = ["linkedin.com", "lnkd.in", "mail.google.com", "outlook.live.com", "outlook.office.com"];
  const evaluatorHosts = ["credly.com", "codementor.io", "greenhouse.io", "lever.co", "ashbyhq.com", "indeed.com"];
  const developerHosts = ["github.com", "github.io", "gitlab.com", "stackoverflow.com", "npmjs.com", "pypi.org", "crates.io", "nixos.org", "lightpanda.io"];
  const searchHosts = ["bing.com", "duckduckgo.com", "search.brave.com", "ecosia.org", "startpage.com", "yandex.com", "baidu.com", "perplexity.ai", "chatgpt.com", "claude.ai", "copilot.microsoft.com", "you.com", "phind.com"];
  const fromUtm = { rss: "reader", feed: "reader", newsletter: "reader", hackernews: "reader", hn: "reader", devto: "reader", hashnode: "reader", linkedin: "evaluator", resume: "evaluator", cv: "evaluator", github: "developer" };

  const path = location.pathname;
  const area = path === "/" ? "home"
    : /^\/blog\//.test(path) ? "writing"
    : /^\/(work|decisions|capabilities)\//.test(path) ? "systems"
    : /^\/(about|credentials|career)\//.test(path) ? "background"
    : /^\/(proof|evidence|models)\//.test(path) ? "public-work" : "other";
  const fromArea = { writing: "reader", systems: "practitioner", background: "evaluator", "public-work": "developer" };

  let params = new URLSearchParams("");
  try { params = new URLSearchParams(location.search); } catch {}
  const now = Date.now();
  let state = null;
  try { state = JSON.parse(localStorage.getItem(config.key) || "null"); } catch {}
  if (!state || typeof state !== "object" || typeof state.scores !== "object" || state.scores === null) {
    state = { scores: {}, visits: 0, last: 0, variant: null, persona: null, source: null };
  }
  if (now - (Number(state.last) || 0) > 30 * 60 * 1000) state.visits = (Number(state.visits) || 0) + 1;
  state.last = now;

  // The strongest signal on this page load: where the visit came from.
  let signal = null;
  const referrer = hostOf(document.referrer);
  if (referrer && referrer !== location.hostname) {
    const search = within(referrer, searchHosts) || /(^|\.)google\.[a-z.]+$/.test(referrer);
    if (within(referrer, readerHosts)) signal = ["reader", "referrer"];
    else if (within(referrer, professionalHosts)) signal = [area === "writing" ? "reader" : "evaluator", "referrer"];
    else if (within(referrer, evaluatorHosts)) signal = ["evaluator", "referrer"];
    else if (within(referrer, developerHosts)) signal = ["developer", "referrer"];
    else if (search) signal = [area === "home" || area === "background" ? "evaluator" : "practitioner", "search"];
  }
  const utm = (params.get("utm_source") || "").toLowerCase();
  if (!signal && Object.prototype.hasOwnProperty.call(fromUtm, utm)) signal = [fromUtm[utm], "campaign"];
  const add = (persona, points) => { state.scores[persona] = Math.min(12, (Number(state.scores[persona]) || 0) + points); };
  if (signal) add(signal[0], 3);
  if (fromArea[area]) add(fromArea[area], 1);

  // Highest score wins. A tie goes to this visit's signal, then to the earlier answer.
  const best = Math.max(0, ...personas.map((name) => Number(state.scores[name]) || 0));
  const leaders = personas.filter((name) => best > 0 && (Number(state.scores[name]) || 0) === best);
  const previous = state.persona;
  let persona = null;
  if (leaders.length) {
    persona = signal && leaders.includes(signal[0]) ? signal[0] : leaders.includes(previous) ? previous : leaders[0];
  }
  if (persona !== previous || !state.source) {
    state.source = !persona ? null : signal && signal[0] === persona ? signal[1] : fromArea[area] === persona ? "page" : "history";
  }
  state.persona = persona;

  const agent = navigator.userAgent || "";
  const automated = navigator.webdriver === true
    || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor/i.test(agent)
    || !(navigator.languages && navigator.languages.length);
  if (!automated && state.variant !== "control" && state.variant !== "personalized") {
    state.variant = Math.random() < 0.5 ? "control" : "personalized";
  }

  // ?persona=reader&layout=personalized shows one layout without storing it.
  const asked = params.get("persona");
  const preview = personas.includes(asked) || params.has("layout");
  let variant = state.variant;
  if (preview) {
    if (personas.includes(asked)) persona = asked;
    variant = params.get("layout") === "control" ? "control" : "personalized";
  } else if (!automated) {
    try { localStorage.setItem(config.key, JSON.stringify(state)); } catch {}
  }

  const enrolled = !automated && !preview && Boolean(persona) && Boolean(variant);
  const applied = Boolean(persona) && variant === "personalized" && (preview || !automated);
  root.dataset.persona = persona || "unknown";
  root.dataset.layout = applied ? "personalized" : "control";
  window.mhsPersona = {
    persona: persona || "unknown",
    source: preview ? "preview" : state.source,
    variant: variant || null,
    visitor: state.visits > 1 ? "returning" : "new",
    visits: state.visits,
    flag: config.flag,
    automated, preview, enrolled, applied,
  };
  if (!applied) return;

  const arrange = () => {
    const story = document.querySelector(".landing-story");
    const order = config.order[persona];
    // A visitor who followed a link to one section keeps the page as linked.
    if (story && !location.hash) {
      const groups = {};
      let held = [];
      for (const node of Array.from(story.children)) {
        if (node.tagName !== "SECTION") held.push(node);
        else if (order.includes(node.id)) { groups[node.id] = held.concat(node); held = []; }
        else held = [];
      }
      const end = held[0] || null;
      for (const id of order) for (const node of groups[id] || []) story.insertBefore(node, end);
    }

    const footer = document.querySelector("footer.site-footer");
    if (!footer || footer.querySelector(".site-footer__journey")) return;
    const step = config.next[persona].find((entry) => entry[1] !== path);
    if (!step) return;
    const make = (tag, className, text) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text) element.textContent = text;
      return element;
    };
    const section = make("section", "site-footer__journey");
    section.dataset.personaNext = persona;
    section.setAttribute("aria-labelledby", "persona-next-title");
    const inner = make("div", "shell site-footer__journey-inner");
    const link = make("a", "site-footer__journey-link");
    link.href = step[1];
    const words = make("span");
    const title = make("strong", "", step[2]);
    title.id = "persona-next-title";
    words.append(title, make("small", "", step[3]), make("em", "", step[4]));
    const arrow = make("span", "site-footer__journey-arrow", "→");
    arrow.setAttribute("aria-hidden", "true");
    link.append(words, arrow);
    inner.append(make("p", "site-footer__journey-code", step[0]), link);
    section.append(inner);
    footer.prepend(section);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrange, { once: true });
  else arrange();
})();`.replace("CONFIG", () => config);
