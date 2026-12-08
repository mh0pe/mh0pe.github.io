// Static analytics runtime for the GitHub Pages export. The published pages do
// not hydrate React, so events are wired with delegated DOM listeners. This
// small script loads first; the PostHog SDK follows as a separate, hashed
// same-origin script so the page's own scripts never wait for it.
import type { CaptureOptions, PostHog, Properties } from "posthog-js";
import { eventText, linkDestination, linkKind, pageContext, withPageArm, type PageContext } from "./analytics-model";

const token = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN;
const apiHost = import.meta.env.VITE_POSTHOG_HOST;
const siteOrigin = import.meta.env.VITE_SITE_ORIGIN;
const sdkSource = import.meta.env.VITE_POSTHOG_SDK_SRC;

const hiddenText = ".visually-hidden, .sr-only, [aria-hidden='true'], svg, script, style";

/** Visible text of an element, leaving out screen-reader-only suffixes. */
function visibleText(element: Element | null | undefined, limit = 120): string | null {
  if (!element) return null;
  let value = "";
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      value += node.textContent ?? "";
      return;
    }
    if (node instanceof Element && node.matches(hiddenText)) return;
    node.childNodes.forEach(walk);
  };
  walk(element);
  return eventText(value, limit) ?? eventText(element.getAttribute("aria-label"), limit);
}

const locations: readonly (readonly [string, string])[] = [
  ["[data-persona-lead]", "persona_shortcut"],
  ["[data-persona-next]", "persona_next"],
  [".article-linkedin", "article_linkedin_thread"],
  [".case-linkedin", "case_study_linkedin_thread"],
  [".article-sources", "article_sources"],
  [".landing-writing", "home_writing_tile"],
  [".site-header, header", "header"],
  [".site-footer, footer", "footer"],
  ["nav", "navigation"],
  ["article", "article"],
  ["main", "main"],
];

function locationOf(element: Element): string {
  for (const [selector, name] of locations) {
    if (element.closest(selector)) return name;
  }
  return "page";
}

function sectionOf(element: Element): string | null {
  return element.closest("section[id], [data-home-section][id]")?.id || null;
}

function elementFrom(event: Event): Element | null {
  return event.target instanceof Element ? event.target : null;
}

/**
 * The persona and layout arm the inline bootstrap chose for this visit. Every
 * event carries them. A visitor counts toward the layout test only once a
 * persona is known, because until then both arms show the same page.
 */
function personaProperties(): Properties {
  const visitor = window.mhsPersona;
  if (!visitor) return {};
  return {
    persona: visitor.persona,
    persona_source: visitor.source,
    layout_variant: visitor.variant,
    layout_applied: visitor.applied,
    human_signal: visitor.human,
    visitor_type: visitor.visitor,
    visit_number: visitor.visits,
    ...(visitor.preview ? { persona_preview: true } : {}),
  };
}

/**
 * Adds the page and the persona to an event the SDK is about to send. The
 * event's own properties win, except the layout arm, which is the page's.
 */
function describe(captured: Properties): Properties {
  const visitor = window.mhsPersona;
  const properties = { ...personaProperties(), ...captured };
  if (!visitor) return properties;
  return withPageArm(properties, visitor.flag, visitor.enrolled ? visitor.variant : null);
}

let client: PostHog | null = null;
const pending: [string, Properties, CaptureOptions][] = [];

/** Captures now, or keeps the event (with its time) until the SDK has loaded. */
function track(event: string, properties: Properties, options?: CaptureOptions) {
  if (client) client.capture(event, properties, options);
  else pending.push([event, properties, { ...options, timestamp: new Date() }]);
}

