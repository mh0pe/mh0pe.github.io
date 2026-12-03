# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools==4.60.1", "Brotli==1.2.0"]
# ///
"""Regenerate the two checked-in reading subsets: uv run tools/build-reader-fonts.py.

Normal builds do not run Python. Original OFL files, faces and variable weight
ranges stay available. Only the initial transfer for English pages changes.
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont


FONT_DIR = Path(__file__).resolve().parents[1] / "public" / "fonts"
# ASCII prose, spaces, frequent Latin symbols and editorial punctuation. The
# complementary ranges in portfolio-v3.css use the untouched original face.
RANGES = [(0x20, 0x7E), (0xA0, 0xA0), (0xB0, 0xBF), (0xD7, 0xD7),
          (0x14D, 0x14D), (0x2000, 0x2BFF)]
POINTS = {p for start, end in RANGES for p in range(start, end + 1)}


def axes(font):
    return [(a.axisTag, a.minValue, a.defaultValue, a.maxValue) for a in font["fvar"].axes]


for style in ["", "-italic"]:
    original = FONT_DIR / f"newsreader-variable{style}.woff2"
    output = FONT_DIR / f"newsreader-reading{style}.woff2"
    with TTFont(original, recalcTimestamp=False, recalcBBoxes=False) as face:
        source_cmap = face.getBestCmap()
        metrics = {p: face["hmtx"][g] for p, g in source_cmap.items()}
        source_axes = axes(face)
        options = subset.Options()
        options.layout_features = ["*"]
        engine = subset.Subsetter(options)
        engine.populate(unicodes=POINTS)
        engine.subset(face)
        face.save(output)
    with TTFont(output) as result:
        cmap = result.getBestCmap()
        # Layout closure may retain an alias outside the requested ranges:
        # it is not selected by CSS but its metrics must also stay intact.
        assert (metrics.keys() & POINTS) <= cmap.keys() <= metrics.keys()
        assert all(result["hmtx"][g] == metrics[p] for p, g in cmap.items())
        assert axes(result) == source_axes
    print(f"{original.name}: {original.stat().st_size:,} → {output.stat().st_size:,} bytes")
