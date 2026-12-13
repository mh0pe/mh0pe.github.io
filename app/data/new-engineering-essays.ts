import type { BlogArticle } from "./blog";

export const slowestShard = {
  slug: "slowest-shard",
  title: "The slowest shard is the build.",
  deck: "Why an even split of test files can leave one worker doing most of the waiting.",
  topic: "developer-tools",
  tags: ["Build performance", "CI", "Verification"],
  project: "Automated Security Helper",
  overview: "Parallel tests don't finish when the average worker is done. The last worker sets the wait.",
  intro: [
    "A test run can have eight green jobs and still keep you waiting on the ninth. When I worked on test sharding in Automated Security Helper, I wanted to know how much of that wait came from the tests themselves and how much came from the way we divided them. The two problems need different fixes.",
    "The old assignment gave each test module a stable home by hashing its name. That made it easy to reproduce a split and to absorb new modules. But it did not know what a module cost to run. Equal numbers of files looked fair on paper. They could put two slow modules in one worker and a handful of quick ones in another.",
  ],
  diagram: {
    kind: "flow",
    title: "Same work. Different finish times.",
    steps: [
      { label: "Divide by name", detail: "Stable placement can still put slow work in the same lane." },
      { label: "Divide by observed time", detail: "Schedule the heaviest units first so they land in different lanes." },
      { label: "Check the union", detail: "The jobs must still run the same set of tests exactly once." },
    ],
    caption: "The bars illustrate assignment and estimated work, not the runtime of a new CI run.",
  },
  sections: [
    {
      id: "counting", title: "Equal files are not equal work.",
      paragraphs: [
        "I drew the workers as lanes and the tests as blocks. If two long blocks land on the same lane, the empty space in the other lanes does not help. They cannot go back in time and pick up the work. If the test job is a gate, the heaviest lane sets its finish time, and the mean tells you little.",
        "That changed the question I asked of the planner. It didn't need to predict the next run down to the second. It had to make a better decision about where the expensive work went with the information we already had.",
      ],
      sources: ["ash-balanced-tests"],
      detail: {
        title: "Measure the wait reviewers actually see.",
        steps: ["Look at the last worker to finish", "Separate test execution from setup", "Ask which work could have gone elsewhere"],
        caption: "A test plan can balance recorded execution time without accounting for runner startup, contention, or variance.",
      },
    },
    {
      id: "placement", title: "Give the heavy work a place first.",
      paragraphs: [
        "In the change I submitted, recorded durations drive a longest-first plan. The packing function sorts work by descending weight, then puts each item on the least loaded shard. Consider four jobs weighing 9, 8, 3, and 2 units. Two workers finish with 11 units each: the smaller jobs fill the gaps beside the larger ones. In ASH, a module too large to balance as one item can be split into individual tests before this function runs.",
        "On historical Python 3.12 Windows integration results, the heaviest lane in the replay went from 4,708 to 1,695 test-seconds. An even share of the recorded work would have been about 1,659. Those are modeled loads, not shorter wall-clock times measured after deployment. A replay tells me the plan is worth trying. A real run tells me whether the saved waiting survived contact with the runners.",
        "The tie-breaks matter as much as the descending sort. Equal weights are ordered by the item's key; equally loaded shards are ordered by index. The implementation converts seconds to integer weights before packing, so separate processes given the same file agree. An unseen module keeps its crc32(path) owner. An unseen test inside a split module uses crc32(module::test id). A present but malformed timing file is a usage error, rather than an excuse for some workers to choose a different plan.",
      ],
      blocks: [
        {
          id: "four-job-packing", kind: "table", title: "Place the next job on the lighter worker",
          provenance: "illustrative", afterParagraph: 0,
          columns: ["Job weight", "Chosen worker", "Worker 1 total", "Worker 2 total"],
          rows: [["9", "1", "9", "0"], ["8", "2", "9", "8"], ["3", "2", "9", "11"], ["2", "1", "11", "11"]],
          caption: "Four invented weights in example units, not ASH timings. They show the placement rule; they do not establish that this heuristic finds an optimal schedule for every input.",
        },
        {
          id: "packing-function", kind: "code", language: "python", title: "The packing loop in ASH",
          provenance: "source-excerpt", sourceIds: ["ash-shard-planner"], afterParagraph: 0,
          code: `def _pack(atoms: Dict[Tuple[str, str], int], count: int) -> Dict[Tuple[str, str], int]:
    heap: List[Tuple[int, int]] = [(0, index) for index in range(1, count + 1)]
    heapq.heapify(heap)
    placed: Dict[Tuple[str, str], int] = {}
    for key, weight in sorted(atoms.items(), key=lambda pair: (-pair[1], pair[0])):
        load, index = heapq.heappop(heap)
        placed[key] = index
        heapq.heappush(heap, (load + weight, index))
    return placed
`,
          caption: "Function excerpt at revision 7ecdf1d, with its docstring omitted. Each atom is a whole module or a test from a split module. The heap stores (current load, shard index).",
        },
      ],
      sources: ["ash-balanced-tests", "ash-shard-planner"],
    },
    {
      id: "verification", title: "Prove the faster plan kept the tests.",
      paragraphs: [
        "There is a straightforward way to get a faster suite that nobody wants: accidentally stop running part of it. I compared the original collection with the union collected by the new shards. The review records 7,832 integration tests and 61,601 unit tests in that check, with no dropped or duplicated tests. Matching counts alone would be too weak: one omitted test and one duplicate could cancel out. The regression fixture compares the sorted test identities, retaining duplicates, with the exact expected list.",
        "I would keep the assignment and its proof apart. Show that balancing reduces the modeled peak. Separately show that every test still has exactly one home. If one check fails, you can tell whether you lost the time savings or the meaning of the gate.",
        "If you have already added workers and the suite still feels slow, the last worker to finish knows something about your tests that the scheduler doesn't.",
      ],
      blocks: [
        {
          id: "membership-assertion", kind: "code", language: "python", title: "Compare identities as well as totals",
          provenance: "source-excerpt", sourceIds: ["ash-shard-tests"], afterParagraph: 0,
          code: `per_shard = {i: self._collected(tmp_path, i) for i in range(1, self.COUNT + 1)}
everything = sorted(t for tests in per_shard.values() for t in tests)
expected = sorted(
    [f"suite/test_big.py::test_case_{i}" for i in range(6)]
    + ["suite/test_big.py::test_added_after_the_timings"]
    + [
        f"suite/{name}::test_one"
        for name in ("test_a.py", "test_b.py", "test_c.py", "test_unseen.py")
    ]
)
assert everything == expected, per_shard
`,
          caption: "Excerpt from the collection regression test at 7ecdf1d; enclosing setup and indentation omitted. The fixture includes both a new test in a split module and an unseen module. Collection establishes membership; execution outcomes require a separate run.",
        },
      ],
      sources: ["ash-balanced-tests", "ash-shard-tests"],
    },
  ],
  takeaway: "Balance the time people wait, then prove that every test still runs exactly once.",
  implementationNotes: [
    "Reported seconds are a replay of historical durations, not a post-merge benchmark or isolated Linux result.",
    "The counts describe a collect-only comparison. They are not claims about test pass rates.",
  ],
  sources: [
    { id: "ash-balanced-tests", label: "ASH #965: historical duration replay and collection checks", href: "https://github.com/awslabs/automated-security-helper/pull/965" },
    { id: "ash-shard-planner", label: "Pinned shard planner: packing and fallback ownership", href: "https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/utils/shard_plan.py" },
    { id: "ash-shard-tests", label: "Pinned regression: each test belongs to exactly one shard", href: "https://github.com/awslabs/automated-security-helper/blob/7ecdf1d799a8ed5fa01122899b9f9fd441fa9cae/tests/unit/test_shard_plan.py#L480-L499" },
  ],
  relatedCase: { label: "See the work behind Automated Security Helper", href: "/work/automated-security-helper/" },
} as const satisfies BlogArticle;

