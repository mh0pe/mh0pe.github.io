import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";

const page = async path => htmlParser.parse(await readFile(new URL(`../pages-dist/${path}index.html`, import.meta.url), "utf8"));
const ash = "/work/automated-security-helper/";
const sourceRoot = "https://github.com/";

test("Home makes breadth a second choice after ASH and gives every project a relevant public record", async () => {
  const home = await page("");
  const opener = home.querySelector('[data-home-section="opening"]');
  const [primary, secondary] = opener.querySelectorAll(".ash-words a");
  assert.equal(primary.getAttribute("href"), ash);
  assert.equal(secondary.getAttribute("href"), "#work");
  assert.match(secondary.text, /security, infrastructure and AI/);
  const cards = home.querySelectorAll("#work .landing-project");
  const expected = [
    ["awslabs/automated-security-helper/pull/462", /per-project.*462/i],
    ["aws-cloudformation/cloudformation-guard/pull/717", /verdict.*717/i],
    ["NixOS/nix/pull/16347", /Windows builder.*16347/i],
    ["mh0pe/carl/pull/2", /session.*CARL.*2/i],
  ];
  assert.equal(cards.length, expected.length);
  assert.match(cards[2].querySelector(".landing-project__description").text, /Nix merged my minimal Windows builder.*public fork/);
  assert.match(cards[3].querySelector(".landing-project__contribution").text, /public forks/i);
  cards.forEach((card, i) => {
    const record = card.querySelector(".landing-project__actions a[data-proof-kind=pull-request]");
    assert.equal(record.getAttribute("href"), sourceRoot + expected[i][0]);
    assert.match(record.text, expected[i][1]);
    assert.equal(record.closest("details"), null);
  });
});

test("the three recent ASH records have distinct visible subjects and announced external destinations", async () => {
  const links = (await page("")).querySelectorAll(".landing-recent a");
  const expected = [
    [1190, "Image identity: PR #1190"],
    [1150, "Finding history: PR #1150"],
    [1138, "Benchmark comparison: PR #1138"],
  ];
  assert.equal(links.length, expected.length);
  links.forEach((a, i) => {
    const [number, name] = expected[i];
    assert.equal(a.querySelector(".source-link__label").text.trim(), name);
    assert.equal(a.getAttribute("href"), `${sourceRoot}awslabs/automated-security-helper/pull/${number}`);
    assert.ok(a.closest("details")?.querySelector("summary"));
    assert.equal(a.getAttribute("target"), "_blank");
    assert.match(a.text, /opens in a new tab/i);
  });
});

test("Experience and its career alias separate organizational scope, personal action and case navigation", async () => {
  for (const path of ["about/", "career/"]) {
    const hero = (await page(path)).querySelector('[data-route-press="about"]');
    const employer = hero.querySelector(".experience-first-scope");
    assert.match(employer.text, /Amazon Web Services.*Organizational scope/);
    const action = employer.nextElementSibling;
    assert.equal(action.tagName, "P");
    assert.equal(action.querySelector("a"), null, "punctuation and the entire personal action must stay in one paragraph");
    assert.match(action.text, /In Automated Security Helper, I kept each project’s identity with its results.*one report\./);
    assert.match(action.text, /planning, execution, and reporting changes/);
    const caseLink = action.nextElementSibling.querySelector(`a[href="${ash}"]`);
    assert.equal(caseLink.text.trim(), "Read the Automated Security Helper case study");
    assert.ok(hero.querySelector('img[alt="Portrait of Madison Hope Steiner"]'));
  }
});
