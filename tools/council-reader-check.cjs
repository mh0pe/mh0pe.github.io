/* eslint-disable @typescript-eslint/no-require-imports -- Standalone runner; allow a caller-provided Puppeteer installation. */
// PORTFOLIO_URL=http://127.0.0.1:3000 CHROME_PATH=... PUPPETEER_ROOT=... node tools/council-reader-check.cjs [report.json]
// Run against tools/serve-pages.mjs (real exported 404 status, theme runtime and Models assets).
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const base = new URL(process.env.PORTFOLIO_URL || "http://127.0.0.1:3000");
if (!["http:", "https:"].includes(base.protocol) || !["localhost", "127.0.0.1", "[::1]"].includes(base.hostname) ||
    base.pathname !== "/" || base.search || base.hash || base.username || base.password) {
  throw new Error("PORTFOLIO_URL must be a loopback http(s) origin without a route or credentials.");
}
const packageRoot = process.env.PUPPETEER_ROOT;
function getPuppeteer() {
  if (!packageRoot) return require("puppeteer-core");
  const root = path.resolve(packageRoot);
  if (fs.existsSync(path.join(root, "package.json")) && require(path.join(root, "package.json")).name === "puppeteer-core") {
    return require(root);
  }
  return require(require.resolve("puppeteer-core", { paths: [root] }));
}
const ash = "/work/automated-security-helper/";
const essay = "/blog/zero-findings/";
const dead = "/work/__council-missing-case__/";
const project = "aws-cloudformation/cloudformation-guard";
const repoSelect = "#agent-collaboration-repository";
const modelStatus = ".attribution-workspace [role=status]";
const report = {
  preview: base.origin, started: new Date().toISOString(), checks: [],
  scope: "Isolated local static export in headless Chromium; mobile tests emulate a 390×844 touch screen. External PR clicks are captured before navigation; remote availability is not tested.",
  humanOnly: [
    "Listen to Writing result announcements and focus changes using a real screen reader.",
    "Test adjacent taps one-handed, pinch zoom and tracing comprehension on a physical phone.",
    "Test recognition, trust, recall, first-click choice and evidence attribution with readers.",
    "Profile cold and warm feedback on a budget phone with a throttled connection.",
  ],
};
const href = route => new URL(route, base).href;
async function open(page, route, expected = 200) {
  const res = await page.goto(href(route), { waitUntil: "load" });
  assert.equal(res?.status(), expected, route + " HTTP status");
}
async function tabTo(page, selector, limit = 90) {
  for (let i = 1; i <= limit; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(s => document.activeElement?.matches(s), selector)) return i;
  }
  throw new Error("Keyboard did not reach " + selector);
}
async function frames(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function bounds(page, selectors) {
  return page.evaluate(ss => ss.map(s => {
    const el = document.querySelector(s);
    if (!el) throw new Error("Missing target: " + s);
    const r = el.getBoundingClientRect();
    return { selector: s, x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height };
  }), selectors);
}
function check44(items) {
  for (const r of items) assert(r.width >= 44 && r.height >= 44, "Target smaller than 44 CSS pixels: " + JSON.stringify(r));
}
function separation(a, b) {
  const dx = Math.max(0, a.x - b.x - b.width, b.x - a.x - a.width);
  const dy = Math.max(0, a.y - b.y - b.height, b.y - a.y - a.height);
  return Math.hypot(dx, dy);
}
async function centerAndTap(page, selector) {
  await page.$eval(selector, el => el.scrollIntoView({ behavior: "instant", block: "center" }));
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.tap(selector);
}
async function settings(page, mode) {
  await page.setViewport(mode.touch
    ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
    : { width: 1280, height: 880, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: mode.theme },
    { name: "prefers-reduced-motion", value: mode.still ? "reduce" : "no-preference" },
  ]);
}
async function themeReady(page, theme) {
  await page.waitForFunction(t => document.documentElement.dataset.theme === t, {}, theme);
}
async function recover(page, mode) {
  await open(page, dead, 404);
  await themeReady(page, mode.theme);
  const routes = await page.$$eval(".not-found__routes a", links => links.map(a => ({
    path: new URL(a.href).pathname, label: a.querySelector("strong")?.textContent, target: a.target,
    arrow: a.querySelector("[aria-hidden].not-found__route-arrow")?.textContent,
  })));
  assert.deepEqual(routes.map(r => [r.path, r.label]), [["/", "Portfolio"], ["/work/", "Selected work"], ["/proof/", "Public work"]]);
  assert(routes.every(r => ["", "_self"].includes(r.target)), "Recovery links should stay in the same tab");
  const selector = '.not-found__routes a[href="/work/"]';
  const tabs = mode.touch ? null : await tabTo(page, selector);
  const [response] = await Promise.all([
    page.waitForNavigation({ waitUntil: "load" }),
    mode.touch ? centerAndTap(page, selector) : page.keyboard.press("Enter"),
  ]);
  assert.equal(response?.status(), 200);
  assert.equal(new URL(page.url()).pathname, "/work/");
  assert(await page.$('a[href="/work/"][aria-current="page"]'), "Projects current-page cue");
  await page.goBack({ waitUntil: "load" });
  assert.equal(new URL(page.url()).pathname, dead);
  assert(await page.$(selector), "Back should restore the recovery hub");
  return { routes, tabsToSelectedWork: tabs, projectsHTTP: 200, returnedTo: dead };
}
async function projectTrace(page, mode) {
  await open(page, ash);
  await themeReady(page, mode.theme);
  const selector = '[data-ink-mark="project"]';
  const label = '.ash-ink-control:has([data-ink-mark="project"])';
  await page.waitForSelector(label, { visible: true });
  const target = await bounds(page, [label]);
  check44(target);
  const sample = () => page.evaluate(() => {
    const input = document.querySelector('[data-ink-mark="project"]');
    const box = input.closest("figure");
    const ink = getComputedStyle(box.querySelector(".ash-route__ink"));
    const marks = [...box.querySelectorAll("[data-project]")].map(row => ({
      label: row.innerText, lane: getComputedStyle(row.querySelector(".ash-lane b")).textDecorationLine,
      result: getComputedStyle(row.querySelector(".ash-result>span")).textDecorationLine,
    }));
    return { checked: input.checked, focused: input === document.activeElement, opacity: ink.opacity,
      offset: ink.strokeDashoffset, transition: ink.transitionDuration, marks, caption: box.querySelector("figcaption").innerText };
  });
  const off = await sample();
  assert(!off.checked && off.opacity === "0");
  assert.match(off.caption, /[Pp]roject label/);
  assert(off.marks[0].label.includes("Project A") && off.marks[1].label.includes("Project B"));
  const tabs = mode.touch ? null : await tabTo(page, selector);
  if (!mode.touch) assert(await page.$eval(label, el => {
    const focus = getComputedStyle(el);
    return focus.outlineStyle !== "none" && parseFloat(focus.outlineWidth) > 0;
  }), "Keyboard focus outline should be visible on the label");
  const toggle = () => mode.touch ? centerAndTap(page, label) : page.keyboard.press("Space");
  await toggle();
  await page.waitForFunction(s => document.querySelector(s).checked, {}, selector);
  const on = await sample();
  assert(on.checked && on.focused && on.opacity === "1", "Active Project B control: " + JSON.stringify(on));
  assert.deepEqual(on.marks[0], off.marks[0], "Project A should not change emphasis");
  assert(on.marks[1].lane.includes("underline") && on.marks[1].result.includes("underline"));
  if (mode.still) assert(on.transition.split(",").every(v => parseFloat(v) === 0) && parseFloat(on.offset) === 0);
  await toggle(); // Reverse before the motion duration; no wait for animation completion.
  await page.waitForFunction(s => !document.querySelector(s).checked, {}, selector);
  const back = await sample();
  assert(!back.checked && back.focused && back.opacity === "0");
  assert.deepEqual(back.marks, off.marks);
  assert.equal(back.caption, off.caption);
  await page.keyboard.press("Space");
  await page.keyboard.press("Space");
  assert.equal((await sample()).checked, false, "An additional rapid Space pair must return to off");
  assert.equal(page.url(), href(ash), "Toggle must not navigate");
  return { tabs, label: target[0], activeTransition: on.transition, off, on, back };
}
async function sourceTargets(page, mode) {
  await open(page, essay);
  await themeReady(page, mode.theme);
  const numbers = [640, 696];
  const selectors = numbers.map(n => '.ash-proof-links a[href$="/pull/' + n + '"]');
  const boxes = await bounds(page, selectors);
  check44(boxes);
  // Capture the trusted active anchor, not just an href read. Suppress its default action:
  // GitHub, its accounts and its network responses are deliberately outside this local test.
  await page.evaluate(() => {
    window.__councilClicks = [];
    document.addEventListener("click", e => {
      const anchor = e.target.closest?.("a");
      if (!anchor || new URL(anchor.href).origin === location.origin) return;
      e.preventDefault();
      window.__councilClicks.push({ href: anchor.href, label: anchor.innerText, trusted: e.isTrusted, target: anchor.target });
    }, true);
  });
  for (const s of selectors) {
    assert.equal(await page.$$eval(s, els => els.length), 1, "Distinct lead source: " + s);
    await centerAndTap(page, s);
  }
  const clicks = await page.evaluate(() => window.__councilClicks);
  assert.equal(clicks.length, 2);
  clicks.forEach((click, i) => {
    assert.equal(click.href, "https://github.com/awslabs/automated-security-helper/pull/" + numbers[i]);
    assert.match(click.label, i ? /fresh|stale|age/i : /coverage|incomplete/i);
    assert(click.trusted);
  });
  const measures = ['.ash-ink-control:has([data-ink-mark="coverage"])', '.ash-ink-control:has([data-ink-mark="age"])'];
  // The optional inspection exercise is intentionally folded on article entry.
  const exercise = ".edition-inspect";
  assert.equal(await page.$eval(exercise, e => e.open), false);
  await centerAndTap(page, exercise + " > summary");
  await page.waitForFunction(s => document.querySelector(s).open, {}, exercise);
  const controls = await bounds(page, measures);
  check44(controls);
  for (let i = 0; i < measures.length; i++) {
    await centerAndTap(page, measures[i]);
    await page.waitForFunction(s => document.querySelector(s).querySelector("input").checked, {}, measures[i]);
    const state = await page.$$eval(".ash-ink-control input", inputs => Object.fromEntries(inputs.map(el => [el.dataset.inkMark, el.checked])));
    assert.equal(state.coverage, i === 0);
    assert.equal(state.age, i === 1);
    await centerAndTap(page, measures[i]); // Reset so next tap can detect an unintended neighbor.
  }
  return { boxes, sourceGapCssPx: separation(...boxes), clicks, controls, controlGapCssPx: separation(...controls) };
}
async function writing(page) {
  await open(page, "/blog/");
  const tagSelector = "select[data-journal-tag]";
  await page.waitForSelector(tagSelector + ":enabled");
  const chosen = await page.evaluate(() => {
    const values = [...document.querySelector("[data-journal-tag]").options].map(o => o.value).filter(Boolean);
    for (const g of document.querySelectorAll("[data-journal-group]")) {
      const entries = [...g.querySelectorAll("[data-journal-entry]")];
      const inGroup = new Set(entries.flatMap(e => JSON.parse(e.dataset.journalTags)));
      const missing = values.find(tag => !inGroup.has(tag));
      if (entries.length && missing) return { topic: g.dataset.journalGroup, tag: missing };
    }
  });
  assert(chosen, "Data should expose at least one incompatible filter pair");
  const state = () => page.evaluate(() => {
    const sel = s => document.querySelector(s), status = sel("[data-journal-status]");
    return { count: [...document.querySelectorAll("[data-journal-entry]")].filter(el => el.getClientRects().length).length,
      empty: !!sel("[data-journal-empty]").getClientRects().length,
      current: sel("[data-journal-topic][aria-current]")?.dataset.journalTopic, tag: sel("[data-journal-tag]").value,
      status: status.innerText, live: [status.getAttribute("role"), status.getAttribute("aria-live"), status.getAttribute("aria-atomic")],
      focus: document.activeElement.id, url: location.href };
  });
  const initial = await state();
  assert(initial.count > 0);
  assert.deepEqual(initial.live, ["status", "polite", "true"]);
  const ts = '[data-journal-topic="' + chosen.topic + '"]';
  await page.focus(ts);
  await page.keyboard.press("Enter");
  const topic = await state();
  assert.equal(topic.current, chosen.topic);
  assert.equal(topic.focus, "topic-title-" + chosen.topic);
  assert.equal(parseInt(topic.status, 10), topic.count);
  await page.focus(tagSelector);
  await page.select(tagSelector, chosen.tag);
  const zero = await state();
  assert(zero.empty && !zero.count && /^0 essays/.test(zero.status));
  assert.equal(zero.focus, "journal-focus");
  assert.equal(new URL(zero.url).searchParams.get("topic"), chosen.topic);
  assert.equal(new URL(zero.url).searchParams.get("tag"), chosen.tag);
  await tabTo(page, '[data-journal-reset="empty"]');
  await page.keyboard.press("Enter");
  const clear = await state();
  assert(!clear.empty && clear.count === initial.count && clear.current === "all" && !clear.tag);
  assert.equal(clear.focus, "articles-title");
  assert.equal(new URL(clear.url).search, "");
  await page.goBack();
  await page.waitForFunction(() => !document.querySelector("[data-journal-empty]").hidden);
  const back = await state();
  assert.equal(back.url, zero.url);
  assert.equal(back.status, zero.status);
  await page.goForward();
  await page.waitForFunction(() => document.querySelector("[data-journal-empty]").hidden);
  assert.equal((await state()).count, initial.count);
  await page.goto(zero.url);
  await page.waitForSelector(tagSelector + ":enabled");
  const shared = await state();
  assert(shared.empty && shared.current === chosen.topic && shared.tag === chosen.tag && shared.status === zero.status);
  return { chosen, initial, topic, zero, clear, restoredURL: back.url, sharedStatus: shared.status };
}

