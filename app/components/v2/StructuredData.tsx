import type { PublicCredential } from "../../data/credentials";
import { socialImageData } from "../../data/social";

const siteUrl = "https://mh0pe.github.io";
const personId = `${siteUrl}/#madison-hope-steiner`;

export function StructuredData({ value }: { readonly value: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(value).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/**
 * One breadcrumb vocabulary for every page, matching the primary navigation, so
 * Search Console and the results page show the same trail everywhere:
 * Home › Projects › …, Home › Writing › …, Home › Evidence, and so on.
 */
export const breadcrumbLabels = {
  work: "Projects",
  blog: "Writing",
  proof: "Evidence",
  decisions: "Decisions",
  method: "Philosophy",
  capabilities: "Capabilities",
  models: "Models",
  about: "Experience",
  credentials: "Credentials",
} as const;

export type BreadcrumbSection = keyof typeof breadcrumbLabels;

export function breadcrumbList(trail: readonly { readonly name: string; readonly path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, `${siteUrl}/`).toString(),
    })),
  };
}

export function sectionBreadcrumb(section: BreadcrumbSection) {
  return { name: breadcrumbLabels[section], path: `/${section}/` };
}

export function ProfilePageData() {
  return (
    <StructuredData
      value={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "@id": `${siteUrl}/#profile-page`,
        url: `${siteUrl}/`,
        name: "Madison Hope Steiner | Principal AI Architect",
        about: { "@id": personId },
        mainEntity: { "@id": personId },
        image: socialImageData("/"),
      }}
    />
  );
}

export function CollectionPageData({
  path,
  name,
  description,
  section,
}: {
  readonly path: string;
  readonly name: string;
  readonly description: string;
  readonly section: BreadcrumbSection;
}) {
  const url = new URL(path, `${siteUrl}/`).toString();
  return (
    <StructuredData
      value={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            "@id": `${url}#collection`,
            url,
            name,
            description,
            author: { "@id": personId },
            image: socialImageData(path), mainEntityOfPage: url,
          },
          breadcrumbList([sectionBreadcrumb(section)]),
        ],
      }}
    />
  );
}

export function CredentialListData({
  credentials,
}: {
  readonly credentials: readonly PublicCredential[];
}) {
  return (
    <StructuredData
      value={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        "@id": `${siteUrl}/credentials/#earned-credentials`,
        name: "Credentials earned by Madison Hope Steiner",
        numberOfItems: credentials.length,
        itemListElement: credentials.map((credential, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: credential.href,
          item: {
            "@type": "EducationalOccupationalCredential",
            name: credential.name,
            identifier: credential.id,
            dateCreated: credential.issuedDate,
            recognizedBy: {
              "@type": "Organization",
              name: credential.issuer,
            },
            url: credential.href,
          },
        })),
      }}
    />
  );
}

export function CaseStudyData({
  path,
  title,
  description,
  sources,
  mentions = [],
}: {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly sources: readonly string[];
  readonly mentions?: readonly unknown[];
}) {
  const url = new URL(path, `${siteUrl}/`).toString();
  return (
    <StructuredData
      value={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "TechArticle",
            "@id": `${url}#case-study`,
            headline: title,
            description,
            url,
            image: socialImageData(path), mainEntityOfPage: url,
            author: { "@id": personId },
            citation: sources,
            ...(mentions.length ? { mentions } : {}),
            isPartOf: { "@id": `${siteUrl}/work/#collection` },
          },
          breadcrumbList([sectionBreadcrumb("work"), { name: title, path }]),
        ],
      }}
    />
  );
}
