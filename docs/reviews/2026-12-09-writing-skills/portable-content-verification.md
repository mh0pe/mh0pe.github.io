# Portable content verification

Verified December 9, 2026, Pacific, after the final 45-block build and export completed. Rechecked after the final cloud-diagram highlight correction; the article block data is unchanged.

**Result: all 13 articles and all 45 evidence blocks survive HTML, RSS, and Markdown. All 940 equality checks passed, with zero mismatches. All 12 negative controls were detected.**

The final source contains 28 code blocks, 4 output blocks, and 13 tables. Block kind is separate from provenance: a table can also reproduce recorded output. This check read 27 exported files: 13 article HTML files, 13 Markdown companions, and one RSS feed. It did not alter application code or generated artifacts.

## Measured coverage

| Article slug | Source blocks | HTML | RSS | Markdown | Failures |
| --- | ---: | ---: | ---: | ---: | ---: |
| workspace-security | 3 | 3 | 3 | 3 | 0 |
| one-definition-many-agent-tools | 6 | 6 | 6 | 6 | 0 |
| reproducible-security-checks | 3 | 3 | 3 | 3 | 0 |
| security-feedback-where-you-work | 2 | 2 | 2 | 2 | 0 |
| handoffs-that-carry-the-work | 2 | 2 | 2 | 2 | 0 |
| integrity-bound-yarn-pnp-for-bazel | 4 | 4 | 4 | 4 | 0 |
| typed-svg-dom | 4 | 4 | 4 | 4 | 0 |
| aws-labs-mcp | 3 | 3 | 3 | 3 | 0 |
| cloud-runtime | 5 | 5 | 5 | 5 | 0 |
| zero-findings | 4 | 4 | 4 | 4 | 0 |
| slowest-shard | 3 | 3 | 3 | 3 | 0 |
| support-is-a-matrix | 2 | 2 | 2 | 2 | 0 |
| where-the-proof-stops | 4 | 4 | 4 | 4 | 0 |
| **Total** | **45** | **45** | **45** | **45** | **0** |

## Method and controls

The expected data was read from the final TypeScript article catalog and independently compared with the published artifacts. A second extraction confirmed that the frozen source snapshot exactly matches the final catalog. The comparison used a Python HTML parser, the standard XML parser for RSS content, and independent Markdown fence, table, caption, and link parsing. It did not invoke the site renderer or Markdown exporter to calculate expected output.

Checks cover article presence; evidence-block count and order; titles; provenance labels; captions; each block's source-link labels and URLs; language identifiers; complete table column and row content; and exact code/output text. The new Nix forwarding excerpt and PnP integrity record are included.

HTML and RSS code/output text was entity-decoded and compared character for character. Markdown payloads retained indentation, blank lines, punctuation, and trailing whitespace. The mandatory line break before a closing Markdown fence was treated as fence syntax when the source had no terminal newline. Eight source payloads have a terminal newline, and five contain internal blank lines; these cases passed.

Negative controls changed one indentation space, caption text, source URL, and table cell in an in-memory expected record, then compared each against HTML, RSS, and Markdown. All four mutations were detected in all three formats. The controls changed no product or export file.

| Check group | Comparisons | Result |
| --- | ---: | --- |
| RSS article inventory | 1 | Pass |
| Article block counts and ordering | 39 | Pass |
| HTML/RSS provenance attributes | 90 | Pass |
| Titles and visible provenance labels | 270 | Pass |
| Captions | 135 | Pass |
| Block source-link labels and URLs | 135 | Pass |
| Exact code/output text and language | 192 | Pass |
| Complete table columns and rows | 78 | Pass |
| **Total** | **940** | **Pass** |

This result concerns portability of the evidence blocks. Visual layout, the broader test suite, and the behavior of the external implementations cited in the articles are separate checks.

## Source and checker binding

Hashes use SHA-256. The source snapshot contains the article slugs and titles, source records, and ordered block data, including payloads and captions.

- Final expected-data snapshot: `e6a1b8bf5f2b2385d3781acd689c42dd6b96670a8b11e6eca0841526d8f36f1e`
- Independent comparison script: `b5cb052dc30c443b8fcfbb1c31924e62535905a9cdfe2368b7b202591aac2de5`
- Complete comparison receipt: `c9c29021f250e583009812dc1275c048d3478e4c4dcf00dbac57fa0b862daec2`

## Final artifact hashes

Paths are relative to the repository root. Article Markdown is exported as `index.html.md`; RSS is `pages-dist/feed.xml`.