// Defer delivery of actual local archive responses. Preserve the real AbortSignal;
// the late test returns a real Response to the app *after* Clear/abort. The failure
// test returns an explicit 503 for the held selection; Retry reads the original files.
async function archiveFixture(page, initialMode) {
  await page.evaluateOnNewDocument(mode => {
    const fetchNormally = window.fetch.bind(window);
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const probe = window.__councilArchive = { mode, release, started: 0, held: 0, delivered: 0, deliveredAfterAbort: 0, passOK: 0 };
    window.fetch = async (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      if (url.origin !== location.origin || !/^\/attribution\/[a-f0-9]{64}\.json$/.test(url.pathname)) return fetchNormally(input, init);
      const requestedMode = probe.mode;
      probe.started++;
      const res = await fetchNormally(input, init);
      if (!res.ok) throw new Error("Fixture needs a successful local archive chunk: " + res.status);
      if (requestedMode === "pass") { probe.passOK++; return res; }
      probe.held++;
      await gate;
      probe.delivered++;
      if (init?.signal?.aborted) probe.deliveredAfterAbort++;
      if (requestedMode === "fail") {
        void res.body?.cancel().catch(() => {});
        return new Response("Local test failure", { status: 503 });
      }
      return res;
    };
  }, initialMode);
}
async function modelState(page) {
  return page.evaluate(() => {
    const sel = s => document.querySelector(s), text = el => el?.textContent.replace(/\s+/g, " ").trim();
    const table = sel(".attribution-table");
    const headers = [...(table?.tHead?.rows[0]?.cells ?? [])].map(text);
    const totals = [...(table?.tFoot?.rows[0]?.cells ?? [])].map(text);
    return {
      rendered: { summary: text(sel("#agent-collaboration-summary")),
        heading: text(sel("#agent-collaboration-chart h3")), headers, totals,
        table: [...(table?.tBodies[0]?.rows ?? [])].map(tr => [...tr.cells].map(text)),
        evidence: [...document.querySelectorAll(".attribution-evidence-featured a[href*='/commit/']")].map(el => el.href) },
      project: sel("#agent-collaboration-repository").value,
      status: text(sel(".attribution-workspace [role=status]")) || "",
      url: location.href, clearDisabled: sel(".attribution-clear").disabled,
    };
  });
}
async function modelStart(page, mode) {
  await archiveFixture(page, mode);
  await open(page, "/models/");
  await themeReady(page, "dark");
  await page.waitForSelector(repoSelect + ":enabled");
  const start = await modelState(page);
  assert.equal(start.project, "all");
  assert(start.clearDisabled && !start.status);
  assert(start.rendered.table.length && start.rendered.evidence.length && start.rendered.totals.length);
  await page.select(repoSelect, project);
  await page.waitForFunction(() => window.__councilArchive.held > 0);
  const pending = await modelState(page);
  assert.equal(pending.project, project);
  assert.equal(new URL(pending.url).searchParams.get("repository"), project);
  assert.match(pending.status, /loading.*default view.*shown/is);
  assert.deepEqual(pending.rendered, start.rendered, "Pending must preserve default summary, table, chart and evidence");
  return { start, pending };
}
async function readProbe(page) {
  return page.evaluate(() => {
    const { started, held, delivered, deliveredAfterAbort, passOK } = window.__councilArchive;
    return { started, held, delivered, deliveredAfterAbort, passOK };
  });
}
async function clearBeforeLate(page) {
  const { start, pending } = await modelStart(page, "late");
  await page.click(".attribution-clear");
  await page.waitForFunction(() => document.querySelector(".attribution-clear").disabled);
  const cleared = await modelState(page);
  assert.deepEqual(cleared, start);
  await page.evaluate(() => window.__councilArchive.release());
  await page.waitForFunction(() => window.__councilArchive.deliveredAfterAbort > 0);
  await frames(page);
  const late = await modelState(page);
  assert.deepEqual(late, start, "Late response must not reinstate or mislabel old data");
  return { requested: pending.project, pending: pending.status, cleared: cleared.rendered.summary, afterLate: late.rendered.summary, transport: await readProbe(page) };
}
async function retryModels(page) {
  const { start, pending } = await modelStart(page, "fail");
  await page.evaluate(() => window.__councilArchive.release());
  const retry = modelStatus + " button";
  await page.waitForSelector(retry, { visible: true });
  const fail = await modelState(page);
  assert.match(fail.status, /could not load.*default view.*shown/is);
  assert.equal(fail.project, project);
  assert.equal(fail.url, pending.url);
  assert.deepEqual(fail.rendered, start.rendered, "Failed selection must preserve the default data");
  await page.evaluate(() => { window.__councilArchive.mode = "pass"; });
  await page.focus(retry);
  await page.keyboard.press("Enter");
  await page.waitForFunction(repo => document.querySelector("#agent-collaboration-summary")?.textContent.includes(repo) &&
    !document.querySelector(".attribution-workspace [role=status]"), { timeout: 25000 }, project);
  const ready = await modelState(page);
  assert.equal(ready.url, pending.url);
  assert.equal(ready.project, project);
  assert.notDeepEqual(ready.rendered.table, start.rendered.table);
  assert.notDeepEqual(ready.rendered.evidence, start.rendered.evidence);
  assert(ready.rendered.evidence.length > 0);
  const byCommits = await page.$$(".attribution-filters fieldset button");
  const metric = await Promise.all(byCommits.map(b => b.evaluate(el => el.textContent.trim())));
  const button = byCommits[metric.indexOf("Code changes")];
  assert(button, "A keyboard-operable Code changes measure should exist");
  await button.focus();
  await page.keyboard.press("Space");
  await page.waitForFunction(() => /code changes/i.test(document.querySelector("#agent-collaboration-chart h3").textContent));
  const counted = await modelState(page);
  const index = counted.rendered.headers.findIndex(h => /^code changes$/i.test(h));
  assert(index >= 0, "Exact-value table needs a Code changes column");
  const expected = Number(counted.rendered.summary.match(/^[\d,]+/)?.[0].replaceAll(",", ""));
  assert(expected > 0);
  assert.equal(Number(counted.rendered.totals[index].replaceAll(",", "")), expected, "Table and current summary must count the same commits");
  assert.equal(new URL(counted.url).searchParams.get("metric"), "commits");
  assert.equal(new URL(counted.url).searchParams.get("repository"), project);
  const transport = await readProbe(page);
  assert(transport.passOK > 0);
  await page.click(".attribution-clear");
  await page.waitForFunction(() => document.querySelector(".attribution-clear").disabled);
  const clear = await modelState(page);
  assert.deepEqual(clear.rendered, start.rendered, "Clear restores the default numbers, order and evidence");
  assert.equal(new URL(clear.url).search, "");
  await page.goBack();
  await page.waitForFunction(repo => document.querySelector("#agent-collaboration-summary")?.textContent.includes(repo), {}, project);
  const back = await modelState(page);
  assert.deepEqual(back.rendered, counted.rendered);
  assert.equal(back.url, counted.url);
  // Reopen the filtered URL as a fresh document. No persisted React state can rescue it.
  await page.goto(counted.url, { waitUntil: "load" });
  await page.waitForFunction(() => window.__councilArchive.held > 0);
  await page.evaluate(() => { window.__councilArchive.mode = "pass"; window.__councilArchive.release(); });
  await page.waitForSelector(retry, { visible: true });
  await page.click(retry);
  await page.waitForFunction(repo => document.querySelector("#agent-collaboration-summary")?.textContent.includes(repo), {}, project);
  assert.deepEqual((await modelState(page)).rendered, counted.rendered, "Fresh filtered URL restores the same code changes");
  return { pending: pending.status, error: fail.status, requested: project, selected: ready.rendered.summary,
    metric: counted.rendered.heading, exactCodeChanges: expected, evidence: counted.rendered.evidence, recoveredURL: back.url, transport };
}
async function idSweep(page) {
  const routes = [dead, "/", "/work/", ash, essay, "/blog/", "/models/", "/decisions/", "/about/"];
  const samples = [];
  for (const route of routes) {
    await open(page, route, route === dead ? 404 : 200);
    samples.push(await page.evaluate(() => {
      const ids = new Map(), duplicates = [], missing = new Set();
      for (const element of document.querySelectorAll("[id]")) ids.set(element.id, (ids.get(element.id) || 0) + 1);
      for (const [id, count] of ids) if (count > 1) duplicates.push({ id, count });
      let fragmentLinks = 0;
      for (const a of document.querySelectorAll("a[href]")) {
        const u = new URL(a.href, location.href);
        if (!u.hash || u.origin !== location.origin || u.pathname !== location.pathname || u.hash.startsWith("#:~:text=")) continue;
        const id = decodeURIComponent(u.hash.slice(1));
        if (id.toLowerCase() === "top") continue; // Built-in HTML target.
        fragmentLinks++;
        if (!ids.has(id) && !document.getElementsByName(id).length) missing.add(id);
      }
      return { path: location.pathname, ids: ids.size, fragmentLinks, duplicates, missing: [...missing] };
    }));
  }
  const bad = samples.filter(s => s.duplicates.length || s.missing.length);
  assert.equal(bad.length, 0, "Broken same-document fragments or duplicate IDs: " + JSON.stringify(bad));
  return samples;
}
async function run() {
  const browser = await getPuppeteer().launch({
    executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
    args: ["--disable-background-networking", "--no-first-run", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1, EXCLUDE [::1]"],
  });
  report.browser = await browser.version();
  const desktop = { theme: "light", touch: false, still: false };
  const darkPhone = { theme: "dark", touch: true, still: true };
  async function check(name, mode, task) {
    const ctx = await browser.createBrowserContext();
    const entry = { name, ...mode };
    try {
      const page = await ctx.newPage();
      await settings(page, mode);
      page.setDefaultTimeout(12000);
      entry.measurements = await task(page, mode);
      entry.passed = true;
    } catch (error) {
      entry.passed = false;
      entry.error = String(error.stack || error);
    } finally {
      report.checks.push(entry);
      console.error((entry.passed ? "PASS " : "FAIL ") + name + (entry.passed ? "" : ": " + entry.error));
      await ctx.close();
    }
  }
  try {
    for (const mode of [desktop, darkPhone]) {
      const kind = mode.touch ? "touch, reduced motion" : "keyboard, motion";
      await check("Dead-case recovery and Back: " + kind, mode, recover);
      await check("Native Project B trace: " + kind, mode, projectTrace);
    }
    for (const theme of ["light", "dark"]) await check("ASH exact source tap targets: " + theme, { ...darkPhone, theme }, sourceTargets);
    await check("Writing empty filters, reset, history and shared URL", desktop, writing);
    await check("Models clear before delivery of a canceled request", darkPhone, clearBeforeLate);
    await check("Models failure, retry, count, clear, Back and direct URL", darkPhone, retryModels);
    await check("Duplicate IDs and same-document fragment destinations on nine routes", desktop, idSweep);
  } finally { await browser.close(); }
}
run().catch(error => { report.runnerError = String(error.stack || error); }).finally(() => {
  report.finished = new Date().toISOString();
  report.passed = !report.runnerError && report.checks.length === 10 && report.checks.every(c => c.passed);
  const json = JSON.stringify(report, null, 2) + "\n";
  if (process.argv[2]) fs.writeFileSync(process.argv[2], json);
  else process.stdout.write(json);
  if (!report.passed) process.exitCode = 1;
});
