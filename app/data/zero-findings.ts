import type { BlogArticle } from "./blog";

export const zeroFindings = {
  slug: "zero-findings",
  title: "What does “zero findings” actually mean?",
  deck: "Both scans report zero. One is ready for review within its stated scope. The other needs a closer look.",
  topic: "security",
  tags: ["Scan coverage", "Data freshness", "Release decisions"],
  project: "Automated Security Helper",
  overview: "A finding count says what a scan reported. Coverage and freshness tell me how far I can trust it.",
  intro: [
    "Two changes can both come back with zero findings and still deserve different release decisions. I would want to know what ran before I answered. In the first scan, every planned check ran with current information. In the second, an infrastructure check never ran. The zero belongs to the checks that did. It tells me nothing about the missing one.",
    "The two illustrative scan records in this article keep the count at zero while changing the evidence behind it. That distinction shaped two changes I made in Automated Security Helper, or ASH: make gaps in the run visible, and tell the operator when a supported scanner's data is past its useful age. The records explain the decision; the later source excerpts show how ASH preserves the facts.",
  ],
  diagram: {
    kind: "flow",
    title: "Two zeroes, two decisions.",
    steps: [
      { label: "Findings", detail: "Both illustrative runs reported zero." },
      { label: "Coverage", detail: "Scan A ran all three planned checks. Scan B ran two; its infrastructure check never ran." },
      { label: "Freshness", detail: "In Scan B, a check that did run also used dependency data past its age limit." },
      { label: "Next decision", detail: "Review A within its scope. Resolve B's gaps or explicitly narrow the decision." },
    ],
    caption: "Illustrative records, not ASH output. Coverage and input freshness have separate meanings.",
  },
  sections: [
    {
      id: "same-count", title: "Start with the decision, not the counter.",
      paragraphs: [
        "A finding count is useful. If a completed check reports a problem, I want to see it even if another part of the run failed. The counting mistake is to ask a number to stand in for the run itself. An empty list could mean that the checks found nothing. It could also mean that the checks with something to say never got to speak.",
        "This becomes an architectural problem when a result leaves the tool. A developer can read the terminal and notice a missing scanner. The next system may receive only a summary, and the person reviewing a release may see only a check mark. If the result drops the reason along the way, every downstream reader has to guess how much confidence to give it.",
      ],
      blocks: [
        {
          id: "two-zero-finding-records", kind: "table", title: "Two zero-count records with different evidence",
          provenance: "illustrative", afterParagraph: 0,
          columns: ["Record field", "Scan A", "Scan B"],
          rows: [
            ["Planned checks", "Source, dependencies, infrastructure", "Source, dependencies, infrastructure"],
            ["Completed checks", "All 3", "Source and dependencies: 2 of 3"],
            ["Missing planned check", "None", "Infrastructure"],
            ["Dependency data", "Within the configured age limit", "Past the configured age limit"],
            ["Findings reported", "0", "0"],
            ["Next review decision", "Review the completed checks within their scope", "Resolve the missing check and stale data, or explicitly narrow the decision"],
          ],
          caption: "Illustrative records, not raw ASH output or an inventory of its scanners. Scan B has both a coverage gap and stale data in a check that did run. Neither zero establishes that the code is safe.",
        },
      ],
      sources: ["ash-coverage", "ash-380"],
    },
    {
      id: "coverage", title: "What did we expect to run?",
      paragraphs: [
        "When I worked on coverage in ASH, I wanted the tool to preserve the difference between a scanner that reported no findings, one that was deliberately outside the plan, and one that was expected but missing. They can all produce an empty list. They should not have the same meaning. Where supported scanners report counts by target, the check can also surface an unevaluated target inside a run that otherwise finished.",
        "The review for the coverage change records a case on ASH's own tree. Four of eleven candidates showed up as unevaluated. Two were real templates that the wrapper failed to synthesize. Two were unparseable files that should not have entered the template count. After the wrapper and candidate-handling fixes, the recorded run attempted nine targets and failed none. The denominator changed because two candidates left it, not because two vulnerabilities disappeared. Unparseable inputs still produced a notice instead of vanishing silently.",
        "An intentional exclusion belongs in the scope. An unexpected omission belongs in the result. Neither should quietly disappear when the report is summarized.",
      ],
      sources: ["ash-coverage"],
      detail: {
        title: "Give the denominator a name.",
        steps: ["Record the applicable checks", "Record which checks reached their targets", "Keep the reasons for omissions"],
        caption: "This comparison uses three illustrative checks. It is not an inventory of ASH scanners or a claim about all detectable findings.",
      },
    },
    {
      id: "freshness", title: "What did the completed check know?",
      paragraphs: [
        "Now suppose the scanner did run. I still want to know what information it used. A fixed tool version tells me which executable made the decision. It does not tell me when a vulnerability database was built or when a set of rules was last updated. Copying a database today does not make the information inside it current today.",
        "PR #696 records a controlled test with real Grype v0.111.0 and a copy of a real database whose built timestamp was set ten days earlier. Its file modification time was current. The earlier mtime-based check called it zero days old and the run exited 0. Reading the database's own build metadata made the changed default exit 1. An explicit warning policy allowed exit 0 while keeping the warning.",
        "Freshness is still a limited claim. It tells me that a supported input is within its configured age limit. It does not tell me that the database knows about a vulnerability disclosed this morning, or that every input used by every scanner has an age check.",
      ],
      blocks: [
        {
          id: "recorded-database-age-case", kind: "table", title: "The clock changes the verdict",
          provenance: "recorded-output", sourceIds: ["ash-freshness"], afterParagraph: 1,
          columns: ["Recorded case", "Age evidence", "Exit code", "Warning"],
          rows: [
            ["Earlier implementation", "Recent file mtime read as 0 days", "0", "None"],
            ["Changed default policy", "Database built 10 days earlier", "1", "Stale database reported"],
            ["Explicit warn policy", "Same stale build metadata", "0", "Stale database still reported"],
          ],
          caption: "Summary of the controlled offline Grype cases recorded in ASH #696. The database was deliberately aged for the test. These are policy outcomes, not vulnerability-detection measurements.",
        },
      ],
      sources: ["ash-freshness"],
    },
    {
      id: "decision", title: "Keep the evidence attached to the verdict.",
      paragraphs: [
        "ASH 3.8.0 makes detected incompleteness fail by default while keeping the findings available. That is a policy decision, not a reason to throw the work away. An operator can choose a different response to an incomplete run or a freshness warning. I want the caller to see the facts that led to that choice, even when the policy permits the workflow to continue.",
        "The serialized report needs to carry these distinctions too. In ash.flat.json, scanner_metrics retains status, exclusions, missing dependencies, and target counts. A null targets_attempted means that scanner made no per-target coverage claim; it does not mean zero attempted targets. The separate content_databases list keeps stale, policy, and enforced fields. The pinned regression test reads that JSON back and requires a stale input under warn to remain visible as stale=true and enforced=false.",
        "For Scan A, I can review what the checks reported within the stated scope. For Scan B, I would find out why the infrastructure check was missing and decide whether to rerun with current data. If I choose to proceed with a narrower scope, I want the next person to see what I left out and why.",
      ],
      blocks: [
        {
          id: "persisted-evidence-fields", kind: "table", title: "Where the evidence survives serialization",
          provenance: "source-summary", sourceIds: ["ash-report-fields", "ash-flat-reporter"], afterParagraph: 1,
          columns: ["Path in ash.flat.json", "What the implementation retains"],
          rows: [
            ["scanner_metrics[].status", "The scanner's recorded outcome"],
            ["scanner_metrics[].excluded / dependencies_missing", "Intentional exclusion and unavailable dependencies as separate facts"],
            ["scanner_metrics[].targets_attempted / targets_failed", "Per-target coverage counts, or null when the scanner does not track them"],
            ["content_databases[].built / age / max_age", "The measured input's timestamp, age, and allowed age"],
            ["content_databases[].stale / policy / enforced", "Whether the input was stale and whether that policy enforced failure"],
          ],
          caption: "Field inventory from the pinned report emitter and flat JSON reporter in the linked changes. The table explains the serialized fields; the illustrative Scan A and Scan B records use a simpler presentation.",
        },
        {
          id: "staleness-round-trip-assertion", kind: "code", language: "python", title: "A warning policy must keep the stale record",
          provenance: "source-excerpt", sourceIds: ["ash-freshness-tests"], afterParagraph: 1,
          code: `flat = json.loads(reports["flat"])["content_databases"]
assert [(d["name"], d["stale"], d["enforced"], d["policy"]) for d in flat] == [
    (name, True, False, "warn")
]
`,
          caption: "Assertion from test_stale_passes_under_warn_with_the_warning_in_every_report at fbc3693. The surrounding test first requires exit code 0 and warnings in the other reports. This is inspected test source.",
        },
      ],
      sources: ["ash-380", "ash-coverage", "ash-freshness", "ash-report-fields", "ash-flat-reporter", "ash-freshness-tests"],
    },
  ],
  takeaway: "Before I let a result move the work forward, I ask what ran, what it knew, and whether that is enough for this decision. All that to say, a zero only proves something when the report can answer those questions.",
  implementationNotes: [
    "The coverage change uses the scanner statuses and target counts it receives. It does not prove completeness beyond the planned and reported checks.",
    "Freshness checks cover supported inputs. An explicit warn policy can preserve a warning without making age alone fail the run.",
    "The two scan records are deliberately simplified. Their finding count is the same while their coverage and freshness differ.",
    "A completed agent-facing run means a caller can read the result; incomplete coverage can still prevent the release decision it was meant to support.",
  ],
  sources: [
    { id: "ash-coverage", label: "ASH #640: make incomplete scanner coverage explicit", href: "https://github.com/awslabs/automated-security-helper/pull/640" },
    { id: "ash-freshness", label: "ASH #696: check the age of supported scanner data", href: "https://github.com/awslabs/automated-security-helper/pull/696" },
    { id: "ash-380", label: "ASH 3.8.0: released behavior and defaults", href: "https://github.com/awslabs/automated-security-helper/releases/tag/v3.8.0" },
    { id: "ash-report-fields", label: "Pinned report emitter: scanner coverage fields", href: "https://github.com/awslabs/automated-security-helper/blob/36824ca953a444d371ad20a03a4eb4a4a3dd2b37/automated_security_helper/plugin_modules/ash_builtin/reporters/report_content_emitter.py#L100-L138" },
    { id: "ash-flat-reporter", label: "Pinned flat JSON reporter: content database records", href: "https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/automated_security_helper/plugin_modules/ash_builtin/reporters/flatjson_reporter.py" },
    { id: "ash-freshness-tests", label: "Pinned regression: stale warnings survive every report", href: "https://github.com/awslabs/automated-security-helper/blob/fbc3693d70d41efb640a81be585de5eb17fdd894/tests/unit/utils/test_content_db_staleness.py#L327-L346" },
  ],
  relatedCase: { label: "How these checks fit into the wider ASH work", href: "/work/automated-security-helper/" },
} as const satisfies BlogArticle;
