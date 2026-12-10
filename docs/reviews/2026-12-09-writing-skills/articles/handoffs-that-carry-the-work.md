---
title: "Recoverable agent handoffs"
description: "A BASE fixture with current TOML and stale JSON turns an abstract handoff problem into a testable state transition."
url: https://mh0pe.github.io/blog/handoffs-that-carry-the-work/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# When two state files disagree, which one does the next session inherit?

**Send the reason with the decision** “Keep the fallback” is useful to the next session because older inputs still exist. This example carries that reason and a concrete next check across the break.

A BASE fixture with current TOML and stale JSON turns an abstract handoff problem into a testable state transition.

[CARL decision records and proposal-management tools](https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/README.md)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

BASE, CARL, PAUL, and SEED AI workflows

**In this article**

Decisions that survive a handoff

At a glance

Inspect the state a new session reads, the fields synchronization preserves, and the separate decision to approve a reusable rule.

The test workspace contains two answers to the same question. paul.toml says phase 119 is in progress and the loop is at APPLY. A legacy paul.json says phase 1 is complete. A handoff that simply gathers both files gives the next session more context and less certainty.

I used that fixture in my BASE state-consistency work to make continuity testable. The tools need a declared source of current state and a predictable way to update their other views. A related CARL startup fix asks the preceding question: when the next session opens, can it find the configuration that tells it which rules apply?

## Give current state and durable decisions different homes.

The phase number tells a session where the work stands. It does not explain why the team chose a database, whether a proposed rule was approved, or what a previous experiment ruled out. Putting all of those facts into one transcript forces every reader to reconstruct their authority and relevance.

Three strands cross the folded sheet and the dashed session boundary. Read the strands from top to bottom.

**Carry the reason, the state, the next step.**

Why, Now and Next make a handoff useful beyond the conversation that produced it.

**Diagram key**

**Top strand: Why**
The reason behind the work.

**Middle strand: Now**
Its current state.

**Bottom strand: Next**
What the next session should do.

- [CARL decision records and proposal-management tools](https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/README.md)

CARL's documented decision record separates the decision, rationale, date, and recall terms. Its domain rules can bring a relevant record into the next prompt. A remembered preference still needs a reason and a scope: a decision appropriate for one project should not become an unexplained default for every later task. BASE's project state and PAUL's work loop answer a different question, the point from which execution should continue.

This distinction gives a handoff a useful review question. Is this item a current fact to synchronize, a decision already in force, or a proposal awaiting review? The next session should be able to answer from the record itself. Replaying more of the conversation does not resolve contradictory state or establish permission to adopt a new rule.

