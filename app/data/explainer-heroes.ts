import type { MotionStory } from "./article-motion";

/** Opening diagrams describe a single example, not a second summary of every section. */
export const explainerHeroes = {
  "workspace-security": {
    title: "An address that survives the merge",
    description: "In this example, the finding comes from the application. The shared report keeps both the project name and its local path, src/api.py.",
    alt: "Three neighboring project territories. A diamond in Application follows a line to the same diamond beside Application / src/api.py in the combined report.",
  },
  "one-definition-many-agent-tools": {
    title: "One definition, fifteen wrappers",
    description: "The fifteen wrappers represent the original integration scope. Shared guidance travels into different formats; each format still needs its own mapping and validation checks.",
    alt: "Fifteen file, directory and plugin shapes surround one central definition. Their silhouettes differ; each contains the same diamond mark. The symbols illustrate formats, not a count by format.",
  },
  "reproducible-security-checks": {
    title: "One fixed input, one moving input",
    description: "Two runs can use the very same pinned scanner. Refresh its vulnerability database between runs and the result may change.",
    alt: "A single hash pin spans two runs. Two separate database stacks, labeled Earlier and Refreshed, connect to that same pin. Only the database changes in this example.",
  },
  "security-feedback-where-you-work": {
    title: "From the report to line 42",
    description: "The editor reads ASH’s report and locates its finding. In this illustration, the address src/api.py:42 is the same in both places; the editor hasn’t run a second scanner.",
    alt: "A finding in a SARIF report points to the numbered line 42 in the file src/api.py. The same diamond marks the record and the line in the editor.",
  },
  "handoffs-that-carry-the-work": {
    title: "Send the reason with the decision",
    description: "“Keep the fallback” is useful to the next session because older inputs still exist. This example carries that reason and a concrete next check across the break.",
    alt: "Across a fold between the earlier and next session, three lines remain paired: Decision with Keep the fallback, Reason with Older inputs still exist, and Next step with Check an older input.",
  },
  "integrity-bound-yarn-pnp-for-bazel": {
    title: "Same bytes, different mode",
    description: "A file can have the expected contents and still be the wrong input. Here only the executable bit changes: the second specimen no longer matches and must not load.",
    alt: "Two file specimens have matching bytes. One has the expected executable mode, the other does not. With the other checks satisfied, only the first may cross the loading boundary.",
  },
  "typed-svg-dom": {
    title: "A radius that stays attached",
    description: "Change the radius attribute from 12 to 24 and the same live SVG value reflects 24. The circles illustrate that relationship in the document model, not a browser rendering result.",
    alt: "An SVG circle’s radius attribute changes from 12 to 24. A retained typed value reflects the new radius without having to fetch a new value object.",
  },
  "aws-labs-mcp": {
    title: "Choose what to extract",
    description: "Inspecting a document’s images doesn’t write them to disk. Here one image is selected for output; the others stay in the document.",
    alt: "A document contact sheet contains three images. A selected leaf image is traced to its single output file; the unselected images are not written.",
  },
  "cloud-runtime": {
    title: "An example must name an exported path.",
    description: "The CDK documentation named jest-cleanup; the package exported jest-autoclean. The fix corrects that path and checks documented imports against the package's exports.",
    alt: "A documentation sheet names aws-cdk-lib/testhelpers/jest-cleanup, which is not exported. The package sheet shows aws-cdk-lib/testhelpers/jest-autoclean. The corrected example matches that exported path.",
  },
  "zero-findings": {
    title: "What the zero leaves out",
    description: "Both illustrative scans reported zero findings. Review A within scope: all three checks ran. Investigate or rerun B: only two ran, and its dependency data was past its age limit. Neither zero approves a release.",
    alt: "Two example receipts both show zero findings. Scan A: three of three checks ran using current data. Scan B: two of three checks ran, infrastructure did not run, and a completed dependency check used stale data.",
  },
  "slowest-shard": {
    title: "Follow the last worker",
    description: "Each letter is one test; its width is estimated duration. Assigning long tests first to the least-loaded worker shortens the longest lane in this example without dropping a test.",
    alt: "The same nine lettered test blocks are first grouped by name, then reassigned across three workers. Every block keeps its width. The new finish line is closer to the start; this is not a measured speedup.",
  },
  "support-is-a-matrix": {
    title: "The chip changes the answer",
    description: "Even with the newer SDK and camera enabled, the CSI check depends on the chip. A passing build applies to the combination tested; it isn’t a test of the physical camera.",
    alt: "Three illustrative build rows compare SDK, camera setting and chip CSI capability. Only the newer SDK row with camera enabled and a CSI-capable chip includes the CSI check.",
  },
  "where-the-proof-stops": {
    title: "The bracket stops before native code",
    description: "Under the theorem’s assumptions, a successful source run has a target run with the same value and final modeled heap. That comparison does not reach the native executable.",
    alt: "A bracket binds the modeled LCNF and LNIR runs by their value and final heap. A separate native code chip sits beyond the bracket, outside the proof.",
  },
  "ash-github-actions": {
    title: "Two jobs, one handoff",
    description: "The scan job reads the code and saves its reports as an artifact. A second job, holding the one permission the first cannot, uploads the SARIF file.",
    alt: "A scan job holding contents read and a reporting job holding two write permissions sit above a SARIF upload job that holds security-events write. A report file moves from the scan job to the upload job. A note says the upload runs when the scan fails and is skipped only when it is cancelled.",
  },
  "nix-on-windows": {
    title: "Two routes to a store path",
    description: "WSL2 runs Linux Nix inside a Linux VM. On master, a native nix.exe starts a Windows program as the builder and registers what it writes.",
    alt: "Upper row: Windows, WSL2, Linux Nix, Linux binary. Lower row: Windows, nix.exe, cmd.exe and a store path. Three dashed boxes below read no sandbox, no fixed-output and no builtin fetch. A bracket moves from cmd.exe to the store path.",
  },
} satisfies Record<MotionStory, { title: string; description: string; alt: string }>;
