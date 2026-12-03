(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const figures = [...document.querySelectorAll("[data-journal-figure]")];
  const visible = new Set();
  const pending = new Set(figures);
  const hasObserver = "IntersectionObserver" in window;
  const motionAllowed = () => !reduceMotion.matches && navigator.connection?.saveData !== true && !document.hidden;

  function play(figure, replay = false) {
    if (!motionAllowed() || (hasObserver && !visible.has(figure)) || (!replay && !pending.has(figure))) return;
    pending.delete(figure);
    if (replay) {
      figure.removeAttribute("data-figure-play");
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (motionAllowed() && (!hasObserver || visible.has(figure))) figure.setAttribute("data-figure-play", "");
      }));
    } else {
      figure.setAttribute("data-figure-play", "");
    }
  }

  function syncMotion() {
    const staticMode = reduceMotion.matches || navigator.connection?.saveData === true;
    root.toggleAttribute("data-journal-static", staticMode);
    for (const figure of figures) {
      const replay = figure.querySelector("[data-figure-replay]");
      if (!replay) continue;
      replay.hidden = staticMode;
      replay.disabled = staticMode;
      if (!motionAllowed()) figure.removeAttribute("data-figure-play");
      else if (visible.has(figure)) play(figure);
    }
  }

  if (hasObserver) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visible.add(entry.target);
          play(entry.target);
        } else {
          visible.delete(entry.target);
          entry.target.removeAttribute("data-figure-play");
        }
      }
    }, { threshold: 0.18 });
    for (const figure of figures) observer.observe(figure);
  }
  for (const figure of figures) {
    figure.querySelector("[data-figure-replay]")?.addEventListener("click", () => play(figure, true));
  }
  reduceMotion.addEventListener("change", syncMotion);
  navigator.connection?.addEventListener?.("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  syncMotion();

  const journal = document.querySelector("[data-journal]");
  if (!journal) return;
  const topicLinks = [...journal.querySelectorAll("[data-journal-topic]")];
  const resetLinks = [...journal.querySelectorAll("[data-journal-reset]")];
  const groups = [...journal.querySelectorAll("[data-journal-group]")];
  const entriesByTopic = new Map(groups.map(group => [
    group.dataset.journalGroup,
    [...group.querySelectorAll("[data-journal-entry]")].map(node => ({ node, tags: JSON.parse(node.dataset.journalTags) })),
  ]));
  const tagControl = journal.querySelector("[data-journal-tag]");
  const tagValues = new Set([...tagControl.options].map((option) => option.value));
  const topicValues = new Set(groups.map((group) => group.dataset.journalGroup));
  const status = journal.querySelector("[data-journal-status]");
  const empty = journal.querySelector("[data-journal-empty]");
  const widen = empty.querySelector("[data-journal-widen]");
  let topic = "all";
  let tag = "";

  function fragmentForTopic(id, focus) {
    // A shared link must not point at a heading the selected focus will hide.
    const matches = entriesByTopic.get(id)?.some(entry => !focus || entry.tags.includes(focus));
    return matches ? "topic-" + id : "articles";
  }

  function destination(nextTopic, nextTag, fragment) {
    const url = new URL(location.href);
    if (nextTopic === "all") url.searchParams.delete("topic");
    else url.searchParams.set("topic", nextTopic);
    if (!nextTag) url.searchParams.delete("tag");
    else url.searchParams.set("tag", nextTag);
    url.hash = fragment;
    return url.pathname + url.search + url.hash;
  }

  function filter() {
    let count = 0;
    for (const group of groups) {
      let groupCount = 0;
      for (const { node, tags } of entriesByTopic.get(group.dataset.journalGroup)) {
        node.hidden = (topic !== "all" && topic !== group.dataset.journalGroup) || (tag !== "" && !tags.includes(tag));
        if (!node.hidden) groupCount += 1;
      }
      group.hidden = groupCount === 0;
      count += groupCount;
    }
    for (const link of topicLinks) {
      const nextTopic = link.dataset.journalTopic;
      link.setAttribute("href", destination(nextTopic, tag, fragmentForTopic(nextTopic, tag)));
      if (link.dataset.journalTopic === topic) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    for (const link of resetLinks) link.setAttribute("href", destination("all", "", "articles"));
    widen?.setAttribute("href", destination(topic, "", fragmentForTopic(topic, "")));
    tagControl.value = tag;
    empty.hidden = count !== 0;
    const topicLabel = topic !== "all" && topicLinks.find(link => link.dataset.journalTopic === topic).textContent;
    status.textContent = count + (count === 1 ? " essay" : " essays") +
      (topicLabel ? " in " + topicLabel : "") + (tag ? " with a focus on " + tag : "") +
      (!topicLabel && !tag ? " to explore" : "");
  }

  function readLocation() {
    const parameters = new URLSearchParams(location.search);
    const requestedTopic = parameters.get("topic");
    topic = topicValues.has(requestedTopic) ? requestedTopic : "all";
    const requestedTag = parameters.get("tag");
    tag = tagValues.has(requestedTag) ? requestedTag : "";
    filter();
  }

  function writeLocation(fragment) {
    const next = destination(topic, tag, fragment);
    if (new URL(next, location.href).href !== location.href) history.pushState(history.state, "", next);
    filter();
  }

  function showResults(target) {
    const region = target && !target.hidden ? target : empty;
    if (region.hidden) return;
    region.scrollIntoView({ behavior: "auto", block: "start" });
    region.querySelector("[data-journal-result-heading]")?.focus({ preventScroll: true });
  }

  for (const link of topicLinks) {
    link.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      topic = link.dataset.journalTopic;
      const fragment = fragmentForTopic(topic, tag);
      writeLocation(fragment);
      const target = empty.hidden ? document.getElementById(fragment) : empty;
      showResults(target);
    });
  }
  tagControl.addEventListener("change", () => {
    tag = tagControl.value;
    writeLocation("articles");
  });
  widen?.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    tag = "";
    const fragment = fragmentForTopic(topic, tag);
    writeLocation(fragment);
    showResults(document.getElementById(fragment));
  });
  for (const reset of resetLinks) {
    reset.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      topic = "all";
      tag = "";
      writeLocation("articles");
      showResults(document.getElementById("articles"));
    });
  }
  window.addEventListener("popstate", readLocation);
  journal.querySelector("[data-journal-tag-control]").hidden = false;
  tagControl.disabled = false;
  readLocation();
})();