The test I keep applying is the one I described on LinkedIn: [does the intent survive when the repository and runtime change](https://www.linkedin.com/feed/update/urn:li:activity:7498401466009694208/)?

- [BASE session-memory and reviewed-learning documentation](https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/README.md)

## Make the conflicting-state fixture choose one result.

The BASE test writes the TOML below and also writes a deliberately stale JSON file. It then calls base\_sync\_satellite for the current directory. The expected behavior is specific: prefer paul.toml, update both the workspace satellite and the project record, and keep unrelated handoff information already attached to the project.

The fold brings two linked cards into view above the strands. A decision travels with its reason, not the whole conversation.

**Recall what lets the work continue.**

A selected decision keeps its reason attached, without carrying the entire transcript.

**Diagram key**

**Upper-left card: Decision**
The selected decision worth carrying forward.

**Upper-right card: Its reason**
Why that decision was made.

**Middle strand: Current state**
What is true now remains distinct from the decision.

- [BASE #2: draft state-consistency and portable-install work](https://github.com/mh0pe/base-v1/pull/2)
- [CARL #2: plugin startup configuration](https://github.com/mh0pe/carl/pull/2)

**Current state from the committed fixture** Source excerpt

```toml
name = "pact"

[milestone]
name = "M-HARDEN-0722"
phases = 1

[phase]
number = 119
name = "QUALITY-codebase-hardening"
status = "in_progress"

[loop]
position = "APPLY"
```

Excerpt from the paul.toml written by satellite-state.test.mjs. The fixture also writes paul.json with phase 1 marked complete.

- [Conflicting TOML/JSON fixture and synchronization assertions](https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/tests/satellite-state.test.mjs)

The test checks phase\_name, phase\_number, phase\_status, and loop\_position in the workspace view. It also checks that the project keeps preserved: true, its handoff flag, .paul/HANDOFF.md, and the prior plan-completion timestamp. Synchronization must copy new state without erasing useful state that the satellite did not replace.

**The operation and selected expectations** Source excerpt

```javascript
const result = handleSatellite("base_sync_satellite", { path: "." }, workspace);

assert.deepEqual(result, {
  satellite: "pact",
  workspace_synced: true,
  project_synced: true,
  project_created: false,
});

assert.equal(projects.items[0].paul.handoff, true);
assert.equal(projects.items[0].paul.handoff_path, ".paul/HANDOFF.md");
```

Selected assertions from satellite-state.test.mjs, with setup and intervening reads omitted.

- [Conflicting TOML/JSON fixture and synchronization assertions](https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/tests/satellite-state.test.mjs)

The fixture covers more than successful parsing. Neighboring cases preserve a zero phase total, fall back to legacy JSON when TOML is absent, report both supported filenames when neither exists, and reject a malformed table before writing either destination. Those distinctions make a retry or a resumed session easier to interpret: a rejected update should not leave half of the workspace telling a new story.

A related CARL fix seeds its state at session start so hooks work in plugin mode. As I put it then, [most portability failures begin before the main program has done anything useful](https://www.linkedin.com/feed/update/urn:li:activity:7499503660033490944/).

## Check startup and approval separately from state synchronization.

CARL exposed a smaller continuity failure at startup. Native plugin installation did not run the installer that creates .carl/carl.json. The prompt hook could then find no scope and silently inject nothing. The SessionStart fix seeds a bundled starter configuration only when no supported configuration is found in the same ten-level ancestor search. An existing v1 manifest also counts, so startup does not cover old rules with a new template.

The sheet unfolds across the session break with the decision and its reason still attached. The dashed lesson box remains separate for review.

**Learning still needs a decision.**

A proposed lesson remains outside the approved guidance until a person reviews it.

**Same decision and reason** ** A new session takes over**

For example, keep the fallback because older inputs still exist; the next person tests those inputs. The proposed lesson sits outside the approved record until someone reviews it.

**Diagram key**

**Three crossing strands: Continuity**
Why, Now and Next survive the handoff.

**Two linked upper cards: Decision and reason**
The selected decision travels with its reason.

**Dashed box, lower right: Proposed lesson**
A person still needs to review it.

- [BASE session-memory and reviewed-learning documentation](https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/README.md)

That repair makes configuration available; it does not grant an observation the authority of a rule. CARL documents separate tools for staging, approving, and rejecting proposals. A session can record what it learned, while a reviewed decision determines whether later sessions should apply it. BASE's session memory provides another place to retain observations without declaring them permanent policy.

For a handoff exercise, seed a disposable workspace with conflicting current and legacy state, synchronize it, and inspect both destination records. Restart with an existing CARL configuration and verify it survives. Then inspect a staged proposal before approving it. These are small, observable checks on continuity: which state wins, what is preserved, and which decisions become active.

- [CARL #2: plugin startup configuration](https://github.com/mh0pe/carl/pull/2)
- [CARL configuration seeding and existing-scope checks](https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/hooks/seed-carl-config.py)
- [CARL decision records and proposal-management tools](https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/README.md)

**For a closer technical look**

- The BASE TOML example and assertions are excerpts from the draft PR #2 head b160e0bc61930cc5b64215638e5eee3828a763cf.
- CARL's startup fix is pinned to 13fb8e276b785da66cb4f64920141800a007a01a. Its scope search recognizes both v2 carl.json and a legacy v1 manifest.
- The walkthrough demonstrates source-defined state behavior. It does not claim a newly executed end-to-end replay or quantify productivity gains.

## What I take from it

Declare which state wins, verify what synchronization preserves, and keep proposed lessons separate from approved operating rules.

## Code and further reading

- [BASE #2: draft state-consistency and portable-install work](https://github.com/mh0pe/base-v1/pull/2)
- [Conflicting TOML/JSON fixture and synchronization assertions](https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/tests/satellite-state.test.mjs)
- [CARL #2: plugin startup configuration](https://github.com/mh0pe/carl/pull/2)
- [CARL configuration seeding and existing-scope checks](https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/hooks/seed-carl-config.py)
- [BASE session-memory and reviewed-learning documentation](https://github.com/mh0pe/base-v1/blob/b160e0bc61930cc5b64215638e5eee3828a763cf/README.md)
- [CARL decision records and proposal-management tools](https://github.com/mh0pe/carl/blob/13fb8e276b785da66cb4f64920141800a007a01a/README.md)

Covers work from August 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- On DEV from Dec 11
- [Hashnode](https://mh0pe.hashnode.dev/handoffs-that-carry-the-work)
- In editorial review at HackerNoon
- On daily.dev from Dec 11

- [Agent teams](https://mh0pe.github.io/blog/?tag=Agent%20teams#topic-ai-workflows)
- [Decision memory](https://mh0pe.github.io/blog/?tag=Decision%20memory#topic-ai-workflows)
- [Reviewed learning](https://mh0pe.github.io/blog/?tag=Reviewed%20learning#topic-ai-workflows)

[The agent systems project story](https://mh0pe.github.io/work/agent-systems/)

## Read next.

AI workflows

### [One ASH definition, two different agent configurations](https://mh0pe.github.io/blog/one-definition-many-agent-tools/)

Follow the original MCP input through Claude and OpenCode, then separate generation checks from evidence that a platform accepts the result.
