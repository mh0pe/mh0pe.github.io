import type { BlogArticle } from "./blog";
import { formatDeclarationCount as count, turboLeanReceipt as receipt } from "./turbolean-evidence";

const fork = "https://github.com/awsmadi/turbo-lean";
const commit = (sha: string): `https://${string}` => `${fork}/commit/${sha}`;

export const turboLeanEssay = {
  slug: "where-the-proof-stops",
  title: "Where does the proof stop?",
  deck: "What my TurboLean fork taught me about proving a compiler pass, measuring its reach, and saying where the guarantee ends.",
  topic: "developer-tools",
  tags: ["Compiler correctness", "Formal verification", "Reproducibility"],
  project: "TurboLean",
  overview: "A compiler can translate a function without having a proof that the translation preserves its behavior. I wanted to know which functions the proof actually covered.",
  intro: [
    "If a compiler gives me an executable, what would make me comfortable saying it preserves the program I wrote? A test can tell me the two programs agreed on the inputs I tried. A proof can tell me something more, but only about the translation it describes and under the conditions it names. I want both answers. I don't want either to stand in for the other.",
    "That distinction shaped my work in the TurboLean fork. The project translates Lean programs through several representations before they run. I worked on one crossing in that chain: from Lean's LCNF representation to TurboLean's lower-level LNIR. The question was not how much of the compiler I could call verified. It was whether I could point to the exact translation, say what the theorem promises, and show where a particular function falls.",
  ],
  diagram: {
    kind: "flow",
    title: "Follow the program to the edge of the proof.",
    steps: [
      { label: "One lowering path", detail: "The caller and the theorem refer to the same translation." },
      { label: "Follow the calls", detail: "A caller counts only if its reachable callees satisfy the conditions too." },
      { label: "Stop at the model", detail: "The theorem concerns the two evaluators, not every subsequent native step." },
      { label: "Keep the denominator", detail: "Count the categories on named inputs at a pinned revision." },
    ],
    caption: "The first three drawings are explanations of the model. The last uses the linked fork receipt.",
  },
  sections: [
    {
      id: "one-path", title: "Make the theorem follow the code that runs.",
      paragraphs: [
        "The first problem was an implementation problem. It's easy to have a lowerer you can reason about and another version that the compiler actually calls. I removed the second, unproved route in my fork so the bridge and the proof could refer to one lowerer. That is what the first drawing follows: one translation, with the result it produces kept separate from what we can prove about that result.",
        "I also split the evaluator for the incoming representation away from the lowerer. They still share definitions for the language they talk about, but the evaluator can describe how the source program runs without translating it first. That gave me a useful comparison in tests. If both sides go through the same translation just to tell me what the source means, it is much harder to know what that test has checked.",
        "The split is not the theorem. It gives the theorem and the tests a cleaner object to talk about. And having one path is not an argument that every input to it is covered. The next question is what the theorem needs to know about the function it sees.",
      ],
      sources: ["shared-evaluator", "single-lowering"],
    },
    {
      id: "follow-the-calls", title: "A function brings its callees with it.",
      paragraphs: [
        "Take a function that calls a helper, which in turn calls another helper. The first function might look simple. Its translation can still depend on what happens at the end of that chain. I changed the coverage check to follow those calls before counting the original function as proved.",
        "In the fork's local-call measurement, the whole reachable chain has to be accounted for. The declarations have to lower, the relevant names have to agree, and the call sites have to use arguments the theorem handles. This check is for non-recursive calls. An unaccounted-for callee or a cycle keeps the caller out of the proved count. Where the function did lower, it can still be recorded as translated without proof. That is information, not a verdict that the generated program is wrong.",
        "This matters because a proof with a condition does not fail to be useful when the condition is narrow. My job was to stop the reporting code from erasing the condition. I wanted a reader to be able to explain why an entry moved into the proved column, and why the next entry didn't.",
      ],
      sources: ["local-call-lemmas", "local-call-count"],
    },
    {
      id: "model-boundary", title: "Stop the claim where the theorem stops.",
      paragraphs: [
        "The local-call theorem is a one-way result. If lowering succeeds, the environments and context agree, and the source evaluator successfully runs the function with the given fuel bound, the target evaluator returns the same value and final modeled heap. Fuel bounds the evaluation in the model. It isn't a measure of time. If source evaluation fails, or never finishes, this theorem doesn't tell me what the target does.",
        "In the separate recursion work, I fixed a case that made the heap comparison matter. Both modeled runs returned zero. One freed an object and the other left it live. A test that checked only the return value would have missed it. That fix closed a specific gap, not the full recursive lowering result. And neither result proves the native binary correct. Code generation after LNIR, the rules for calling native functions, and what runs on the machine are outside the comparison.",
        "There is a related mistake in code review. A theorem's statement can stay the same while its proof body changes. Some importing modules can observe that body during checking. In the fork I kept the edit classified as proof-only, but had the verifier recheck dependents when there were importers. That is more work than rechecking only the edited file. It is also a cost a reviewer can see and explain.",
      ],
      sources: ["call-theorem", "recursion-scope", "proof-edit"],
    },
    {
      id: "keep-the-denominator", title: "Put the denominator beside the claim.",
      paragraphs: [
        "The receipt changed how I would talk about coverage. In the pinned run, 880 of 902 declarations in the targeted C1 tests counted as proved. In the pinned Batteries library, 53 of 10,658 did. Neither number is a correction to the other. One set exercises the constructs the work was targeting. The other makes it harder to mistake that success for coverage of a larger body of Lean code.",
        "The most useful result was a number that went down. On the same Batteries input set, the previous count was 59. When I fixed the classifier to see a helper call after a reference-count or set operation, ten of those entries no longer qualified as call-free. Applying the local-call rule admitted four. The result was 53. The intermediate 49 is a reclassification of the recorded facts, not another run. If I had optimized for the headline number, I would have missed the correction that made it worth publishing.",
        "I want the receipt to travel with the result, so it records the measured source revision, Lean 4.35.0, the inputs, and digests of code used to produce the classification. It also records translated but unproved declarations separately from rejected ones. Compiler-generated auxiliaries were excluded from these denominators. A label that says a declaration was rejected is about this measurement path, not a claim that Lean cannot compile it.",
        "The roadmap pull request I opened was closed as superseded. The maintainer credited the work and carried pieces into narrower changes. Later upstream work on bounded recursion is a separate result with its own conditions. The numbers shown here remain the measured fork snapshot, not measurements of upstream today.",
      ],
      sources: ["receipt", "reclassify", "pin-digests", "upstream-follow-up", "upstream-recursion"],
      detail: {
        title: "Read every category in the pinned receipt",
        steps: receipt.rows.map(row => `${row.label}: ${count(row.proved)} proved, ${count(row.loweredUnproved)} translated without proof, ${count(row.rejected)} rejected, out of ${count(row.total)} declarations.`),
        caption: "The rejected-but-not-lowered count in the source is part of rejected, not a fourth category.",
      },
    },
  ],
  takeaway: "Before I repeat a claim about a verified compiler, I want to know which path it takes, which behaviors the theorem compares, and what the count leaves out. If I can't trace those answers back to the work, what exactly am I asking someone else to trust?",
  implementationNotes: [
    "The local-call coverage rule checks the reachable transitive set of declarations, including the call arguments and the naming conditions required by the proof.",
    "The theorem preserves a successful result and the modeled heap, under its stated conditions. It is not a termination guarantee, a proof of failure behavior, or a theorem about an executable.",
    `The receipt commit ${receipt.receiptCommit.slice(0, 7)} records measurements from source ${receipt.measuredRevision.slice(0, 7)} with ${receipt.toolchain}. See the pinned record for the external input revision and classifier digests.`,
  ],
  sources: [
    { id: "shared-evaluator", label: "My commit: separate source evaluation from lowering", href: commit("d091e96a33d59061d0e5d41205b152affcd6689d") },
    { id: "single-lowering", label: "My commit: use one LCNF-to-LNIR lowerer", href: commit("f5bbc8fa86fb79cfb12fa746cf0fd788c62b85ae") },
    { id: "local-call-lemmas", label: "My commit: local-call soundness lemmas", href: commit("a518cd58540f0080a89f45046cea71d0968a183f") },
    { id: "local-call-count", label: "My commit: count only eligible local-call chains", href: commit("99b5987c6adfb36d2fb27f04b2575d433b050a84") },
    { id: "call-theorem", label: "Read the theorem in the pinned fork", href: `${fork}/blob/${receipt.receiptCommit}/lean/LeanNative/Proofs/LowerCalls.lean#L1405-L1425` },
    { id: "recursion-scope", label: "My commit: fix the heap mismatch and record what's left", href: commit("5a0d2e57f98e1925891cd302027cd2abe840c66b") },
    { id: "proof-edit", label: "My commit: recheck importers after proof edits", href: commit("5c71a577c5e1961eb5b6cbc8bc55ed5c4cc95a96") },
    { id: "pin-digests", label: "My commit: check digests against measured source", href: commit("fc0a943591e4871e57a53358174eb36495768d15") },
    { id: "reclassify", label: "My commit: reconcile 59, 49, and 53 on Batteries", href: commit("0af6c9ce4a82cec669932df781f379114b8d0dc6") },
    { id: "receipt", label: "Pinned fork receipt: all three input sets", href: `${fork}/blob/${receipt.receiptCommit}/scripts/lcnf_coverage_results.json` },
    { id: "remeasure", label: "My commit: record the pinned remeasurement", href: commit(receipt.receiptCommit) },
    { id: "upstream-follow-up", label: "Maintainer's note on the superseded roadmap PR", href: "https://github.com/Th0rgal/turbo-lean/pull/493#issuecomment-7236488984" },
    { id: "upstream-recursion", label: "Upstream's separate bounded recursion work", href: "https://github.com/Th0rgal/turbo-lean/pull/498" },
  ],
  relatedCase: { label: "See TurboLean in the public workbench", href: "/work/#turbolean-coverage" },
} as const satisfies BlogArticle;
