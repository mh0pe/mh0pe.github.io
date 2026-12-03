# Color at the printing desk

**Decision.** The same interface in every issue, eight print runs for 28 different subjects. A link means a link, not a model, employer or release. The page can change inks without changing how a reader finds a source. This is an art-direction decision, not audience research.

The council read [Wada Colours at de8e75c](https://github.com/indi256s/wada-colours/tree/de8e75c072da3283e8aa75e62a5598832e10f74d), using its palette and contrast tools. Three independent Astra ultra color boards considered all 28 subjects, a fourth member audited the interface and an independent Astra ultra chair judged the anonymized alternatives. No remote palette service or skill is needed to render the site.

| Proposal | Decision |
|---|---|
| Individual four-ink palette for every subject, recurring sienna locator | Keep the emphasis on a recurring concept. Reject a new color vocabulary at every stop. |
| Eight shared print runs organized by the mechanism in the story | Adopt. The two zero-count receipts belong to the same edition. Project custody gets a different ink. |
| Darkest and lightest members of a separate combination for each edition | Keep the contrast and grayscale tests. Do not assign 28 meanings to link text. |
| Wada #343 for the common reading interface | Adopt. Blue is an action, warm paper is a surface, olive is secondary text, and a darker sienna is a previously visited source. |

**The common sheet.** #343 contains Vandar Poel’s Blue #064f6e, Burnt Sienna #ae5224, Ivory Buff #ebd3a2, and Deep Grayish Olive #635a3a. Native blue on buff measures 6.11:1. Sienna on buff measures only 3.56:1, so ordinary visited text uses a darker preparation. The two dark surfaces in the evidence explorer and footer remain dark even in the light edition. The inverse ink is deliberate. The bar chart uses the same ink across unselected models; names, lengths, selection and markers do the explaining. Original badge images and employer marks are not recolored.

| Page or essay | Wada no. | What the reader should see |
|---|---:|---|
| home | 190 | Two identical zeroes. Compare the unprinted check, not the colors of the results. |
| work | 229 | Four equal drawers, indexed by project. A gold handle identifies the object that moves, not a ranking. |
| blog | 190 | A turning broadsheet uses one spot color to find the next section; the ink belongs to the writing, not the interface. |
| automated-security-helper | 229 | Track an addressed project slip through the comb into the combined report. The letter travels with it. |
| cloudformation-guard | 190 | The same notch reappears on die and impression. Correspondence is evidence; red is not a failure code. |
| nix-windows | 167 | The existing footing and the outlined extension separate upstream work from the fork. Neither hue implies release. |
| agent-systems | 214 | Keep the punch pattern on both sides of the session break. The tape carries the decision, not the whole conversation. |
| about | 174 | Warp, weft and crossings convey overlapping disciplines; neither color stands for an employer. |
| credentials | 126 | Light across the embossing distinguishes issuer from impression. The actual badge retains its issuer’s colors. |
| proof | 139 | A loupe enlarges a record without changing its ink or its evidentiary status. |
| capabilities | 202 | Complementary shapes make a joint. Two greens describe material, not which work is complete. |
| method | 126 | An ocher stroke sweeps around a fixed pivot. The options change; the constraint does not. |
| decisions | 214 | Both pans have the same weight of ink. A tilted beam describes a tradeoff, not a quantified win. |
| models | 139 | Different marks and labels separate kinds of association. Bar length, not hue, carries the selected measure. |
| not-found | 167 | A torn atlas exposes surviving routes. Recovery links look like links, not an alarm. |
| workspace-security | 229 | The finding carries its file address across separate, labeled project territories. |
| one-definition-many-agent-tools | 214 | The same diamond recurs on distinct wrappers. Shared definition does not imply every output was validated. |
| reproducible-security-checks | 167 | A fixed tool plate and separate input tracks distinguish pinned tools from changing inputs. |
| security-feedback-where-you-work | 229 | A finding retains its file and line. Outcome cards share ink: they are not a traffic light. |
| handoffs-that-carry-the-work | 214 | The approved note crosses the fold; the unreviewed lesson stays outside it. |
| integrity-bound-yarn-pnp-for-bazel | 139 | Numbered rings separate inspection from the object being inspected. No green pass signal. |
| typed-svg-dom | 167 | Seven numbered leaves distinguish layers of a model. They do not represent seven rendering passes. |
| aws-labs-mcp | 202 | Four independent windows stay disconnected. One inspection does not imply a pipeline. |
| cloud-runtime | 139 | Revision marks change inside a persistent contract. A remaining question keeps its question mark. |
| zero-findings | 190 | Both zeroes are black. The check count and separate data-age row carry the distinction. |
| slowest-shard | 126 | Blocks move between lanes; the finish mark stays fixed. Empty paper means waiting, not missing work. |
| support-is-a-matrix | 139 | Labels and dashed outlines say not checked. An excluded cell is not a failed build. |
| where-the-proof-stops | 167 | The bracket ends where the theorem ends. Solid, vertically ruled and diagonally hatched segments distinguish the coverage categories. |

The legacy /career/ and /evidence/ links inherit About and Proof. The verification-token file is not an editorial page. Swatches in the drawings come from the numbered combinations; the lighter stock, label fills and inverse preparations are screen adaptations, not additional original swatches. Contrast tests cover the labeled ink pairs, not a blanket WCAG conformance claim.

**Design reviews.** [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop), Impeccable, Taste, and UI UX Pro Max informed this pass. The pre-fix independent visual critique scored the 13 essay editions 24/32 (Good). It identified three P2 issues: unnamed syndication icons, publication metadata crowding the phone opening, and a motion switch below the first illustration which forgot the preference. The independent detector scanned three pages at two widths. It returned 32 warnings and 32 advisories across those six views, including repeats. Brand typography and drawing layers were not treated as defects. Changes retained the type and chapter illustrations, named destinations and their availability in the colophon, moved a persistent still-view control before the illustration, shortened prose measure and made the footer action easier to read. No visitor study or production release is implied.
## Acceptance on the local branch

- The production export contains 28 canonical drawings: 13 essays and 15 other page types including recovery. Both legacy aliases keep their canonical edition. All 30 rendered addresses passed four checks: ordinary phone, ordinary desktop, reduced motion on a 320px phone, and script-disabled rendering. This is Chromium coverage, not a physical iOS or Safari test.
- A separate keyboard/control check on a 390px phone found the still-view switch 68px from the top, with a 44px target. Its pressed state persisted to a second article, stopped both moving layers, and restored motion on request. Forced colors hid the decorative cover; the scan counts, coverage and next actions remained.
- The independently regenerated Remotion proof includes 84 unique poses, seven contact sheets and a 546-frame, 18.2-second film. An independent comparison of 11,713 article frames against the previous branch tip found no unexpected SVG changes after reversing the four ink substitutions, one revised description and the intentional striped coverage pattern.
- Eight print-run tests include type on diagram material and tinted labels. Global body, secondary, action and visited foregrounds are tested against every common reading stock. These checks do not certify every possible overlay.
- Local review artifacts are deliberately outside the public site: `color-atlas.mjs` rebuilds the per-page color register from the exported SVGs and this decision table. The register offers monochrome and dark ink studies and direct links into the real preview.
