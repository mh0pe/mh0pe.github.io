---
title: "Live SVG values in Lightpanda"
description: "Changing one rectangle connects prototype identity, live values, and geometry in Lightpanda's SVG implementation."
url: https://mh0pe.github.io/blog/typed-svg-dom/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# A live SVG width is more than a number

**A radius that stays attached** Change the radius attribute from 12 to 24 and the same live SVG value reflects 24. The circles illustrate that relationship in the document model, not a browser rendering result.

Changing one rectangle connects prototype identity, live values, and geometry in Lightpanda's SVG implementation.

[Lightpanda #3012: SVG prototype foundations](https://github.com/lightpanda-io/browser/pull/3012)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

Lightpanda Browser engineering

**In this article**

Seven layers of the SVG model

At a glance

Follow the actual assertions behind a typed SVG property, then see why those dependencies shaped seven separate contributions.

The rectangle starts with width 30. A test assigns 35 through rect.width.baseVal.value, then expects the width attribute to read '35' and getBBox().width to return 35. Those three observations connect a JavaScript property, a document attribute, and a geometry calculation. Implementing only one of them would leave an SVG API that looks present but behaves inconsistently.

I used contracts like this to split a broad Lightpanda SVG prototype into seven contributions: type foundations, live values, collections, geometry, structure, resources, and text. All seven merged. The rectangle test gives a smaller way into that work than a feature list, because each expected result explains what the next layer depends on.

## Keep the property attached to the element.

The geometry fixture begins with this rectangle. Its typed width property is an SVGAnimatedLength. Repeated reads must retain object identity, and baseVal must remain connected to the element's attribute. Returning a newly parsed number on every read would satisfy a one-time value check while failing the API that callers actually use.

Seven plates assemble beneath the letter A. The first three foundations are highlighted: prototypes, live values and collections.

**Build beneath the picture.**

Seven layers of SVG document-model work. This is an anatomy, not a rendering demonstration.

**Diagram key**

**Prototypes**
Identity and inheritance.

**Live values**
Attribute-linked values.

**Collections**
Live lists.

**Geometry**
Paths, lengths, points and bounds.

**Structure**
Document organization.

**Resources**
Reusable graphics.

**Text metrics**
Fallback measurements.

- [Lightpanda #3012: SVG prototype foundations](https://github.com/lightpanda-io/browser/pull/3012)
- [Lightpanda #3034: live scalar values](https://github.com/lightpanda-io/browser/pull/3034)
- [Lightpanda #3030: live collection semantics](https://github.com/lightpanda-io/browser/pull/3030)

**The rectangle in the geometry fixture** Source excerpt

```html
<rect id=rect x="10" y="20" width="30" height="40" rx="20"></rect>
```

Exact element from geometry.html inside its enclosing SVG document.

- [Actual rectangle, pathLength, and line-query assertions](https://github.com/lightpanda-io/browser/blob/952a860119da3f48060515679197cf1168fde318/src/browser/tests/element/svg/geometry.html)

The selected assertions check identity before mutation. They then write through baseVal and read the string attribute and animVal. The two value objects are distinct: the animated value is readable, but assigning to it throws NoModificationAllowedError. A live object therefore needs a stable relationship to the element and an explicit rule about which side can be changed.

**Identity and live mutation are both tested** Source excerpt

```javascript
const rect = $('#rect');
testing.expectEqual(true, rect.x instanceof SVGAnimatedLength);
testing.expectEqual(true, rect.x === rect.x);
testing.expectEqual(true, rect.width.baseVal === rect.width.baseVal);
testing.expectEqual(false, rect.width.baseVal === rect.width.animVal);
testing.expectEqual(30, rect.width.baseVal.value);
rect.width.baseVal.value = 35;
testing.expectEqual('35', rect.getAttribute('width'));
testing.expectEqual(35, rect.width.animVal.value);
testing.expectError('NoModificationAllowedError', () => { rect.width.animVal.value = 5; });
```

Source assertions from the typedShapeProperties test. Its harness supplies $ and testing; these are test expectations.

- [Actual rectangle, pathLength, and line-query assertions](https://github.com/lightpanda-io/browser/blob/952a860119da3f48060515679197cf1168fde318/src/browser/tests/element/svg/geometry.html)

That behavior depends on the type foundation. The first contribution derives SVG prototype chains at compile time so element-specific interfaces inherit the graphics and geometry behavior they need. Live scalar values and collections build on those identities. Splitting them lets a reviewer examine object lifetime and mutation semantics before reasoning about path lengths or bounding boxes.

The next layer is resources. I asked on LinkedIn [why SVG resources are often harder to model than the shapes they style](https://www.linkedin.com/feed/update/urn:li:activity:7505709576437043200/).

## Make the geometry observe the changed state.

A later block in the same fixture reads getBBox() after the width assignment. It expects x = 10, y = 20, width = 35, and height = 40. The method lives on SVGGraphicsElement.prototype, rather than being copied onto every concrete shape. The earlier type and live-value work gives this geometry query a consistent object to inspect.

The plates spread apart but remain one document model. A curved connector joins the illustrated attribute to its live value.

**A value belongs to a living model.**

Geometry and text build on typed values, attributes and collections with specific limits.

**Same object** ** New live behavior**

In the illustration, the radius changes from 12 to 24 through a live value linked to its attribute. Shape geometry and fallback text metrics are separate capabilities; neither is a complete renderer.

**Diagram key**

**Second marker and curved connector: Live values**
Values stay attached to their attributes.

**Third marker: Collections**
Lists stay connected to the document.

**Middle marker: Geometry**
Paths, lengths, points and bounds build on those foundations.

- [Lightpanda #3033: analytic geometry and paths](https://github.com/lightpanda-io/browser/pull/3033)
- [Lightpanda #3031: structural elements](https://github.com/lightpanda-io/browser/pull/3031)
- [Lightpanda #3029: resource elements](https://github.com/lightpanda-io/browser/pull/3029)
- [Lightpanda #3032: text DOM and fallback metrics](https://github.com/lightpanda-io/browser/pull/3032)

**The bounding box sees width 35** Source excerpt

```javascript
let box = $('#rect').getBBox();
testing.expectEqual(10, box.x);
testing.expectEqual(20, box.y);
testing.expectEqual(35, box.width);
testing.expectEqual(40, box.height);
```

A later block in the same committed fixture, following the earlier width mutation.

- [Actual rectangle, pathLength, and line-query assertions](https://github.com/lightpanda-io/browser/blob/952a860119da3f48060515679197cf1168fde318/src/browser/tests/element/svg/geometry.html)

The line fixture makes distance queries easy to check independently. Its endpoints are (1, 2) and (4, 6), so the length is 5 and the point halfway along is (2.5, 4). Those values expose a useful API contract with no rendering screenshot required. The same test file also exercises curves, partial paths, and transformed containers where the calculations are less obvious.

**A distance query with a checkable answer** Source excerpt

```javascript
// Fixture: <line id=line x1="1" y1="2" x2="4" y2="6"></line>
testing.expectEqual(5, $('#line').getTotalLength());
let point = $('#line').getPointAtLength(2.5);
testing.expectEqual(2.5, point.x);
testing.expectEqual(4, point.y);
```

Selected source assertions. The opening comment repeats the fixture element for context; an intervening point-type assertion is omitted.

- [Actual rectangle, pathLength, and line-query assertions](https://github.com/lightpanda-io/browser/blob/952a860119da3f48060515679197cf1168fde318/src/browser/tests/element/svg/geometry.html)

A separate pathLength check writes an SVGAnimatedNumber, rejects invalid numeric assignments, and verifies that the prior attribute value survives. It also verifies that changing an author's pathLength calibration does not change the native geometric length returned by getTotalLength(). Similar-looking numbers can represent different quantities, and the test needs to keep them separate.

This geometry work supplies analytic fill bounds and path queries. The text layer supplies typed text elements and deterministic fallback metrics without a new shaping dependency. Those capabilities let programs inspect the document; they do not imply that Lightpanda paints a page or reproduces every font engine's measurements.

## Let the dependency decide the review boundary.

The seven contributions follow the questions the implementation has to answer. Can JavaScript identify the element? Do typed values stay live? Do collection operations preserve their mutation rules? Can geometry use those values? Structural and resource elements then extend the model, followed by text. A split by file count would not necessarily expose those dependencies.

The seven plates align again. Two separate measurement capabilities stay visible beside the letter.

**Keep the capabilities distinct.**

Geometry and fallback text metrics are specific capabilities, not a full browser renderer.

**Diagram key**

**Dashed outline attached to a letter plate: Geometry**
The bounds of the illustrated letter, not a claim about a full renderer.

**Separate lower-right strip: Text metrics**
Fallback text measurements, not a complete rendering system.

- [Lightpanda #3033: analytic geometry and paths](https://github.com/lightpanda-io/browser/pull/3033)
- [Lightpanda #3032: text DOM and fallback metrics](https://github.com/lightpanda-io/browser/pull/3032)

This ordering also gives failures a more useful location. If width.baseVal is detached, the geometry layer cannot fix the underlying state relationship. If the attribute updates correctly but getBBox() still reads 30, the next investigation belongs in geometry. The test connects the layers while the review structure keeps each layer's reasoning manageable.

For the next browser API, I would begin with a similarly small observable sequence: read a typed value, mutate it, inspect the underlying document, and call a dependent API. Include the invalid operation that must preserve prior state. That sequence gives both implementation and review something firmer than a claim that an interface has been added.

I also wrote about the delivery shape itself, asking whether [a pull request stack can double as an architectural drawing](https://www.linkedin.com/feed/update/urn:li:activity:7502772825108148224/).

- [Lightpanda #3012: SVG prototype foundations](https://github.com/lightpanda-io/browser/pull/3012)
- [Lightpanda #3034: live scalar values](https://github.com/lightpanda-io/browser/pull/3034)
- [Lightpanda #3030: live collection semantics](https://github.com/lightpanda-io/browser/pull/3030)
- [Lightpanda #3031: structural elements](https://github.com/lightpanda-io/browser/pull/3031)
- [Lightpanda #3029: resource elements](https://github.com/lightpanda-io/browser/pull/3029)

**For a closer technical look**

- The displayed assertions are pinned to the geometry contribution at 952a860119da3f48060515679197cf1168fde318. They were inspected, not rerun for this article.
- The linked reviews describe all seven merged layers and their repository and applicable Web Platform Test validation.
- Analytic geometry and deterministic text fallback measurements are scoped capabilities, distinct from painting and a complete font-shaping stack.

## What I take from it

Test the relationship between a typed property, its live document state, and the APIs that consume it, then split the implementation along those dependencies.

## Code and further reading

- [Lightpanda #3012: SVG prototype foundations](https://github.com/lightpanda-io/browser/pull/3012)
- [Lightpanda #3034: live scalar values](https://github.com/lightpanda-io/browser/pull/3034)
- [Lightpanda #3030: live collection semantics](https://github.com/lightpanda-io/browser/pull/3030)
- [Lightpanda #3033: analytic geometry and paths](https://github.com/lightpanda-io/browser/pull/3033)
- [Actual rectangle, pathLength, and line-query assertions](https://github.com/lightpanda-io/browser/blob/952a860119da3f48060515679197cf1168fde318/src/browser/tests/element/svg/geometry.html)
- [Lightpanda #3031: structural elements](https://github.com/lightpanda-io/browser/pull/3031)
- [Lightpanda #3029: resource elements](https://github.com/lightpanda-io/browser/pull/3029)
- [Lightpanda #3032: text DOM and fallback metrics](https://github.com/lightpanda-io/browser/pull/3032)

[Join the conversation about SVG foundations on LinkedIn](https://www.linkedin.com/posts/madisonhsteiner_webapi-derive-svg-prototype-chains-by-mh0pe-activity-7498223977895559168-vUST)

Covers work from July 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- [DEV](https://dev.to/mh0pe/building-svg-in-lightpanda-3gl4)
- [Hashnode](https://mh0pe.hashnode.dev/typed-svg-dom)
- In editorial review at HackerNoon
- [daily.dev](https://daily.dev/posts/gdoj463zj)

- [SVG](https://mh0pe.github.io/blog/?tag=SVG#topic-browser)
- [Platform contracts](https://mh0pe.github.io/blog/?tag=Platform%20contracts#topic-browser)
- [Incremental delivery](https://mh0pe.github.io/blog/?tag=Incremental%20delivery#topic-browser)

[See what the seven SVG layers added to Lightpanda](https://mh0pe.github.io/capabilities/#capability-lightpanda-svg)

## Read next.

AI workflows

### [Inspect the document before extracting its images](https://mh0pe.github.io/blog/aws-labs-mcp/)

A document-tool example separates rendered pages from embedded assets, then makes selection and file creation explicit.
