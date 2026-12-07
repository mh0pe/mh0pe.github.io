import { Fragment } from "react";
import { schemaDateTime } from "../data/article-dates";
import { linkedinWriting, type LinkedInThread } from "../data/linkedin-writing";

const personId = "https://mh0pe.github.io/#madison-hope-steiner";

/**
 * One paragraph in the page's own voice that links the LinkedIn writing
 * continuing the argument. Links send the referrer so LinkedIn can attribute
 * the visit to this site.
 */
export function LinkedInThreadText({ thread, className = "linkedin-thread" }: {
  readonly thread: LinkedInThread;
  readonly className?: string;
}) {
  return (
    <p className={className} data-linkedin-thread={thread.at}>
      {thread.parts.map((part, index) => {
        if (typeof part === "string") return <Fragment key={index}>{part}</Fragment>;
        const writing = linkedinWriting[part.ref];
        return (
          <a key={index} href={writing.href} target="_blank" rel="noopener" data-linkedin-kind={writing.kind}>
            {part.text ?? writing.title}
            <span className="visually-hidden">, on LinkedIn, opens in a new tab</span>
          </a>
        );
      })}
    </p>
  );
}

/** schema.org `mentions` entries for the LinkedIn writing a page links. */
export function linkedinMentions(threads: readonly LinkedInThread[] | undefined) {
  const seen = new Set<string>();
  return (threads ?? []).flatMap((thread) => thread.parts.flatMap((part) => {
    if (typeof part === "string" || seen.has(part.ref)) return [];
    seen.add(part.ref);
    const writing = linkedinWriting[part.ref];
    return [{
      "@type": writing.kind === "article" ? "Article" : "SocialMediaPosting",
      headline: writing.title,
      url: writing.href,
      datePublished: schemaDateTime(writing.published),
      author: { "@id": personId },
      publisher: { "@type": "Organization", name: "LinkedIn" },
    }];
  }));
}
