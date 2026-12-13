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
    "In my TurboLean fork, two modeled executions both returned zero. One freed an object and the other left it live. A check of only the return value would have missed the difference. That case is why I want a compiler-correctness claim to say which behaviors it compares, under which conditions.",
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
        "The first problem was an implementation problem. It's easy to have a lowerer you can reason about and another version that the compiler actually calls. I removed the second, unproved route in my fork so the bridge and the proof could refer to one lowerer. A successfully translated function then had one implementation to inspect, with a separate question about whether the theorem covered it.",
        "I also split the evaluator for the incoming representation away from the lowerer. They still share definitions for the language they talk about, but the evaluator can describe how the source program runs without translating it first. That gave me a useful comparison in tests. If both sides go through the same translation just to tell me what the source means, it is much harder to know what that test has checked.",
        "The split gives the theorem and the tests a cleaner object to talk about. It does not establish that every input to the shared lowerer is covered. For that, I need to follow the function's calls and check the theorem's conditions.",
      ],
      sources: ["shared-evaluator", "single-lowering"],
    },
    {
      id: "follow-the-calls", title: "A function brings its callees with it.",
      paragraphs: [
        "The L2Qual regression fixture makes the call chain small enough to inspect. chainA calls chainB, which calls leaf. The classifier cannot decide whether chainA qualifies by looking only at its own multiplication. It follows the reachable helpers, checks their lowering and names, and checks the arguments at each call site. The pinned test requires all four declarations in this fixture to count as proved.",
        "In the fork's local-call measurement, the whole reachable chain has to be accounted for. The declarations have to lower, the relevant names have to agree, and the call sites have to use arguments the theorem handles. This check is for non-recursive calls. An unaccounted-for callee or a cycle keeps the caller out of the proved count. Where the function did lower, it can still be recorded as translated without proof. That is information, not a verdict that the generated program is wrong.",
        "A neighboring fixture keeps the distinction honest. Its constLeaf ignores its argument and returns 42. Lean's arity reduction changes the call to use an erased argument, which the source evaluator for this theorem does not handle. The test therefore keeps callsConst in lowered_unproved, even though its translation succeeds. A separate recursive-callee fixture also keeps its caller unproved. These tests specify the classifier's acceptance cases.",
      ],
      blocks: [
        {
          id: "qualifying-call-fixture", kind: "code", language: "lean", title: "The actual L2Qual fixture",
          provenance: "source-excerpt", sourceIds: ["coverage-fixtures"], afterParagraph: 0,
          code: `@[noinline] def leaf (x : UInt64) : UInt64 := x * 3 + 1
def caller (x : UInt64) : UInt64 := leaf x + leaf (x + 2)
@[noinline] def chainB (x : UInt64) : UInt64 := leaf x + 5
def chainA (x : UInt64) : UInt64 := chainB x * 2
`,
          caption: "Lean source embedded in test_l2_qualifying_local_calls_count_proved at receipt revision 33edb2d. The test compiles the fixture, checks both classifier paths, and expects four proved declarations.",
        },
        {
          id: "classifier-acceptance-cases", kind: "table", title: "A successful lowering can still remain unproved",
          provenance: "source-summary", sourceIds: ["coverage-fixtures"], afterParagraph: 2,
          columns: ["Declaration in pinned fixture", "Expected classification", "Condition that matters"],
          rows: [
            ["L2Qual.chainA", "proved", "Its nonrecursive chain through chainB and leaf qualifies"],
            ["L2Erased.callsConst", "lowered_unproved", "A local call uses an erased argument after arity reduction"],
            ["L2Rec.callsSelfRec", "lowered_unproved", "The reachable self-recursive callee does not lower in this measurement path"],
          ],
          caption: "Expected classifications asserted by the pinned regression tests. Each row depends on the compiled declaration and its reachable callees.",
        },
      ],
      sources: ["local-call-lemmas", "local-call-count", "coverage-fixtures"],
    },
    {
      id: "model-boundary", title: "Stop the claim where the theorem stops.",
      paragraphs: [
        "The local-call theorem is a one-way result. If lowering succeeds, the environments and context agree, and the source evaluator successfully runs the function with the given fuel bound, the target evaluator returns the same value and final modeled heap. Fuel bounds the evaluation in the model. It isn't a measure of time. If source evaluation fails, or never finishes, this theorem doesn't tell me what the target does.",
        "The heap mismatch in the opening came from separate recursion work. I fixed that case, while the full recursive lowering result remained unfinished. The local-call theorem and that fix stop before native execution. Code generation after LNIR, the rules for calling native functions, and execution on the machine are outside the comparison.",
        "There is a related mistake in code review. A theorem's statement can stay the same while its proof body changes. Some importing modules can observe that body during checking. In the fork I kept the edit classified as proof-only, but had the verifier recheck dependents when there were importers. That is more work than rechecking only the edited file. It is also a cost a reviewer can see and explain.",
      ],
      blocks: [
        {
          id: "local-call-theorem-statement", kind: "code", language: "lean", title: "What lowerRealLCNFDecl_soundF promises",
          provenance: "source-excerpt", sourceIds: ["call-theorem"], afterParagraph: 0,
          code: `theorem lowerRealLCNFDecl_soundF (fuel : Nat) (ctx : RealBridgeCtx)
    (Δ : DeclEnv) (Φ : FuncEnv)
    (decl : Lean.Compiler.LCNF.Decl .impure) (args : List Val) (hst hst' : HeapState)
    (v : Val) (d : LNIRDecl) (mangled : String)
    (h_env : DeclEnvLowers Δ Φ)
    (h_map : CtxMapsEnv ctx Δ Φ)
    (h_lower : lowerRealLCNFDecl fuel ctx decl mangled = .ok d)
    (h_eval : evalRealLCNFDeclF Δ fuel ctx decl args hst = .ok (v, hst')) :
    evalCodeF Φ fuel
      ((d.params.zip args).foldl (fun acc (p, val) => acc.bind p.id val) VarEnv.empty)
      hst d.body = .ok (v, hst')
`,
          caption: "Statement excerpt at 33edb2d; the proof body is omitted, so this is not a standalone Lean file. h_env and h_map relate the environments; h_lower assumes successful lowering; h_eval assumes successful source evaluation. The conclusion repeats the same value v and final modeled heap hst'.",
        },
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
      blocks: [
        {
          id: "pinned-coverage-receipt", kind: "table", title: "All three input sets in the pinned receipt",
          provenance: "recorded-output", sourceIds: ["receipt"], afterParagraph: 0,
          columns: ["Input set", "Proved", "Lowered without proof", "Rejected", "Total"],
          rows: receipt.rows.map(row => [row.label, count(row.proved), count(row.loweredUnproved), count(row.rejected), count(row.total)]),
          caption: `Receipt ${receipt.receiptCommit.slice(0, 7)} records source ${receipt.measuredRevision.slice(0, 7)} with ${receipt.toolchain}. Compiler-generated auxiliaries are excluded. Rejected-but-not-lowered is included within rejected, not an additional category.`,
        },
      ],
      sources: ["receipt", "reclassify", "pin-digests", "upstream-follow-up", "upstream-recursion"],
      detail: {
        title: "Keep the measurement inputs with the result",
        steps: [
          `Measured source: ${receipt.measuredRevision}`,
          `Toolchain: ${receipt.toolchain}`,
          "Batteries input: 66e469188fe07963e5cf666c7d4433f45b8131c5, with its prebuilt Lean modules",
        ],
        caption: "The linked pinned measurement script documents its inputs and command. An unavailable corpus is reported as not measured; the script does not substitute stored counts for a live result.",
      },
    },
  ],
  takeaway: "Before I repeat a claim about a verified compiler, I want to know which path it takes, which behaviors the theorem compares, and what the count leaves out. If I can't trace those answers back to the work, I have nothing concrete to ask someone else to trust.",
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
    { id: "coverage-fixtures", label: "Pinned classifier fixtures and measurement method", href: `${fork}/blob/${receipt.receiptCommit}/scripts/lcnf_coverage.py#L5288-L5331` },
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
