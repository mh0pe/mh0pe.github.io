# Portfolio integration and review: December 2, 2026

Preview only. The candidate descends directly from public main at `8658c55e8f8b48ffea1856a228bace521eadc84a`, whose root is the squashed `527eaed`. The old editorial checkout had no common Git ancestor with this history. Its uncommitted work remains intact there. Only its source, test, and plan changes were carried forward, using the old base for the three-way application and rebuilding generated files from the combined sources.

## What carries forward

- Dated essays, LinkedIn discussion and mentions, structured breadcrumbs, Markdown copies, sitemap, RSS, WebSub and existing analytics wiring from public main. No new tracking was added.
- The earlier project-first entry, direct navigation, case-study decisions, named capability shortcuts, experience and credential hierarchy, keyboard navigation, and article-specific motion and stills. Homepage essay selection remains editorially curated, and legacy links still land.
- Visible and structured project breadcrumbs now use the same wording as the main navigation. The journal's recent list and the feed share a publication-date sort. RSS includes the same LinkedIn passages, technical notes and related project links as the essays; the interactive diagrams remain on the site.

## Five review lenses

| Lens | Findings and decisions |
| --- | --- |
| NoSlop | Lead with the named Automated Security Helper change and a link readers can check. Keep article wording that states a real proof boundary, quoted commit subjects, and the independence disclosure. Check new copy for generic claims and em dashes rather than rewriting published titles to satisfy a count. |
| Impeccable | Retain the editorial type and color system rather than changing the brand during integration. Shared chrome, project links, diagram captions and paired themes stay coherent. The changed-file detector was run. The 320 to 1440 px sweep and browser journey checks provide additional verification. |
| UI/UX Pro Max | Focus must stay clear of the sticky header when jumping to projects; topic filters move focus to the results. Reduced-motion readers get the same explanation and source links, including both security package labels. The keyboard, 200% text, and reduced-motion browser checks passed. |
| Taste | The first mobile screen names a concrete piece of work and gives a clear next step. The stock layout checker reports the absence of its own `.wrap` class (the portfolio uses `.shell`); it does not assess this custom layout. The copy checker flags contrast phrasing on nine essays and three main pages. Some hits are authored proof distinctions, site disclosure, commit subjects or published titles, and were retained. The performance run flags 25 badge images loaded at 320 px for tiles displayed at 112 or 128 px. That is the clearest actionable follow-up: add appropriately sized local variants without changing issuer links or the credential record. |
| NotFair SXO | 45/50 search-result presentation and 43/50 post-click for the reviewed upstream source, heuristic only. The candidate keeps 27 indexable routes, uses a descriptive search title for the writing index, and improves date ordering and feed coverage. CTR, indexing and field performance were not measured; no account connection was used. |

## Acceptance evidence

- Lint, TypeScript and static Pages build passed. 920 tests passed, zero failed. The production-only analytics bundle test skipped by design because the local preview has no PostHog settings.
- 360 viewport and theme combinations across 30 exported routes passed, with 70 screenshots. An independent output check found no broken internal fragments or duplicate IDs and verified the 29 content-addressed route stylesheets.
- All 13 essays exercised in Chrome: 43 moving scenes, 43 readable stills, plus blocked-player and no-JavaScript fallbacks. The phone test verifies that the security diagram's two labels are visible, separate, and inside the view. Keyboard testing covered the landing-to-source journey, catalog jumps, filters, legacy links and Models recovery.
- The Taste local homepage sample found no failed requests at either width and measured layout shift of 0.000 at 390 px and 0.004 at 1440 px. This was one local run at each width, not field data or a physical-device audit.

No changes were pushed or deployed. NotFair accounts, analytics event delivery, indexing and WebSub notifications were not exercised. Upstream's existing production analytics configure browser persistence and copied-text autocapture. Those are privacy choices to review separately before changing any tracking settings.
