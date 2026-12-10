# Cloud article visual alignment

Date: December 9, 2026

The revised cloud article follows AWS CDK pull request #38675: the documented Jest configuration named `aws-cdk-lib/testhelpers/jest-cleanup`, while the package exported `aws-cdk-lib/testhelpers/jest-autoclean`. The writing task confirmed the exact paths and the check in `packages/aws-cdk-lib/scripts/verify-doc-examples-resolve.ts` at commit `1c596d4ea1db266929c9e275991f3d59d59c7c53`.

The previous opening illustrated an `Fn::ForEach` diff and the first two chapter panels led with loop previews and hotswap. Those examples no longer explained the revised article's opening. The hero now compares the documented path with the actual export. The four panels show Failure, Correction, Check, and Related work. The first three chapter citations point to the documentation fix; the final panel identifies jsii changes as separate work with their own reviews.

The check caption limits its claim to documented path resolution. It does not claim that every example's behavior was tested. Full error and import names remain in accessible descriptions and mobile reading guides, where readers do not need to decipher SVG labels.

## Preserved behavior

The public story and section IDs remain unchanged, including `preview`, `iterate`, `examples`, and `runtime`. The four windows retain their original positions, sizes, transform formulas, selection behavior, frame ranges, and reverse-entry intervals. Internal window IDs remain `preview`, `iterate`, `learn`, and `execute`. The opening retains its two-sheet composition and native motion behavior. Its CSS actor is renamed from `loop-in-diff` to `corrected-import` with the same movement parameters.

## Verification

The focused existing tests passed:

```sh
node --test --test-name-pattern='four-part capability|all reverse prefixes|mobile capability scenes' tests/article-story-contract.test.mjs
```

All three selected cases passed. They verify the actual helper names, chapter citation mapping, bounded claim about the check, fixed window foundations, reverse-entry behavior, and the four visible mobile titles. Focused ESLint also passed for the edited scene, data, and test files.

Static PNG renders of the hero and the first chapter were inspected. The long error name was reduced to fit its existing paper boundary. Exact error text also remains in the surrounding caption and mobile guide.

Only the four `cloud-runtime` hashes in `tests/fixtures/article-forward-geometry-wada.json` were refreshed. The update script verified that no other chapter hash changed. The frozen fixture hashes include text and accessible descriptions, so these intentional semantic changes required new cloud expectations even though the window foundations and animation ranges were preserved.

The root task owns the final static site build and browser acceptance. No publication, commit, or push was performed by this task.

## Final phone rendering correction

The final dark phone screenshot showed the moving `corrected-import` highlight painting over part of the fixed `jest-cleanup` label at an intermediate position. Its path now uses `fill="none"` instead of `fill={tintedPaper}`. The outline, path coordinates, stroke width, motion offset, actor structure, and stationary labels remain unchanged.

A focused current-source render confirmed that the actor contains one unfilled path and no text, both helper names remain outside it, and the original path and `-182px 19px` movement are preserved. The existing `editorial-motion gates` case in `edition-paper.test.mjs` and focused ESLint passed. These checks do not depend on an older page export. The root task will rebuild the page and inspect the affected animated phone view.
