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
  The `clsGetHeaders` fallback still passes the old third argument to
  `streamMessage()`. On 162 and later, that slot takes the URL listener,
  so the subsequent arguments also need to shift. [Header reader](../../chrome/content/qFilters-utils.js#L2939)
- Thunderbird 162 also changed `nsIMsgFolder.updateFolder()` to accept
  `interactive: boolean`. The folder repair path still passes `msgWindow`.
  Verify that path before relying on JavaScript coercion to preserve its
  behavior. The locked-folder branch also calls `throwAlertMsg()`, which is
  absent from the current Searchfox IDL. Confirm when it disappeared before
  choosing a replacement. [Folder repair](../../chrome/content/qFilters-worker.js#L2586) ·
  [Upstream change](https://bugzilla.mozilla.org/show_bug.cgi?id=2087437#c38) ·
  [Current folder IDL](https://searchfox.org/comm-central/source/mailnews/base/public/nsIMsgFolder.idl)
- #418. Confirm the first version with the new `applyFiltersToFolders()`
  signature using pinned upstream source, then check both the main command
  and the helper used after creating a filter. The helper still passes `null`
  where 162 and later declare `interactive: boolean`. [Helper](../../chrome/content/qFilters-utils.js#L504) ·
  [Current declaration](https://searchfox.org/comm-central/source/mailnews/search/public/nsIMsgFilterService.idl#73)
- #420. The installed Thunderbird 140 ESR and 161 filter dialogs define
  `gFilterListMsgWindow` and pass it to `nsIMsgFolder.getEditableFilterList()`.
  The 162 dialog omits both, and the pinned 163.0b2 IDL matches 162. Sorting
  and cut and paste use the selected source folder's editable list.
  `quickFilters.Util.filterListNeedsMsgWindow` selects the `nsIMsgWindow`
  signature through 161 and the zero-argument signature from 162 onward.
  A Node harness exercised both signatures, full and partial selections, and
  cross-account cut and paste. Sorting passed a live smoke test on 163.0b2
  with quickFilters 6.16.2pre3. [Searchfox dialog](https://searchfox.org/comm-central/source/mail/base/content/FilterListDialog.js) ·
  [Upstream getter change](https://bugzilla.mozilla.org/show_bug.cgi?id=2087437#c7)

### `getEditableFilterList()` call-site audit

- `quickFilters.Util.getFilterList()` contains both version branches. Its
  callers handle sorting and cut/paste, cross-account search selection, custom
  template creation, and the obsolete backup exporter.
- Eight reachable direct calls still pass `null`. Seven are in the filters
  experiment (action summary, assistant validation, template loading, restore,
  and troubleshooting), and one is in the worker's custom-template lookup.
- The worker's filter-creation path still passes a guarded message-window
  value. A separate legacy listener references bare `msgWindow` in code after
  an unconditional `return`.

On 162 and later, XPConnect marshals only the declared native input parameters,
so these extra arguments are ignored. A missing identifier would still throw in
JavaScript before the call reached XPConnect. This audit used source inspection
and the pinned IDLs. The live smoke test above covered sorting.
[XPConnect argument conversion](https://github.com/mozilla/gecko-dev/blob/master/js/xpconnect/src/XPCWrappedNative.cpp#L1346-L1378)
