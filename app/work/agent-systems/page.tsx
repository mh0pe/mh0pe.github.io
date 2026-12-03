import CaseStudyPage from "../../components/v2/CaseStudyPage";
import { agentSystemsCaseStudy } from "../../data/portfolio-v2";
import { routeMetadata } from "../../data/route-metadata";

export const metadata = routeMetadata(
  "/work/agent-systems/",
  "Organizational agent systems",
  "Madison Hope Steiner’s contributions to the public CARL and PAUL forks: automatic configuration at plugin startup and portable native-plugin support.",
);

export default function Page() {
  return <CaseStudyPage caseStudy={agentSystemsCaseStudy} />;
}
