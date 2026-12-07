// Visitor personas for the static export. The pages do not hydrate React, so
// this script runs inline in <head>, before the first paint, and:
//   1. scores the visit from its referrer, utm_source and the page opened, and
//      adds that to what earlier visits left in localStorage;
//   2. waits for a sign of a person (a pointer, touch, key or wheel event)
//      before it assigns the visitor to one arm of the layout test, once;
//   3. for the personalized arm, puts the home sections in the persona's order,
//      arranges an essay for the persona, and adds one "next" link to the
//      footer of pages that have none.
// Every visitor and crawler receives the same HTML, and a crawler or script
// that never moves a pointer keeps that base page. The differences are an
// order, a few shortcut links and an opened disclosure, applied only for people.
// analytics-entry.ts reads window.mhsPersona and reports it to PostHog.

import { publicSources } from "./portfolio-v2";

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

/**
 * How an essay is arranged for each persona.
 *   lead: a line above the introduction: [label, text, links]. A link is
 *     [label, href], or a token the script fills from the essay itself:
 *     "@case" (its project link), "@first" (its first source), "@sources".
 *   open: open "For a closer technical look".
 *   relatedFirst: show "Read next" before the sources.
 */
export type PersonaEssayLink = readonly [string, string] | "@case" | "@first" | "@sources";
export interface PersonaEssayPlan {
  readonly lead: readonly [string, string, readonly PersonaEssayLink[]] | null;
  readonly open: boolean;
  readonly relatedFirst: boolean;
}
export const personaEssay: Readonly<Record<Persona, PersonaEssayPlan>> = {
  reader: { lead: null, open: false, relatedFirst: true },
  practitioner: { lead: ["Go to the code", "", ["@case", "@sources"]], open: true, relatedFirst: false },
  evaluator: {
    lead: [
      "About the author",
      "I\u2019m Madison Hope Steiner, a Principal AI Architect, CISSP, and holder of 12 AWS certifications.",
      [["Experience", "/about/"], ["Credentials", "/credentials/"], ["LinkedIn", publicSources.linkedinMadison.href]],
    ],
    open: false,
    relatedFirst: false,
  },
  developer: { lead: ["Go to the code", "", ["@first", "@sources"]], open: true, relatedFirst: false },
};

/** Events that count as a sign of a person. Scroll is left out: scripts scroll. */
export const personaHumanSignals = ["pointermove", "pointerdown", "touchstart", "keydown", "wheel"] as const;

