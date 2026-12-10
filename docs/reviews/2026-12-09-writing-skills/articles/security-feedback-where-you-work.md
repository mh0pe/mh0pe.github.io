---
title: "From SARIF to editor diagnostics"
description: "A captured three-finding SARIF report makes the editor integration testable, including the cases where an empty panel would be misleading."
url: https://mh0pe.github.io/blog/security-feedback-where-you-work/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# A security finding has to reach the Problems panel

**From the report to line 42** The editor reads ASH’s report and locates its finding. In this illustration, the address src/api.py:42 is the same in both places; the editor hasn’t run a second scanner.

A captured three-finding SARIF report makes the editor integration testable, including the cases where an empty panel would be misleading.

[ASH native packaging and artifact-content gates](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/packaging/README.md)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

Automated Security Helper Developer tools

**In this article**

Security feedback beside the work

At a glance

Trace a real report through parsing and diagnostics, then distinguish a clean scan from a missing executable, stale report, or coverage gap.

The fixture has three findings, all on line 2 of planted\_secret.py. If the editor shows an empty Problems panel after reading that report, the integration has failed even if the command exited and a SARIF file exists. That is the observable result at the center of my ASH VS Code work.

I built the extension to invoke ASH and translate its reports into diagnostics. It ships no scanner or rules of its own. A captured positive fixture, an empty-results control, and explicit scan statuses make that translation checkable from the command's result through to the editor's display.

## First establish which program the editor will run.

An executable called ash is not necessarily Automated Security Helper. MSYS2 supplies the Almquist shell under that name, and the project documents a CI collision that produced an illegal-option error. Exit status alone cannot identify the program: ASH findings and that shell error can both return 2.

The solid package card and separate dashed dependency box mark two inspection boundaries.

**A clear package boundary.**

The installed artifact and its surrounding dependencies are different things to inspect.

**Diagram key**

**Solid card, left: Installed ASH package**
Inspect the wheel and its unpacked contents.

**Dashed box, right: External dependencies**
The surrounding dependencies need a separate inspection.

- [ASH native packaging and artifact-content gates](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/packaging/README.md)

The extension probes --version and requires the response to name automated-security-helper. It defaults to ashx, falls back to ash only when ashx is absent, and never substitutes a configured executable. This turns the installation boundary into a checkable question before the scan begins. Native package work addresses the preceding step by inspecting the built artifact's actual contents, while the VSIX similarly checks its member list and required files.

- [VS Code execution, outcome, trust, and test contracts](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/README.md)

## Use a captured report with a known diagnostic count.

The source includes a real detect-secrets scan over a fixture containing an AWS-published example value. The recorded run exited 2 and produced three results. Its absolute machine path was normalized to /workspace before the report was committed. Selected fields from one result show exactly what the parser receives.

The finding card docks beside the highlighted line in src/api.py. Its address and line number connect the feedback to the work.

**Bring the finding to the work.**

The same finding docks beside its source line. This is an illustration, not an editor screenshot.

**Same finding** ** Feedback moves to the source**

The illustrative result keeps its file and line number as it docks beside line 42. An untrusted workspace stops before execution. Unavailable, cancelled and incomplete are never clean.

**Diagram key**

**Highlighted line, left: src/api.py · line 42**
The illustrative line the finding concerns.

**Amber card, right: Finding 01**
Feedback arrives beside the relevant line.

- [VS Code execution, outcome, trust, and test contracts](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/README.md)

**Selected fields from the captured SARIF result** Source excerpt

```json
{
  "ruleId": "SECRET-AWS-ACCESS-KEY",
  "kind": "fail",
  "level": "error",
  "locations": [{
    "physicalLocation": {
      "artifactLocation": { "uri": "planted_secret.py" },
      "region": {
        "startLine": 2,
        "endLine": 2,
        "charOffset": -1,
        "byteOffset": -1
      }
    }
  }]
}
```

Selected fields from planted-secret.sarif; unrelated fields and the report envelope are omitted. No secret value is needed to explain the mapping.

- [Captured planted-secret SARIF report](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/fixtures/planted-secret.sarif)

The path is relative to the scanned directory. The region names line 2 but supplies no columns. charOffset and byteOffset are -1, meaning unknown; treating them as columns would place the finding before the beginning of the file. The parser preserves the location information that exists and does not invent precision the scanner did not provide.

The committed parser test expects three findings, the three rule IDs, detect-secrets as the scanner name, and line 2 for every result. The editor suite then checks that findings reach the diagnostic collection. A second fixture empties results and must produce zero diagnostics. That control matters: a mapper that always manufactures one finding could otherwise satisfy a test that only asks for a nonzero count.

**What the committed parser tests expect** Source summary

| Input | Expected parsed result | Why it matters |
| --- | --- | --- |
| Captured planted-secret.sarif | Three findings at planted\_secret.py, line 2 | The actual report reaches the mapping layer |
| Same report with results emptied | Zero findings | The mapper does not invent a diagnostic |
| Unknown offsets and absent columns | No start or end columns | Unknown location data stays unknown |

Expected results defined in test/sarif.test.ts, including the empty-results control.

- [Parser assertions and the empty-results control](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/sarif.test.ts)

