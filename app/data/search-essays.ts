import type { BlogArticle } from "./blog";

const ashPin = "f356ca77388a4c58bcf25d904a21121ab8872a66";

export const ashGithubActions = {
  slug: "ash-github-actions",
  title: "Running Automated Security Helper (ASH) in GitHub Actions",
  deck: "A pinned ASH v3.8.0 workflow for pull requests, and the four details that decide whether the check can be trusted.",
  topic: "security",
  tags: ["GitHub Actions", "Pinned workflows", "Scan gates"],
  project: "Automated Security Helper",
  overview: "The workflow is about twenty lines. Permissions, pinning, the gate and the upload condition decide whether its result means anything.",
  intro: [
    "ASH v3.8.0 ships two reusable GitHub Actions workflows, so scanning every pull request takes about twenty lines of YAML. I contribute to ASH.",
    "The YAML is the easy part. Four details decide whether the check holds up: the permissions you grant, what you pin, who can edit the gate, and when the SARIF upload runs.",
  ],
  diagram: {
    kind: "flow",
    title: "Two jobs, four decisions.",
    steps: [
      { label: "Scan", detail: "ASH and its scanners run with read-only access to the code." },
      { label: "Report", detail: "A separate job holds the write permissions for the comment and the check run." },
      { label: "Gate", detail: "Findings, missing scanners and stale databases fail the job from the command line." },
      { label: "Upload", detail: "A second job sends SARIF to code scanning, even after the scan job fails." },
    ],
    caption: "The shape of the v3.8.0 reusable workflows as documented. This is a reading aid, not ASH output.",
  },
  sections: [
    {
      id: "workflow", title: "The workflow",
      paragraphs: [
        "Save this as .github/workflows/ash.yml.",
        "The first job installs ASH and its scanner tools, scans the checkout, comments on the pull request and publishes a check run named ASH Scan JUnit Test Report. The second uploads the SARIF report to code scanning. Expect the first run to take several minutes, because it downloads the tools and two vulnerability databases. The docs measured grype's at about 190 MB and trivy's at about 133 MB, compressed, on 2026-10-12.",
      ],
      blocks: [
        {
          id: "ash-workflow-file", kind: "code", language: "yaml", title: "A pinned scan job and a SARIF upload job",
          provenance: "source-summary", sourceIds: ["ash-ci-guide", "ash-actions-howto"], afterParagraph: 0,
          code: `name: ASH
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  ash:
    uses: awslabs/automated-security-helper/.github/workflows/run-ash-security-scan.yml@${ashPin} # v3.8.0
    permissions:
      contents: read
      checks: write
      pull-requests: write
    with:
      ash-version: ${ashPin}
      ash-args: --fail-on-incomplete-scanners --no-allow-stale-content-db
      collect-sarif-report: false
  sarif:
    needs: ash
    if: \${{ !cancelled() && needs.ash.outputs.artifact-id != '' }}
    uses: awslabs/automated-security-helper/.github/workflows/upload-ash-sarif.yml@${ashPin} # v3.8.0
    permissions:
      contents: read
      security-events: write
`,
          caption: "Assembled from the v3.8.0 getting-started and how-to pages, with every uses: line pinned to the commit the v3.8.0 tag points to. The input names were checked against the tagged workflow file.",
        },
      ],
      sources: ["ash-ci-guide", "ash-actions-howto"],
    },
    {
      id: "permissions", title: "Grant all three permissions.",
      paragraphs: [
        "The scan job needs contents: read, checks: write and pull-requests: write. The called workflow declares all three, and GitHub won't start the run if the calling job grants less. That holds even when you turn the comment and the check run off.",
        "The write permissions don't reach the scanners. Inside the workflow, the job that runs ASH holds contents: read alone. A separate reporting job holds the two write permissions and runs nothing from the scan.",
      ],
      sources: ["ash-actions-howto"],
      detail: {
        title: "Keep the scanners read-only.",
        steps: ["The caller grants three permissions", "The scan job keeps contents: read", "The reporting job takes the two write permissions"],
        caption: "Permission flow described in the v3.8.0 how-to page. A called workflow can narrow what its caller grants and cannot widen it.",
      },
    },
    {
      id: "pinning", title: "Pin to a commit, or the scan fails on its own workflow file.",
      paragraphs: [
        "ASH runs zizmor, which reports a uses: line that names a tag as zizmor/unpinned-uses at HIGH. Copy an example that ends in @v3.8.0 and your first scan fails on the file that runs it.",
        "Look up the commit the tag points to.",
        "Put the SHA after each @, keep # v3.8.0 as a trailing comment, and set ash-version to the same SHA. The uses: ref only selects the workflow file. ash-version selects the ASH that the workflow installs, and the two should come from one release.",
      ],
      blocks: [
        {
          id: "ash-tag-lookup", kind: "code", language: "bash", title: "Resolve the release tag to a commit",
          provenance: "source-summary", sourceIds: ["ash-ci-guide"], afterParagraph: 1,
          code: `git ls-remote https://github.com/awslabs/automated-security-helper refs/tags/v3.8.0
`,
          caption: "The lookup the getting-started page recommends before pinning.",
        },
        {
          id: "ash-tag-lookup-output", kind: "output", title: "What the lookup printed",
          provenance: "recorded-output", sourceIds: ["ash-380"], afterParagraph: 1,
          text: `${ashPin}\trefs/tags/v3.8.0
`,
          caption: "Recorded on December 13, 2026. A tag can be moved, which is the reason to pin the commit and keep the tag only as a comment.",
        },
      ],
      sources: ["ash-ci-guide", "ash-380"],
    },
    {
      id: "gate", title: "Keep the gate out of the pull request's hands.",
      paragraphs: [
        "By default the job fails on an unsuppressed finding at MEDIUM or above, on a scanner that did not run, or on a vulnerability database past its age bound. To fail only on HIGH and CRITICAL, add .ash.yaml at the repository root.",
        "That file lives in the repository, so a pull request that edits it changes the rules it is judged by. A scan reads the config from the branch it scans. The workflow passes its fail-on-findings choice on the command line, and the ash-args line above does the same for incomplete scans and stale databases, so a branch can't switch those three off.",
        "A branch can still raise the threshold, add suppressions or turn scanners off. If that matters for your repository, pass config together with config-ref set to a commit the branch can't change, such as the pull request's base commit.",
      ],
      blocks: [
        {
          id: "ash-severity-threshold", kind: "code", language: "yaml", title: "Fail only on HIGH and CRITICAL",
          provenance: "source-excerpt", sourceIds: ["ash-ci-guide"], afterParagraph: 0,
          code: `global_settings:
  severity_threshold: HIGH
`,
          caption: "The .ash.yaml example from the v3.8.0 getting-started page.",
        },
      ],
      sources: ["ash-ci-guide", "ash-actions-howto"],
    },
    {
      id: "sarif", title: "The SARIF job needs !cancelled().",
      paragraphs: [
        "The upload sits in its own job because of how permissions flow. The scan workflow doesn't declare security-events: write, and a called workflow can only narrow the token its caller grants.",
        "The if: line is easy to get wrong. A job-level if: with no status function is skipped whenever a job it needs failed, and the scan job fails exactly when there are findings worth uploading. !cancelled() keeps the upload alive. The artifact-id check skips it when the scan died before ASH wrote its reports.",
        "Code scanning is available on public repositories. A private repository needs a GitHub Code Security license. Without one, delete the sarif job and the rest still works.",
      ],
      sources: ["ash-actions-howto", "ash-ci-guide"],
    },
    {
      id: "failures", title: "Reading a failed run",
      paragraphs: [
        "The end of the scan job's log says which kind of failure you have.",
        "On a pull request from a fork, GITHUB_TOKEN is read-only, so the comment and the check run are skipped. The scan, its exit code, the job summary and the artifact are unchanged.",
      ],
      blocks: [
        {
          id: "ash-failure-lines", kind: "table", title: "Three endings and what each one means",
          provenance: "source-summary", sourceIds: ["ash-ci-guide", "ash-exit-codes"], afterParagraph: 0,
          columns: ["End of the log", "What happened", "Where to look"],
          rows: [
            ["ERROR (2) Exiting due to 3 actionable findings found in ASH scan", "ASH found something in your code", "The pull request comment and the JUnit check list the findings"],
            ["ERROR (1) Exiting because the scan was incomplete, then scanners marked MISSING", "A scanner's tool isn't on the runner", "An install-* input set to false while its scanner is still on"],
            ["Exit code 5", "ASH refused its command line", "A mistyped option in ash-args"],
          ],
          caption: "Log lines and exit codes as documented for v3.8.0. The finding count in the first row is the docs' example.",
        },
      ],
      sources: ["ash-ci-guide", "ash-exit-codes", "ash-actions-howto"],
    },
  ],
  takeaway: "All that to say, the workflow is twenty lines and the trust comes from four choices: scanners that run with read-only permissions, commits in place of tags, a gate the branch can't edit, and an upload that still runs when the scan fails.",
  implementationNotes: [
    "Checked on December 13, 2026 against the ASH repository at the v3.8.0 tag: the tag's commit, both workflow files, the inputs named here and the quoted log lines.",
    "The workflow above is assembled from the documentation and was not run end to end for this article.",
    "Download sizes are the docs' own measurements from 2026-10-12 and will drift.",
    "Uploading to code scanning needs a public repository or a GitHub Code Security license.",
  ],
  sources: [
    { id: "ash-ci-guide", label: "ASH docs at v3.8.0: add ASH to a GitHub Actions pipeline", href: "https://github.com/awslabs/automated-security-helper/blob/v3.8.0/docs/content/getting-started/ci.md" },
    { id: "ash-actions-howto", label: "ASH docs at v3.8.0: run ASH in GitHub Actions", href: "https://github.com/awslabs/automated-security-helper/blob/v3.8.0/docs/content/how-to/ci/github-actions.md" },
    { id: "ash-exit-codes", label: "ASH docs at v3.8.0: exit codes", href: "https://github.com/awslabs/automated-security-helper/blob/v3.8.0/docs/content/reference/exit-codes.md" },
    { id: "ash-380", label: "ASH 3.8.0: the release the workflow pins", href: "https://github.com/awslabs/automated-security-helper/releases/tag/v3.8.0" },
  ],
  relatedCase: { label: "How this fits into the wider ASH work", href: "/work/automated-security-helper/" },
} as const satisfies BlogArticle;

