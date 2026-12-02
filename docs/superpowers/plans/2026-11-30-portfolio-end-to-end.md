# Open-source portfolio improvement implementation plan

> **For agentic workers:** Use superpowers:subagent-driven-development or superpowers:executing-plans at implementation time. Check off independently verified slices. This document is a review and handoff, not approval to publish.

**Goal:** A visitor can name one thing Madison Hope Steiner changed, explain why it mattered, and choose to inspect the work, read an essay, or get in touch. A technical reader can go all the way to an original source and tell what it does and does not establish.

**Read both parts:** This document covers the audit, visitors, navigation, homepage, four case studies, all supporting destinations and shared Writing frame. [Part II: all 13 article briefs, accessibility, performance, search, release and maintenance](./2026-11-30-portfolio-editorial-and-release.md) completes the plan. The acceptance target is the whole route inventory, not just the featured pages.

**Architecture:** Keep one rich, editorial home. Work, Writing and Experience are useful entrances, not competing homepages. Case pages carry the full argument. Specialized pages answer specific follow-up questions. HTML tells the complete story; interaction and motion illuminate changes of state without gating reading.

**Tech stack:** Existing React/Vinext static export, route-specific CSS, authored SVG/Remotion scenes, deferred model archive and GitHub Pages. No new framework, tracker, animation dependency or hosted service is assumed.

**Spec and baseline:** November 30 brief, current editorial-refresh preview, public release `8c51257`, and the route and article contracts below. Build on the unpublished changes; do not reset them to production. Frame this as a portfolio of public work, not a résumé.

## What the review found

Method: dual-agent (A: critique_a, independent visual assessment; B: critique_b, mechanical assessment). The main review inspected the actual local portfolio in the built-in browser. The reviewers used the existing light/dark captures, route reports, current source, and exported articles. The live HTTP comparison is distinct from those local captures. No new physical-device study, screen-reader certification, reader interviews or traffic analytics are implied.

| Review lens | Finding | Decision |
|---|---|---|
| NotFair, search-to-reader journey | The public sitemap and robots directive provide an entrance; the critical editorial question is whether the first screen delivers what the title promises and offers the right next step. A case title, intro, visual and source need to describe the same result. | Prioritize direct landings, not keyword repetition. Score the experience separately from actual rankings, click-through and inquiries, which are unknown. |
| UI/UX Pro Max | Its portfolio search returned scroll-triggered storytelling with a complete static reading order; its focused accessibility search distinguished partially visible focus from fully unobscured focus. | Adopt chapter pacing, offscreen pause and fully visible primary focus as a product goal. Reject its unrelated suggested pink/brutalist rebrand and remote fonts. |
| Taste | The handset Nix cutaway and agent handoff already communicate distinct mechanisms. Repeating headline, explanatory text, plate caption and “My contribution” sometimes explains one idea four times. | Keep the hand-built visual vocabulary. Give one element the job of explaining the mechanism and another the job of naming Madison’s decision. No perpetual animation, custom cursor or pile of interchangeable cards. |
| Impeccable | Design assessment: 28/40 (“Good”). Detector: one font advisory in 66 React markup files, at `app/components/blog/motion/StoryComposition.tsx:16`, for an embedded Instrument Sans declaration. No root PRODUCT.md or DESIGN.md found by the context loader. | Do not replace the font to improve a detector score. Write down the established identity; address the demonstrable hierarchy and wayfinding issues first. |

**Impeccable heuristic scores** (editorial judgment, not research results): status 3/4; familiar language 3; user control 3; consistency 2; error prevention 3; recognition 2; efficiency 3; restraint 2; recovery 4; contextual help 3. The 404 recovery choices, named sources, distinct work states, and readable article fallbacks are strengths. The weak scores converge on the same problem: visitors must learn the site's organization before finding an example.

