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
  const tagControl = journal.querySelector("[data-journal-tag]");
  const tagValues = new Set([...tagControl.options].map((option) => option.value));
  const topicValues = new Set(groups.map((group) => group.dataset.journalGroup));
  const status = journal.querySelector("[data-journal-status]");
  const empty = journal.querySelector("[data-journal-empty]");
  let topic = "all";
  let tag = "";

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
      for (const entry of group.querySelectorAll("[data-journal-entry]")) {
        const tags = JSON.parse(entry.dataset.journalTags);
        entry.hidden = (topic !== "all" && topic !== group.dataset.journalGroup) || (tag !== "" && !tags.includes(tag));
        if (!entry.hidden) groupCount += 1;
      }
      group.hidden = groupCount === 0;
      count += groupCount;
    }
    for (const link of topicLinks) {
      const nextTopic = link.dataset.journalTopic;
      link.setAttribute("href", destination(nextTopic, tag, nextTopic === "all" ? "articles" : "topic-" + nextTopic));
      if (link.dataset.journalTopic === topic) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    for (const link of resetLinks) link.setAttribute("href", destination("all", "", "articles"));
    tagControl.value = tag;
    empty.hidden = count !== 0;
    status.textContent = count + (count === 1 ? " essay" : " essays") + (tag ? " with a focus on " + tag.toLowerCase() : topic !== "all" ? " in " + topicLinks.find((link) => link.dataset.journalTopic === topic).textContent.toLowerCase() : " to explore");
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
    history.pushState(null, "", destination(topic, tag, fragment));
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
      writeLocation(topic === "all" ? "articles" : "topic-" + topic);
      const target = document.getElementById(topic === "all" ? "articles" : "topic-" + topic);
      showResults(target);
    });
  }
  tagControl.addEventListener("change", () => {
    tag = tagControl.value;
    writeLocation("articles");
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
