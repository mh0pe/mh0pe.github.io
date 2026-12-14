import type { MotionStory } from "./article-motion";

export type MobileStoryPart = {
  label: string;
  location: string;
  meaning: string;
};

export type MobileStoryGuide = {
  orientation: string;
  parts: readonly MobileStoryPart[];
  layout?: "compact";
};

type ChapterGuides = readonly MobileStoryGuide[];

const fileIdentity: readonly MobileStoryPart[] = [
  { label: "Content", location: "Ring 1", meaning: "The file's actual contents." },
  { label: "Type", location: "Ring 2", meaning: "What kind of file entry it is." },
  { label: "Mode", location: "Ring 3", meaning: "The file's permissions." },
  { label: "Path", location: "Ring 4", meaning: "Its canonical location." },
  { label: "Membership", location: "Ring 5", meaning: "Which files belong in the input." },
];

const svgLayers: readonly MobileStoryPart[] = [
  { label: "Prototypes", location: "Top marker", meaning: "Identity and inheritance." },
  { label: "Live values", location: "Second marker", meaning: "Attribute-linked values." },
  { label: "Collections", location: "Third marker", meaning: "Live lists." },
  { label: "Geometry", location: "Middle marker", meaning: "Paths, lengths, points and bounds." },
  { label: "Structure", location: "Fifth marker", meaning: "Document organization." },
  { label: "Resources", location: "Sixth marker", meaning: "Reusable graphics." },
  { label: "Text metrics", location: "Bottom marker", meaning: "Fallback measurements." },
];