**What the local measurements tell us:** At 390 × 844 the homepage is 15,728 CSS pixels tall. Its Selected work heading starts at 983, the first case headline at 1,146, the credentials section at 7,632, and featured writing at 13,070. On Work the first case headline is at 1,170; on Experience the first named employer is at 1,144. On Models the first chart headline is at 1,770. These are observations of this export, not universal fold rules. The previous 360 layout checks (30 routes × 6 sizes × 2 themes) passed their seven defined gates. Overlap warnings include overlapping SVG groups and bounding boxes of wrapped links; check actual visible text and hit areas before filing defects. A green geometry test is not evidence that a recruiter understood the page.

**Performance baseline, not a field claim:** Prior five paired cold mobile-emulation runs on this preview: homepage LCP median 1.780 s, first sampled article scene moving 3.167 s after entry, first Models filter 1.850 s. A labeled still was present during the wait. Measure these three clocks separately.

## Global constraints

- Preserve the Hope wordmark/headline, existing editorial typography, two themes, assembled stack, normal scrolling and every existing public URL/valuable fragment. Preserve all 25 issuer-linked earned badges, all ten direct-employer entries and unnamed client contexts. Neither a badge nor an employer logo signifies a current endorsement.
- Use first-person decisions, not invented results. Distinguish released, merged, available in a public fork and illustrative. Credit other contributors. Describe model **association**, not lines personally written by a model. Keep recorded vs inferred distinctions, the two public accounts and the employer disclosure.
- No new dependency by default. No auto-playing audio, scroll capture, forced carousel, essential hover, invisible opening text or waiting for a player to understand a figure. A sighted or non-sighted reader must be able to reach the same factual conclusion without motion.
- Do not collect data, contact test participants, enable third-party scripts, push to main, trigger Pages or post to social as part of review. Production publishing is a separate decision.

## Review focus and visitor journeys

| Visitor task | Current friction | Acceptance test |
|---|---|---|
| Recruiter on a phone: identify role, contribution and contact | Role is clear; first named case is late. | From Home or Work, identify a named project and its result without opening a menu. Open the case in one action. LinkedIn is clearly the destination, not a form. |
| Hiring manager: distinguish a principal decision from routine implementation | Introductory screens and repeated stage labels delay the decision. | From a case entry, identify Madison’s choice, a constraint, and a source in 60 seconds; navigate straight to a different case via Work. |
| Engineering peer: test a precise claim | Generic project links can lead to an entire codebase. | From a case/essay, open the relevant change, release, test or pinned commit from the claim itself. Know whether the capability is in a fork or release. |
| Reader arriving on a shared essay, on a slow phone | The visual has to add meaning even before the player arrives. | At first scene entry a labeled frame explains the comparison; scrolling changes the right object; disabling motion, JavaScript or the player preserves the conclusion. |
| Keyboard, touch or large-text visitor following a deep link | Sticky header, disclosure states, closed menus and long labels can affect focus. | Open an old fragment, switch theme, follow a case link, go Back; no lost target, hidden focus, page overflow, or unusable reading order. |

## Implementation backlog, in dependency order

Within each slice: add or narrow a regression test first, make the smallest change that meets the acceptance criteria, rebuild, inspect the export, and checkpoint only that slice for review. Update old tests only when the *intended* contract changed. P1 = materially impedes a primary journey; P2 = improvement with an existing workaround; P3 = polish. No P0 outage was established.

### 0. Freeze the baseline and write the design brief (release prerequisite)

- [ ] Delivery lead: record source revision, local diff, export route list, navigation/fragment map, screenshots, and the three timing baselines. Preserve the current preview as the comparison. Inventory incoming links before moving a heading. Record exact versions of all four review tools; no need to reinstall an available skill.
- [ ] Designer/editor: create PRODUCT.md and DESIGN.md covering audiences, voice, evidence states, approved type, light/dark surfaces, diagram semantics, spacing and motion preferences. Document when to use a figure, an inline source, a disclosure or a standalone route. Base these files on existing CSS and approved content, not a generated palette.
- [ ] Deliverable: one versioned checklist of 30 routes and source owners; a desktop and phone reference for each template. Gate: capture the current state and identify which changes already exist in the preview before any proposed work is counted as done.

### 1. Wayfinding and recovery (P1; shared shell)

