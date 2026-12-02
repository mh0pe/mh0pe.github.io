# Bringing Hope to distributed systems at enterprise scale

A public systems portfolio for Principal AI Architect Madison Hope Steiner, grounded in the public GitHub histories of `mh0pe` and `awsmadi` and professional context from Madison’s LinkedIn profile.

The site uses a six-part path: Pressure → Constraint → Decision → Implementation → State → Source. It leads with what teams can now do, keeps availability separate from upstream adoption, and lets readers open the exact release, pull request, branch, repository, or documentation behind each supportable claim.

Primary routes:

- `/work/` and four deep system cases
- `/proof/` for the public work, status language, and optional model context
- `/decisions/` and `/method/` for the architecture grammar
- `/capabilities/` for the nine-system atlas
- `/about/` for career and organizational context

The homepage is static-first. Its living-system illustrations are complete in the HTML and use short, one-time motion only when they enter the viewport.

## Browser acceptance

```bash
npm ci
npm run build:pages
npm run preview:pages
```

Use `npm run dev` only while changing source. The static preview above is the acceptance path and avoids development-only module loading.

## Validation

```bash
npm run lint
./node_modules/.bin/tsc --noEmit --incremental false
npm run build:pages
node --test --test-concurrency=1 tests/*.test.mjs
npm audit
```

`npm test` is an alternative combined build-and-test command. Do not run it after
`build:pages` unless you intend to build again. Keep `TMPDIR` on a volume with
adequate free space for both the build and the test suite.

## Discovery

Search engines and feed readers find the site through four files at its root:
`robots.txt`, `sitemap.xml`, `llms.txt`, and `feed.xml`. The feed is generated
from the article catalog by `tools/build-feed.mjs` during every build and is
not committed. Each item carries the whole essay in `content:encoded` and its
social card as `media:content`. Every page links to the feed from its head and
its footer, `robots.txt` lists it as a second sitemap, and every page carries
`rel="me"` links to the same profiles the Person schema lists.

After each deployment the workflow runs `tools/notify-indexnow.mjs`, which
tells IndexNow (Bing and the other participating search engines) about any URL
the push added to `sitemap.xml`. To submit every URL, run the workflow manually
with `indexnow_all` checked. The key in `public/c6fb7dcb476b90e27fced94d329d965d.txt`
is public by design; search engines read it to confirm the request came from
this site.

`robots.txt` grants every Content Signal (`search`, `ai-input`, `ai-train`).
The export also writes a Markdown version of every route next to its HTML, at
the page URL with `index.html.md` appended, links it from the page head as
`rel="alternate" type="text/markdown"`, and collects the canonical pages in
`llms-full.txt`. GitHub Pages cannot vary a response on the `Accept` header,
so agents find the Markdown through those links and `llms.txt`.

## Analytics

The export bundles `posthog-js` into two same-origin scripts: a small
`/analytics.js` runtime on every page, which wires the custom events in
`app/components/analytics-entry.ts`, and the content-named SDK it loads after
the page's own scripts. It reports only from the production origin and keeps
visitors and sessions in a first-party cookie. Set `VITE_POSTHOG_PROJECT_TOKEN`
and `VITE_POSTHOG_HOST` in the environment or an ignored `.env` file (see
`.env.example`); without them a local export leaves analytics out. The Pages
workflow sets both, and the content security policy allows only PostHog's US
ingestion and asset hosts.

## Article dates

`app/data/article-dates.json` holds three dates for each article, and each
states only what it can support:

- `published`: the day the article first went live on this site.
- `work`: the span of the changes the article is about. It is the earliest and
  latest date among the cited pull requests and commits listed in `basis`.
- `updated`: the day of the latest substantive revision. Leave it out until
  there is one.

Each article shows "Covers work from …" and "Posted …", and repeats the dates
in its schema, the feed, and the sitemap. To record a real revision, edit the
article, set `updated` to that day, run `npm run dates:stamp`, and commit both
files. The next deployment tells IndexNow about the re-dated URL. Tests reject
a posting date before the site launched, any date in the future, and a work
span that differs from the cited sources.

## Deployment

The published site at [mh0pe.github.io](https://mh0pe.github.io) deploys from
`main` through GitHub Pages. The workflow builds Vinext, renders every
canonical route into static HTML, validates local references and metadata, and
uploads only the browser-facing artifact.

```bash
NEXT_PUBLIC_SITE_URL=https://mh0pe.github.io npm run build:pages
```

Original site code is ISC-licensed; third-party adaptations retain the terms in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Professional context is self-reported and does
not imply employer endorsement. The site is personal and does not speak for
any current or former employer.
