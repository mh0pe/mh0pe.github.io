---
title: "Inspecting document assets with MCP"
description: "A document-tool example separates rendered pages from embedded assets, then makes selection and file creation explicit."
url: https://mh0pe.github.io/blog/aws-labs-mcp/
author: "Madison Hope Steiner"
published: 2026-10-08
modified: 2026-12-09
---

[← All writing](https://mh0pe.github.io/blog/)

# Inspect the document before extracting its images

**Choose what to extract** Inspecting a document’s images doesn’t write them to disk. Here one image is selected for output; the others stay in the document.

A document-tool example separates rendered pages from embedded assets, then makes selection and file creation explicit.

[AWS Labs MCP #2586: integrated document loading and slide images](https://github.com/awslabs/mcp/pull/2586)

By [Madison Hope Steiner](https://mh0pe.github.io/about/)

AWS Labs MCP AI workflows

**In this article**

Four independent agent capabilities

At a glance

Follow the inspect\_document\_assets and extract\_document\_assets interfaces in the public fork, with their input, dependency, and output limits.

An agent asked to reuse a chart from a report has at least two possible tasks: render the page containing the chart, or extract an image embedded in that page. Those outputs are different. A page image preserves surrounding layout; an embedded asset may be only one component of the chart and contain none of its labels.

My document-tool work makes that choice visible. Slide-image extraction was integrated into AWS Labs MCP. The later inspect-and-extract asset tools discussed here remain a public fork implementation from the closed, unmerged PR #2658. Following one document through those interfaces explains the design more clearly than treating every document capability as interchangeable.

## Choose the representation the task actually needs.

The document loader already offers text extraction, image loading, and rendered slide or page images. Rendering uses LibreOffice for PowerPoint conversion and poppler for PDF-to-image output. A screenshot of a whole slide can be the right input when the arrangement of text and graphics carries meaning.

Four independent capability windows stay in place. The upper-left document window is highlighted for this paragraph.

**Keep the useful parts of a document.**

Document content and slide images belong to the same input, with an explicit size limit.

**Diagram key**

**Upper-left window: Documents**
Choose loading limits and preserve page or slide images.

**Wide plate below the windows: Browser infrastructure**
Its lifetime is separate from the temporary browser session.

- [AWS Labs MCP #2586: integrated document loading and slide images](https://github.com/awslabs/mcp/pull/2586)

Embedded-asset extraction asks a narrower question: which images are stored inside the document, and which should be written separately? The asset implementation handles PDF directly with pdfplumber and converts supported Office formats through LibreOffice. That means its result should be understood in the context of the converted document, not assumed to reproduce every editable object in the original file.

Before asking for extraction, I want a caller to choose between those representations. A text-only summary may need neither. A layout analysis may need a rendered page. Reusing a photograph may need an embedded image. Naming the representation in the tool surface keeps that decision available to the application and its user.

As I put it on LinkedIn when the change landed, [sometimes the decisive idea in a document is not written at all](https://www.linkedin.com/feed/update/urn:li:activity:7498767576055984128/). It sits in a chart or a diagram.

- [Fork tool capabilities, dependencies, and environment limits](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/README.md)
- [Pinned fork implementation of both asset tool signatures](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/awslabs/document_loader_mcp_server/server.py)

## Inspect, select an index, then create files.

The first tool accepts a file path and timeout, then returns document metadata and an inventory of assets. The second accepts the same document, an output directory, and optional asset\_indices from that inventory. Omitting the indices means extract all. The illustrative calls below use the actual argument names; index 0 stands for an asset the caller has already inspected and chosen.

The upper-right image window is highlighted. An outlined asset is selected before a separate output appears.

**Inspect before extracting.**

Inspection inventories images before a caller chooses assets to export. Office inputs use an intermediate PDF; exporting selected image files is a separate operation.

**Image discovery** ** Selected image output**

The contact sheet shows what is present; only a deliberate selection becomes an output. Infrastructure in the separate operator-managed pane is not part of that action.

**Diagram key**

**Left side of the image window: Inspect assets**
Inventory the images before choosing which assets to export.

**Dashed box, right side: Selected output**
Extraction is an explicit choice, separate from inspection.

- [MCP #2658: closed, unmerged asset-extraction proposal](https://github.com/awslabs/mcp/pull/2658)

**Arguments to inspect\_document\_assets** Illustrative example

```json
{
  "file_path": "report.pdf",
  "timeout_seconds": 30
}
```

Illustrative arguments using the fork's actual tool signature. report.pdf is an example path within the configured document base directory.

- [Pinned fork implementation of both asset tool signatures](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/awslabs/document_loader_mcp_server/server.py)

**Arguments to extract\_document\_assets after selection** Illustrative example

```json
{
  "file_path": "report.pdf",
  "output_dir": "extracted-assets",
  "asset_indices": [0],
  "timeout_seconds": 60
}
```

Illustrative follow-up after choosing index 0 from the inspection response.

- [Pinned fork implementation of both asset tool signatures](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/awslabs/document_loader_mcp_server/server.py)

Inspection is useful even when extraction never follows. Dimensions, image format, DPI, and color space can help distinguish a likely figure from a small repeated logo. The application can also find that a desired chart is not a single embedded image. Discovery should leave room for that answer rather than forcing a file to be produced.

The implementation bounds calls with a file-size setting, an asset-count limit, path validation, and a timeout. Defaults in this revision are 50 MB, 200 assets, 30 seconds for inspection, and 60 seconds for extraction; the declared timeout range is 5 to 300 seconds. These controls describe different resources. A generous file limit does not eliminate the need to bound the number of extracted objects.

The test fixture builds a PDF containing two red PNG images with different pixel dimensions. Its extraction test asks for success, a positive extracted count, and the existence of every reported output file. That last assertion connects a response object to an observable artifact. The tests exercise dispatch through helper functions and check tool registration separately; they do not demonstrate that an autonomous client selected the right image for a real user's task.

**The extraction test checks files, not only a success field** Source excerpt

```python
result = await _extract_assets_helper(pdf_with_images, output_dir, timeout_seconds=30)
assert result.status == 'success'
assert result.extracted_count > 0
for item in result.extracted:
    assert Path(item.output_path).exists()
```

Selected assertions from test\_extract\_tool\_pdf; progress-print statements are omitted. The helper follows the tool's validation and dispatch path.

- [Generated PDF fixture and actual extraction assertions](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/tests/test_asset_tools.py)

- [Fork tool capabilities, dependencies, and environment limits](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/README.md)

## Deployment remains a separate decision.

A relative document path has meaning on the server's machine. Moving a tool from a local process to a network service does not make the client's files appear there. The asset server's DOCUMENT\_BASE\_DIR and output-directory checks are therefore part of its usable interface, alongside the extraction arguments.

Only the lower-left connection window is highlighted. The selector moves between a local default and a network option.

**Change the entry point, not the tool.**

Local and network interfaces are a deployment choice with their own supported boundaries.

**Diagram key**

**Left connection pin: Local default**
Keep the existing local connection available.

**Right connection pin: Network option**
Select the interface, host and port for the supported server.

**Within the same window: Tool purpose**
A different entry point does not change what the tool does.

- [MCP #2645: selectable transport and documented exceptions](https://github.com/awslabs/mcp/pull/2645)

My separate transport contribution adds a selectable interface and host and port controls while retaining the existing local default. Its review lists server-specific exceptions. That work changes how a client reaches tools; it does not prove uniform remote support across every server or remove the need to decide where documents and outputs live.

- [Fork tool capabilities, dependencies, and environment limits](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/README.md)
- [Pinned fork implementation of both asset tool signatures](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/awslabs/document_loader_mcp_server/server.py)

## Give temporary work an explicit lifetime.

The related AgentCore Browser implementation applies the same discipline to sessions. It exposes discovery, creation, inspection, live-view access, profile saving, and termination. Browser infrastructure creation and deletion remain outside that session tool surface. A session operation and a change to the underlying cloud infrastructure have different effects and should remain distinguishable.

The lower-right browser session closes. The wide browser-infrastructure plate stays in place; the other capability windows are not steps in that operation.

**End the session, keep the foundation.**

A temporary browser session can close without deleting the infrastructure beneath it.

**Diagram key**

**Closing browser window, lower right: Session ends**
The temporary browser session closes.

**Wide plate below the windows: Infrastructure remains**
The operator-managed browser infrastructure stays in place.

- [MCP #2740: AgentCore Browser session implementation](https://github.com/awslabs/mcp/pull/2740)

For document tools, the comparable question is what the caller intends to keep. Inspect an inventory, choose an asset, and verify the returned file before passing it to the next task. If the task needs the whole page, use the rendering path instead. A useful interface makes the artifact and the decision leading to it visible enough that the next step can be checked.

I wrote about where that kind of authority actually lives in [Your agent's permissions live in the parameters](https://www.linkedin.com/pulse/your-agents-permissions-live-parameters-madison-hope-steiner-cissp-uitpc/).

- [Pinned fork implementation of both asset tool signatures](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/awslabs/document_loader_mcp_server/server.py)

**For a closer technical look**

- The asset API and test excerpts are pinned to awsmadi/mcp commit d30de55bb5bfb962563dca9e7efa4ae482767160. PR #2658 was closed without merging upstream.
- The argument examples are illustrations. The test source was inspected; no document extraction or browser session was executed for this article.
- Slide rendering, asset extraction, transport selection, and browser sessions are related contributions with separate release and validation scopes.

## What I take from it

Choose between rendering and asset extraction, inspect before selecting, and verify the files the tool says it created.

## Code and further reading

- [AWS Labs MCP #2586: integrated document loading and slide images](https://github.com/awslabs/mcp/pull/2586)
- [MCP #2658: closed, unmerged asset-extraction proposal](https://github.com/awslabs/mcp/pull/2658)
- [Pinned fork implementation of both asset tool signatures](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/awslabs/document_loader_mcp_server/server.py)
- [Fork tool capabilities, dependencies, and environment limits](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/README.md)
- [Generated PDF fixture and actual extraction assertions](https://github.com/awsmadi/mcp/blob/d30de55bb5bfb962563dca9e7efa4ae482767160/src/document-loader-mcp-server/tests/test_asset_tools.py)
- [MCP #2645: selectable transport and documented exceptions](https://github.com/awslabs/mcp/pull/2645)
- [MCP #2740: AgentCore Browser session implementation](https://github.com/awslabs/mcp/pull/2740)

Covers work from March 2026 Posted October 8, 2026 Updated December 9, 2026

Also on

- [DEV](https://dev.to/mh0pe/aws-labs-mcp-contributions-273h)
- [Hashnode](https://mh0pe.hashnode.dev/aws-labs-mcp)
- In editorial review at HackerNoon
- [daily.dev](https://daily.dev/posts/wmmjindwz)

- [MCP](https://mh0pe.github.io/blog/?tag=MCP#topic-ai-workflows)
- [Document tools](https://mh0pe.github.io/blog/?tag=Document%20tools#topic-ai-workflows)
- [Execution boundaries](https://mh0pe.github.io/blog/?tag=Execution%20boundaries#topic-ai-workflows)

[Where to use my AWS Labs document and browser tools](https://mh0pe.github.io/capabilities/#capability-aws-labs-mcp)

## Read next.

Developer tools

### [The CDK example named a module that never existed](https://mh0pe.github.io/blog/cloud-runtime/)

A one-word Jest configuration error led to a build check for package paths inside copyable documentation examples.