export const supportMatrix = {
  slug: "support-is-a-matrix",
  title: "Support is a matrix, not a version number.",
  deck: "What I learned making Rust bindings reflect both the SDK someone installs and the chip they build for.",
  topic: "infrastructure",
  tags: ["Rust", "Compatibility", "Build systems"],
  project: "ESP-IDF Rust bindings",
  overview: "A Rust binding may depend on the SDK version, a component setting, and a feature of the actual chip.",
  intro: [
    "A camera component can be enabled in an SDK while the target chip has no MIPI CSI interface. If a Rust binding exposes the CSI header just because the SDK is new enough, its support claim is already too broad. I needed the include conditions to describe the version, the enabled component, and the chip capability separately.",
    "That was the problem behind a change I worked on in esp-idf-sys, which exposes Espressif's C interfaces to Rust. I carried forward drinkcat's work and added changes in the review. What interested me was how to keep the bindings honest when a header moved, a component might be off, or one chip had a capability the next chip did not.",
  ],
  diagram: {
    kind: "layers",
    title: "Three conditions decide what can cross.",
    steps: [
      { label: "SDK version", detail: "Which release supplies the interface, and where?" },
      { label: "Component", detail: "Was that feature enabled for this build?" },
      { label: "Chip capability", detail: "Can this target actually supply the peripheral?" },
    ],
    caption: "The matrix is an illustration, not an authoritative list of supported chips.",
  },
  sections: [
    {
      id: "versions", title: "A version answers only one question.",
      paragraphs: [
        "When a new SDK changes the set of headers, a binding generator needs to know where an interface lives. The USB CDC console header in this change is a useful example. It had been pulled in through the older VFS grouping before version 6. The change ties the include to the console component when it's enabled, rather than assuming a sufficiently new SDK is enough.",
        "That matters at the point a developer uses the binding. A missing or invalid declaration may otherwise look like a Rust problem, even when the real question is what the C SDK makes available in that configuration.",
      ],
      sources: ["esp-bindings-matrix"],
      detail: {
        title: "Name each condition where it matters.",
        steps: ["Find the header in the right release", "Check that the configuration includes the component", "Check the chip capability for target-specific interfaces"],
        caption: "Individual headers have different conditions. The three questions aren't one blanket guard.",
      },
    },
    {
      id: "targets", title: "A component can exist without a particular peripheral.",
      paragraphs: [
        "The camera controller makes the distinction visible in the actual include file. The outer guard admits SDK major versions above 5. Inside it, the camera component admits the controller headers. Only the nested chip-capability guard admits the CSI header. These are defined-macro checks: the table follows the #ifdef conditions without guessing which physical board provides them.",
        "I prefer these checks close to the header they protect. One broad condition at the top is shorter, but it can smuggle in the assumption that everything below it shares the same support boundary. That assumption tends to surface later as a broken build on a configuration the author didn't use.",
      ],
      blocks: [
        {
          id: "camera-include-guards", kind: "code", language: "c", title: "Three conditions around the camera headers",
          provenance: "source-excerpt", sourceIds: ["esp-camera-guards"], afterParagraph: 0,
          code: `#if ESP_IDF_VERSION_MAJOR > 5
#ifdef ESP_IDF_COMP_ESP_DRIVER_CAM_ENABLED
#include "esp_cam_ctlr.h"
#include "esp_cam_ctlr_types.h"
#ifdef SOC_MIPI_CSI_SUPPORTED
#include "esp_cam_ctlr_csi.h"
#endif
#endif
/* Other v6 driver blocks omitted. */
#endif
`,
          caption: "Camera includes and their surrounding version guard from bindings.h at f220717. Other driver blocks inside the same outer guard are omitted. This excerpt describes preprocessor inclusion, not hardware behavior.",
        },
        {
          id: "camera-configuration-cases", kind: "table", title: "What this block includes",
          provenance: "illustrative", sourceIds: ["esp-camera-guards"], afterParagraph: 0,
          columns: ["SDK major > 5", "Camera component macro", "CSI capability macro", "Headers from this block"],
          rows: [
            ["No", "Either", "Either", "None"],
            ["Yes", "Not defined", "Either", "None"],
            ["Yes", "Defined", "Not defined", "esp_cam_ctlr.h and esp_cam_ctlr_types.h"],
            ["Yes", "Defined", "Defined", "Controller headers plus esp_cam_ctlr_csi.h"],
          ],
          caption: "Four logical cases derived from the guards. They describe macro conditions without assigning those capabilities to particular physical boards.",
        },
      ],
      sources: ["esp-bindings-matrix", "esp-camera-guards"],
    },
    {
      id: "proof", title: "A build matrix is a useful, bounded promise.",
      paragraphs: [
        "The pull request configures a CI matrix from ESP-IDF v4.4.8 through v6.0. Its exclusions are explicit: riscv32imac-esp-espidf is excluded for v4.4.8 and v5.0.9; riscv32imafc-esp-espidf is excluded for the listed releases before v5.3. A missing cell can therefore be an intentional choice. The matrix describes which combinations the workflow is intended to build; its presence does not establish that every job passed.",
        "A completed build would supply compilation evidence for its particular configuration. It still couldn't tell me whether a camera is wired correctly, what the device will do under load, or whether every board marketed with a given chip behaves the same way. Those need different evidence. The support statement should name the configuration and the kind of check behind it.",
        "The test I use for a compatibility claim is simple: could someone point to their own version, target, and configuration and tell which parts of that claim apply to them?",
      ],
      sources: ["esp-bindings-matrix", "esp-ci-config"],
    },
  ],
  takeaway: "State support at the version, component, and chip boundary. A green build is evidence for that combination, not a hardware test.",
  implementationNotes: [
    "The contributed change builds on earlier commits by drinkcat, preserved in the review.",
    "The pinned CI configuration specifies build combinations and exclusions. It is not a receipt of completed passing jobs or field and hardware certification.",
  ],
  sources: [
    { id: "esp-bindings-matrix", label: "esp-idf-sys #409: ESP-IDF binding support across releases and targets", href: "https://github.com/esp-rs/esp-idf-sys/pull/409" },
    { id: "esp-camera-guards", label: "Pinned bindings.h: component and capability guards", href: "https://github.com/esp-rs/esp-idf-sys/blob/f220717b2b23088cd2372ccab28db3fff84b89a6/src/include/esp-idf/bindings.h" },
    { id: "esp-ci-config", label: "Pinned CI configuration and target exclusions", href: "https://github.com/esp-rs/esp-idf-sys/blob/f220717b2b23088cd2372ccab28db3fff84b89a6/.github/workflows/ci.yml" },
  ],
} as const satisfies BlogArticle;