| Exported artifact | SHA-256 |
| --- | --- |
| `pages-dist/blog/aws-labs-mcp/index.html` | `97a0a232a2a0c2aab5063912d6dbb414653539e11faece52d7662be84538fd49` |
| `pages-dist/blog/aws-labs-mcp/index.html.md` | `b35954247829f0be2ecb3e864acf71ecc4e6fec17ea6f1e847d9515c5551cf1d` |
| `pages-dist/blog/cloud-runtime/index.html` | `ffb69ab5494b473bef3d1d97d6cc254e402f4cee4c7316d5834b1a0d58ff58c7` |
| `pages-dist/blog/cloud-runtime/index.html.md` | `b330c656cad64cc97adc34808f5de800930f5d18dabd049f502316a70ffc4ae7` |
| `pages-dist/blog/handoffs-that-carry-the-work/index.html` | `a91997826890f2a19bd26296c44745e080ba4f489494c6bf0c21f0715af587bd` |
| `pages-dist/blog/handoffs-that-carry-the-work/index.html.md` | `f38cdadc91c7311b4c6422636e2eb9ebfc603cc04e7685e6599a95f2426bf9ed` |
| `pages-dist/blog/integrity-bound-yarn-pnp-for-bazel/index.html` | `4d2318d28839fc0b8eea3b8d01db54ca9c96ba9364b0d904f92d120a30fed2c1` |
| `pages-dist/blog/integrity-bound-yarn-pnp-for-bazel/index.html.md` | `020a34f8280f0e0ac96ea0e0928fcd6180fa775b6c095fc883220431197f3d26` |
| `pages-dist/blog/one-definition-many-agent-tools/index.html` | `45a5e475920141e4e5b281229e1f2b33bef2226ebcda2af542685da617557c26` |
| `pages-dist/blog/one-definition-many-agent-tools/index.html.md` | `63a0f3f1784bce75fa4e5a95b174e33dcf7bd9b74109036fa20fde59884e9670` |
| `pages-dist/blog/reproducible-security-checks/index.html` | `ab19bfce1a95bc1f1fbe4f9f5b01bc6c0bf30c9cca10f2d079c9d0f21802e2d4` |
| `pages-dist/blog/reproducible-security-checks/index.html.md` | `d8093a583bbda9cf84d10a64a04a5be6c761061664951934dff5ee15311633cd` |
| `pages-dist/blog/security-feedback-where-you-work/index.html` | `fd0a7a42e5e1ba56b9c3ec4ffea06af11995e7ee41462a4385d44aa56a2ac776` |
| `pages-dist/blog/security-feedback-where-you-work/index.html.md` | `d67856435dec45508c406ae776f0942e1b0a77d54fbc19fadfb0e825b3f9d159` |
| `pages-dist/blog/slowest-shard/index.html` | `340c5b83d467032cc959205d767feae72b0044ba3e4d909b9ea5af6f5124277a` |
| `pages-dist/blog/slowest-shard/index.html.md` | `18dbf4f14b36e0223ecf9288f0be053c05a25adb77ad55b4a4782cbf26ae3560` |
| `pages-dist/blog/support-is-a-matrix/index.html` | `ddb325664442ff9f46074e367f3fd44e4301542f0a7e54e3d28f21c7cb31ba6c` |
| `pages-dist/blog/support-is-a-matrix/index.html.md` | `797e01cdade77d542a196dcc6d48fa2494d7f39cc028a4e2c1dc685a27ca2f58` |
| `pages-dist/blog/typed-svg-dom/index.html` | `2bb2e5212dcaed1a01a03541b93716a82e40087014f073cd9837319e5414532f` |
| `pages-dist/blog/typed-svg-dom/index.html.md` | `a117707c0d123fe790b96b99dbbc65fa28fb9656631949fc7eaa1c21678df94d` |
| `pages-dist/blog/where-the-proof-stops/index.html` | `20c72fba5253dabd6df85fb934cfc29607bc6119b447d9c4298cd9eeafabaeaf` |
| `pages-dist/blog/where-the-proof-stops/index.html.md` | `692323de2d716636d6c8fbf5bf01f855498bdc49d71a681e2272d1f1704afb63` |
| `pages-dist/blog/workspace-security/index.html` | `56b5afcb1ddbe5e5f8a1c8ff11351d2571427739a659fd67f871f80a141e3814` |
| `pages-dist/blog/workspace-security/index.html.md` | `09545ee52f6715e9aa12f9e6730ed4578ff215fefe2703b404683ed7b6a9bb6c` |
| `pages-dist/blog/zero-findings/index.html` | `63e01b4d23956b8b717386d217aaab0eff69d2e9b2ba37cbbe6355c378e903a3` |
| `pages-dist/blog/zero-findings/index.html.md` | `48e42ef4b3a72019d548187a9bc76a0c5c8bb2cb3f5b0bc88874567f30b47d05` |
| `pages-dist/feed.xml` | `2b2282aa0678fd4b4a2fbc06a46df0ac7489404eab5cafee9efef2535907a9f0` |
