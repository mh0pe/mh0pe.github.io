---
title: "ASH MCP configuration generation"
description: "Follow the original MCP input through Claude and OpenCode, then separate generation checks from evidence that a platform accepts the result."
url: https://mh0pe.github.io/blog/one-definition-many-agent-tools/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# One ASH definition, two different agent configurations

**One definition, fifteen wrappers** The fifteen wrappers represent the original integration scope. Shared guidance travels into different formats; each format still needs its own mapping and validation checks.

Follow the original MCP input through Claude and OpenCode, then separate generation checks from evidence that a platform accepts the result.

[ASH #331: original agent-integration contribution](https://github.com/awslabs/automated-security-helper/pull/331)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

Automated Security Helper AI workflows

**In this article**

One definition, fifteen integrations

At a glance

A concrete walkthrough of field mapping, omitted settings, and the different guarantees supplied by drift checks, schemas, and native validators.

ASH starts the same MCP server in Claude and OpenCode, but their configuration files express that launch differently. Claude keeps the executable and arguments in separate fields under mcpServers. OpenCode wants a command array under mcp, with a different environment key. Maintaining both files by hand would repeat the launch details while hiding the conversion rules.

I built an agent-integration transpiler to generate those native packages from shared source. The original contribution, PR #331 at commit 38cc755, described fifteen platforms and pinned ASH v3.4.0. Following that revision's Claude and OpenCode files shows where one definition can stay shared and where an adapter needs to make a choice.

## Start with the server launch, then inspect both outputs.

The shared mcp.json describes one server named ash. uvx obtains the pinned ASH package and runs ash mcp. FASTMCP\_LOG\_LEVEL belongs to the child process environment. The timeout and disabled fields are part of this input too, so a conversion needs to make their treatment visible. This file is only the launch portion of the integration; manifests, skill text, commands, and references live beside it.

One large diamond sits inside a ring of fifteen editions from the original integration scope. The diamonds represent shared guidance; individual settings still need format-specific mappings.

**Shared input, native formats.**

The original integration change targeted fifteen platforms. Each backend maps shared input into its own packaging and configuration.

**Diagram key**

**Large central diamond: Shared definition**
The guidance is written once.

**Fifteen surrounding shapes: Native editions**
Each tool receives its own packaging.

- [ASH #331: original agent-integration contribution](https://github.com/awslabs/automated-security-helper/pull/331)

**The original shared MCP input** Source excerpt

```json
{
  "mcpServers": {
    "ash": {
      "command": "uvx",
      "args": [
        "--from=git+https://github.com/awslabs/automated-security-helper@v3.4.0",
        "ash",
        "mcp"
      ],
      "env": { "FASTMCP_LOG_LEVEL": "ERROR" },
      "timeout": 120000,
      "disabled": false
    }
  }
}
```

Shared transpiler/\_base/mcp.json at the original PR revision. Whitespace is condensed; values are unchanged.

- [Shared MCP launch input at the original revision](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/_base/mcp.json)

Claude's backend selects the mcpServers format and writes .mcp.json. Its builder reads the shared JSON unchanged. The committed Claude output therefore contains the same server object, including timeout and disabled. The adapter still has work to do elsewhere in the package, but this particular file is an identity mapping.

Three wrappers open below the shared diamond. Their outlines differ. The common mark represents shared guidance, not a guarantee that every setting survives each conversion.

**Inspect what each adapter changes.**

Shared guidance can travel into different formats. Configuration settings still have explicit mappings and omissions, as the Claude and OpenCode example shows.

**Diagram key**

**Left, folded corner: Document**
Guidance packaged as a document.

**Middle, tabbed edge: Folder**
Guidance packaged as a folder.

**Right, rectangular outline: Plugin**
Guidance packaged as a plugin.

- [Original agent-integration source and installation guide](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/README.md)

**Why Claude receives the same JSON** Source excerpt

```python
MCP = MCPConfig(
    format="mcpServers",
    path=".mcp.json",
)

def mcp_mcpServers(m: Manifest, base_dir: Path) -> dict:
    return json.loads((base_dir / "mcp.json").read_text())
```

Two source excerpts: Claude's backend selection and its shared format builder. The generated plugins/claude/.mcp.json retains the input object above.

- [Claude backend and native validator invocation](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/backends/claude/__init__.py)
- [MCP format builders and exact field mapping](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/mcp_builders.py)
- [Committed Claude .mcp.json](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/plugins/claude/.mcp.json)

OpenCode's backend selects opencode\_embedded and writes opencode.json. The generated file moves the server under mcp, combines the executable and arguments, renames env to environment, and adds type: local. The actual builder makes those decisions in a small dictionary transformation rather than scattering them through a text template.

**The committed OpenCode output** Source excerpt

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ash": {
      "type": "local",
      "command": [
        "uvx",
        "--from=git+https://github.com/awslabs/automated-security-helper@v3.4.0",
        "ash",
        "mcp"
      ],
      "environment": { "FASTMCP_LOG_LEVEL": "ERROR" },
      "enabled": true
    }
  }
}
```

Committed plugins/opencode/opencode.json at the same revision as the shared input.

- [Committed OpenCode configuration](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/plugins/opencode/opencode.json)

**The field mapping in the builder** Source excerpt

```python
mcp = {
    server_name: {
        "type": "local",
        "command": [server_cfg["command"]] + server_cfg.get("args", []),
        "environment": server_cfg.get("env", {}),
        "enabled": True,
    }
    for server_name, server_cfg in base.items()
}
```

Excerpt from mcp\_opencode\_embedded(). The surrounding function reads mcpServers and returns the schema URL plus this mcp object.

- [MCP format builders and exact field mapping](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/mcp_builders.py)

Two settings deserve closer attention. The builder hardcodes enabled to true, which agrees with this input's disabled: false but does not implement a general inversion of disabled. It omits timeout. A syntactically valid OpenCode file therefore does not prove that every possible source setting was preserved. This is the adapter's documented boundary at the cited revision.

**Which settings survive this conversion?** Source summary

| Shared input | Claude | OpenCode |
| --- | --- | --- |
| command + args | Separate fields | One command array |
| env | env | environment |
| disabled: false | Preserved | enabled: true, hardcoded |
| timeout: 120000 | Preserved | Omitted by this builder |

Mapping derived from the two source builders. The last two rows limit claims about general semantic equivalence.

- [MCP format builders and exact field mapping](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/mcp_builders.py)

When this work merged, I asked on LinkedIn [how deterministic generation stays meaningful across 15 agent platforms](https://www.linkedin.com/feed/update/urn:li:activity:7501406186035027969/).

## Ask which question each check answers.

A generated file can be current and wrong. The drift check rebuilds into temporary directories and compares bytes with committed output. That catches a stale generated copy. Structural checks then parse files and check expected paths. Schema validation adds constraints from the target format. These checks address different failures, so a passing drift check cannot stand in for the others.

Each wrapper sits above its own dashed receiving box. Producing a file and checking it in the receiving tool are separate steps.

**Generation is not acceptance.**

Each generated form still needs a check against the tool that receives it.

**One shared definition** ** Three example wrappers**

The document, folder and plugin keep the same guidance inside. A receiving-tool check tests whether a wrapper is accepted; it does not make the integrations interchangeable.

**Diagram key**

**Document, folder and plugin: Generated form**
Three packages carrying the same guidance.

**Dashed box below each: Receiving tool**
Each package needs its own acceptance check.

- [ASH #331: original agent-integration contribution](https://github.com/awslabs/automated-security-helper/pull/331)

The implementation also has different strengths of native checks. Claude's smoke function invokes claude plugin validate when the CLI is available. OpenCode's function parses its configuration and probes opencode --version; external JSON Schema validation is separate. A version response proves that a CLI starts, not that it loaded this generated file. An absent CLI can be reported as skipped, which must stay visible in a validation summary.

**Validation evidence has a scope** Source summary

| Check | Establishes | Does not establish |
| --- | --- | --- |
| Rebuild and byte comparison | Committed output matches the generator | Target validity |
| JSON and schema checks | The encoded structural constraints hold | Runtime behavior or complete setting preservation |
| claude plugin validate | Native artifact validation, when actually run | A successful ASH scan |
| opencode --version | CLI availability | Acceptance of opencode.json |

The purpose and limits of each implemented check, as defined in the pinned source.

- [Rebuild and drift checking](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/orchestrator.py)
- [Structural, schema, and selected Pydantic output validation](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/validate.py)
- [Claude backend and native validator invocation](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/backends/claude/__init__.py)
- [OpenCode backend and version probe](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/backends/opencode/__init__.py)

The original model is narrower than a universal validated definition. Manifest is a frozen Python dataclass with explicit checks; the MCP input is loaded as a dictionary. Generated Pydantic models validate selected output families, including MCPB and Amazon Q. OpenCode uses a schema in that validation mapping. Each layer earns its own claim.

I wrote more about reviewing that output in [Making generated files useful to reviewers](https://www.linkedin.com/pulse/making-generated-files-useful-reviewers-madison-hope-steiner-cissp-gftgf/): each generated file is a view of a decision made somewhere else.

- [Manifest dataclass and backend contracts](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/core.py)

## Make the next shared change easy to inspect.

A useful maintenance exercise is to change FASTMCP\_LOG\_LEVEL in the shared file, regenerate, and inspect both outputs. Claude should change env; OpenCode should change environment. Then run the applicable structural, schema, and native checks, preserving passes, failures, and skips separately. That exercise tests a specific promise without assuming all platforms expose identical controls.

The validator regression test adds another practical distinction. It uses a fake artifact validator to ensure that an error about a missing input file is a hard failure, while a missing validator executable is a skip. Conflating those cases would turn a broken package into apparently successful validation. The portability benefit is that a maintainer can follow a change from shared source, through an explicit adapter, to evidence about the resulting package.

Portability also has a permission side. A tool's authority lives in the parameters each host passes to it, the subject of [Your agent's permissions live in the parameters](https://www.linkedin.com/pulse/your-agents-permissions-live-parameters-madison-hope-steiner-cissp-uitpc/).

- [Regression tests distinguishing validator failure from missing CLI](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/tests/test_invoke_validator_hard_fails.py)

**For a closer technical look**

- All displayed launch artifacts use PR #331's original v3.4.0 input at commit 38cc755ce571ee29ddd25054b605709cbd8b6f51.
- The original review described fifteen platforms. Backend directory counts also include generic artifacts and are not a current platform census.
- No platform CLI or scanner was executed to produce this walkthrough. Source-defined tests and historical artifacts are labeled accordingly.

## What I take from it

Trace a real setting through each adapter, document what is omitted, and keep drift, schema, native validation, and runtime behavior separate in the evidence.

## Code and further reading

- [ASH #331: original agent-integration contribution](https://github.com/awslabs/automated-security-helper/pull/331)
- [Original agent-integration source and installation guide](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/README.md)
- [Shared MCP launch input at the original revision](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/_base/mcp.json)
- [Committed Claude .mcp.json](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/plugins/claude/.mcp.json)
- [Committed OpenCode configuration](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/plugins/opencode/opencode.json)
- [MCP format builders and exact field mapping](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/mcp_builders.py)
- [Claude backend and native validator invocation](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/backends/claude/__init__.py)
- [OpenCode backend and version probe](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/backends/opencode/__init__.py)
- [Manifest dataclass and backend contracts](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/core.py)
- [Structural, schema, and selected Pydantic output validation](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/validate.py)
- [Rebuild and drift checking](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/transpiler/orchestrator.py)
- [Regression tests distinguishing validator failure from missing CLI](https://github.com/awslabs/automated-security-helper/blob/38cc755ce571ee29ddd25054b605709cbd8b6f51/ash-agent-plugins/agentic-coding/transpiler/tests/test_invoke_validator_hard_fails.py)

Covers work from August 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- On DEV from Dec 14
- [Hashnode](https://mh0pe.hashnode.dev/one-definition-many-agent-tools)
- In editorial review at HackerNoon
- On daily.dev from Dec 14

- [Agent integration](https://mh0pe.github.io/blog/?tag=Agent%20integration#topic-ai-workflows)
- [Shared contracts](https://mh0pe.github.io/blog/?tag=Shared%20contracts#topic-ai-workflows)
- [Portability](https://mh0pe.github.io/blog/?tag=Portability#topic-ai-workflows)

[How this fits into Automated Security Helper](https://mh0pe.github.io/work/automated-security-helper/)

## Read next.

AI workflows

### [When two state files disagree, which one does the next session inherit?](https://mh0pe.github.io/blog/handoffs-that-carry-the-work/)

A BASE fixture with current TOML and stale JSON turns an abstract handoff problem into a testable state transition.