export const nixOnWindows = {
  slug: "nix-on-windows",
  title: "Nix on Windows in December 2026: WSL2 for daily use, a native builder upstream",
  deck: "Where Nix runs on Windows today, what the native Windows builder on Nix master can and can't build, and how to try it in a VM.",
  topic: "infrastructure",
  tags: ["Nix", "Windows", "WSL2"],
  project: "Nix",
  overview: "WSL2 is the supported way to run Nix on Windows. A native builder is upstream, and its source lists what it does not do yet.",
  intro: [
    "If you need Nix on a Windows machine today, run it inside WSL2.",
    "A native nix.exe also exists on Nix's master branch, and since August it can build a derivation on Windows. I wrote that first builder, so I can be specific about what it does and what it refuses to do.",
  ],
  diagram: {
    kind: "flow",
    title: "Two ways to run Nix on Windows.",
    steps: [
      { label: "WSL2", detail: "Linux Nix in a Linux VM. Supported, and it builds Linux binaries." },
      { label: "Cross-build", detail: "Nix compiles itself for Windows from Linux with MinGW." },
      { label: "Native builder", detail: "nix.exe starts a Windows program as the builder and registers its output." },
      { label: "Limits", detail: "No sandbox, no fixed-output derivations and no builtin builders on master." },
    ],
    caption: "A summary of the two paths described below, as of December 13, 2026.",
  },
  sections: [
    {
      id: "wsl2", title: "WSL2 is the supported path.",
      paragraphs: [
        "The Nix download page lists Windows under WSL2 and gives two installers. The multi-user install needs systemd inside WSL, which WSL 0.67.6 and later support. The single-user install has no systemd requirement.",
        "If you want the whole distribution, NixOS-WSL runs NixOS as the WSL distro. In all three cases you get Linux Nix. Your builds run in a Linux VM and produce Linux binaries. Windows executables come from cross-compiling, for example through pkgsCross.mingwW64 in Nixpkgs.",
        "For a development shell, CI parity with Linux teammates, or anything from Nixpkgs, this is the answer and it works well.",
      ],
      blocks: [
        {
          id: "nix-wsl-installers", kind: "code", language: "bash", title: "The two WSL2 installers",
          provenance: "source-excerpt", sourceIds: ["nix-download"], afterParagraph: 0,
          code: `# Multi-user, needs systemd in WSL
curl --proto '=https' --tlsv1.2 -L https://nixos.org/nix/install | sh -s -- --daemon

# Single-user
curl --proto '=https' --tlsv1.2 -L https://nixos.org/nix/install | sh -s -- --no-daemon
`,
          caption: "Commands from the Windows (WSL2) section of nixos.org/download. The comments are mine.",
        },
      ],
      sources: ["nix-download", "nixos-wsl"],
    },
    {
      id: "native", title: "What native Nix can build on master",
      paragraphs: [
        "Nix cross-compiles itself for Windows with MinGW, from a Linux checkout of the Nix repository.",
        "Until Nix #16347 merged on August 27, 2026, that binary could not build anything locally: a local build on Windows threw an unimplemented error. The pull request added a small Windows derivation builder that starts the builder process, captures its log and registers the outputs.",
        "The demo derivation below builds with it. In a run of the demo VM on December 13, 2026, nix-build printed a store path under C:\\ProgramData\\nix\\store, and the file it names contains Hello.",
        "Output registration is the same code Unix runs, so reference scanning and the allowedReferences checks apply on Windows too. The rest is deliberately small. The builder's header comment in the source lists what is missing relative to Unix.",
        "Builtin builders are refused as well. Both refusals are easy to see in the same VM, and the recorded messages are below.",
        "The fixed-output gap decides what you can do with it. Fetching sources in Nixpkgs goes through fixed-output derivations, so the native builder on master can't build packages from Nixpkgs. It can run a Windows program as a builder and put the result in the store. That is the foundation, and it is honest about being one.",
      ],
      blocks: [
        {
          id: "nix-cross-build", kind: "code", language: "bash", title: "Cross-build every Windows component",
          provenance: "source-excerpt", sourceIds: ["nix-building"], afterParagraph: 0,
          code: `nix build .#nix-everything-x86_64-w64-mingw32
`,
          caption: "One of the cross-compilation targets listed in the Nix manual's building page.",
        },
        {
          id: "nix-demo-derivation", kind: "code", language: "nix", title: "A derivation whose builder is cmd.exe",
          provenance: "source-excerpt", sourceIds: ["nix-windows-demo"], afterParagraph: 2,
          code: `derivation {
  name = "hello";
  system = "x86_64-windows";
  builder = "cmd.exe";
  args = [ "/c" "echo Hello > %out%" ];
}
`,
          caption: "windows/demo.nix from the nix-windows-demo repository.",
        },
        {
          id: "nix-demo-build-output", kind: "output", title: "The build, inside the Windows VM",
          provenance: "recorded-output", sourceIds: ["nix-windows-demo"], afterParagraph: 2,
          text: `C:\\> C:\\nix\\bin\\nix-build C:\\demo.nix
this derivation will be built:
  C:\\ProgramData\\nix\\store/xbp9pww2x4gn6p4z4q4pp3gvrl4xflj6-hello.drv
building 'C:\\ProgramData\\nix\\store/xbp9pww2x4gn6p4z4q4pp3gvrl4xflj6-hello.drv'...
C:\\ProgramData\\nix\\store/z2cz5hvkhdp2zf7a2zhnvjv99c0xhw1x-hello

C:\\> more C:\\ProgramData\\nix\\store\\z2cz5hvkhdp2zf7a2zhnvjv99c0xhw1x-hello
Hello
`,
          caption: "Recorded on December 13, 2026 with Nix 2.37.0pre20261202 on Windows 10.0.26100.7705. The commands were sent over SSH and are shown here as prompts. Binary-cache warnings are omitted. The mix of path separators is what Nix printed.",
        },
        {
          id: "nix-builder-gaps", kind: "table", title: "What the Windows builder leaves out",
          provenance: "source-summary", sourceIds: ["nix-windows-builder"], afterParagraph: 3,
          columns: ["Missing relative to Unix", "What it means"],
          rows: [
            ["Sandbox, chroot and filesystem isolation", "The builder sees the whole machine"],
            ["Build user", "The builder runs as whoever ran Nix"],
            ["Network isolation", "A builder can reach the network"],
            ["Recursive Nix", "A builder cannot ask Nix to build something"],
            ["Content-addressed and fixed-output derivations", "Only input-addressed outputs are built"],
          ],
          caption: "The list in the header comment of windows-derivation-builder.cc on Nix master. The right-hand column is my reading of each item.",
        },
        {
          id: "nix-builder-refusals", kind: "output", title: "Two refusals, as printed",
          provenance: "recorded-output", sourceIds: ["nix-windows-builder"], afterParagraph: 4,
          text: `A derivation with an outputHash:
error: only input-addressed derivation outputs are supported on Windows, but output 'out' is not one

A derivation whose builder is builtin:fetchurl:
error: builtin builders are not yet supported on Windows
`,
          caption: "Recorded in the same VM on December 13, 2026. The two labels are mine; the error lines are Nix's.",
        },
      ],
      sources: ["nix-building", "nix-16347", "nix-windows-demo", "nix-windows-builder"],
      detail: {
        title: "A builder with a short list of promises.",
        steps: ["Start the builder process", "Capture its log", "Register the outputs with the shared code"],
        caption: "What Nix #16347 added. Everything in the table above is outside it.",
      },
    },
    {
      id: "ci", title: "How the Windows build is kept from breaking",
      paragraphs: [
        "Before August, the Windows CI job built only one unit-test binary, which links neither libmain nor libstore. A Unix-only process-ID comparison broke nix-main-x86_64-w64-mingw32 while every check stayed green. Nix #16368 changed the job to cross-build every Windows component.",
        "crossBuild is nix-everything-x86_64-w64-mingw32. unitTests runs nix-util-tests and nix-store-tests under Wine. The job is still marked continue-on-error: true, so a Windows break shows up on the pull request without blocking the merge.",
      ],
      blocks: [
        {
          id: "nix-windows-ci-step", kind: "code", language: "bash", title: "The CI step today",
          provenance: "source-excerpt", sourceIds: ["nix-ci-workflow"], afterParagraph: 0,
          code: `nix build --file ci/gha/tests/windows.nix crossBuild unitTests -L
`,
          caption: "The run line of the windows unit tests job in .github/workflows/ci.yml on Nix master.",
        },
      ],
      sources: ["nix-16368", "nix-ci-workflow"],
    },
    {
      id: "vm", title: "Trying it without a Windows install",
      paragraphs: [
        "The nix-windows-demo repository builds a Windows ValidationOS VM image with cross-compiled Nix inside it, from Linux, with no Windows tooling. nix run boots the image in QEMU. nix flake check -L checks, without opening a window, that Nix can build the derivation above in the VM and that both unit-test suites pass there.",
        "A run on December 13, 2026 booted Windows 10.0.26100.7705 with Nix 2.37.0pre20261202 inside. Both suites passed in the VM.",
        "That run was on a machine without KVM, so QEMU fell back to emulation and Windows took 98 seconds to answer SSH. The flake's checks require the kvm system feature and wait about 30 seconds for SSH. Without KVM, build the image, boot it yourself and run the same commands over SSH.",
      ],
      blocks: [
        {
          id: "nix-vm-unit-tests", kind: "output", title: "Unit tests in the Windows VM",
          provenance: "recorded-output", sourceIds: ["nix-windows-demo"], afterParagraph: 1,
          text: `nix-util-tests.exe
[==========] 936 tests from 178 test suites ran.
[  PASSED  ] 931 tests.
[  SKIPPED ] 5 tests

nix-store-tests.exe
[==========] 852 tests from 97 test suites ran.
[  PASSED  ] 820 tests.
[  SKIPPED ] 32 tests
`,
          caption: "Summary lines recorded on December 13, 2026, with timings removed. The test binaries were started by hand over SSH, with the data directories the flake's own check uses.",
        },
      ],
      sources: ["nix-windows-demo"],
    },
    {
      id: "open", title: "What is still open",
      paragraphs: [
        "Portable process-handle inheritance merged in Nix #16449 on September 20, 2026. The pieces that would widen the builder are open pull requests of mine, which means they are unreviewed proposals and may change or never merge: content-addressed derivations and libstore tests in CI (#16411), recursive Nix (#16414), lossless Windows paths with UNC support (#16451), and the network-isolation settings (#16453).",
      ],
      sources: ["nix-16449", "nix-16411", "nix-16414", "nix-16451", "nix-16453"],
    },
  ],
  takeaway: "All that to say, use WSL2 if you need Nix on Windows this week, and follow the native port if you need builds that run on Windows itself, because the builder is upstream and its gaps are written down in its own source file.",
  implementationNotes: [
    "The VM run used QEMU emulation without KVM. The image was built from the demo flake and started by hand, because the flake's own checks require KVM.",
    "The demo pins the Nix revision 931b5f2 from December 2, 2026. The limits quoted here were also read from the builder source on master on December 13, 2026.",
    "pkgsCross.mingwW64 is named from Nixpkgs convention. No cross-compiled package was built for this article.",
    "The native nix.exe was exercised in a ValidationOS VM, not on a regular Windows install.",
  ],
  sources: [
    { id: "nix-download", label: "nixos.org download page source: Windows (WSL2)", href: "https://github.com/NixOS/nixos-homepage/blob/ebcc9d3b087891233fb5f67e88c71e0a2a5f06fb/core/src/content/download/03-nix-wsl2.mdx" },
    { id: "nixos-wsl", label: "NixOS-WSL: README and quick start", href: "https://github.com/nix-community/NixOS-WSL/blob/6a2ea98aec4075b2f2c255c75727f77fee7783ff/README.md" },
    { id: "nix-building", label: "Nix manual source: cross-compilation targets", href: "https://github.com/NixOS/nix/blob/master/doc/manual/source/development/building.md" },
    { id: "nix-16347", label: "Nix #16347: a minimal derivation builder for Windows", href: "https://github.com/NixOS/nix/pull/16347" },
    { id: "nix-16368", label: "Nix #16368: cross-build all Windows components in CI", href: "https://github.com/NixOS/nix/pull/16368" },
    { id: "nix-16449", label: "Nix #16449: portable process-handle inheritance", href: "https://github.com/NixOS/nix/pull/16449" },
    { id: "nix-windows-builder", label: "Nix master: windows-derivation-builder.cc", href: "https://github.com/NixOS/nix/blob/master/src/libstore/windows/build/windows-derivation-builder.cc" },
    { id: "nix-ci-workflow", label: "Nix master: the Windows job in ci.yml", href: "https://github.com/NixOS/nix/blob/master/.github/workflows/ci.yml" },
    { id: "nix-windows-demo", label: "nix-windows-demo: a ValidationOS VM with Nix inside", href: "https://github.com/nix-windows/nix-windows-demo/tree/1dd31a6fb019152885bcc7206d2247bd16fdb8c8" },
    { id: "nix-16411", label: "Nix #16411 (open): content-addressed derivations and libstore tests in CI", href: "https://github.com/NixOS/nix/pull/16411" },
    { id: "nix-16414", label: "Nix #16414 (open): recursive Nix", href: "https://github.com/NixOS/nix/pull/16414" },
    { id: "nix-16451", label: "Nix #16451 (open): lossless Windows paths with UNC support", href: "https://github.com/NixOS/nix/pull/16451" },
    { id: "nix-16453", label: "Nix #16453 (open): network-isolation settings", href: "https://github.com/NixOS/nix/pull/16453" },
  ],
  relatedCase: { label: "The wider Nix on Windows work", href: "/work/nix-windows/" },
} as const satisfies BlogArticle;
