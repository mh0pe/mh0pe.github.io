---
title: "What does zero findings mean?"
description: "Both scans report zero. One is ready for review within its stated scope. The other needs a closer look."
url: https://mh0pe.github.io/blog/zero-findings/
author: "Madison Hope Steiner"
published: 2026-11-21
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# What does “zero findings” actually mean?

**What the zero leaves out** Both illustrative scans reported zero findings. Review A within scope: all three checks ran. Investigate or rerun B: only two ran, and its dependency data was past its age limit. Neither zero approves a release.

Both scans report zero. One is ready for review within its stated scope. The other needs a closer look.

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

Automated Security Helper Security

**In this article**

Two zeroes, two scan records

At a glance

A finding count says what a scan reported. Coverage and freshness tell me how far I can trust it.

Would you make the same release decision for two changes if both security reports said zero findings? I would want to know what ran before I answered. In the first scan, every planned check ran with current information. In the second, an infrastructure check never ran. The zero belongs to the checks that did. It tells me nothing about the missing one.

The two illustrative scan records in this article keep the count at zero while changing the evidence behind it. That distinction shaped two changes I made in Automated Security Helper, or ASH: make gaps in the run visible, and tell the operator when a supported scanner's data is past its useful age. The records explain the decision; the later source excerpts show how ASH preserves the facts.

## Start with the decision, not the counter.

A finding count is useful. If a completed check reports a problem, I want to see it even if another part of the run failed. The counting mistake is to ask a number to stand in for the run itself. An empty list could mean that the checks found nothing. It could also mean that the checks with something to say never got to speak.

The two illustrative receipts show the same count. The count does not tell you which checks ran.

**The same number.**

These are illustrative records. Both scans report zero findings.

**Diagram key**

**Left receipt: Scan A**
0 findings reported.

**Right receipt: Scan B**
0 findings reported.