const config = JSON.stringify({
  key: personaStorageKey, flag: personaLayoutFlag, order: personaHomeOrder, next: personaNextStep,
  essay: personaEssay, signals: personaHumanSignals,
});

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
    state = { scores: {}, visits: 0, last: 0, variant: null, persona: null, source: null, human: 0 };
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

  // ?persona=reader&layout=personalized shows one layout without storing it.
  const asked = params.get("persona");
  const preview = personas.includes(asked) || params.has("layout");
  let variant = state.variant === "control" || state.variant === "personalized" ? state.variant : null;
  if (preview) {
    if (personas.includes(asked)) persona = asked;
    variant = params.get("layout") === "control" ? "control" : "personalized";
  }
  const save = () => {
    if (preview || automated) return;
    try { localStorage.setItem(config.key, JSON.stringify(state)); } catch {}
  };
  save();

  // Everyone starts on the base page. Nothing below changes it for a visitor
  // who looks automated, or before a person has shown up.
  const visitor = {
    persona: persona || "unknown",
    source: preview ? "preview" : state.source,
    variant: null,
    visitor: state.visits > 1 ? "returning" : "new",
    visits: state.visits,
    flag: config.flag,
    automated, preview,
    human: state.human === 1,
    enrolled: false, applied: false,
  };
  window.mhsPersona = visitor;
  root.dataset.persona = visitor.persona;
  root.dataset.layout = "control";
  if (automated && !preview) return;

  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };

  // late: a person showed up after the page was drawn, so only parts still
  // below the window change. Nothing they are looking at moves.
  const arrange = (late) => {
    const unseen = (element, edge) => !late || element.getBoundingClientRect()[edge] >= window.innerHeight;

    const story = document.querySelector(".landing-story");
    const order = config.order[persona];
    const opening = story && Array.from(story.children).find((node) => node.tagName === "SECTION");
    // A visitor who followed a link to one section keeps the page as linked.
    if (story && opening && !location.hash && unseen(opening, "bottom")) {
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

    const essay = document.querySelector("article.article-page");
    const plan = config.essay[persona];
    if (essay) {
      const overview = essay.querySelector(".article-overview");
      const intro = essay.querySelector(".article-introduction");
      if (plan.lead && overview && intro && unseen(overview, "bottom")) {
        const line = make("p", "article-persona-lead");
        line.dataset.personaLead = persona;
        line.style.cssText = "margin:0 0 1.5rem;font-size:.95rem;line-height:1.6;color:var(--hope-ink-muted)";
        const label = make("strong", "", plan.lead[0]);
        label.style.color = "var(--hope-ink)";
        line.append(label, plan.lead[1] ? " · " + plan.lead[1] : "");
        for (const spec of plan.lead[2]) {
          let text = null, href = null, outside = false;
          if (spec === "@sources") {
            const count = essay.querySelectorAll("#sources > ul > li").length;
            // With one source, "@first" already links it.
            if (count > 1) text = "All " + count + " sources for this essay";
            else if (count === 1 && !plan.lead[2].includes("@first")) text = "The source for this essay";
            href = "#sources";
          } else if (spec === "@first" || spec === "@case") {
            const from = essay.querySelector(spec === "@first" ? "#sources > ul > li > a" : ".article-case-link");
            if (from && from.firstChild) {
              text = (from.firstChild.textContent || "").trim();
              href = from.getAttribute("href");
              outside = spec === "@first";
            }
          } else { text = spec[0]; href = spec[1]; outside = /^https:/.test(spec[1]); }
          if (!text || !href) continue;
          const link = make("a", "", text);
          link.href = href;
          if (outside) {
            link.target = "_blank";
            link.rel = "noopener";
            link.append(make("span", "visually-hidden", ", opens in a new tab"));
          }
          line.append(" · ", link);
        }
        intro.prepend(line);
      }
      const closer = essay.querySelector(".article-reading > details.article-implementation");
      if (plan.open && closer && unseen(closer, "top")) closer.open = true;
      const related = essay.querySelector(".journal-related");
      const colophon = essay.querySelector(".edition-colophon");
      if (plan.relatedFirst && related && colophon && unseen(colophon, "top")) {
        related.dataset.personaOrder = persona;
        essay.insertBefore(related, colophon);
      }
    }

    const footer = document.querySelector("footer.site-footer");
    if (!footer || footer.querySelector(".site-footer__journey") || !unseen(footer, "top")) return;
    const step = config.next[persona].find((entry) => entry[1] !== path);
    if (!step) return;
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

  // Assigns the arm (once per browser), then shows the layout that arm gets.
  const settle = (late) => {
    if (!preview) {
      if (!variant) variant = Math.random() < 0.5 ? "control" : "personalized";
      state.variant = variant;
      state.human = 1;
      save();
    }
    visitor.human = true;
    visitor.variant = variant;
    visitor.enrolled = !preview && Boolean(persona);
    visitor.applied = Boolean(persona) && variant === "personalized";
    root.dataset.layout = visitor.applied ? "personalized" : "control";
    if (visitor.applied) {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => arrange(late), { once: true });
      else arrange(late);
    }
    if (late) document.dispatchEvent(new CustomEvent("mhs:persona"));
  };

  // A browser that has already shown a person is arranged before the first paint.
  if (preview || visitor.human) { settle(false); return; }
  let waiting = true;
  const options = { capture: true, passive: true };
  const onSignal = (event) => {
    if (!waiting || event.isTrusted !== true) return;
    waiting = false;
    for (const name of config.signals) window.removeEventListener(name, onSignal, options);
    settle(true);
  };
  for (const name of config.signals) window.addEventListener(name, onSignal, options);
})();`.replace("CONFIG", () => config);
