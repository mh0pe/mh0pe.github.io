---
title: "Checking AWS CDK documentation examples"
description: "A one-word Jest configuration error led to a build check for package paths inside copyable documentation examples."
url: https://mh0pe.github.io/blog/cloud-runtime/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# The CDK example named a module that never existed

**An example must name an exported path.** The CDK documentation named jest-cleanup; the package exported jest-autoclean. The fix corrects that path and checks documented imports against the package's exports.

A one-word Jest configuration error led to a build check for package paths inside copyable documentation examples.

[AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

AWS CDK and jsii Developer tools

**In this article**

A documented import, corrected and checked

At a glance

Follow the wrong cleanup path, its correction, and the checker that caught it, including the controls that keep the checker from passing over nothing.

The CDK documentation offered two ways to configure Jest cleanup. The command-line example named aws-cdk-lib/testhelpers/jest-autoclean. The configuration-file example named jest-cleanup. Only the first module existed. A reader copying the second example reached an export-resolution error while trying to fix a separate temporary-directory problem.

My change corrected that string and added a build check for documented package subpaths. The interesting part is why the existing checks missed it: the bad path was a plain string inside a configuration object. Compiling TypeScript imports did not establish that this copyable example named a module the package actually exported.

## Start with the example a reader could actually copy.

The faulty snippet appeared in the documentation for CloudAssembly.cleanupTemporaryDirectories. An App without an outdir creates a temporary assembly directory and registers cleanup for process exit. The review explains why the Jest case needed explicit cleanup: the expected Node exit event was not fired in that environment. A green test run could therefore leave directories behind.

Failure, in the upper left, compares the documented helper path with the package error it produces. The remaining windows show the correction, a check and related work.

**The documented path fails to resolve.**

The example named aws-cdk-lib/testhelpers/jest-cleanup. The package did not export it, producing ERR\_PACKAGE\_PATH\_NOT\_EXPORTED.

**Diagram key**

**Left sheet in Failure: jest-cleanup**
The documented aws-cdk-lib/testhelpers/jest-cleanup path was not exported.

**Right sheet in Failure: ERR_PACKAGE_PATH_NOT_EXPORTED**
The package resolver rejects that path before Jest setup can use it.

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

**The original incorrect configuration** Source excerpt

```javascript
module.exports = {
  setupFilesAfterEnv: ['aws-cdk-lib/testhelpers/jest-cleanup'],
};
```

The documented string before the correction, with an unrelated placeholder comment omitted. Do not copy this version into a configuration.

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

In the investigation recorded with the change, a suite of roughly 2,300 tests left 862 directories and about 7,000 inodes. The distinction between bytes and inodes made the symptom confusing: available disk space did not establish that the filesystem could create another file. The documented cleanup configuration was supposed to give the reader a way out.

Instead, aws-cdk-lib's exports map rejected the copied subpath. The error is more specific than a vague failed import: it identifies a package name the documentation promises but the package does not expose. That is a relationship a build can check without needing to reproduce the entire temporary-directory investigation.

**The recorded module-resolution failure** Recorded output

```
Error [ERR_PACKAGE_PATH_NOT_EXPORTED]: Package subpath './testhelpers/jest-cleanup'
is not defined by "exports" in .../node_modules/aws-cdk-lib/package.json
```

Error reproduced in the contribution's investigation. The abbreviated installation path is retained from the source record.

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

I asked the broader question on LinkedIn: [how should infrastructure review tools explain a deliberately expressive template construct](https://www.linkedin.com/feed/update/urn:li:activity:7503954288172253184/)?

## Correct the name instead of making the typo permanent.

The fix changes jest-cleanup to jest-autoclean, matching the already-correct command-line example. Adding a new export alias would also make the bad string resolve, but it would turn a documentation mistake into a public package name to maintain. The investigation found no working historical use of that name to preserve.

Correction, in the upper right, replaces the wrong helper name with the exported path.

**Correct the copied configuration.**

The documented setup path changes to aws-cdk-lib/testhelpers/jest-autoclean, the helper the package actually exports.

**Diagram key**

**Left card in Correction: jest-cleanup**
The old documentation named this nonexistent export.

**Right card in Correction: jest-autoclean**
The corrected setup path names the helper the package exports.

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

**The corrected configuration** Source excerpt

```javascript
module.exports = {
  setupFilesAfterEnv: ['aws-cdk-lib/testhelpers/jest-autoclean'],
};
```

The corrected module path in the contribution. The surrounding configuration is reduced to the relevant field.

- [Corrected cleanup example at the contribution revision](https://github.com/aws/aws-cdk/blob/1c596d4ea1db266929c9e275991f3d59d59c7c53/packages/aws-cdk-lib/cx-api/lib/legacy-moved.ts)

That makes the correction small and the intended behavior clear. Both documentation paths now direct Jest to the cleanup helper that ships. The separate require.resolve checks in the review confirm the premise: the old string throws ERR\_PACKAGE\_PATH\_NOT\_EXPORTED, while the corrected string resolves to testhelpers/jest-autoclean.js.

## Check the package paths inside fenced examples.

The new script scans fenced examples in Markdown and documentation comments for aws-cdk-lib subpaths, then compares them with the package's exports map. That catches an import as well as a string embedded in a configuration object. It runs in cdk-build.post alongside the existing check that exported files exist.

Check, in the lower left, places the corrected example beside the package's exported path. Both name testhelpers/jest-autoclean.

**Check the example against the package.**

The added check resolves documented package paths against package exports. It catches this class of path mismatch without claiming to test every example's behavior.

**Documented package path** ** Checked package export**

The corrected Jest configuration names aws-cdk-lib/testhelpers/jest-autoclean. A separate preview can still leave a CloudFormation collection unresolved. Neither check is a deployment.

**Diagram key**

**Left sheet in Check: Docs example**
The documented setup path is an input to the added check.

**Right sheet in Check: Package exports**
The check verifies that the documented path resolves through the package's exports.

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

The scope is deliberate. Searching every aws-cdk-lib string also finds repository paths, file references, and jsii type names that are not package imports. The review records 17 false positives from that broader approach. Restricting the search to fenced examples focuses the check on content a reader is likely to copy and execute.

The recorded before-and-after output demonstrates the useful failure. Before the correction, the checker names the bad string and its documentation line. Afterward, it reports that the 803 discovered specifiers resolve. That number describes the examples present in the contribution, rather than a permanent coverage target.

**The checker before correcting the example** Recorded output

```text
$ ts-node ./scripts/verify-doc-examples-resolve.ts
Found 1 documentation example(s) naming a module that is not exported:

  cx-api/lib/legacy-moved.ts:192 -> aws-cdk-lib/testhelpers/jest-cleanup

Either correct the specifier, or add the subpath to the "exports" map in package.json.
```

Recorded output from PR #38675, run from packages/aws-cdk-lib. The reported exit status was 1.

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

**The same checker after the correction** Recorded output

```text
$ ts-node ./scripts/verify-doc-examples-resolve.ts
All 803 documentation example specifier(s) resolve to an exported subpath.
```

Recorded output after the one-word correction. The reported exit status was 0.

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

Two controls keep that successful count meaningful. A bogus path inserted into another source comment and into another Markdown file must be reported, so the check is not special-cased to this typo. If the pattern is broken so that no specifiers are found, the script must fail instead of congratulating itself on an empty search. Those controls test whether the checker can still see the thing it claims to verify.

- [The documentation-subpath checker implementation](https://github.com/aws/aws-cdk/blob/1c596d4ea1db266929c9e275991f3d59d59c7c53/packages/aws-cdk-lib/scripts/verify-doc-examples-resolve.ts)

## Keep related platform improvements tied to their own behavior.

My other CDK and jsii contributions address different points in a developer's workflow. Fn::ForEach diff output makes loop changes inspectable while keeping unresolved collections dynamic. QuickSight hotswap uses the shared Cloud Control handler for development updates. The jsii changes cover promise cleanup, type-resolution caching, member lookup, and bundle packaging. None of those is validation of this documentation fix; each has its own behavior to preserve.

Related work, in the lower right, names separate jsii changes. These are context for the article, not stages of the CDK import fix.

**Keep related runtime changes in context.**

The jsii changes cover promise cleanup, type and member lookup, and bundle configuration. Each has its own review, separate from the CDK documentation fix.

**Diagram key**

**Four inner boxes in Related work: Promises / types / members / bundle**
The jsii mechanisms covered by the separately linked reviews.

**Outer frame in Related work: Related runtime changes**
Each change has its own implementation and evidence.

- [Related work: jsii resolved-promise cleanup](https://github.com/aws/jsii/pull/5054)
- [Related work: jsii type-resolution cache](https://github.com/aws/jsii/pull/5055)
- [Related work: jsii member lookup](https://github.com/aws/jsii/pull/5056)
- [Related work: jsii runtime bundle refinement](https://github.com/aws/jsii/pull/5057)

The reusable step from the cleanup case is smaller. Find a copyable example that names a real interface, identify the authoritative description of that interface, and check the relationship in the build. Then make one example wrong and make the search find nothing. A documentation check becomes useful when both failures are visible before a reader encounters them.

The jsii fixes prompted two short notes: [some fixes are small in code and large in the ownership rule they clarify](https://www.linkedin.com/feed/update/urn:li:activity:7498461774455791616/), and [a performance optimization earns trust when users do not have to learn new behavior](https://www.linkedin.com/feed/update/urn:li:activity:7500673919973191680/).

- [Related work: Fn::ForEach change previews](https://github.com/aws/aws-cdk-cli/pull/1063)
- [Related work: QuickSight development hotswap](https://github.com/aws/aws-cdk-cli/pull/1457)
- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)

**For a closer technical look**

- The correction and checker merged in AWS CDK PR #38675. The source is pinned to 1c596d4ea1db266929c9e275991f3d59d59c7c53.
- The temporary-directory counts and checker output are historical observations recorded in that contribution. No CDK or Jest run is claimed for this walkthrough.
- The checker verifies exported package subpaths in fenced examples. It does not execute every example or validate every statement in the documentation.

## What I take from it

Treat a copyable package path as a testable interface claim, and verify that the checker detects both a wrong example and an empty search.

## Code and further reading

- [AWS CDK #38675: original failure, correction, and checker verification](https://github.com/aws/aws-cdk/pull/38675)
- [Corrected cleanup example at the contribution revision](https://github.com/aws/aws-cdk/blob/1c596d4ea1db266929c9e275991f3d59d59c7c53/packages/aws-cdk-lib/cx-api/lib/legacy-moved.ts)
- [The documentation-subpath checker implementation](https://github.com/aws/aws-cdk/blob/1c596d4ea1db266929c9e275991f3d59d59c7c53/packages/aws-cdk-lib/scripts/verify-doc-examples-resolve.ts)
- [Related work: Fn::ForEach change previews](https://github.com/aws/aws-cdk-cli/pull/1063)
- [Related work: QuickSight development hotswap](https://github.com/aws/aws-cdk-cli/pull/1457)
- [Related work: jsii resolved-promise cleanup](https://github.com/aws/jsii/pull/5054)
- [Related work: jsii type-resolution cache](https://github.com/aws/jsii/pull/5055)
- [Related work: jsii member lookup](https://github.com/aws/jsii/pull/5056)
- [Related work: jsii runtime bundle refinement](https://github.com/aws/jsii/pull/5057)

Covers work from March to August 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- [DEV](https://dev.to/mh0pe/aws-cdk-and-jsii-feedback-1k77)
- [Hashnode](https://mh0pe.hashnode.dev/cloud-runtime)
- In editorial review at HackerNoon
- [daily.dev](https://daily.dev/posts/wjkmnxnba)

- [Cloud development](https://mh0pe.github.io/blog/?tag=Cloud%20development#topic-developer-tools)
- [Executable documentation](https://mh0pe.github.io/blog/?tag=Executable%20documentation#topic-developer-tools)
- [Runtime contracts](https://mh0pe.github.io/blog/?tag=Runtime%20contracts#topic-developer-tools)

[What changed for developers using AWS CDK and jsii](https://mh0pe.github.io/capabilities/#capability-aws-cloud-runtime)

## Read next.

AI workflows

### [Inspect the document before extracting its images](https://mh0pe.github.io/blog/aws-labs-mcp/)

A document-tool example separates rendered pages from embedded assets, then makes selection and file creation explicit.