- [ASH #640: make incomplete scanner coverage explicit](https://github.com/awslabs/automated-security-helper/pull/640)

**Two zero-count records with different evidence** Illustrative example

| Record field | Scan A | Scan B |
| --- | --- | --- |
| Planned checks | Source, dependencies, infrastructure | Source, dependencies, infrastructure |
| Completed checks | All 3 | Source and dependencies: 2 of 3 |
| Missing planned check | None | Infrastructure |
| Dependency data | Within the configured age limit | Past the configured age limit |
| Findings reported | 0 | 0 |
| Next review decision | Review the completed checks within their scope | Resolve the missing check and stale data, or explicitly narrow the decision |

Illustrative records, not raw ASH output or an inventory of its scanners. Scan B has both a coverage gap and stale data in a check that did run. Neither zero establishes that the code is safe.

This becomes an architectural problem when a result leaves the tool. A developer can read the terminal and notice a missing scanner. The next system may receive only a summary, and the person reviewing a release may see only a check mark. If the result drops the reason along the way, every downstream reader has to guess how much confidence to give it.

On LinkedIn, [What a scan verdict needs to know](https://www.linkedin.com/pulse/what-scan-verdict-needs-know-madison-hope-steiner-cissp-31mqc/) walks through three ways to arrive at zero: every target read, some targets read, or none.

- [ASH 3.8.0: released behavior and defaults](https://github.com/awslabs/automated-security-helper/releases/tag/v3.8.0)

## What did we expect to run?

When I worked on coverage in ASH, I wanted the tool to preserve the difference between a scanner that reported no findings, one that was deliberately outside the plan, and one that was expected but missing. They can all produce an empty list. They should not have the same meaning. Where supported scanners report counts by target, the check can also surface an unevaluated target inside a run that otherwise finished.

Look below the zeroes for what ran. The outlined gap is also labeled in words.

**Read the coverage.**

A ran all three planned checks. B ran two; the infrastructure check never ran.

**Diagram key**

**Scan A: 3 of 3 ran**
All planned checks ran, including infrastructure.

**Scan B: 2 of 3 ran**
The infrastructure check did not run.

- [ASH #640: make incomplete scanner coverage explicit](https://github.com/awslabs/automated-security-helper/pull/640)

The review for the coverage change records a case on ASH's own tree. Four of eleven candidates showed up as unevaluated. Two were real templates that the wrapper failed to synthesize. Two were unparseable files that should not have entered the template count. After the wrapper and candidate-handling fixes, the recorded run attempted nine targets and failed none. The denominator changed because two candidates left it, not because two vulnerabilities disappeared. Unparseable inputs still produced a notice instead of vanishing silently.

An intentional exclusion belongs in the scope. An unexpected omission belongs in the result. Neither should quietly disappear when the report is summarized.

**Give the denominator a name.**

1. Record the applicable checks
2. Record which checks reached their targets
3. Keep the reasons for omissions

This comparison uses three illustrative checks. It is not an inventory of ASH scanners or a claim about all detectable findings.

[The missing denominator](https://www.linkedin.com/pulse/missing-denominator-madison-hope-steiner-cissp-pgcnc/), also on LinkedIn, makes the coverage version of this argument.

## What did the completed check know?

Now suppose the scanner did run. I still want to know what information it used. A fixed tool version tells me which executable made the decision. It does not tell me when a vulnerability database was built or when a set of rules was last updated. Copying a database today does not make the information inside it current today.

The dependency-data row is separate. Its age does not change which checks ran.

**Check the age of the data.**

One of B's completed checks used dependency data past its age limit. That is different from the check that did not run.

**Same headline count** ** Coverage and freshness**

Both receipts still say zero. Scan A can be reviewed within its scope. Scan B needs a follow-up because a check did not run and the dependency data is past its age limit.

**Diagram key**

**Scan A: Within age limit**
The supported dependency data is current under the configured limit.

**Scan B: Past age limit**
The dependency check ran with stale data. The infrastructure check is still missing.

- [ASH #696: check the age of supported scanner data](https://github.com/awslabs/automated-security-helper/pull/696)

PR #696 records a controlled test with real Grype v0.111.0 and a copy of a real database whose built timestamp was set ten days earlier. Its file modification time was current. The earlier mtime-based check called it zero days old and the run exited 0. Reading the database's own build metadata made the changed default exit 1. An explicit warning policy allowed exit 0 while keeping the warning.

**The clock changes the verdict** Recorded output

| Recorded case | Age evidence | Exit code | Warning |
| --- | --- | --- | --- |
| Earlier implementation | Recent file mtime read as 0 days | 0 | None |
| Changed default policy | Database built 10 days earlier | 1 | Stale database reported |
| Explicit warn policy | Same stale build metadata | 0 | Stale database still reported |

Summary of the controlled offline Grype cases recorded in ASH #696. The database was deliberately aged for the test. These are policy outcomes, not vulnerability-detection measurements.

- [ASH #696: check the age of supported scanner data](https://github.com/awslabs/automated-security-helper/pull/696)

Freshness is still a limited claim. It tells me that a supported input is within its configured age limit. It does not tell me that the database knows about a vulnerability disclosed this morning, or that every input used by every scanner has an age check.

**Inspect coverage and data age in the two records**

**What the zero leaves out**

Illustrative records, not ASH output

**Scan A** 3 of 3 checks ran ** Review within scope.**

**Scan B** 2 of 3 checks ran ** Investigate or rerun.**

Check coverageCheck data age

Both reported zero findings. A’s data was within its age limit. In B, the hatched band marks stale dependency data; the dotted band marks the infrastructure check that never ran. Neither zero approves a release.

## Keep the evidence attached to the verdict.

ASH 3.8.0 makes detected incompleteness fail by default while keeping the findings available. That is a policy decision, not a reason to throw the work away. An operator can choose a different response to an incomplete run or a freshness warning. I want the caller to see the facts that led to that choice, even when the policy permits the workflow to continue.

The final row names a next step, not a release approval. Both counts are still zero.

**Carry the difference into the decision.**

Review A within the stated scope. For B, follow up on the gaps or explicitly narrow what you are deciding.

**Diagram key**

**Scan A: Review within scope**
Review the findings with the stated scope in mind.

**Scan B: Follow up**
Resolve the gaps or make the narrower scope explicit.

- [ASH 3.8.0: released behavior and defaults](https://github.com/awslabs/automated-security-helper/releases/tag/v3.8.0)
- [ASH #640: make incomplete scanner coverage explicit](https://github.com/awslabs/automated-security-helper/pull/640)
- [ASH #696: check the age of supported scanner data](https://github.com/awslabs/automated-security-helper/pull/696)

The serialized report needs to carry these distinctions too. In ash.flat.json, scanner\_metrics retains status, exclusions, missing dependencies, and target counts. A null targets\_attempted means that scanner made no per-target coverage claim; it does not mean zero attempted targets. The separate content\_databases list keeps stale, policy, and enforced fields. The pinned regression test reads that JSON back and requires a stale input under warn to remain visible as stale=true and enforced=false.

**Where the evidence survives serialization** Source summary

| Path in ash.flat.json | What the implementation retains |
| --- | --- |
| scanner\_metrics\[\].status | The scanner's recorded outcome |
| scanner\_metrics\[\].excluded / dependencies\_missing | Intentional exclusion and unavailable dependencies as separate facts |
| scanner\_metrics\[\].targets\_attempted / targets\_failed | Per-target coverage counts, or null when the scanner does not track them |
| content\_databases\[\].built / age / max\_age | The measured input's timestamp, age, and allowed age |
| content\_databases\[\].stale / policy / enforced | Whether the input was stale and whether that policy enforced failure |

Field inventory from the pinned report emitter and flat JSON reporter in the linked changes. The table explains the serialized fields; the illustrative Scan A and Scan B records use a simpler presentation.

- [Pinned report emitter: scanner coverage fields](https://github.com/awslabs/automated-security-helper/blob/36824ca953a444d371ad20a03a4eb4a4a3dd2b37/automated_security_helper/plugin_modules/ash_builtin/reporters/report_content_emitter.py#L100-L138)
- [Pinned flat JSON reporter: content database records](https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/automated_security_helper/plugin_modules/ash_builtin/reporters/flatjson_reporter.py)

**A warning policy must keep the stale record** Source excerpt

```python
flat = json.loads(reports["flat"])["content_databases"]
assert [(d["name"], d["stale"], d["enforced"], d["policy"]) for d in flat] == [
    (name, True, False, "warn")
]
```

Assertion from test\_stale\_passes\_under\_warn\_with\_the\_warning\_in\_every\_report at fbc3693. The surrounding test first requires exit code 0 and warnings in the other reports. This is inspected test source.

- [Pinned regression: stale warnings survive every report](https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/tests/unit/utils/test_content_db_staleness.py#L327-L346)

For Scan A, I can review what the checks reported within the stated scope. For Scan B, I would find out why the infrastructure check was missing and decide whether to rerun with current data. If I choose to proceed with a narrower scope, I want the next person to see what I left out and why.

Keeping those distinctions after the run is the subject of [A durable report preserves several kinds of absence](https://www.linkedin.com/pulse/durable-report-preserves-several-kinds-absence-steiner-cissp-lpvbc/).

**For a closer technical look**

- The coverage change uses the scanner statuses and target counts it receives. It does not prove completeness beyond the planned and reported checks.
- Freshness checks cover supported inputs. An explicit warn policy can preserve a warning without making age alone fail the run.
- The two scan records are deliberately simplified. Their finding count is the same while their coverage and freshness differ.
- A completed agent-facing run means a caller can read the result; incomplete coverage can still prevent the release decision it was meant to support.

## What I take from it

Before I let a result move the work forward, I ask what ran, what it knew, and whether that is enough for this decision. If the report cannot answer those questions, what are we asking a zero to prove?

## Code and further reading

- [ASH #640: make incomplete scanner coverage explicit](https://github.com/awslabs/automated-security-helper/pull/640)
- [ASH #696: check the age of supported scanner data](https://github.com/awslabs/automated-security-helper/pull/696)
- [ASH 3.8.0: released behavior and defaults](https://github.com/awslabs/automated-security-helper/releases/tag/v3.8.0)
- [Pinned report emitter: scanner coverage fields](https://github.com/awslabs/automated-security-helper/blob/36824ca953a444d371ad20a03a4eb4a4a3dd2b37/automated_security_helper/plugin_modules/ash_builtin/reporters/report_content_emitter.py#L100-L138)
- [Pinned flat JSON reporter: content database records](https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/automated_security_helper/plugin_modules/ash_builtin/reporters/flatjson_reporter.py)
- [Pinned regression: stale warnings survive every report](https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/tests/unit/utils/test_content_db_staleness.py#L327-L346)

Covers work from October 2026 Posted November 21, 2026 Updated December 9, 2026

Also on

- [DEV](https://dev.to/mh0pe/what-does-zero-findings-mean-40mg)
- [Hashnode](https://mh0pe.hashnode.dev/zero-findings)
- In editorial review at HackerNoon
- [daily.dev](https://daily.dev/posts/vysrvcldv)

- [Scan coverage](https://mh0pe.github.io/blog/?tag=Scan%20coverage#topic-security)
- [Data freshness](https://mh0pe.github.io/blog/?tag=Data%20freshness#topic-security)
- [Release decisions](https://mh0pe.github.io/blog/?tag=Release%20decisions#topic-security)

[How these checks fit into the wider ASH work](https://mh0pe.github.io/work/automated-security-helper/)

## Read next.

Developer tools

### [A security finding has to reach the Problems panel](https://mh0pe.github.io/blog/security-feedback-where-you-work/)

A captured three-finding SARIF report makes the editor integration testable, including the cases where an empty panel would be misleading.