- [ ] In `app/components/v2/SiteHeader.tsx` and `SiteFooter.tsx`, use Projects → /work/, Writing → /blog/, Experience → /about/, Philosophy → /method/. On-home links may jump locally when labeled as section links. Preserve existing home fragments; a link in the case header should say “All projects” and go to the index. Mark the correct current section; make new-tab and internal-link indicators distinct.
- [ ] In the footer group the catalog by reader intent: read the work, explore the reasoning, find background/contact. Keep one closing invitation and the personal/employer disclaimer. No sticky contact banner. Keep the narrow mobile menu a native control with predictable dismissal and focus return.
- [ ] Test `tests/mobile-navigation-behavior.test.mjs`, `journey-navigation-behavior.test.mjs` and `portfolio-journeys.test.mjs`. From an essay and from a case, reach the relevant index, then a different item without a home detour. Test menu open/Escape, keyboard, touch, Back, sticky-header clearance and no JS.

### 2. Home: make the proof part of the opening composition (P1; after 0–1)

- [ ] In `app/page.tsx`, `app/components/v3/LivingArchitecture.tsx`, `public/landing-story.css` and `public/living-architecture.css`, replace one abstract introductory line or supporting link with a specific existing claim, e.g. “I helped one security workflow reach 15 coding tools.” Link it to the essay or original review. Keep “Bringing Hope to distributed systems.” Do not stack a third large button on the hero.
- [ ] Close the gap between selecting a colored layer and seeing what it means. Put the selected project's name, outcome and link next to the four named controls on small screens; keep all layers legible without color. On desktop pair the stack with a small annotation so the layer and outcome read as one figure. Put the annotation in HTML, not a hover tooltip.
- [ ] Keep the flagship plus three compact projects. For each: one named change, one diagram, one decision attributable to Madison, one direct case link. Swap a generic “Open the code” for a relevant change where available, keeping the wider project one level deeper. Preserve the two recent-work comparisons.
- [ ] Make Writing reachable near the featured work by reusing a relevant essay link or local section jump. Keep every earned badge visible; allow a reader to bypass the gallery in one action. Compare alternate gallery densities on mobile without shrinking badge names or turning them into a carousel.
- [ ] Gate: at 390 × 844 a named contribution and its link are visible on entry; at 320px and 200% text nothing is hidden to force a fold target. Selected layer and matching outcome stay together. All four cases, 25 badges, verified employer contexts and historical fragments survive with JS disabled.

### 3. Work index and the four case pages (P1; after 1)

- [ ] `app/work/page.tsx`: replace the two general introductions with a short index lead and a named lead case. Put its concrete outcome and direct link before secondary jumps. Keep the four named project jumps; put notes and availability after the projects or alongside the relevant project.
- [ ] `app/components/v2/CaseStudyPage.tsx` and `app/data/portfolio-v2.ts`: give each case one short answer to “what changed, what was my part, and what can I inspect?” Follow it with the constraint, the important decision, result and limits. Keep detailed stages as optional reading, plus a relevant essay and a route to another case. Distinguish status per claim, not per project.
- [ ] Art and source treatments for all four:
  - **Automated Security Helper** (`/work/automated-security-helper/`): trace one addressed finding across two projects into one report; keep an incomplete result visibly incomplete. Distinguish the workspace release from the later completeness release. Link the applicable review/release at each conclusion.
  - **CloudFormation Guard** (`/work/cloudformation-guard/`): one rule, different inputs, four readable verdicts. Show why missing input is not a pass. Keep the released reporting correction distinct from other semantics improvements and branch-only behavior.
  - **Nix on Windows** (`/work/nix-windows/`): show the parent/child build path and label the integrated parts, the public implementation and the separate validation harness. Explain what fails closed; do not imply a working Windows sandbox.
  - **Agent systems** (`/work/agent-systems/`): show the same decision and unfinished action leaving one session and arriving in the next. Label what is recoverable and what still requires human review. Link BASE, CARL, PAUL and SEED changes individually; make no unsupported adoption or productivity claims.
- [ ] Gate: first named case, outcome and open-case link visible at 390 × 844 and desktop; each of four direct case entries offers one precise source adjacent to its claim. A second case is reachable through the global index. Run claim/status, rendered-HTML and source-integrity tests on the exported pages.

