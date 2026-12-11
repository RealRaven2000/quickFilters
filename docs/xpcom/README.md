# Refresh the quickFilters privileged API inventory

Run from the repository root with Node.js and TypeScript 5.9 or newer available:

~~~sh
node docs/xpcom/refresh-inventory.cjs
~~~

If TypeScript is available only through VS Code or a shared development
installation, pass the path to its `lib/typescript.js` explicitly:

~~~sh
node docs/xpcom/refresh-inventory.cjs "path/to/typescript/lib/typescript.js"
~~~

The scanner reads JavaScript and inline scripts under `chrome/content/`,
plus the experimental API scripts and schemas registered by the manifest.
It regenerates [interfaces.md](interfaces.md) and
[interfaces.json](interfaces.json). The Markdown groups findings for
review. The JSON preserves exact source locations, arguments, detected
XPCOM contract IDs, and unresolved member calls for follow-up.

`gXxx` names and `msgWindow` are grouped separately. ESLint `/* globals */`
annotations are recorded alongside actual references, so an annotation
alone does not imply use. The JSON also records reads and writes,
script-level declarations, and window assignments. Check their origins
before assuming a name is provided by Thunderbird. Review computed
lookups, injected markup handlers, and inferred receiver and argument
types before using this inventory as a strict compatibility check.

[review.json](review.json) records known service and return types, candidate
member owners, and signatures checked against upstream source. Update these
mappings when upstream declarations change or when you resolve a candidate.
Follow the shared `xpcom.md` workflow referenced from the global `AGENTS.md`
for pinning source revisions and building strict version-specific tests.

See the [version pins and beta spot checks](versions/README.md). The refresh
uses the captured XPIDL signatures to generate a usage table per interface.
Examples put the declared type and parameter name before the actual add-on
expression, so an abbreviated local variable keeps its semantic context.

## Current review cases

- #416. Verify the filter-list getter and `streamMessage()` call sites
  across the Thunderbird 162 boundary. Upstream removed the
  `nsIMsgWindow` parameter from these APIs. Check the missing JavaScript
  global and the IDL signature changes independently. [Upstream changes](https://bugzilla.mozilla.org/show_bug.cgi?id=2087437#c65)
- Thunderbird 162 also changed `nsIMsgFolder.updateFolder()` to accept
  `interactive: boolean`. The folder repair path still passes `msgWindow`.
  Verify that path before relying on JavaScript coercion to preserve its
  behavior. [Upstream change](https://bugzilla.mozilla.org/show_bug.cgi?id=2087437#c38)
- #418. Confirm the first version with the new `applyFiltersToFolders()`
  signature using pinned upstream source, then check both the main command
  and the helper used after creating a filter. [Current declaration](https://searchfox.org/comm-central/source/mailnews/search/public/nsIMsgFilterService.idl#73)
