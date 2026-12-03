# Motion council / Madison Hope Steiner / 2026-12-02

## Original question

“make sure you load the remotion-dev skill and have the design council design the motion for the site across the board”

## Framed question

What should move across an open-source portfolio for recruiters, engineering leaders and technical readers? Consider the four cases, all thirteen essays, the home cover, reference and utility pages, and the path from homepage to ASH case to Zero findings to a public pull request. Design for a phone, assistive technology, direct entry and fast scrolling. Use Remotion tooling where it helps, the existing typography and truthful first-frame evidence. No publication before review.

## Independent proposals

### A / The Executor

I’d give the portfolio one recognizable motion: follow the label. In the ASH case, a recruiter should see why Madison kept project identity attached to each result. An engineer should be able to follow one result through the merge and inspect the test. Both should get the point without pressing Play.

At 30 fps, frames 0–17 hold two project names beside different marks. Frames 18–47 carry each mark into its own report row. Frames 48–71 bring the rows under one report heading without stripping either name. The final frame holds. Keep the paper, type and caption still; only the marks travel. Put the first-person contribution and test link in HTML from the start. Label the figure as an illustration, not a recorded scan.

Build one parameterized Remotion composition using clamped interpolate() and the existing still-render pipeline. On desktop, play the muted clip once when half the figure enters view; settle on the poster if playback fails. On phones, use a vertically composed still with full-size labels. Reduced-motion and no-JavaScript readers get that same complete relationship without fetching video.

Pilot the gesture on ASH. Reuse it in cases or essay chapters only when something identifiable crosses a boundary. Keep the work index, credentials, evidence tables and contact links still: the visitor is choosing or checking something there.

### B / The Outsider

Follow one project name. On the ASH phone mockup, I can already tell what Madison did: two projects were scanned separately, and their results came back in one report without losing their names. What I can’t see at a glance is where to look in the drawing. Give me a button labeled “Follow Project B.”

On tap, keep the whole diagram still. For the first 250 ms, underline B on its scan slip. Over the next 550 ms, trace the existing line to the combined report. Settle the same underline beside row B and leave it there. A and B remain readable throughout. Keep “Inspect per-project execution, PR #462” available before, during and after playback; I may want to forward the source without watching. Reduced motion goes straight to the marked row. The caption explains it with scripts off.

Across the four cases and thirteen essays, reuse the question, not the effect: what should I follow? In the zero-findings essay it’s the check that never ran, not the numeral zero. On career, credentials, indexes and the 404 there’s nothing I need to watch. Keep those pages still, preserve my place on Back, and let the links do their job.

### C / The First Principles Thinker

The Margin Key. In a printed engineering notebook, a mark in the margin tells you which line matters. Give Madison’s portfolio one equivalent gesture: when a reader chooses a question, move a small ink bracket to the line that answers it. The evidence stays put. A recruiter can skim the contribution; an engineer can follow the source without playing anything.

For Zero findings, frame 0 shows both illustrative runs, both zeroes, and the decisions they support. Choose Check coverage by touch or keyboard. Over six frames at 30 fps, the bracket settles beside “2 of 3 checks ran”; the adjacent source is ASH #640. Choose Check data age and it marks “past the configured limit,” beside ASH #696. These PRs document the mechanisms, not the illustrative runs. Each choice ends on a still; nothing advances on a timer.

Use the key on the home project selector and only in case or essay figures where changing the question changes the answer. Keep headlines, paragraphs, indexes, credentials, model tables and source links still. A phone fling should never start a sequence. Ship the labels, decisions and ordinary links in HTML; reduced motion switches the bracket instantly, and without JavaScript the complete labeled comparison remains.

### D / The Contrarian