// These are reading guides to the authored shapes, not a second technical diagram.
// The stage's committed chapter selects one guide without a client-side rerender.
export const articleMobileLabels: Record<MotionStory, ChapterGuides> = {
  "workspace-security": [
    {
      orientation: "Read the three raised territories from left to right. The amber finding belongs to the application and keeps its file address.",
      parts: [
        { label: "Application", location: "Left territory", meaning: "The application keeps its own identity." },
        { label: "Service", location: "Middle territory", meaning: "The service remains a separate project." },
        { label: "Infrastructure", location: "Right territory", meaning: "The supporting infrastructure has its own boundary." },
        { label: "Finding 01", location: "Amber card, lower left", meaning: "Application · src/api.py stays attached to this finding." },
      ],
    },
    {
      orientation: "The dashed frame gathers the three territories into a scan plan without joining them together.",
      parts: [
        { label: "Selected scope", location: "Dashed outer frame", meaning: "Which projects the plan includes." },
        { label: "Separate ownership", location: "Three raised territories", meaning: "Application, service and infrastructure keep their boundaries." },
        { label: "Finding 01", location: "Amber card, lower left", meaning: "The application finding keeps the same address within the selected scope." },
      ],
    },
    {
      orientation: "Follow each dashed line down to its report strip. A finding keeps the address of the project it came from.",
      parts: [
        { label: "Application · src/api.py", location: "Amber card in the left strip", meaning: "The same finding reaches the shared report with its address intact." },
        { label: "Service / path", location: "Middle strip", meaning: "Findings from the service." },
        { label: "Infrastructure / path", location: "Right strip", meaning: "Findings from the infrastructure." },
      ],
    },
  ],
  "one-definition-many-agent-tools": [
    {
      orientation: "One large diamond sits inside a ring of fifteen editions from the original integration scope. The diamonds represent shared guidance; individual settings still need format-specific mappings.",
      parts: [
        { label: "Shared definition", location: "Large central diamond", meaning: "The guidance is written once." },
        { label: "Native editions", location: "Fifteen surrounding shapes", meaning: "Each tool receives its own packaging." },
      ],
    },
    {
      orientation: "Three wrappers open below the shared diamond. Their outlines differ. The common mark represents shared guidance, not a guarantee that every setting survives each conversion.",
      parts: [
        { label: "Document", location: "Left, folded corner", meaning: "Guidance packaged as a document." },
        { label: "Folder", location: "Middle, tabbed edge", meaning: "Guidance packaged as a folder." },
        { label: "Plugin", location: "Right, rectangular outline", meaning: "Guidance packaged as a plugin." },
      ],
    },
    {
      orientation: "Each wrapper sits above its own dashed receiving box. Producing a file and checking it in the receiving tool are separate steps.",
      parts: [
        { label: "Generated form", location: "Document, folder and plugin", meaning: "Three packages carrying the same guidance." },
        { label: "Receiving tool", location: "Dashed box below each", meaning: "Each package needs its own acceptance check." },
      ],
    },
  ],
  "reproducible-security-checks": [
    {
      orientation: "The indexed ring is the fixed tool environment. The three bars above it are separate inputs, read from top to bottom.",
      parts: [
        { label: "Pinned tools", location: "Indexed ring", meaning: "The executable tools have a known environment." },
        { label: "Code / rules / external data", location: "Top / middle / bottom bars", meaning: "The things those tools inspect or use." },
      ],
    },
    {
      orientation: "The three input bars spread apart while the indexed ring remains fixed. Fixing the tools does not fix these inputs.",
      parts: [
        { label: "Code", location: "Top bar", meaning: "The software being checked." },
        { label: "Rules", location: "Middle bar", meaning: "The checks applied to it." },
        { label: "External data", location: "Bottom bar", meaning: "Information supplied from outside the tool environment." },
      ],
    },
    {
      orientation: "The input bars move independently around the fixed ring. A known tool environment is not a promise of identical results.",
      parts: [
        { label: "What is fixed", location: "Indexed ring", meaning: "The pinned executable tools." },
        { label: "What can change", location: "Three separate bars", meaning: "Code, rules and external data." },
      ],
    },
  ],
  "security-feedback-where-you-work": [
    {
      orientation: "The solid package card and separate dashed dependency box mark two inspection boundaries.",
      parts: [
        { label: "Installed ASH package", location: "Solid card, left", meaning: "Inspect the wheel and its unpacked contents." },
        { label: "External dependencies", location: "Dashed box, right", meaning: "The surrounding dependencies need a separate inspection." },
      ],
    },
    {
      orientation: "The finding card docks beside the highlighted line in src/api.py. Its address and line number connect the feedback to the work.",
      parts: [
        { label: "src/api.py · line 42", location: "Highlighted line, left", meaning: "The illustrative line the finding concerns." },
        { label: "Finding 01", location: "Amber card, right", meaning: "Feedback arrives beside the relevant line." },
      ],
    },
    {
      orientation: "Five separate cards are possible outcomes, not steps in a sequence. A stopped or unavailable check must not look like a clean result.",
      parts: [
        { label: "Complete", location: "Upper-left card", meaning: "The scan finished; it may still have findings." },
        { label: "No findings", location: "Upper-middle card", meaning: "No findings were reported." },
        { label: "Incomplete", location: "Upper-right card", meaning: "The scan is only partially complete." },
        { label: "Cancelled", location: "Lower-left card", meaning: "The scan was stopped." },
        { label: "Unavailable", location: "Lower-right card", meaning: "A result is not available." },
      ],
    },
  ],
  "handoffs-that-carry-the-work": [
    {
      orientation: "Three strands cross the folded sheet and the dashed session boundary. Read the strands from top to bottom.",
      parts: [
        { label: "Why", location: "Top strand", meaning: "The reason behind the work." },
        { label: "Now", location: "Middle strand", meaning: "Its current state." },
        { label: "Next", location: "Bottom strand", meaning: "What the next session should do." },
      ],
    },
    {
      orientation: "The fold brings two linked cards into view above the strands. A decision travels with its reason and leaves the rest of the conversation behind.",
      parts: [
        { label: "Decision", location: "Upper-left card", meaning: "The selected decision worth carrying forward." },
        { label: "Its reason", location: "Upper-right card", meaning: "Why that decision was made." },
        { label: "Current state", location: "Middle strand", meaning: "What is true now remains distinct from the decision." },
      ],
    },
    {
      orientation: "The sheet unfolds across the session break with the decision and its reason still attached. The dashed lesson box remains separate for review.",
      parts: [
        { label: "Continuity", location: "Three crossing strands", meaning: "Why, Now and Next survive the handoff." },
        { label: "Decision and reason", location: "Two linked upper cards", meaning: "The selected decision travels with its reason." },
        { label: "Proposed lesson", location: "Dashed box, lower right", meaning: "A person still needs to review it." },
      ],
    },
  ],
  "integrity-bound-yarn-pnp-for-bazel": [
    {
      orientation: "Five numbered rings surround a file specimen. Each number identifies a different property to check: a filename alone cannot establish identity.",
      parts: fileIdentity,
    },
    {
      orientation: "The numbered rings spread into a cutaway around the same file specimen, so each check can be inspected before loading.",
      parts: fileIdentity,
    },
    {
      orientation: "The rings align before loading. The matching card connects from the upper left; the changed card stays behind the thick barrier at the right.",
      parts: [
        { label: "Matching input", location: "Upper-left card and connector", meaning: "The illustration shows an input that meets all five checks." },
        { label: "Verification boundary", location: "Five aligned rings", meaning: "Content, type, mode, path and membership must match." },
        { label: "Changed input", location: "Lower-right card and barrier", meaning: "The illustration keeps the changed input outside." },
      ],
    },
  ],
  "typed-svg-dom": [
    {
      orientation: "Seven plates assemble beneath the letter A. The first three foundations are highlighted: prototypes, live values and collections.",
      parts: svgLayers,
      layout: "compact",
    },
    {
      orientation: "The plates spread apart but remain one document model. A curved connector joins the illustrated attribute to its live value.",
      parts: [
        { label: "Live values", location: "Second marker and curved connector", meaning: "Values stay attached to their attributes." },
        { label: "Collections", location: "Third marker", meaning: "Lists stay connected to the document." },
        { label: "Geometry", location: "Middle marker", meaning: "Paths, lengths, points and bounds build on those foundations." },
      ],
    },
    {
      orientation: "The seven plates align again. Two separate measurement capabilities stay visible beside the letter.",
      parts: [
        { label: "Geometry", location: "Dashed outline attached to a letter plate", meaning: "The bounds of the illustrated letter, not a claim about a full renderer." },
        { label: "Text metrics", location: "Separate lower-right strip", meaning: "Fallback text measurements, not a complete rendering system." },
      ],
    },
  ],
  "aws-labs-mcp": [
    {
      orientation: "Four independent capability windows stay in place. The upper-left document window is highlighted for this paragraph.",
      parts: [
        { label: "Documents", location: "Upper-left window", meaning: "Choose loading limits and preserve page or slide images." },
        { label: "Browser infrastructure", location: "Wide plate below the windows", meaning: "Its lifetime is separate from the temporary browser session." },
      ],
    },
    {
      orientation: "The upper-right image window is highlighted. An outlined asset is selected before a separate output appears.",
      parts: [
        { label: "Inspect assets", location: "Left side of the image window", meaning: "Inventory the images before choosing which assets to export." },
        { label: "Selected output", location: "Dashed box, right side", meaning: "Extraction is an explicit choice, separate from inspection." },
      ],
    },
    {
      orientation: "Only the lower-left connection window is highlighted. The selector moves between a local default and a network option.",
      parts: [
        { label: "Local default", location: "Left connection pin", meaning: "Keep the existing local connection available." },
        { label: "Network option", location: "Right connection pin", meaning: "Select the interface, host and port for the supported server." },
        { label: "Tool purpose", location: "Within the same window", meaning: "A different entry point does not change what the tool does." },
      ],
    },
    {
      orientation: "The lower-right browser session closes. The wide browser-infrastructure plate stays in place; the other capability windows are not steps in that operation.",
      parts: [
        { label: "Session ends", location: "Closing browser window, lower right", meaning: "The temporary browser session closes." },
        { label: "Infrastructure remains", location: "Wide plate below the windows", meaning: "The operator-managed browser infrastructure stays in place." },
      ],
    },
  ],
  "cloud-runtime": [
    {
      orientation: "Failure, in the upper left, compares the documented helper path with the package error it produces. The remaining windows show the correction, a check and related work.",
      parts: [
        { label: "jest-cleanup", location: "Left sheet in Failure", meaning: "The documented aws-cdk-lib/testhelpers/jest-cleanup path was not exported." },
        { label: "ERR_PACKAGE_PATH_NOT_EXPORTED", location: "Right sheet in Failure", meaning: "The package resolver rejects that path before Jest setup can use it." },
      ],
    },
    {
      orientation: "Correction, in the upper right, replaces the wrong helper name with the exported path.",
      parts: [
        { label: "jest-cleanup", location: "Left card in Correction", meaning: "The old documentation named this nonexistent export." },
        { label: "jest-autoclean", location: "Right card in Correction", meaning: "The corrected setup path names the helper the package exports." },
      ],
    },
    {
      orientation: "Check, in the lower left, places the corrected example beside the package's exported path. Both name testhelpers/jest-autoclean.",
      parts: [
        { label: "Docs example", location: "Left sheet in Check", meaning: "The documented setup path is an input to the added check." },
        { label: "Package exports", location: "Right sheet in Check", meaning: "The check verifies that the documented path resolves through the package's exports." },
      ],
    },
    {
      orientation: "Related work, in the lower right, names separate jsii changes. These are context for the article, not stages of the CDK import fix.",
      parts: [
        { label: "Promises / types / members / bundle", location: "Four inner boxes in Related work", meaning: "The jsii mechanisms covered by the separately linked reviews." },
        { label: "Related runtime changes", location: "Outer frame in Related work", meaning: "Each change has its own implementation and evidence." },
      ],
    },
  ],
  "zero-findings": [
    {
      orientation: "The two illustrative receipts show the same count. The count does not tell you which checks ran.",
      parts: [
        { label: "Scan A", location: "Left receipt", meaning: "0 findings reported." },
        { label: "Scan B", location: "Right receipt", meaning: "0 findings reported." },
      ],
    },
    {
      orientation: "Look below the zeroes for what ran. The outlined gap is also labeled in words.",
      parts: [
        { label: "3 of 3 ran", location: "Scan A", meaning: "All planned checks ran, including infrastructure." },
        { label: "2 of 3 ran", location: "Scan B", meaning: "The infrastructure check did not run." },
      ],
    },
    {
      orientation: "The dependency-data row is separate. Its age does not change which checks ran.",
      parts: [
        { label: "Within age limit", location: "Scan A", meaning: "The supported dependency data is current under the configured limit." },
        { label: "Past age limit", location: "Scan B", meaning: "The dependency check ran with stale data. The infrastructure check is still missing." },
      ],
    },
    {
      orientation: "The final row names a next step, not a release approval. Both counts are still zero.",
      parts: [
        { label: "Review within scope", location: "Scan A", meaning: "Review the findings with the stated scope in mind." },
        { label: "Follow up", location: "Scan B", meaning: "Resolve the gaps or make the narrower scope explicit." },
      ],
    },
  ],
  "slowest-shard": [
    { orientation: "Three workers run at the same time, but the first carries three long tests.", parts: [
      { label: "Worker 1", location: "Top lane", meaning: "Three long tests set the finish time." },
      { label: "Workers 2 and 3", location: "Lower lanes", meaning: "Their three tests each are shorter." },
    ] },
    { orientation: "The tiles keep their letters as they change which worker runs them.", parts: [
      { label: "Long blocks", location: "Long labeled tiles", meaning: "One moves into each of the three lanes." },
      { label: "Last worker", location: "Dashed line", meaning: "The finish moves earlier in this example." },
    ] },
    { orientation: "The new layout holds the same nine test blocks as the opening layout.", parts: [
      { label: "A through I", location: "All three lanes", meaning: "The same nine identities appear once each." },
      { label: "Finish line", location: "Right of longest lane", meaning: "An estimate of the load, not a wall-clock measurement." },
    ] },
  ],
  "support-is-a-matrix": [
    { orientation: "The first column gives the SDK release for each illustrated build.", parts: [
      { label: "Older SDK", location: "Top row", meaning: "The top example uses the older release." },
      { label: "Newer SDK", location: "Lower two rows", meaning: "They have the same release but different target capabilities." },
    ] },
    { orientation: "The camera setting and the chip capability are two separate columns.", parts: [
      { label: "Camera on", location: "Component column", meaning: "All three examples enable the camera component." },
      { label: "CSI available", location: "Middle row", meaning: "Only this example target has the separate interface." },
    ] },
    { orientation: "The right column records which example checks the CSI build path.", parts: [
      { label: "Included", location: "Middle row", meaning: "This combination is eligible for a CSI build check." },
      { label: "No CSI check", location: "Dashed cells", meaning: "Outside this check, not a failed build." },
    ] },
  ],
  "where-the-proof-stops": [
    {
      orientation: "The outlined marker follows the single translation discussed in the proof, from left to right.",
      parts: [
        { label: "LCNF input", location: "Left", meaning: "The Lean representation the source evaluator describes." },
        { label: "LNIR output", location: "Right", meaning: "The lower-level representation the target evaluator describes." },
      ],
    },
    {
      orientation: "Both rows begin alike. The full chain has to qualify under the theorem's conditions.",
      parts: [
        { label: "Eligible chain", location: "Top row", meaning: "The calls remain in scope if each reachable declaration qualifies." },
        { label: "Unaccounted-for call", location: "Bottom row", meaning: "A missing callee record is not evidence that the call qualifies." },
      ],
    },
    {
      orientation: "The bracket links only the source and target models; it never crosses the vertical boundary.",
      parts: [
        { label: "Compared", location: "Left of the line", meaning: "Successful modeled runs give the same value and final modeled heap under the assumptions." },
        { label: "Not compared", location: "Right of the line", meaning: "The executable and subsequent native stages are outside this theorem." },
      ],
    },
    {
      orientation: "The bars show fractions of each named input set, with the proved count and its denominator printed above.",
      parts: [
        { label: "Proved", location: "First solid segment", meaning: "The receipt counts the declaration as covered by the modeled proof." },
        { label: "Translated without proof", location: "Vertical stripes", meaning: "The measured path produced a translation outside the proof count." },
        { label: "Rejected", location: "Striped segment", meaning: "The measured path rejected it. This is not a judgment about stock Lean." },
      ],
    },
  ],
  "ash-github-actions": [
    { orientation: "Three jobs sit side by side, each with the permissions it holds.", parts: [
      { label: "Scan", location: "Left card, outlined", meaning: "Runs ASH and the scanners with read access only." },
      { label: "Report and SARIF upload", location: "Middle and right cards", meaning: "Hold the write permissions and run nothing from the scan." },
    ] },
    { orientation: "Three gate settings leave the branch's config file for the workflow's command line.", parts: [
      { label: ".ash.yaml in the branch", location: "Dashed box, lower left", meaning: "A pull request can edit this file." },
      { label: "Workflow command line", location: "Solid box, lower right", meaning: "Findings, missing scanners and stale databases are decided here." },
    ] },
    { orientation: "The scan has failed, and its report still travels to the upload job.", parts: [
      { label: "exit 2: findings", location: "Inside the Scan card", meaning: "The scan job fails because it found something." },
      { label: "Report tile", location: "Dashed line under the cards", meaning: "The SARIF upload runs after a failed scan." },
    ] },
  ],
  "nix-on-windows": [
    { orientation: "Two lanes start from Windows. Only the upper one is solid.", parts: [
      { label: "WSL2", location: "Upper lane", meaning: "Linux Nix in a Linux VM, producing Linux binaries." },
      { label: "Native", location: "Lower lane, faint", meaning: "Not part of the supported route." },
    ] },
    { orientation: "The lower lane becomes solid and a store path leaves the builder.", parts: [
      { label: "nix.exe and cmd.exe", location: "Lower lane, middle tiles", meaning: "Nix starts a Windows program as the builder." },
      { label: "Store path", location: "Lower lane, last tile", meaning: "The registered output of that build." },
    ] },
    { orientation: "Three dashed tiles under the lower lane name what is missing.", parts: [
      { label: "fixed-output and builtin fetch", location: "First two dashed tiles", meaning: "Without them, sources cannot be fetched the usual way." },
      { label: "sandbox", location: "Third dashed tile", meaning: "The builder is not isolated from the machine." },
    ] },
  ],
};
