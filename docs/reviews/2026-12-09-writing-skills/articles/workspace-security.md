---
title: "Workspace security plans in ASH"
description: "A missing folder, two projects called api, and the difference between displaying a policy and applying it."
url: https://mh0pe.github.io/blog/workspace-security/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# What belongs in a workspace security plan?

**An address that survives the merge** In this example, the finding comes from the application. The shared report keeps both the project name and its local path, src/api.py.

A missing folder, two projects called api, and the difference between displaying a policy and applying it.

[ASH #460: workspace planning, refusals, and recorded CLI checks](https://github.com/awslabs/automated-security-helper/pull/460)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

Automated Security Helper Security

**In this article**

Projects, scope and ownership

At a glance

Follow a small workspace from folder resolution to a project-aware report, including the checks that must stop an incomplete plan.

Suppose a workspace contains services/api and tools/api. Both projects report a finding in src/config.py. A combined report that keeps only api and the filename has already lost information: the reader cannot tell which project needs the change. If one folder was never cloned, the same report can also hide that an entire project was absent.

My ASH workspace work separates those questions into planning, execution, and reporting. The small workspace below follows the August 2026 workspace-mode reviews. Its folder names are illustrative; the planning behavior comes from the implementation and its recorded CLI checks.

## Resolve the folders before starting a scanner.

A .code-workspace file supplies the folders. Paths resolve relative to that file. ASH ignores its settings block, because editor settings do not define ASH policy. This small example gives the planner two distinct paths whose last directory name happens to be the same.

Read the three raised territories from left to right. The amber finding belongs to the application and keeps its file address.

**A shared view. Distinct projects.**

Application, service and infrastructure keep their own boundaries inside the wider workspace.

**Diagram key**

**Left territory: Application**
The application keeps its own identity.

**Middle territory: Service**
The service remains a separate project.

**Right territory: Infrastructure**
The supporting infrastructure has its own boundary.

**Amber card, lower left: Finding 01**
Application · src/api.py stays attached to this finding.

- [ASH #460: workspace planning, refusals, and recorded CLI checks](https://github.com/awslabs/automated-security-helper/pull/460)

**An illustrative workspace file** Illustrative example

```json
{
  "folders": [
    { "path": "services/api" },
    { "path": "tools/api" }
  ]
}
```

Illustrative contents of my-project.code-workspace. The paths are examples, not a captured scan.

- [ASH #460: workspace planning, refusals, and recorded CLI checks](https://github.com/awslabs/automated-security-helper/pull/460)

The planning command makes the proposed scope inspectable. In the first planning contribution, --dry-run was mandatory: execution had not landed, so a workspace command without it refused instead of falling through to a single-directory scan. That historical detail matters when reading or reproducing the original review.

**The documented planning invocation** Source excerpt

```bash
ash --workspace ./my-project.code-workspace --dry-run
```

Command from the planning review. It resolves the proposed work without scanning it.

- [ASH #460: workspace planning, refusals, and recorded CLI checks](https://github.com/awslabs/automated-security-helper/pull/460)

A missing or unreadable folder normally stops planning with exit 2. The operator can explicitly allow those two conditions, but the skipped project and its reason remain in the plan payload. An empty folder list, overlapping projects, or incompatible scanner pins still refuses. A downstream report cannot recover a scope decision that existed only in terminal output.

**What the recorded planning checks distinguish** Recorded output

| Condition | Recorded behavior | Operator choice |
| --- | --- | --- |
| Folder missing or unreadable | Refuse with exit 2 | \--allow-missing-projects records a skip and reason |
| Nested or duplicate project scope | Refuse with exit 2 | Correct the workspace definition |
| Incompatible scanner version constraints | Refuse and name both constraints | Resolve the version disagreement |

Condensed results from the CLI verification recorded in PR #460.

- [ASH #460: workspace planning, refusals, and recorded CLI checks](https://github.com/awslabs/automated-security-helper/pull/460)

The same scoping question returns when an agent drives the scan. A directory handed to a tool is the authority granted to it, which I wrote about on LinkedIn in [Your agent's permissions live in the parameters](https://www.linkedin.com/pulse/your-agents-permissions-live-parameters-madison-hope-steiner-cissp-uitpc/).

## Carry the project identity into the result.

For this example, the relative paths produce the keys services-api and tools-api. A configured project name remains a display label. It is not the lookup key, and it cannot safely become the directory name for output. Keeping those roles separate lets two teams use the same human name without making their findings indistinguishable.

The dashed frame gathers the three territories into a scan plan without joining them together.

**Scope before action.**

A selected scope does not erase the project a finding belongs to.

**Diagram key**

**Dashed outer frame: Selected scope**
Which projects the plan includes.

**Three raised territories: Separate ownership**
Application, service and infrastructure keep their boundaries.

**Amber card, lower left: Finding 01**
The application finding keeps the same address within the selected scope.

- [ASH #462: per-project execution](https://github.com/awslabs/automated-security-helper/pull/462)

Execution then gives each project its own orchestrator, resolved configuration, and output tree. The intended comparison is concrete: scan services/api alone, then as part of the workspace, and compare that project's findings and verdict under the same policy. Adding a second project should not quietly change the first project's scanner settings.

The aggregate needs both the project key and the project-relative location. A row naming services-api and src/config.py still points back to one source tree. Report formats express that dimension differently, including separate project results where the format requires them. Aggregation therefore changes presentation while retaining the information needed to locate and interpret the original finding.

I followed that identity further in [Why workspace identity must survive every entry point](https://www.linkedin.com/pulse/why-workspace-identity-must-survive-every-entry-point-steiner-cissp-tb5af/): a project's identity has to survive resolution and every step after it, not only the first one.

- [ASH #460: workspace planning, refusals, and recorded CLI checks](https://github.com/awslabs/automated-security-helper/pull/460)
- [ASH #478: reporting and explicitly unfinished policy wiring](https://github.com/awslabs/automated-security-helper/pull/478)

## A policy in the plan still needs an execution test.

The reporting contribution exposed an unfinished boundary. At its recorded revision, workspace.suppressions, workspace.ignore\_paths, and workspace.additional\_scanners parsed, validated, and appeared in the dry-run plan, but did not reach scanners. The severity ceiling, max\_severity\_threshold, was wired separately. Treating all four as implemented because they appeared in a schema would have overstated the feature.

Follow each dashed line down to its report strip. A finding keeps the address of the project it came from.

**The address travels with the finding.**

A combined report keeps findings connected to their project and project-relative path.

**Same filename** ** Different project owners**

Imagine Application and Service both have src/api.py. The combined report keeps the Application finding attached to its project. A skipped project is not scanned.

**Diagram key**

**Amber card in the left strip: Application · src/api.py**
The same finding reaches the shared report with its address intact.

**Middle strip: Service / path**
Findings from the service.

**Right strip: Infrastructure / path**
Findings from the infrastructure.

- [ASH #478: reporting and explicitly unfinished policy wiring](https://github.com/awslabs/automated-security-helper/pull/478)

The missing connection was the handoff into each orchestrator's resolved configuration. The review identifies that dependency explicitly and warns against merging those inert fields into main. It is a useful counterexample to a plan that merely looks complete: showing a setting establishes what the operator requested, while a controlled scan establishes whether it changed execution.

For a workspace integration, I would start acceptance checks with these same two projects. Remove one and inspect the refusal or recorded skip. Give both a finding at the same relative filename and follow each back to its source. Then change one policy value and verify the relevant scanner behavior. Those checks ask whether the shared view still tells the truth about each project.

A combined report also has to say what did not happen. [A durable report preserves several kinds of absence](https://www.linkedin.com/pulse/durable-report-preserves-several-kinds-absence-steiner-cissp-lpvbc/) looks at how an empty export can describe very different runs, including a project that was skipped.

**For a closer technical look**

- The workspace example is illustrative. PR #460 records the planning behavior; #462 covers execution; #478 covers reporting and the stated policy gap.
- All three linked reviews merged into feat/workspace-mode-phase0-path-space. Their merge status does not establish a default-branch release.
- The policy limitation is scoped to the #478 revision, 2325011b415c4b01890f5de92a160d88cf545e0c; this article does not infer the status of later wiring.

## What I take from it

Make scope inspectable, preserve project identity, and verify that a displayed policy reaches execution before treating it as enforced.

## Code and further reading

- [ASH #460: workspace planning, refusals, and recorded CLI checks](https://github.com/awslabs/automated-security-helper/pull/460)

    Planning head: 85e210281e256a853501b8a1d751c963f245efd3.

    **Explore this change**

    Selected changes

    - [parse and discover .code-workspace definitions](https://github.com/awslabs/automated-security-helper/commit/0f29b4a7a153ff241b035db77c71eda4c237c9b1)
    - [resolve a workspace into a validated execution plan](https://github.com/awslabs/automated-security-helper/commit/86cdb942931017cdbdecef0ab568fac83979d705)
    - [add --workspace, --allow-missing-projects and --dry-run](https://github.com/awslabs/automated-security-helper/commit/37c20d902f5827eea0f38de69e34e9294634c654)

    Inside the implementation

    - [resolver.py](https://github.com/awslabs/automated-security-helper/blob/85e210281e256a853501b8a1d751c963f245efd3/automated_security_helper%2Fworkspace%2Fresolver.py)
    - [plan.py](https://github.com/awslabs/automated-security-helper/blob/85e210281e256a853501b8a1d751c963f245efd3/automated_security_helper%2Fworkspace%2Fplan.py)
    - [workspace\_file.py](https://github.com/awslabs/automated-security-helper/blob/85e210281e256a853501b8a1d751c963f245efd3/automated_security_helper%2Fworkspace%2Fworkspace_file.py)

    [See all changes on GitHub](https://github.com/awslabs/automated-security-helper/pull/460/files)
- [ASH #462: per-project execution](https://github.com/awslabs/automated-security-helper/pull/462)

    **Explore this change**

    Selected changes

    - [merge per-project results with one SARIF run per project](https://github.com/awslabs/automated-security-helper/commit/400bbf530eb4473d937486d470fe4a9fe8ec12e4)
    - [scope one execution per project](https://github.com/awslabs/automated-security-helper/commit/1b091ec8935007e3c7950e1608d9d223316f50d7)
    - [make the attribution gate able to fail on misattribution](https://github.com/awslabs/automated-security-helper/commit/9b33f54fbd412009a07c44b3f75a0415687cbeb5)

    Inside the implementation

    - [execution.py](https://github.com/awslabs/automated-security-helper/blob/2d442a077aad6ee363d63e6337560a28f016f7ba/automated_security_helper%2Fworkspace%2Fexecution.py)
    - [aggregation.py](https://github.com/awslabs/automated-security-helper/blob/2d442a077aad6ee363d63e6337560a28f016f7ba/automated_security_helper%2Fworkspace%2Faggregation.py)
    - [test\_project\_isolation.py](https://github.com/awslabs/automated-security-helper/blob/2d442a077aad6ee363d63e6337560a28f016f7ba/tests%2Funit%2Fworkspace%2Ftest_project_isolation.py)

    [See all changes on GitHub](https://github.com/awslabs/automated-security-helper/pull/462/files)
- [ASH #478: reporting and explicitly unfinished policy wiring](https://github.com/awslabs/automated-security-helper/pull/478)

    Feature-branch implementation, including the three inert policy fields documented in the review.

    **Explore this change**

    Selected changes

    - [carry the project through every reporter in a workspace scan (phase 2b) (#465)](https://github.com/awslabs/automated-security-helper/commit/2325011b415c4b01890f5de92a160d88cf545e0c)

    Inside the implementation

    - [reporting.py](https://github.com/awslabs/automated-security-helper/blob/2325011b415c4b01890f5de92a160d88cf545e0c/automated_security_helper%2Fworkspace%2Freporting.py)
    - [policy.py](https://github.com/awslabs/automated-security-helper/blob/2325011b415c4b01890f5de92a160d88cf545e0c/automated_security_helper%2Fworkspace%2Fpolicy.py)
    - [execution.py](https://github.com/awslabs/automated-security-helper/blob/2325011b415c4b01890f5de92a160d88cf545e0c/automated_security_helper%2Fworkspace%2Fexecution.py)

    [See all changes on GitHub](https://github.com/awslabs/automated-security-helper/pull/478/files)

Covers work from August 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- On DEV from Dec 15
- [Hashnode](https://mh0pe.hashnode.dev/workspace-security)
- In editorial review at HackerNoon
- On daily.dev from Dec 15

- [Project ownership](https://mh0pe.github.io/blog/?tag=Project%20ownership#topic-security)
- [Workspace orchestration](https://mh0pe.github.io/blog/?tag=Workspace%20orchestration#topic-security)
- [Reporting](https://mh0pe.github.io/blog/?tag=Reporting#topic-security)

[The full Automated Security Helper project story](https://mh0pe.github.io/work/automated-security-helper/)

## Read next.

Security

### [What does “zero findings” actually mean?](https://mh0pe.github.io/blog/zero-findings/)

Both scans report zero. One is ready for review within its stated scope. The other needs a closer look.
