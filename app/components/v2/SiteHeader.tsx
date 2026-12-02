/* eslint-disable @next/next/no-html-link-for-pages -- native anchors keep the exported GitHub Pages build free of RSC navigation requests. */
import { publicSources } from "../../data/portfolio-v2";

export const landingNavigation = [
  { key: "work", label: "Projects", href: "/work/" },
  { key: "writing", label: "Writing", href: "/blog/" },
  { key: "philosophy", label: "Philosophy", href: "/method/" },
  { key: "experience", label: "Experience", href: "/about/" },
  { key: "connect", label: "LinkedIn", href: publicSources.linkedinMadison.href },
] as const;

function NavigationLinks({ current, activeSection }: { readonly current?: string; readonly activeSection?: string }) {
  const section = activeSection ?? current;
  const activeKey = section === "method"
    ? "philosophy"
    : section === "about" || section === "credentials"
      ? "experience"
      : section === "blog" ? "writing" : section;
  const currentKey = current === "credentials" ? undefined : activeSection ? undefined : activeKey;

  return (
    <>
      {landingNavigation.map((item) => (
        <a
          href={item.href}
          key={item.href}
          className={item.key === "connect" ? "primary-nav__conversation" : undefined}
          data-active-section={activeKey === item.key ? "true" : undefined}
          aria-current={currentKey === item.key ? "page" : undefined}
          target={item.key === "connect" ? "_blank" : undefined}
          rel={item.key === "connect" ? "noopener" : undefined}
        >
          {item.label}
          {activeKey === item.key && currentKey !== item.key ? <span className="visually-hidden">, current section</span> : null}
          {item.key === "connect" ? <span className="visually-hidden">, opens in a new tab</span> : null}
        </a>
      ))}
    </>
  );
}

export function ThemeToggle() {
  return (
    <button
      className="theme-toggle"
      type="button"
      data-theme-toggle
      disabled
      aria-label="Toggle color theme"
      suppressHydrationWarning
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <g className="theme-toggle__sun">
          <circle cx="12" cy="12" r="3.25" />
          <path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M19.07 4.93l-1.56 1.56M6.49 17.51l-1.56 1.56" />
        </g>
        <path className="theme-toggle__moon" d="M18.8 15.4A7.7 7.7 0 0 1 8.6 5.2 7.8 7.8 0 1 0 18.8 15.4Z" />
      </svg>
      <span>Theme</span>
    </button>
  );
}

export default function SiteHeader({ current, activeSection }: { readonly current?: string; readonly activeSection?: string }) {
  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <a className="site-identity" href="/">
          <span className="site-identity__mark" aria-hidden="true">M<span>H</span>S</span>
          <span className="site-identity__name">Madison <em>Hope</em> Steiner</span>
          <small>Principal AI Architect</small>
        </a>

        <nav className="primary-nav" aria-label="Primary navigation">
          <NavigationLinks current={current} activeSection={activeSection} />
        </nav>

        <ThemeToggle />

        <details className="mobile-nav">
          <summary>
            <span>Menu</span>
            <span className="mobile-nav__glyph" aria-hidden="true"><i /><i /></span>
          </summary>
          <nav aria-label="Mobile navigation">
            <NavigationLinks current={current} activeSection={activeSection} />
          </nav>
        </details>
      </div>
    </header>
  );
}