### 4. Supporting pages: one question per destination (P1/P2; after 1)

**Contact experiment, not a blanket CTA:** None of the 13 essays or four case studies has a LinkedIn invitation inside its main content; global contact links already exist. Trial one optional line after the flagship ASH conclusion (“If your team is facing a similar reporting problem, you can find me on LinkedIn”). Keep the direct source and the next essay first. Do not repeat this on all 17 pages. Keep it only if hiring readers find it useful without distracting technical readers.

| Route | Editorial job and change | Definition of done |
|---|---|---|
| /about/ | Show a named employer and a specific, approved contribution beneath the title. Replace “View professional background” with the actual destination. Put the industry context near the work, not behind a repeated role statement. | Name and scope visible in the first ordinary mobile viewport; all ten direct employers retained, consulting clients indirect, no invented titles, dates, outcomes or endorsements. |
| /credentials/ | Make it easy to verify an earned credential. Distinguish professional certifications from training badges, group by subject, keep readable names on light/dark, use the issuer link and public identifier where the issuer provides it. | Every one of 25 entries opens its own issuer record, including older ones; use earned language, no claim of current standing, no invented credential number. |
| /method/ | Five principles, each expressed as a decision rule with a real example. Keep only three previews on Home. | Every principle leads to a specific decision, case or essay; the route adds depth rather than repeating the home text. |
| /decisions/ | Lead with the strongest trade-off as an actual choice between alternatives; make the remaining decisions skimmable by constraint. | Each entry pairs the selected option with a consequence and a source; the page does not repeat the case chronology. |
| /capabilities/ | Put the named selectors before the numbered radial chart on mobile. Either make the highlighted segment correspond to a named selection or simplify the ornament; do not make inert SVG look clickable. | Two named choices visible at 390px before scrolling; a keyboard or touch visitor can select the second by name. The corresponding available implementation is reachable. |
| /proof/ | Keep the four outcomes before the optional contribution record. Improve link labels so “release,” “review,” “implementation,” and “read the story” signal different destinations. | Direct source in one step per outcome; counts and machine-readable record remain optional. Preserve #public-record and #contribution-record. |
| /models/ | Put the question and an example interpretation beside the first chart: commit associations and change volume, not a productivity ranking. Offer a clearly named jump to filters/data. Move longer methodology below the first answer. | Same default distribution, exact table and public sources. Recorded/inferred are distinguishable without color. First filter, empty state, invalid query, retry and Back behave predictably; no up-front full archive. |
| /career/, /evidence/, /404.html | Retain legacy entry points and useful recovery. Keep the two aliases out of the sitemap. Check incoming fragment translations and a real unmatched production URL. | Valid destination with and without JS, or an explicit usable fallback link for the static host. Unknown URLs have the correct HTTP status in production, useful routes back and no indexable duplicate. |

### 5. Writing index and the shared article frame (P1/P2; after 1)

- [ ] In `app/blog/page.tsx` retain the featured essay before the filter controls. Let readers choose by a question, e.g. “Can I trust this result?” or “What can the next engineer inherit?” Use short plain descriptions alongside technical topic names, without creating new pages for every tag. The complete index remains available unfiltered.
- [ ] In `app/components/blog/ArticlePage.tsx`, `StoryStage.tsx`, `ArticleSourceTrail.tsx`, and `public/article-scroll.js`, place each visual at the paragraph where the reader needs it. Use a consistent byline, heading rhythm, source and motion controls. Give each article one distinct central object, not a different control system. Use a margin annotation on wide screens and an in-flow caption on phones. Show which part changes and what stays fixed.
- [ ] Below the conclusion give one next essay with a reason, a relevant case where appropriate and the primary source(s). Do not insert a hiring pitch between the argument and its supporting material.
- [ ] Gate: topic URL/filter/Back behavior and no-JS topic links still work. A shared link lands on an article that explains its question without visiting Home. In each scene, the first visible frame, a middle frame, the last frame and the still convey compatible information. The reader can skim, reverse and fling-scroll without being held in a frame.
