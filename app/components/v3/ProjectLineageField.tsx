import type { ReactNode } from "react";
import type { CaseStudy } from "../../data/portfolio-v2";
import { getContributionGraph } from "../contribution-story/graph-loaders";
import type { ContributionGraph, ContributionGraphId, ContributionGraphNode } from "../contribution-story/types";

const caseGraphIds: Record<CaseStudy["id"], ContributionGraphId> = {
  "automated-security-helper": "automated-security-helper",
  "cloudformation-guard": "cloudformation-guard",
  "nix-windows": "nix-windows",
  "agent-systems": "portable-frameworks",
};

type HistoricalChange = {
  evidence: string; sha: string; file: string; title: string; context: string; commitLabel: string;
};

// These are additional records kept from the original cases. Selecting an
// example is an editorial decision, independent of activity and model credit.
const historicalChanges = new Map<ContributionGraphId, readonly HistoricalChange[]>([
  ["automated-security-helper", [
    { evidence: "ash-output-contract", sha: "d85c6e4ecabaef9fdcf4073798225280017c95c5",
      file: "tests/snapshot/conftest.py", title: "ASH #717: changes to user-facing output",
      context: "This review added snapshot tests so changes to ASH’s output can be inspected.", commitLabel: "Snapshot test setup" },
    { evidence: "ash-task-documentation", sha: "c0508439f60fb863508701b2ed8ed07621726d53",
      file: "docs/content/concepts/glossary.md", title: "ASH #804: documentation for common tasks",
      context: "This review connects user tasks with checked documentation. The commit adds background reading.", commitLabel: "Documentation change" },
  ]],
  ["cloudformation-guard", [
    { evidence: "guard-query-reporting", sha: "40195e57d619837ace3269a13d4b5fad11f50629",
      file: "guard/src/rules/functions/strings_tests.rs", title: "Guard #727: query and reporting behavior",
      context: "Historical reversal within PR #727: this commit undid a change to text replacement during review.",
      commitLabel: "Historical reversal within PR #727" },
    { evidence: "guard-outcomes", sha: "fe089407b3a423bfa3df8e2f329492244070d607",
      file: "guard/tests/test_command.rs", title: "Guard #720: outcomes for empty comparisons",
      context: "Historical reversal within PR #720: this commit undid a change to how Guard reported test files without a matching rule.",
      commitLabel: "Historical reversal within PR #720" },
  ]],
  ["nix-windows", [
    { evidence: "nix-builder", sha: "6632a08878eac7493971025267018b7eb12766da",
      file: "src/libstore/unix/build/unix-derivation-builder.cc", title: "Nix #16347: the minimal Windows builder",
      context: "The upstream review and implementation of the first builder are linked here.", commitLabel: "Builder implementation" },
    { evidence: "nix-handle-inheritance", sha: "df1bf3423bf025796f88a9bc9a1e7383db7e5016",
      file: "src/libutil/windows/file-descriptor.cc", title: "Nix #16449: which handles a child process inherits",
      context: "The review covers handle inheritance across platforms. The commit below is a smaller namespace edit in that review.",
      commitLabel: "Namespace edit" },
  ]],
  ["portable-frameworks", [
    { evidence: "portable-paul", sha: "8d87c442c0c7550a5092c40589f55f4ea7e6254f",
      file: ".github/workflows/plugin-install.yml", title: "PAUL #1: portable plugin installation",
      context: "The install check in this public fork corrects the marketplace path. It does not test whether a handoff preserves context.",
      commitLabel: "Install check" },
    { evidence: "portable-seed", sha: "7ec9d0f7bae1b159b53d63ad068fdb206aee9d70",
      file: "commands/tasks/ideate.md", title: "SEED #1: portable workflow installation",
      context: "SEED’s public fork has its own marketplace path fix. The check covers installation, not the contents of a handoff.",
      commitLabel: "Install check" },
  ]],
]);

export function contributionRecords(graph: ContributionGraph) {
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]));
  const requireNode = (id: string) => {
    const node = nodes.get(id);
    if (!node) throw new Error(`Missing historical source in ${graph.id}: ${id}`);
    return node;
  };
  return (historicalChanges.get(graph.id) ?? []).map((pin) => {
    const change = requireNode(`evidence:${pin.evidence}`);
    const repository = requireNode(`repository:${change.repository}`);
    const commit = requireNode(`commit:${pin.evidence}:${pin.sha}`);
    // A graph node's file URL may represent another revision. These are separate
    // related records, never a claimed exact commit-to-file chain.
    const file = requireNode(`file:${change.repository}:${pin.file}`);
    return { repository, change, commit, file };
  });
}

function RecordLink({ node, kind, children }: { node: ContributionGraphNode; kind: string; children: ReactNode }) {
  return <a className="source-records__link" href={node.href} data-source-kind={kind} data-source-id={node.id} target="_blank" rel="noopener">{children}<span className="source-records__arrow" aria-hidden="true">↗</span><span className="visually-hidden"> (opens in a new tab)</span></a>;
}

export default function ProjectLineageField({ caseStudy, compact = false, inlineSources = false }: {
  caseStudy: CaseStudy; compact?: boolean; inlineSources?: boolean;
}) {
  const graphId = caseGraphIds[caseStudy.id];
  const pins = historicalChanges.get(graphId) ?? [];
  const records = contributionRecords(getContributionGraph(graphId));
  return (
    <div role="group" className={`lineage-field source-records${compact ? " source-records--compact" : ""}`} data-family={caseStudy.family} aria-label={`${caseStudy.title}: contributions on GitHub`}>
      <div className="source-records__heading"><p>Other changes in this project</p><span>On GitHub</span></div>
      <ul className="source-records__list">
        {records.map(({ repository, change, commit, file }, index) => (
          <li key={change.id} data-source-change={change.id}>
            {repository ? <p className="source-records__project">{records.findIndex((record) => record.repository?.id === repository.id) === index
              ? <RecordLink node={repository} kind="project">Open project: {repository.label}</RecordLink>
              : repository.label}</p> : null}
            <RecordLink node={change} kind="change"><span><strong>{pins[index].title}</strong><small>Read the reviewed change</small></span></RecordLink>
            <p className="source-records__project">{pins[index].context}</p>
            {commit || file ? <details className="source-records__details" open={inlineSources || undefined}>
              <summary>Implementation details</summary>
              {commit ? <RecordLink node={commit} kind="commit"><span><small>{pins[index].commitLabel}</small>{commit.label}</span></RecordLink> : null}
              {file ? <RecordLink node={file} kind="file"><span><small>Related file</small>{file.path ?? file.label}</span></RecordLink> : null}
            </details> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
