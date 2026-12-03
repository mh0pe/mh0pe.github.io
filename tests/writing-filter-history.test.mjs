import assert from "node:assert/strict";
import test from "node:test";
import { harness } from "./journal-harness.mjs";

test("a shared empty combination lands on the library and can widen without losing its topic", async () => {
  const page = await harness({ url: "https://mh0pe.github.io/blog/?topic=ai-workflows&tag=Agent+teams" });
  const securityLink = page.topicLinks.find(link => link.dataset.journalTopic === "security");
  const shared = new URL(securityLink.attributes.get("href"), page.url);
  assert.equal(shared.hash, "#articles");
  const reopened = await harness({ url: shared.href });
  assert.equal(reopened.empty.hidden, false);
  assert.equal(reopened.status.textContent, "0 essays in Security with a focus on Agent teams");
  assert.equal(reopened.click(reopened.widen, { metaKey: true }).prevented, undefined);
  const wider = new URL(reopened.widen.attributes.get("href"), reopened.url);
  assert.equal(wider.search, "?topic=security");
  assert.equal(wider.hash, "#topic-security");
  reopened.click(reopened.widen);
  assert.equal(reopened.url.href, wider.href);
  assert.equal(reopened.visibleCount(), 3);
  assert.equal(reopened.groups.find(group => group.dataset.journalGroup === "security").heading.focusCalls, 1);
  reopened.back();
  assert.equal(reopened.url.href, shared.href);
  assert.equal(reopened.empty.hidden, false);
  reopened.forward();
  assert.equal(reopened.url.href, wider.href);
  assert.equal(reopened.visibleCount(), 3);
});

test("reselecting a topic does not cost an extra Back press", async () => {
  const page = await harness();
  const topic = page.topicLinks.find(link => link.dataset.journalTopic === "ai-workflows");
  page.click(topic);
  page.click(topic);
  page.back();
  assert.equal(page.url.search, "");
  assert.equal(page.topicLinks[0].attributes.get("aria-current"), "location");
  page.forward();
  assert.equal(page.url.searchParams.get("topic"), "ai-workflows");
  assert.equal(topic.attributes.get("aria-current"), "location");
});
