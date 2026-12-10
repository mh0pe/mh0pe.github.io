---
title: "Verifying Yarn PnP inputs in Bazel"
description: "An experimental importer consumes a checked-in PnP fixture, binds its files to an integrity manifest, and exposes exactly which validation remains incomplete."
url: https://mh0pe.github.io/blog/integrity-bound-yarn-pnp-for-bazel/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# Make Bazel verify the Yarn state it will load

**Same bytes, different mode** A file can have the expected contents and still be the wrong input. Here only the executable bit changes: the second specimen no longer matches and must not load.

An experimental importer consumes a checked-in PnP fixture, binds its files to an integrity manifest, and exposes exactly which validation remains incomplete.

[rules\_js #2957: closed experimental proposal and qualified validation record](https://github.com/aspect-build/rules_js/pull/2957)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

rules\_js and Yarn Plug'n'Play Infrastructure

**In this article**

Verify inputs before loading

At a glance

Follow a real BUILD target and dependency-using program through the boundary between Yarn's resolution decisions and Bazel's execution inputs.

The fixture's program pads '7' into '007', checks that 7 is odd, and loads React plus react-dom. Its BUILD file never asks Yarn to install those packages. The test target uses the project's checked-in Plug'n'Play resolver and cache, with verification before that resolver loads.

I built this experimental zero-install importer for rules\_js to consume the dependency state a project already owns. The upstream pull request closed without merging, and the implementation remains in my fork. Its fixture shows how the import works; the validation record also identifies the final Bazel run that still needs to complete.

## Use the dependency state Yarn already produced.

Yarn Plug'n'Play resolves dependency requests without constructing a conventional linked node\_modules tree. This fixture was generated with Yarn 4.18.0 and commits yarn.lock, .pnp.data.json, .pnp.cjs, .yarnrc.yml, package archives, and unplugged files. The importer receives labels for those files plus an integrity manifest. It does not run Yarn to make a second installation.

Five numbered rings surround a file specimen. Each number identifies a different property to check: a filename alone cannot establish identity.

**Relationships meet exact inputs.**

The dependency map and the files it describes approach the same verification boundary.

**Diagram key**

**Ring 1: Content**
The file's actual contents.

**Ring 2: Type**
What kind of file entry it is.

**Ring 3: Mode**
The file's permissions.

**Ring 4: Path**
Its canonical location.

**Ring 5: Membership**
Which files belong in the input.

- [rules\_js #2957: closed experimental proposal and qualified validation record](https://github.com/aspect-build/rules_js/pull/2957)

Repository analysis checks the relationship between the lockfile and the PnP graph, including dependency edges, aliases, virtual packages, and their physical locations. Files can each parse correctly while disagreeing about what a dependency request should resolve to. That is why the graph comparison precedes execution rather than relying on a later module-not-found error.

The generated @pnp definitions expose the two targets shown below. One runs the fixture program; the other verifies the imported inputs. The program exercises cached packages and an intentionally unplugged left-pad package, so the example covers both kinds of content Yarn can ask the resolver to load.

**The fixture's two Bazel targets** Source excerpt

```starlark
load("@pnp//:defs.bzl", "pnp_js_test", "pnp_verify_test")

pnp_js_test(
    name = "main_test",
    entry_point = "main.js",
)

pnp_verify_test(
    name = "verify_cache_test",
)
```

Excerpts from the committed BUILD.bazel. Cache and unplugged filegroup declarations are omitted here.

- [Actual PnP test and verification targets](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/BUILD.bazel)

**The program actually requests dependencies** Source excerpt

```javascript
const leftPad = require('left-pad')
const isOdd = require('is-odd')
const React = require('react')
const ReactDom = require('react-dom')
const assert = require('node:assert')
assert.strictEqual(leftPad('7', 3, '0'), '007')
assert.strictEqual(isOdd(7), true)
assert.strictEqual(React.version, '19.2.4')
assert.strictEqual(typeof ReactDom.createPortal, 'function')
console.log('pnp-zero-install-ok')
```

The committed main.js fixture exercises cached dependencies, an unplugged package, and React's peer-related package graph.

- [Dependency-using fixture program](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/main.js)

- [Yarn 4 fixture inputs, scope, and update procedure](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/README.md)

## Verify files before handing control to the resolver.

The integrity manifest binds the resolver, graph, configuration, lockfile, archives, and referenced unplugged files. Each record includes SHA-512, regular-file type, and executable mode. A filename alone does not establish that the expected content is present, and content alone does not describe whether the file is executable.

The numbered rings spread into a cutaway around the same file specimen, so each check can be inspected before loading.

**Identity is more than a filename.**

Content, type, mode, canonical path and membership all belong in the check.

**Diagram key**

**Ring 1: Content**
The file's actual contents.

**Ring 2: Type**
What kind of file entry it is.

**Ring 3: Mode**
The file's permissions.

**Ring 4: Path**
Its canonical location.

**Ring 5: Membership**
Which files belong in the input.

- [rules\_js #2957: closed experimental proposal and qualified validation record](https://github.com/aspect-build/rules_js/pull/2957)

**The resolver's actual integrity record** Source excerpt

```json
{
  "version": 1,
  "files": {
    ".pnp.cjs": {
      "executable": true,
      "sha512": "9f4f53a0cc4c058a1b71995aa44b0b75f7d7ff98b79830a94bf87404aec2c27c3fbdeee5e344fd1849f77e75dd74fdedd66b10dffc4b7b3e7215b4462f8ec76b",
      "type": "file"
    }
  }
}
```

The .pnp.cjs entry from the fixture's version 1 integrity manifest, with all other file records omitted. The complete SHA-512 value binds the resolver's contents; executable mode and regular-file type are separate recorded properties.

- [Fixture integrity manifest with types, modes, and hashes](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/.pnp.integrity.json)

Runtime verification checks those records and the expected tree membership before .pnp.cjs is loaded. It also compares archive checksums with the lockfile where checksums exist. Packages without a lockfile checksum remain covered by the explicit integrity manifest. This gives the build a declared set of inputs and a place to reject accidental changes before executing the imported resolver.

Updating dependencies therefore changes more than package.json. The documented workflow runs Yarn on the developer's machine, regenerates the integrity manifest, and commits the resulting state together. The manifest is a consistency check against reviewed inputs; it does not establish that a dependency is trustworthy merely because someone supplied matching hashes.

I made a similar argument about ASH's caches in [A content cache is a chain of evidence](https://www.linkedin.com/pulse/content-cache-chain-evidence-madison-hope-steiner-cissp-uhsxf/): a reusable entry needs its identity and the policy that allowed it, not only its contents.

- [Yarn 4 fixture inputs, scope, and update procedure](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/README.md)

## Keep the experimental support and its evidence specific.

The review distinguishes versions and execution modes. Yarn 4.18.0 with lockfile metadata v10 is the runtime fixture. Yarn 3.8.7 with metadata v6 has import and verification coverage; the review does not claim its runtime works under Bazel. Lockfile v8 has parser coverage. The wrappers target CommonJS PnP and do not provide an ESM loader or emulate the linked node\_modules layout expected by other rules.

The rings align before loading. The matching card connects from the upper left; the changed card stays behind the thick barrier at the right.

**Match before loading.**

An illustrative matching input passes; a changed input remains outside. The article links the actual implementation and its limits.

**Same filename and bytes** ** Different file mode**

Two illustrated inputs can look identical. A different mode or unlisted member is enough to stop loading. This example does not extend the experiment beyond its supported scope.

**Diagram key**

**Upper-left card and connector: Matching input**
The illustration shows an input that meets all five checks.

**Five aligned rings: Verification boundary**
Content, type, mode, path and membership must match.

**Lower-right card and barrier: Changed input**
The illustration keeps the changed input outside.

- [Pinned public importer implementation in the fork](https://github.com/mh0pe/rules_js/tree/40014c26323f0280b5f95ce48609b7bf7186f409/npm/private/pnp)

The final reconstructed tree has recorded direct verifier checks, byte-identical manifest regeneration, and Yarn's own immutable-cache checks. An earlier focused Bazel run passed, but it predates later changes. The final full Yarn 4 Bazel run stalled without progress and was stopped. Reporting those as one green test result would erase the remaining uncertainty precisely where an adopter needs it.

**The review separates completed checks from the unfinished gate** Recorded output

| Evidence | Recorded result | Scope |
| --- | --- | --- |
| Final direct verifier suite | 14 of 14 tests passed | Verifier behavior on the final reconstructed tree |
| Yarn 4 fixture via yarn node | pnp-zero-install-ok | Yarn runtime, not the final Bazel invocation |
| Earlier focused Bazel run | 13 of 13 tests passed | Predates later hardening changes |
| Final full Yarn 4 Bazel gate | Stopped after no progress; exit 143 | Not claimed passing |

Results reported in PR #2957, separated by execution mode and revision.

- [rules\_js #2957: closed experimental proposal and qualified validation record](https://github.com/aspect-build/rules_js/pull/2957)

Before using the importer for a real build, reproduce the small fixture at a pinned revision, then exercise the dependency patterns your targets need. Verify that a deliberately changed local input is refused before the resolver runs. The next required proof is a completed Bazel run on the final implementation and target environment, not another restatement that all the inputs are pinned.

**For a closer technical look**

- The contribution is experimental and unmerged upstream. All fixture links use fork commit 40014c26323f0280b5f95ce48609b7bf7186f409.
- The final full Yarn 4 Bazel gate is explicitly not claimed passing. Earlier Bazel evidence and final direct verification are different records.
- CommonJS PnP is the documented boundary. Yarn 3 runtime, ESM loaders, and consumers requiring linked node\_modules are not established by this example.

## What I take from it

Verify the relationship between the graph, resolver, and exact files, then report runtime evidence at the revision and execution mode actually tested.

## Code and further reading

- [rules\_js #2957: closed experimental proposal and qualified validation record](https://github.com/aspect-build/rules_js/pull/2957)
- [Pinned public importer implementation in the fork](https://github.com/mh0pe/rules_js/tree/40014c26323f0280b5f95ce48609b7bf7186f409/npm/private/pnp)
- [Yarn 4 fixture inputs, scope, and update procedure](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/README.md)
- [Actual PnP test and verification targets](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/BUILD.bazel)
- [Dependency-using fixture program](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/main.js)
- [Fixture integrity manifest with types, modes, and hashes](https://github.com/mh0pe/rules_js/blob/40014c26323f0280b5f95ce48609b7bf7186f409/e2e/pnp_zero_install/.pnp.integrity.json)

Covers work from August 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- On DEV from Dec 10
- [Hashnode](https://mh0pe.hashnode.dev/integrity-bound-yarn-pnp-for-bazel)
- In editorial review at HackerNoon
- On daily.dev from Dec 10

- [Build systems](https://mh0pe.github.io/blog/?tag=Build%20systems#topic-infrastructure)
- [Supply-chain integrity](https://mh0pe.github.io/blog/?tag=Supply-chain%20integrity#topic-infrastructure)
- [Reproducibility](https://mh0pe.github.io/blog/?tag=Reproducibility#topic-infrastructure)

[What the Yarn importer makes possible in my rules\_js fork](https://mh0pe.github.io/capabilities/#capability-rules-js-pnp)

## Read next.

Security

### [Four missing scanners became one. What did Nix change?](https://mh0pe.github.io/blog/reproducible-security-checks/)

A recorded ASH comparison shows why pinned executables improve coverage, and why they still do not freeze every input to a scan.