The editor is one more consumer of the report, alongside CLI help and MCP responses. I wrote about keeping all of those surfaces reviewable in [Give output changes a review trail](https://www.linkedin.com/pulse/give-output-changes-review-trail-madison-hope-steiner-cissp-q71sc/).

## Keep an empty panel from concealing a failed scan.

The same visible count of zero can come from clean code, a missing report, a cancelled process, or scanners that never ran. The extension therefore returns an explicit status as well as diagnostics. Only ok and incomplete leave findings on screen. Other outcomes clear the previous scan's diagnostics and show a message, so old results are not presented as evidence from the latest attempt.

Five separate cards are possible outcomes, not steps in a sequence. A stopped or unavailable check must not look like a clean result.

**Preserve the result's meaning.**

Complete, no findings, incomplete, cancelled and unavailable are alternatives, not steps toward success.

**Diagram key**

**Upper-left card: Complete**
The scan finished; it may still have findings.

**Upper-middle card: No findings**
No findings were reported.

**Upper-right card: Incomplete**
The scan is only partially complete.

**Lower-left card: Cancelled**
The scan was stopped.

**Lower-right card: Unavailable**
A result is not available.

- [VS Code execution, outcome, trust, and test contracts](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/README.md)

Exit 1 needs particular care. With a report written by this run, it can mean incomplete coverage, and its findings remain useful. With no current report, it can mean a crash. The integration deletes prior reports before scanning, with modification-time checks when deletion fails, then reads aggregated scanner results to assess coverage. It does not infer success merely from SARIF invocation flags.

That coverage interpretation is duplicated in TypeScript, so the source includes a shared set of 18 cases checked against both the extension and ASH's Python rule. The cases give the two readers a common expected verdict. Their existence is stronger evidence of intended agreement than naming both functions coverage\_complete, but a future rule change still needs to update and exercise that agreement.

On LinkedIn, [What a scan verdict needs to know](https://www.linkedin.com/pulse/what-scan-verdict-needs-know-madison-hope-steiner-cissp-31mqc/) walks through the ways a scan can arrive at zero findings and why a verdict should know which one happened.

- [Shared coverage-verdict fixtures](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/fixtures/coverage-cases/cases.json)

## Test the bridge through the installed artifact.

The extension refuses to scan an untrusted workspace because ASH can load project configuration that imports Python plugin modules. The permission boundary is the code that will execute, not just the editor settings a repository can supply. Output paths are likewise constrained to the workspace because the scan clears directories beneath its output location.

The source's integration suite drives the registered command in a real extension host. Its default CLI replays captured reports; an explicitly configured real-ASH mode performs genuine scans. A separate VSIX path installs and exercises the packaged extension. Those are different levels of evidence. When checking an editor integration, follow one known finding all the way into a diagnostic, follow an empty control, and inspect the failure status before calling the experience complete.

Permission is a design surface in CI too. [The permission shape of a reusable security workflow](https://www.linkedin.com/pulse/permission-shape-reusable-security-workflow-steiner-cissp-shykf/) looks at what a caller must grant a reusable workflow and what leaves the run.

- [VS Code execution, outcome, trust, and test contracts](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/README.md)

**For a closer technical look**

- The displayed result is a committed captured fixture. Test expectations were inspected in source; no new editor or package run is asserted here.
- The pinned README distinguishes a stub-driven extension host, real ASH scans, and the installed VSIX test path.
- The cited implementation is source at bd1ce7de6f797548a603ca43d3bf6ab497d3fcee. Registry and marketplace distribution are separate release claims.

## What I take from it

Verify one known finding and one clean control through the editor, while preserving a distinct status for runs that did not establish coverage.

## Code and further reading

- [ASH native packaging and artifact-content gates](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/packaging/README.md)
- [VS Code execution, outcome, trust, and test contracts](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/README.md)
- [Pinned ASH capability implementation](https://github.com/awslabs/automated-security-helper/tree/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee)
- [Captured planted-secret SARIF report](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/fixtures/planted-secret.sarif)
- [Parser assertions and the empty-results control](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/sarif.test.ts)
- [Shared coverage-verdict fixtures](https://github.com/awslabs/automated-security-helper/blob/bd1ce7de6f797548a603ca43d3bf6ab497d3fcee/editors/vscode/test/fixtures/coverage-cases/cases.json)

Covers work from October 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- On DEV from Dec 12
- [Hashnode](https://mh0pe.hashnode.dev/security-feedback-where-you-work)
- In editorial review at HackerNoon
- On daily.dev from Dec 12

- [Developer experience](https://mh0pe.github.io/blog/?tag=Developer%20experience#topic-developer-tools)
- [Editor feedback](https://mh0pe.github.io/blog/?tag=Editor%20feedback#topic-developer-tools)
- [Release engineering](https://mh0pe.github.io/blog/?tag=Release%20engineering#topic-developer-tools)

[The broader Automated Security Helper work](https://mh0pe.github.io/work/automated-security-helper/)

## Read next.

Security

### [What does “zero findings” actually mean?](https://mh0pe.github.io/blog/zero-findings/)

Both scans report zero. One is ready for review within its stated scope. The other needs a closer look.
