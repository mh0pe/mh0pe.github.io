---
title: "Nix scanner environments in ASH"
description: "A recorded ASH comparison shows why pinned executables improve coverage, and why they still do not freeze every input to a scan."
url: https://mh0pe.github.io/blog/reproducible-security-checks/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# Four missing scanners became one. What did Nix change?

**One fixed input, one moving input** Two runs can use the very same pinned scanner. Refresh its vulnerability database between runs and the result may change.

A recorded ASH comparison shows why pinned executables improve coverage, and why they still do not freeze every input to a scan.

[ASH #508: measured comparison, implementation decisions, and verification limits](https://github.com/awslabs/automated-security-helper/pull/508)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

Automated Security Helper Security

**In this article**

Known tools, independent inputs

At a glance

Use a same-host comparison to separate tool availability, Python environment conflicts, and a live vulnerability database.

On one recorded fixture, ASH local mode reported four scanners as MISSING: cdk-nag, cfn-nag, grype, and syft. Running the same tree on the same host with Nix mode reduced that list to cdk-nag. That comparison is the concrete result in my Nix contribution. It shows three checks becoming available; it does not by itself show that the code became safer.

I added --mode nix to supply a pinned scanner environment before ASH performs its ordinary local scan. The September 2026 contribution made the toolchain an explicit input. Getting that environment to work also exposed two dependencies a list of executable versions would miss: Python's import path and Grype's vulnerability database.

## Change the environment while keeping the scan comparable.

The useful comparison holds the host and source tree fixed while changing how the tools arrive. Local mode depends on the environment already present. Nix mode enters nix develop with flake inputs locked by hash, then re-executes ASH as a local scan. The outer mode supplies executables; it does not introduce another scanning engine.

The indexed ring is the fixed tool environment. The three bars above it are separate inputs, read from top to bottom.

**Give the tools a fixed reference.**

A pinned environment makes the executable tools an explicit part of the scan.

**Diagram key**

**Indexed ring: Pinned tools**
The executable tools have a known environment.

**Top / middle / bottom bars: Code / rules / external data**
The things those tools inspect or use.

- [ASH #508: measured comparison, implementation decisions, and verification limits](https://github.com/awslabs/automated-security-helper/pull/508)

**Same host and fixture, as recorded in the review** Recorded output

| Execution mode | Scanners reported MISSING | What changed |
| --- | --- | --- |
| \--mode local | cdk-nag, cfn-nag, grype, syft | Four unavailable scanners |
| \--mode nix | cdk-nag | cfn-nag, grype, and syft became available |

Historical comparison from ASH PR #508. This table concerns scanner participation, not finding counts or scan speed.

- [ASH #508: measured comparison, implementation decisions, and verification limits](https://github.com/awslabs/automated-security-helper/pull/508)

The invocation forwards the caller's arguments and rewrites only --mode. That keeps source selection, scanner options, and other flags from disappearing during reconstruction. Unlike a container, the development shell does not remap the filesystem, so there is no need to translate the caller's paths into a second directory layout.

**The inner scan receives the forwarded argument list** Source excerpt

```python
def build_nix_command(
    flake_ref: str,
    inner_args: List[str],
    nix_executable: str,
) -> List[str]:
    """Assemble the `nix develop ... --command ash ...` invocation."""
    return [
        nix_executable,
        "--extra-experimental-features",
        _EXPERIMENTAL_FEATURES,
        "develop",
        flake_ref,
        "--command",
        "ash",
        *inner_args,
    ]
```

The command builder from the pinned runner. Its caller supplies inner\_args after rewrite\_mode\_args replaces the mode with local. \_EXPERIMENTAL\_FEATURES is defined as "nix-command flakes"; imports and the caller are omitted.

- [Pinned Nix re-execution implementation](https://github.com/awslabs/automated-security-helper/blob/f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e/automated_security_helper/interactions/run_ash_nix.py)

The remaining cdk-nag gap explains the limit of the comparison. That scanner launches Python from ASH's own environment. Supplying external commands on PATH does not replace that environment. The recorded run had nine of ten scanners participating, and its CI assertion deliberately separated cdk-nag from the tools this mode actually supplies.

[Two inputs an offline run can verify](https://www.linkedin.com/pulse/two-inputs-offline-run-can-verify-madison-hope-steiner-cissp-bjzkc/) follows the same idea into offline scans, where the image and the installed tools were prepared before the run began.

## A pinned binary can still have the wrong surroundings.

The shell initially introduced a Python conflict. Nix's setup hooks assembled a PYTHONPATH containing scanner dependencies, including a pydantic extension built for Python 3.14. ASH used another interpreter. Inheriting that path made its import fail before scanning began. The fix was to unset PYTHONPATH for the inner ASH process; the Nix-wrapped scanner executables already carry their own import paths.

The three input bars spread apart while the indexed ring remains fixed. Fixing the tools does not fix these inputs.

**Different inputs. Different boundaries.**

Code, rules and external data remain separate from the pinned tool environment.

**Tools pinned in both runs** ** External database age differs**

Imagine two runs using the same pinned tools, one with a newer database and one with an older database. The environment is known; the scan result is not known in advance.

**Diagram key**

**Top bar: Code**
The software being checked.

**Middle bar: Rules**
The checks applied to it.

**Bottom bar: External data**
Information supplied from outside the tool environment.

- [ASH #508: measured comparison, implementation decisions, and verification limits](https://github.com/awslabs/automated-security-helper/pull/508)

Grype revealed a different missing input. Its executable was present, but the vulnerability database was absent. Its error identified that gap directly. The offline setting that prevents scanners from fetching replacement tools also prevents this database download. I made the shell seed Grype's database on first entry and report that action.

**An executable was present, but its data was not** Recorded output

```
failed to load vulnerability db: database does not exist
```

Grype error recorded in the contribution. The distinction is ERROR versus MISSING: obtaining the executable was only one dependency.

- [ASH #508: measured comparison, implementation decisions, and verification limits](https://github.com/awslabs/automated-security-helper/pull/508)

That database remains live data. Pinning the flake does not freeze the vulnerability information Grype reads later. A changed finding set can come from the source, rules, database, or toolchain, and a reproducibility claim should identify which of those inputs it actually controls. If Nix itself is absent, the requested mode refuses with an actionable message rather than silently reverting to the host environment.

The adapter boundary has its own version of this question, which I explored in [A scanner adapter carries a contract across tools](https://www.linkedin.com/pulse/scanner-adapter-carries-contract-across-tools-steiner-cissp-edsbc/): a scanner's name says an integration exists, not that its tool can be reached.

- [Pinned scanner development shell](https://github.com/awslabs/automated-security-helper/blob/f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e/flake.nix)

## Report what was exercised, then use the comparison carefully.

The flake defines Linux and macOS outputs for x86-64 and ARM, but the reported local nix flake check ran on x86\_64-linux. The other three outputs were pinned and assigned to the CI matrix, not locally verified in that record. The review also says that a Nix-versus-container comparison of finding sets was not run. Those limits keep the measured result from expanding into an unsupported cross-platform equivalence claim.

The input bars move independently around the fixed ring. A known tool environment is not a promise of identical results.

**Be precise about what is fixed.**

Pinning tools does not pin every changing input or guarantee identical results.

**Diagram key**

**Indexed ring: What is fixed**
The pinned executable tools.

**Three separate bars: What can change**
Code, rules and external data.

- [ASH #508: measured comparison, implementation decisions, and verification limits](https://github.com/awslabs/automated-security-helper/pull/508)

For an adopter, the useful first experiment is to keep one source revision and scanner selection fixed, run both environments, and compare participation before comparing findings. Save the tool versions and database state alongside each report. If a scanner appears in one run but not the other, a lower finding count is not yet a meaningful improvement.

An explicit environment earns its maintenance cost by making these failures distinguishable. The four-to-one result identifies which missing tools the flake supplied. The Python failure points to an import-path interaction; the Grype failure points to data outside the lock. Each observation leaves an answerable question for the next person comparing two runs.

Reuse raises the same discussion. [A content cache is a chain of evidence](https://www.linkedin.com/pulse/content-cache-chain-evidence-madison-hope-steiner-cissp-uhsxf/) looks at what a consumer needs to know before trusting a cached result.

**For a closer technical look**

- The same-host comparison is reported in PR #508 at f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e. It was not rerun for this article.
- The recorded end-to-end scan had nine of ten scanners participating. cdk-nag remained an ASH Python-environment concern.
- Only x86\_64-linux had a locally reported flake check. The review does not claim a completed Nix-versus-container finding comparison.

## What I take from it

Compare scanner participation before findings, and record the toolchain and changing database inputs separately.

## Code and further reading

- [ASH #508: measured comparison, implementation decisions, and verification limits](https://github.com/awslabs/automated-security-helper/pull/508)
- [Pinned Nix re-execution implementation](https://github.com/awslabs/automated-security-helper/blob/f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e/automated_security_helper/interactions/run_ash_nix.py)
- [Pinned scanner development shell](https://github.com/awslabs/automated-security-helper/blob/f42dd57bffc967f3d44e50ab09e20c9f0fc2a87e/flake.nix)

Covers work from September 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- On DEV from Dec 13
- [Hashnode](https://mh0pe.hashnode.dev/reproducible-security-checks)
- In editorial review at HackerNoon
- On daily.dev from Dec 13

- [Reproducibility](https://mh0pe.github.io/blog/?tag=Reproducibility#topic-security)
- [Toolchains](https://mh0pe.github.io/blog/?tag=Toolchains#topic-security)
- [Operational clarity](https://mh0pe.github.io/blog/?tag=Operational%20clarity#topic-security)

[The Automated Security Helper project story](https://mh0pe.github.io/work/automated-security-helper/)

## Read next.

Security

### [What does “zero findings” actually mean?](https://mh0pe.github.io/blog/zero-findings/)

Both scans report zero. One is ready for review within its stated scope. The other needs a closer look.
