# Writing skills review and revisions

Review date: December 9, 2026. Base site revision: `e708d225e5388925edcd030b051c5708aeea008d`.

## Editorial decision

The older essays often described an architectural principle without demonstrating the implementation that made it useful. The revision centers each essay on an inspectable artifact: an input and generated output, a fixture, a source excerpt, a stored record, or a measured result. The explanation follows that artifact into its mechanism, evidence, and practical limit.

This review covers all thirteen essays, the main page introductions, the project summaries and architecture decision entries affected by those essays, sharing metadata, illustrations, and the site-to-RSS-to-Markdown content path. The final catalog contains 45 portable evidence blocks: 28 code excerpts or examples, four output records, and thirteen tables. It is an editorial revision of the existing site, not a redesign or a new research claim.

## Requested skills and provenance

| Repository | Pinned revision | Applied guidance |
| --- | --- | --- |
| [IrtezaAsadRizvi/article-writing-skills](https://github.com/IrtezaAsadRizvi/article-writing-skills) | `a96fe2406fff53cee399d29adfb5077f9378cdd2` | `andrej-karpathy/SKILL.md`: concrete artifact, compact motivation, implementation interleaved with explanation, measured results where available, honest scope |
| [nadiem99/claude-writing-skills](https://github.com/nadiem99/claude-writing-skills) | `5b52111e1bd30e93643929f17155e82aa26f771f` | Coach triage, outline and section revision, line editing, source checking, and final mechanical review |

The repository versions were inspected directly. Their definitions were not modified or installed globally.

## Calibration from this site

The audience remains the audience in `PRODUCT.md`: recruiters identifying a role and contribution, senior engineering readers assessing a decision and its limits, and engineers inspecting the underlying source. Short index pages should help those readers choose a relevant example. The essays should teach enough of the mechanism to make the source links useful.

Two patterns in the existing, more developed essays guide the revisions:

1. Begin with an observed discrepancy and explain why it changes a decision. Examples include identical finding counts with different scan coverage and test workers with unequal durations.
2. State what the evidence establishes beside the evidence itself. A compiler theorem covers a modeled result; a receipt measures a named input set; a build matrix describes the combinations actually checked.

The voice remains first-person where an action belongs to Madison, direct about implementation, and explicit about uncertainty when the source requires it. There are no invented personal scenes, new performance measurements, or forced analogies. Contributor credit and upstream, fork, proposal, and release status remain separate.

The second repository's brand and voice files are empty templates. Existing site prose and product requirements supply the calibration for this application. The upstream style checklist is used to identify repetition, vague claims, and formulaic phrasing. It is not evidence of AI authorship. Sentence-initial conjunctions are a stylistic choice, not inherently a grammatical error.

## Passes

1. **Coach:** identify each essay's one argument and the missing demonstration. Refocus the MCP and cloud-runtime surveys around an actual contribution. Keep the stronger four essays' structures.
2. **Outline and draft:** revise section by section around source artifacts. Preserve public slugs and established section IDs.
3. **Edit:** remove repeated abstractions, keep claims within the evidence, and place scope qualifications close to the relevant result. Replace formulaic conclusions with a specific decision or implication.
4. **Source check:** compare code, values, output labels, historical measurements, and contribution status against pinned primary sources. Labels distinguish source excerpts, source summaries, illustrative examples, and recorded output.
5. **Top edit:** inspect the complete reading sequence, including the diagram, source caption, and exported representation. An illustration must explain the same mechanism as the nearby text.

The user's request authorizes preparing a coherent, reviewable revision. The skill's optional approval pauses are therefore handled by a single review of the completed change rather than a separate question for every paragraph. No social repurposing, email, or publisher submission is part of this change.

## Site-level findings and changes

| Surface | Finding | Decision |
| --- | --- | --- |
| Home | Several project headings name a general benefit without naming the change. The transpiler count sounds like a current compatibility census. | Name the policy rule, Windows build path, and session configuration. State the original fifteen-platform scope and link directly to the walkthrough. |
| Writing index | The introduction promises ideas and illustrations without explaining what the reader can inspect. | Introduce code, worked examples, and results; offer a direct route to the MCP transformation. |
| Work index | Broad language obscures the individual contribution and availability. | Identify the four project areas and explain the purpose of each case record. |
| About | The closing restates an architectural value in general terms. | Connect the value to project identity in a report and the Windows build contract. Preserve career and credential records. |
| Proof and capabilities | The summaries repeat a universal validation claim and can imply a graphics renderer. | Describe the distinct validation layers and SVG document-model behavior. |
| Case and capability status | “Complete implementation” blurs a public proposal, partial test evidence, and an accepted change. | Identify BASE's open draft, the unmerged Yarn and MCP asset proposals, and the final Yarn gate's recorded limit. Narrow the Guard result to the failures covered by its regressions. |
| Architecture decisions | “One validated model” overstates the transpiler's actual dataclass, raw MCP dictionary, selected schemas, and native checks. | Explain explicit mappings, omitted or fixed fields, and different validation questions. |
| Method | Some principles repeat abstractions that the essays can demonstrate. | Use the policy failure and Claude/OpenCode mapping as concrete examples. |
| Models and credentials | Existing copy identifies the measurement or issuer record and its limits. | Retain it. The review does not renew credentials or infer model authorship from line counts. |
| Social metadata | Descriptions and images retain the old survey framing after substantive article changes. | Align titles, summaries, and sharing text with the revised examples. |
| Technical examples | Paragraph-only data omits essential evidence from feeds and can corrupt code whitespace in Markdown. | Add portable code, output, and table blocks with shared ordering and rendering. See [pipeline.md](pipeline.md). |

## Detailed records

- [Nine original essays](nine-essays.md)
- [Four developed essays](four-essays.md)
- [Portable evidence implementation](pipeline.md)
- [Cloud illustration alignment](cloud-visual-alignment.md)
- [Independent editorial and dependency review](final-editorial-review.md)
- [Export fidelity verification](portable-content-verification.md)
- [Forward-frame comparison with the original site](forward-hash-audit.json)
- [Release runtime correction and cross-version verification](runtime-rendering-correction.md)
- [Complete article previews](articles/README.md)
- [Browser review captures](screenshots/README.md)
- [Integration and verification](verification.md)

The detailed records distinguish inspected implementation from historical execution evidence. This editorial work does not rerun the external projects' scanners, compiler proofs, or platform compatibility matrices.

## Release boundary

The result is prepared on an isolated review branch. `PRODUCT.md` requires approval of the exact preview before public release. A branch or draft pull request does not update the live site or the copies already held by external publishers. The revised RSS and Markdown are suitable for reviewing those copies before resubmission.
