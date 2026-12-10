# Deterministic easing across supported Node runtimes

Date: December 9, 2026, Pacific.

## Release finding

The first release build after merging the writing revision passed 1,012 tests and failed one forward-SVG snapshot test. Unlike the local build, this release included analytics configuration, so there were no skipped tests. The failed run is [48449443444](https://github.com/mh0pe/mh0pe.github.io/actions/runs/48449443444).

The earlier local audit used Node 24.22.3. Release CI uses Node 22.23.3. Running the same reviewed source under both versions reproduced the discrepancy: the original workspace and handoff middle hashes are valid under Node 22, while the replacement values match Node 24. **The earlier classification of these two fixtures as stale was incorrect and is withdrawn.** The baseline-source comparison itself remains valid for the runtime in which it was performed.

The two runtimes differed in five accepted frames. The distinguishing values were opacities about one floating-point bit apart; one raw transform also differed below the existing nine-decimal coordinate precision. For example, workspace frame 430 produced `0.3254814814814815` in Node 22 and `0.32548148148148154` in Node 24.

## Correction

The shared easing function still uses the same clamped, piecewise cubic curve. Its cube is now calculated with explicit multiplication:

```ts
const t = clamp(value);
const n = t < .5 ? t : -2 * t + 2;
const cube = n * n * n;
return t < .5 ? 4 * cube : 1 - cube / 2;
```

This removes the differing exponentiation implementation from the calculation. ECMAScript specifies [exponentiation as implementation-approximated](https://tc39.es/ecma262/#sec-numeric-types-number-exponentiate), while [multiplication follows binary64 arithmetic](https://tc39.es/ecma262/#sec-numeric-types-number-multiply).

The normalizer, snapshot assertion, frame ranges, and article content are unchanged. The test does not accept alternate hashes or introduce a wider tolerance. Eight expected hashes were refreshed only after the complete comparison described below; the remaining 21 are unchanged from the reviewed Node 24 result.

## Verification

- All 29 accepted ranges produce identical hashes under Node 22.23.3 and Node 24.22.3 after the correction.
- The comparison covers all 3,969 accepted frames. Text, palette, element structure, attribute sets, and nonnumeric content remain exact.
- At the existing canonical precision, only 22 frames differ from the reviewed renderer, and those differences are exclusively opacity roundoff. The maximum opacity difference is `1.1102230246251565e-16`.
- Before canonicalization, 65 frames differ. Transform and point-coordinate differences are at most `2.2737367544323206e-13`, below the existing nine-decimal coordinate precision.
- An independent review sampled 1,000,001 inputs. The curve remained monotonic and bounded by zero and one; the maximum old/new difference was `1.1102230246251565e-16`. Clamp endpoints and Infinity/NaN behavior were unchanged.

[runtime-rendering-correction.json](runtime-rendering-correction.json) records the versions, V8 revisions, original differing frames, all final hashes, every changed numeric attribute, source and normalizer hashes, and the failed release reference. It supersedes the stale-fixture interpretation in the initial review without changing any article's prose, examples, citations, or publication metadata.
