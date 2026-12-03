# Motion contract: the first scroll

The opening drawing should answer one question the headline raises. Scroll moves **one piece of evidence** against fixed landmarks, then holds it for the last 14% of travel. Scrolling back reverses the same move. There is no elapsed-time playback. Text, links, chapter seams, the sources colophon and route endpieces do not move with the cover.

## What moves

Every essay starts with its complete inline SVG, title, text alternative and caption. Its static composition is the answer; the moving mark demonstrates how to get there.

| Essay | Mark | What to look for |
| --- | --- | --- |
| workspace-security | finding-address | The finding follows two elbows into the report next to its project address. |
| one-definition-many-agent-tools | native-wrapper | One copy travels from the central definition into its native wrapper. |
| reproducible-security-checks | database-refresh | The data mark moves to the refreshed database; the scanner stays pinned. |
| security-feedback-where-you-work | line-finding | The report marker follows its leader back to line 42. |
| handoffs-that-carry-the-work | handoff-decision | A clip carries the decision across the session fold; the words stay put. |
| integrity-bound-yarn-pnp-for-bazel | file-through-gate | One matching file passes the integrity gate. |
| typed-svg-dom | radius-growth | One circle grows about its center; its radius guides extend with it. |
| aws-labs-mcp | selected-image | A selected leaf moves from its input to the image result. |
| cloud-runtime | loop-in-diff | The loop moves from its source example into the diff. |
| zero-findings | receipt-inspection | The inspection bracket moves from the count to its supporting receipt. |
| slowest-shard | reassigned-shard | One marked test changes lanes; the comparison stays visible. |
| support-is-a-matrix | fixture-selector | The selector changes fixture rows without moving any result labels. |
| where-the-proof-stops | modeled-program | The modeled program moves toward the target; the boundary stays fixed. |

The 15 route plates are decorative; their headings, links and evidence remain ordinary HTML. Opening and ending engravings have different authored poses. The live opening moves only the indicated part, not the entire near/far layer. The aliases `/career/` and `/evidence/` use the About and Proof plates respectively.

| Named plate | Gesture | Part in motion |
| --- | --- | --- |
| home | reveal | Top scan sheet lifts. |
| work | fan | One wrench lifts from the four-tool drawer. |
| blog | riffle | A corner of the broadsheet turns. |
| automated-security-helper | collate | The scanner comb slides. |
| cloudformation-guard | register | The die descends toward the matching mark. |
| nix-windows | bridge | The inner build arch seats itself. |
| agent-systems | relay | A punched section of tape crosses the break. |
| about | weave | A single thread moves across the loom. |
| credentials | emboss | The seal press descends. |
| proof | trace | A loupe moves across the record. |
| capabilities | fit | The left joint moves toward its socket. |
| method | scribe | The arc is drawn; the compass stays fixed. |
| decisions | pivot | A weight settles into its pan. |
| models | align | The marked chart moves into registration. |
| not-found | turn | A torn map sheet shifts to reveal the intact one. |

## Choose the clock

- **Native.** The browser must support all three declarations: `animation-timeline: scroll(root block)`, `view-timeline-name: --name` and `animation-range: 0px 10px`. The normal cover uses the root scroll from zero through `clamp(9rem,39svh,20rem)`. At viewport heights up to 32rem or widths up to 22rem, the figure supplies a named view timeline from `entry 24%` to `exit 42%`. No JS hero observer, scroll listener or frame sampler is installed.
- **Fallback.** When any native feature is missing, a capable browser uses the same CSS keyframes on a paused one-second animation. While the one opening drawing is in view and enabled, passive scroll/resize events coalesce into one pending animation frame. The sampler sets a negative delay between zero and minus one second, writes only changed values and never requests a continuing animation. It removes the marker, inline offset and scroll/resize listeners when the drawing leaves view or its settings disable it. Lacking individual translate, intersection observation or frame APIs leaves the drawing still.
- **Reader choice.** An essay may enhance only when its global Still control is available (not hidden) and explicitly unpressed. The cover does not wait for an inline chapter player. A stored Still choice applies on load, on history return, and across tabs. If storage rejects writes, the article keeps its choice in memory for the lifetime of that page, including history restoration; it does not promise to persist across a reload in that case. Routes respect the same saved key. No animation requires a network player for the opening.
- **Static.** With JavaScript disabled the positive markers are never present. Still, reduced motion, Save-Data, forced colors, print and an unavailable article control do not animate artwork. Hidden pages suspend JS sampling. Forced-colors and print may suppress purely decorative route ink; essay geometry, caption and sources remain. Chapter player behavior remains independently gated in `public/article-scroll.js`.

## How to verify

1. Run `node --test tests/editorial-clock.test.mjs` for native bypass, **each** partial-support combination with one missing feature, eligibility, reverse/clamp, viewport range and cleanup. These are VM tests of the shipped source, not screenshots. CSS parser assertions in `tests/edition-paper.test.mjs` require exactly complementary support guards, media/reader gates and marked targets for both shipped stylesheets. `tests/article-motion.test.mjs` covers storage changes and denied-storage history restoration.
2. On a fresh export run `node --test tests/edition-paper.test.mjs tests/route-press.test.mjs tests/article-motion.test.mjs tests/editorial-clock.test.mjs`. Check 13 unique essay marks with no text descendants, fifteen unique route subjects, two canonical aliases, 30 published documents, and content-addressed CSS. No static HTML should contain a fallback scrub marker.
3. In one native and one non-native browser verify the **actual clock** in that browser. At scroll zero, partway and after the hold, compare the marked part's bounds/scale or stroke dash offset; sample fixed text and an adjacent stationary mark against the SVG coordinates. Scroll backwards to the same offset and compare. In the non-native engine an eligible, in-view hero should acquire `data-editorial-scrub` and an advancing negative offset; in the native engine it must never acquire them. Check a short viewport with the figure initially below the headline. Emulating the JS feature test alone on a native browser does not test both sides of the CSS guard.
4. Select Still before the chapter player loads, reload, navigate to a route, and revisit the essay with Back. Confirm stationary figures throughout. Toggle the setting in a second tab. Also test reduced-motion, forced-colors, Save-Data, print and a JS-disabled navigation. In each case verify the actual reading order, diagrams or captions, source links and keyboard focus. Test high zoom/narrow widths and both themes; CSS tests do not establish readability or real-device performance.
