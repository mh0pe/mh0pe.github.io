import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { preload } from "react-dom";
import { personaBootstrap } from "./data/persona-bootstrap";
import { syndicationProfiles } from "./data/portfolio-v2";
import { socialImageFor } from "./data/social";

const title = "Madison Hope Steiner | Principal AI Architect";
const description =
  "Principal AI Architect Madison Hope Steiner (mh0pe, awsmadi) helps teams govern, ship, and scale AI, security, cloud, and developer systems.";
// Google picks the SERP site name from WebSite.name and og:site_name, so both
// stay the plain personal name (a long tagline made Google fall back to "GitHub").
const siteName = "Madison Hope Steiner";
const siteAlternateNames = ["Madison Steiner", "mh0pe"] as const;
const canonicalUrl = "https://mh0pe.github.io/";
const profileUrls = [
  "https://github.com/mh0pe",
  "https://github.com/awsmadi",
  "https://www.linkedin.com/in/madisonhsteiner",
  "https://www.credly.com/users/madisonhsteiner",
  "https://www.codementor.io/@madisonsteiner",
  ...syndicationProfiles.map((profile) => profile.href),
] as const;

const themeBootstrap = `(() => {
  let saved = null;
  try {
    const candidate = localStorage.getItem("mhs-color-theme");
    saved = candidate === "light" || candidate === "dark" ? candidate : null;
  } catch {}
  const theme = saved ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();`;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${canonicalUrl}#madison-hope-steiner`,
      name: "Madison Hope Steiner",
      alternateName: ["Madison Steiner", "mh0pe", "awsmadi"],
      url: canonicalUrl,
      image: `${canonicalUrl}portraits/madison-outdoor-720.webp`,
      jobTitle: "Principal AI Architect",
      description,
      sameAs: profileUrls,
      knowsAbout: [
        "Distributed systems",
        "AI infrastructure",
        "Cloud architecture",
        "Security engineering",
        "Agent orchestration",
        "Model Context Protocol",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${canonicalUrl}#website`,
      url: canonicalUrl,
      name: siteName,
      alternateName: siteAlternateNames,
      description,
      author: { "@id": `${canonicalUrl}#madison-hope-steiner` },
      publisher: { "@id": `${canonicalUrl}#madison-hope-steiner` },
    },
  ],
};

function configuredSiteOrigin(): string | null {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configured) {
    return null;
  }

  try {
    const url = new URL(configured);
    if (
      url.protocol !== "https:" &&
      !(
        url.protocol === "http:" &&
        (url.hostname === "localhost" || url.hostname === "127.0.0.1")
      )
    ) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const incoming = await headers();
  const host = incoming.get("x-forwarded-host") ?? incoming.get("host");
  const localHost =
    host?.match(/^(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/)?.[0] ?? null;
  const origin =
    configuredSiteOrigin() ??
    (localHost ? `http://${localHost}` : "https://mh0pe.github.io");
  const socialImage = socialImageFor("/");

  return {
    metadataBase: new URL(origin),
    title,
    description,
    applicationName: siteName,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    authors: [{ name: "Madison Hope Steiner", url: canonicalUrl }],
    creator: "Madison Hope Steiner",
    publisher: "Madison Hope Steiner",
    category: "Technology",
    // Let search results and AI answers quote and preview pages in full. Alias
    // and missing routes override this with noindex.
    robots: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
    keywords: [
      "Madison Hope Steiner",
      "mh0pe",
      "awsmadi",
      "Principal AI Architect",
      "distributed systems",
      "AI infrastructure",
      "security engineering",
      "cloud architecture",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      url: new URL("/", origin).toString(),
      siteName,
      locale: "en_US",
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: socialImage.url, alt: socialImage.alt }],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf5eb" },
    { media: "(prefers-color-scheme: dark)", color: "#111314" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  preload("/fonts/instrument-sans-variable.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  preload("/fonts/newsreader-reading.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Notes from the work | Madison Hope Steiner"
          href="/feed.xml"
        />
        {/* rel="me" states that these profiles and this site belong to the
            same person. The Person schema below lists the same URLs. */}
        {profileUrls.map((url) => (
          <link rel="me" href={url} key={url} />
        ))}
        {/* PostHog is the only third-party origin. The SDK ships same-origin as
            /analytics.js; its hosts receive events and serve lazy-loaded
            extensions such as session replay. Keep in step with the export. */}
        <meta
          httpEquiv="Content-Security-Policy"
          content="default-src 'self'; base-uri 'self'; connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com; font-src 'self'; form-action 'self'; img-src 'self' data:; object-src 'none'; script-src 'self' 'unsafe-inline' https://us-assets.i.posthog.com; style-src 'self' 'unsafe-inline'; worker-src 'self' blob: data:"
        />
        {/* Outbound links always carry the full referring page (HTTPS → HTTPS), so
            LinkedIn, GitHub and other destinations can see which page sent the visit. */}
        <meta name="referrer" content="no-referrer-when-downgrade" />
        <script
          data-static-runtime="theme-bootstrap"
          dangerouslySetInnerHTML={{ __html: themeBootstrap }}
        />
        {/* Classifies the visit and picks the layout before the first paint. */}
        <script
          data-static-runtime="persona-bootstrap"
          dangerouslySetInnerHTML={{ __html: personaBootstrap }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        <script data-static-runtime="theme" src="/theme.js?v=20261003-palette" defer />
        <script data-static-runtime="interactions" src="/interactions.js?v=20260930-clarity" defer />
      </head>
      <body className="hope-brand">{children}</body>
    </html>
  );
}