The tracing sheet. Give the reader a finished diagram first, then let them ask it one question. On The slowest shard is the build, print the original and revised test assignments on the same scale. Mark the heaviest worker in each: 4,708 versus 1,695 test-seconds in a historical replay. Keep “modeled load, not elapsed CI time” and Madison’s change (https://github.com/awslabs/automated-security-helper/pull/965) beside the numbers.

A button labeled “Trace one test” follows one schematic block between those assignments. At 30 fps, frames 0–8 mark its original lane, 9–28 draw a single line to its new lane, and 29–45 hold both ends. The bars, labels and surrounding prose never move. Another essay can trace a finding to its report row; the compiler essay can leave its proof boundary perfectly still. The shared device is a question, not an illustration style.

Keep the homepage, directories, registers, case verdicts, source links and 404 still. On phones, stack the assignments and repeat the same letter beside the test in both. A fling triggers nothing. With reduced motion, the button marks both endpoints immediately; without JavaScript, the printed letters already answer the question.

### E / The Expansionist

The Registration Cut. Give each feature a printed plate with one movable layer. The background holds what stayed true; the moving ink shows the relationship Madison changed. Her contribution and the public source sit outside the art in ordinary HTML. A recruiter can leave with the sentence, a hiring manager can inspect the choice, and an engineer can go straight to the review.

For Lightpanda’s Typed SVG DOM, cut a large letterform from paper. At 30 fps, frames 0–14 hold the letter above two labeled plates: “attribute” and “typed value.” At 15–38, move a registration mark on the attribute; the linked value tracks it. At 39–65, hold the paired marks beside the link to PR #3034. The letter never moves: this is a live document-model value, not pixels painted by a browser. ASH could use the same device to trace projects A and B into their respective report rows.

Home gets one complete cover. Projects and essays earn movement where a relationship changes. Career, Credentials, Models, indexes and 404 stay still. On phones, stack the labels and offer “Replay the change.” Reduced motion, print and no-JS get paired annotated stills. A fast fling lands directly on the destination plate.

## Blind peer reviews

### Reader 1 / B > C > D > A > E

B wins because “Follow Project B” gives the reader a concrete question and keeps PR #462 available before, during and after the answer. C contributes the strongest essay idea: hold both zeroes still and mark the line that changes what each zero means. D distinguishes modeled load from elapsed CI time, but starts outside the requested path. A makes project identity legible, but assumes scrolling signals interest in playback. E’s letterform risks suggesting a change to rendered pixels when the evidence concerns a DOM value.

Acceptance test: At 390px with reduced motion and keyboard navigation, follow Home → ASH → Zero findings, choose “Check coverage,” open PR #640, then go Back. Both zeroes should remain readable, the source should be identified as evidence for the mechanism rather than the illustrative run, and Back should restore focus and position without replay.

### Reader 2 / B > C > D > A > E

B wins: “Follow Project B” names exactly what to watch, while the PR link lets an engineer skip playback. C has the best essay idea: point to the check that didn’t run, not the zero. D distinguishes modeled load from elapsed time but demonstrates a different path. A’s frames are precise; entering the viewport isn’t consent to play. E’s weakest assumption is that a letterform helps readers understand a nonvisual DOM change.

Acceptance: at 390px, with reduced motion and again without JavaScript, follow Home → ASH → Zero findings → public PR. Pass if readers can explain what the zero does not prove and Back restores their place.

### Reader 3 / E > C > B > D > A

E’s fixed letterform makes the distinction visible: Madison changed a live SVG value, not the pixels. Its printed plates could tie the portfolio together while preserving the existing typography. C handles evidence comparisons best; B gives recruiters the clearest route to a named PR. D labels modeled load honestly, but tracing one test doesn’t explain the overall reduction. A ranks last: scrolling starts playback on desktop, while phone readers can’t request it.

Test: Deep-link phone users to Lightpanda. Without mentioning playback, ask what Madison changed and have them open the PR that verifies their answer.

### Reader 4 / C > B > A > D > E

Choose C’s Margin Key as the sitewide gesture and B’s “Follow Project B” as its first ASH application. C makes the reader’s question visible; B gives that question a concrete object to follow. A’s scroll-trigger competes with reading, D demonstrates a different essay, and E’s letterform risks suggesting a visual change when the underlying change concerns data.

Acceptance: a reader landing directly on the zero-findings essay, on a narrow phone with reduced motion, can distinguish an unrun check from stale data and open the corresponding public PR without pressing Play. Keyboard activation must preserve focus, and Back must restore the reading position. These are proposed tests, not verified behavior.

### Reader 5 / C > B > D > E > A

C’s ink bracket points to the line that changes the release decision while both zeroes stay visible. Its links correctly separate two questions: #640 explains missing coverage; #696 explains stale data. B supplies the strongest ASH interaction: follow Project B into its report row without waiting to open the PR. D distinguishes modeled load from elapsed time; E’s moving letterform risks suggesting pixels changed. A ranks last because its signature motion disappears on phones.

Test C with B’s ASH trace at 390px: can a recruiter explain Madison’s change, name the missing check, and open the right PR without playing anything?

## Chair verdict

### Where the Council Agrees

Keep the evidence still. Madison’s contribution, the decision it affected, and the link that supports it should be readable before anything moves. Motion earns its place when it answers a question a reader can name.

### Where the Council Clashes

First-place votes split 2–2–1. C’s Margin Key was the only proposal every reviewer ranked in the top two; B’s “Follow Project B” gives it a concrete first use. Keep E’s minority insight: each essay deserves its own art direction. Share the gesture, not the illustration. Reject viewport autoplay: scrolling tells us where the reader is, not what they want to watch.

### Blind Spots the Council Caught

A recruiter may land directly on an essay; an engineer may leave for GitHub and return. Neither should lose context. Label illustrative runs as illustrations: a PR can establish how a coverage or freshness check works without verifying the pictured result. The council’s vote is not a comprehension test.

### The Recommendation

Give Home a finished cover and a direct route to ASH. In cases and essays, move one annotation toward its answer: scan slip to report row for ASH; bracket to the missed check or stale input for Zero findings. Give other essays their own visual argument, including a still figure where movement would imply something untrue. Scrolling may mark the current chapter; it should never pin prose or force a sequence.

Keep directories, Career, Credentials, Models, contact, evidence tables, and 404 still apart from ordinary control feedback. Use Remotion for authored frames and posters; keep labels, controls, and links native. Phone readers get the same optional action. Reduced motion marks the answer instantly; print and no-JavaScript readers get the complete labeled figure.

### The One Thing to Do First

Show one local 390px Home → ASH → Zero findings → public PR walkthrough before publishing. “Follow Project B” should trace its name into the combined report while PR #462 stays available. The essay should distinguish missed coverage (#640) from stale input (#696) without moving either zero. Pass when readers can explain what the zero does not prove without playing anything, and direct entry, keyboard, reduced motion, no JavaScript, and Back all preserve access to the evidence. These are acceptance criteria, not observed results.

## Method

Five independent Astra ultra advisors, five fresh Astra ultra reviewers blind to role and authorship, then a fresh Astra ultra chair. A–E were assigned at random for review. Original question, advisor mapping, peer rankings and chair synthesis preserved here; typographic Markdown normalized. [Council procedure](https://github.com/okjpg/llm-council/blob/main/SKILL.md). [Official Remotion skill](https://github.com/remotion-dev/skills/tree/main/skills/remotion-best-practices).