function onLinkActivate(event: MouseEvent) {
  if (event.type === "auxclick" && event.button !== 1) return;
  const anchor = elementFrom(event)?.closest<HTMLAnchorElement>("a[href]");
  if (!anchor) return;
  let url: URL;
  try {
    url = new URL(anchor.href, location.href);
  } catch {
    return;
  }
  const base: Properties = {
    link_text: visibleText(anchor),
    link_location: locationOf(anchor),
    section_id: sectionOf(anchor),
  };
  if (url.protocol === "mailto:" || url.protocol === "tel:") {
    track("contact_link_clicked", { ...base, method: url.protocol === "mailto:" ? "email" : "phone" });
    return;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return;
  if (url.origin === location.origin) {
    // The page may unload on these clicks, so hand the event to the beacon now.
    if (anchor.closest("[data-persona-next]")) {
      track("persona_next_clicked", { ...base, link_path: url.pathname }, { transport: "sendBeacon" });
    } else if (anchor.closest("[data-persona-lead]")) {
      track("persona_shortcut_clicked", { ...base, link_path: url.pathname + url.hash }, { transport: "sendBeacon" });
    }
    if (url.pathname === "/feed.xml") track("feed_link_clicked", base);
    else if (/\.(md|txt)$/.test(url.pathname)) track("agent_file_link_clicked", { ...base, link_path: url.pathname });
    return;
  }
  const newTab =
    anchor.target === "_blank" || event.type === "auxclick" || event.metaKey || event.ctrlKey || event.shiftKey;
  track(
    "outbound_link_clicked",
    {
      ...base,
      link_url: url.href,
      link_host: url.hostname,
      link_destination: linkDestination(url.hostname),
      link_kind: anchor.dataset.linkedinKind ?? linkKind(url.href),
      opens_new_tab: newTab,
    },
    // A same-tab exit unloads the page, so hand the event to the beacon now.
    newTab ? undefined : { transport: "sendBeacon" },
  );
}

/** Interactions whose result is read after the page's own handlers have run. */
function onInteraction(event: MouseEvent) {
  const target = elementFrom(event);
  if (!target) return;

  const summary = target.closest("summary");
  const details = summary?.parentElement;
  if (summary && details instanceof HTMLDetailsElement) {
    setTimeout(() =>
      track("details_toggled", {
        summary_text: visibleText(summary),
        open: details.open,
        section_id: sectionOf(details),
        link_location: locationOf(details),
      }),
    );
    return;
  }

  if (target.closest("[data-theme-toggle]")) {
    setTimeout(() => track("theme_changed", { theme: document.documentElement.dataset.theme ?? null }));
    return;
  }

  const topic = target.closest<HTMLElement>("[data-journal-topic]");
  if (topic) {
    track("writing_filtered", { filter: "topic", value: topic.dataset.journalTopic ?? null });
    return;
  }
  if (target.closest("[data-journal-reset]")) {
    track("writing_filtered", { filter: "reset", value: null });
    return;
  }

  const play = target.closest("[data-motion-play]");
  if (play) {
    const video = play.closest(".motion-film")?.querySelector("video");
    setTimeout(() =>
      track("video_toggled", { playing: video ? !video.paused : null, section_id: sectionOf(play) }),
    );
    return;
  }

  const replay = target.closest("[data-figure-replay], [data-cap-replay]");
  if (replay) {
    track("figure_replayed", {
      figure: visibleText(replay.closest("figure")?.querySelector("figcaption")) ?? visibleText(replay),
      section_id: sectionOf(replay),
    });
    return;
  }

  const capability = target.closest<HTMLElement>("[data-capability-id]");
  if (capability) {
    track("capability_selected", {
      capability_id: capability.dataset.capabilityId ?? null,
      capability_name: visibleText(capability),
    });
  }
}

function onChange(event: Event) {
  const target = event.target;
  if (target instanceof HTMLSelectElement && target.matches("[data-journal-tag]")) {
    track("writing_filtered", { filter: "tag", value: target.value || null });
  } else if (target instanceof HTMLInputElement && target.closest(".cap-history")) {
    track("capability_history_changed", { value: target.value });
  }
}

/** Marks an essay as read once its closing takeaway comes into view. */
function observeArticleRead(context: PageContext) {
  if (context.page_type !== "article" || !("IntersectionObserver" in window)) return;
  const sections = document.querySelectorAll<HTMLElement>(".article-section[id]");
  const end = document.getElementById("takeaway") ?? sections[sections.length - 1];
  if (!end) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      track("article_read", {
        article_title: visibleText(document.querySelector("h1"), 200),
        seconds_on_page: Math.round(performance.now() / 1000),
        sections: sections.length,
      });
    },
    { threshold: 0.25 },
  );
  observer.observe(end);
}

/** Adds the SDK script and resolves with the client it hands back. */
function loadSdk(source: string): Promise<PostHog> {
  return new Promise((resolve, reject) => {
    document.addEventListener("mhs:posthog-ready", (event) => resolve((event as CustomEvent<PostHog>).detail), {
      once: true,
    });
    const script = document.createElement("script");
    script.src = source;
    script.async = true;
    script.dataset.staticRuntime = "analytics-sdk";
    script.addEventListener("error", () => reject(new Error("The analytics SDK did not load.")), { once: true });
    document.head.append(script);
  });
}

function start() {
  // Local previews and copies of the export never report to the production project.
  if (!token || !apiHost || !sdkSource || location.origin !== siteOrigin) return;
  const context = pageContext(location.pathname, document.querySelector(".not-found__shell") !== null);

  document.addEventListener("click", onLinkActivate, true);
  document.addEventListener("auxclick", onLinkActivate, true);
  document.addEventListener("click", onInteraction, true);
  document.addEventListener("change", onChange, true);
  observeArticleRead(context);
  if (context.page_type === "not_found") {
    track("page_not_found", { missing_path: location.pathname, referrer: document.referrer || null });
  }

  void loadSdk(sdkSource).then((posthog) => {
    posthog.init(token, {
      api_host: apiHost,
      defaults: "2026-08-30",
      person_profiles: "identified_only",
      // Every route is a full document. Filter changes and in-page jumps are events, not page views.
      capture_pageview: true,
      // Cookie tracking: a first-party cookie on this host keeps the visitor and
      // session across page loads. github.io is a public suffix, so no shared domain.
      persistence: "localStorage+cookie",
      cross_subdomain_cookie: false,
      secure_cookie: true,
      autocapture: { capture_copied_text: true },
      before_send: (event) => {
        // Read on every event: the arm is assigned when a person first shows up.
        if (event) event.properties = { ...context, ...describe(event.properties) };
        return event;
      },
    });
    client = posthog;
    // The arm is assigned on the page, not by PostHog's flag service, so the
    // page reports the exposure PostHog's experiment reads.
    let exposed = false;
    const expose = () => {
      const visitor = window.mhsPersona;
      if (exposed || !visitor?.enrolled) return;
      exposed = true;
      posthog.capture("$feature_flag_called", { $feature_flag: visitor.flag, $feature_flag_response: visitor.variant });
    };
    expose();
    document.addEventListener("mhs:persona", expose);
    for (const [event, properties, options] of pending.splice(0)) posthog.capture(event, properties, options);
  });
}

start();
