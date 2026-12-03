# Opening illustration proofs

This is an offline review of the thirteen light-edition opening drawings. It does not load the article's chapter player or test browser scrolling. The registered `ExplainerProof` composition renders the same `ExplainerHero` figure and colour sources as the server-rendered article, cropped to the native 600 × 500 SVG. The CSS defines each actor's route and its scale origin. The renderer only supplies a paused, frame-indexed clock. No motion video is shipped to readers.

From this checkout with its installed dependencies and a local Remotion-compatible headless Chromium:

```sh
ARTICLE_RENDER_BROWSER=/absolute/path/to/chrome-headless-shell \
  node --import tsx tools/render-explainer-proof.mjs /absolute/external/review-directory
```

Each invocation creates a new run directory. Each named filmstrip shows the start, midpoint and settled pose. A successful run also writes a compact `proof-index.png` and `verified.json`, with the source and file hashes, actor identity, print colours and decoded RGB hashes for all five checks. A directory without that manifest is incomplete.

The verifier checks that the drawing moves on both sides of the midpoint, that the 86% pose remains unchanged at 100%, and that the ending matches the same figure with no animation, pixel for pixel. It checks the actual rendered stock, ink, material and spot colour, accounting for authored translucent tints. Interface interaction, dark mode, reduced-motion and deployment require separate page checks.

For an individual timeline in Studio (not needed by the renderer), use `node_modules/.bin/remotion studio remotion/explainer-proof.tsx` and set the `story` prop to an article slug. This proof has its own entry so running the normal social-card and chapter builds never imports it.
