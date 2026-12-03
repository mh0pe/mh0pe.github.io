(() => {
  const storageKey = "mhs-color-theme";
  const stillKey = "portfolio:still-illustrations";
  const root = document.documentElement;
  const connection = window.navigator?.connection;
  const systemPreference = window.matchMedia("(prefers-color-scheme: dark)");
  let transientPreference = null;
  const boundControls = new WeakSet();
  let controlsReady = false;
  let headerGuard = null;
  let pressClockChecked = false;

  // Route timelines are off in HTML. Opt in only after checking the same
  // choice as the article illustration control.
  function syncPressMotion() {
    let still = false;
    try { still = window.localStorage.getItem(stillKey) === "1"; } catch { /* Storage may be unavailable. */ }
    if (still || connection?.saveData) delete root.dataset.pressMotion;
    else if (!root.dataset.pressMotion) root.dataset.pressMotion = "ready";
  }

  // Older engines can sample exactly the same keyframes by changing the
  // negative delay on a PAUSED animation. A native timeline needs none of
  // this machinery. No frame is requested while the page/hero is at rest.
  function bindPressClock() {
    if (pressClockChecked) return;
    pressClockChecked = true;
    const css = window.CSS;
    if (!css?.supports("translate", "1px") || !window.IntersectionObserver ||
        !window.requestAnimationFrame || !window.cancelAnimationFrame ||
        (css.supports("animation-timeline", "scroll(root block)") &&
         css.supports("view-timeline-name", "--press") && css.supports("animation-range", "0px 10px"))) return;
    const hero = document.querySelector("[data-explainer-hero], .route-press-hero > .route-press__art");
    if (!hero) return;
    const article = hero.hasAttribute("data-explainer-hero");
    const button = article && hero.closest("[data-motion-story]")?.querySelector("[data-story-global-control]");
    if (article && !button) return; // Never infer consent from a missing control.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const forced = window.matchMedia("(forced-colors: active)");
    const shortView = window.matchMedia("(max-height: 32rem), (max-width: 22rem)");
    let pageActive = true, visible = false, listening = false, ticket = 0, start = 0, span = 1;
    const enabled = () => pageActive && !document.hidden && !reduced.matches && !forced.matches && !connection?.saveData &&
      (article ? button && !button.hidden && button.getAttribute("aria-pressed") === "false" : !!root.dataset.pressMotion);
    const sample = () => {
      ticket = 0;
      if (!visible || !enabled()) return;
      const p = Math.max(0, Math.min(1, (window.scrollY - start) / span));
      const offset = (-p).toFixed(4) + "s";
      if (hero.style.getPropertyValue("--editorial-offset") !== offset) hero.style.setProperty("--editorial-offset", offset);
      if (!hero.hasAttribute("data-editorial-scrub")) hero.setAttribute("data-editorial-scrub", "");
    };
    const schedule = () => { if (!ticket) ticket = window.requestAnimationFrame(sample); };
    const measure = () => {
      const height = window.innerHeight;
      if (shortView.matches) {
        const rect = hero.getBoundingClientRect(), y = rect.top + window.scrollY;
        const cross = Math.min(height, rect.height);
        start = y - height + cross * .24;
        span = Math.max(1, y + Math.max(0, rect.height - height) + cross * .42 - start);
      } else {
        const rem = parseFloat(window.getComputedStyle(root).fontSize) || 16;
        start = 0; span = Math.max(9 * rem, Math.min(height * .39, 20 * rem));
      }
      schedule();
    };
    const sync = () => {
      const next = !!(visible && enabled());
      if (next === listening) return;
      listening = next;
      if (next) {
        measure();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", measure);
      } else {
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", measure);
        if (ticket) window.cancelAnimationFrame(ticket);
        ticket = 0;
        hero.removeAttribute("data-editorial-scrub");
        hero.style.removeProperty("--editorial-offset");
      }
    };
    const observer = new IntersectionObserver(entries => { visible = pageActive && entries[entries.length - 1].isIntersecting; sync(); });
    observer.observe(hero);
    new MutationObserver(sync).observe(button || root, { attributes: true,
      attributeFilter: button ? ["hidden", "aria-pressed"] : ["data-press-motion"] });
    reduced.addEventListener("change", sync);
    forced.addEventListener("change", sync);
    connection?.addEventListener?.("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", () => { pageActive = visible = false; sync(); observer.disconnect(); });
    window.addEventListener("pageshow", () => { pageActive = true; observer.observe(hero); });
  }

  function savedPreference() {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return saved === "light" || saved === "dark" ? saved : null;
    } catch {
      return null;
    }
  }

  function resolvedTheme() {
    return transientPreference ?? savedPreference() ?? (systemPreference.matches ? "dark" : "light");
  }

  function synchronizeControls(theme) {
    const action = theme === "dark" ? "light" : "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((control) => {
      control.setAttribute("aria-label", `Theme: switch to ${action} mode`);
      control.setAttribute("title", `Switch to ${action} mode`);
    });
  }

  function applyTheme(theme) {
    if (root.dataset.theme !== theme) root.dataset.theme = theme;
    if (controlsReady && !root.classList.contains("theme-ready")) root.classList.add("theme-ready");
    if (root.style.colorScheme !== theme) root.style.colorScheme = theme;
    synchronizeControls(theme);
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.setAttribute("content", theme === "dark" ? "#111314" : "#fbf5eb");
    });
  }

  function attachControls() {
    document.querySelectorAll("[data-theme-toggle]").forEach((control) => {
      if (boundControls.has(control)) return;
      boundControls.add(control);
      control.addEventListener("click", () => {
        const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
        transientPreference = nextTheme;
        try {
          window.localStorage.setItem(storageKey, nextTheme);
        } catch {
          // The visual choice still applies when storage is unavailable.
        }
        applyTheme(nextTheme);
      });
      control.disabled = false;
    });
  }

  function bindControls() {
    controlsReady = true;
    syncPressMotion();
    bindPressClock();
    attachControls();
    applyTheme(resolvedTheme());
    if (!headerGuard) {
      const header = document.querySelector(".site-header__inner, .not-found__utility");
      if (header) {
        headerGuard = new MutationObserver(() => {
          attachControls();
          synchronizeControls(resolvedTheme());
        });
        headerGuard.observe(header, { childList: true, subtree: true });
      }
    }
  }

  const hydrationGuard = new MutationObserver(() => {
    const theme = resolvedTheme();
    if (
      root.dataset.theme !== theme ||
      (controlsReady && !root.classList.contains("theme-ready")) ||
      root.style.colorScheme !== theme
    ) {
      applyTheme(theme);
    } else {
      attachControls();
    }
  });
  hydrationGuard.observe(root, {
    attributes: true,
    attributeFilter: ["class", "data-theme"],
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindControls, { once: true });
  } else {
    bindControls();
  }

  window.addEventListener("load", bindControls, { once: true });
  window.addEventListener("pageshow", bindControls);
  connection?.addEventListener?.("change", syncPressMotion);

  systemPreference.addEventListener("change", () => {
    if (!savedPreference() && !transientPreference) applyTheme(resolvedTheme());
  });

  window.addEventListener("storage", (event) => {
    if (event.key === stillKey || event.key === null) syncPressMotion();
    if (event.key === storageKey) {
      transientPreference = null;
      applyTheme(resolvedTheme());
    }
  });
})();
