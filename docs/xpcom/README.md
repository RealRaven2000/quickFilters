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

- **Filter recent mails** calls the same `nsIMsgFilterService.applyFilters()`
  method as `cmd_applyFiltersToSelection`. The shipped `mailCommon.js` files
  for 140.15 ESR, 153.9 ESR, 162.0 and 163 beta show three argument layouts.
  The EWS raw-header slot landed on the 150 branch. The 162 command uses an
  interactive flag and the mail pane's `filterRunListener(folder)`. The
  experiment uses these signatures and the test checks all three layouts.
  [Selected-message command](https://searchfox.org/comm-central/source/mail/base/content/mailCommon.js#1066)
  · [Raw-header change](https://bugzilla.mozilla.org/show_bug.cgi?id=2014905#c5)
  · [Window argument change](https://bugzilla.mozilla.org/show_bug.cgi?id=2087437#c52)

  | Thunderbird | `applyFilters()` arguments in order |
  | --- | --- |
  | 140–149 | `nsMsgFilterTypeType aFilterType` = `manual`, `Array<nsIMsgDBHdr> aMsgHdrList` = `headers`, `nsIMsgFolder aFolder` = `folder`, `nsIMsgWindow aMsgWindow` = `pane.top.msgWindow` |
  | 150–161 | Same arguments with `Array<IHeaderBlock> aRawHeaders` = `[]` before `aFolder` |
  | 162+ | Same first four arguments as 150–161, followed by `boolean interactive` = `true` and optional `nsIMsgOperationListener aCallback` = `pane.filterRunListener(folder)` |

  The background lists message IDs through the MailExtension messages API.
  Utilities resolves those IDs with `context.extension.messageManager.get(id)`
  and reads `nsIMsgDBHdr.getUint32Property("dateReceived")` in Unix seconds.
  The background applies the time window and passes the chosen IDs to the
  filter experiment. Both experiments verify the folder for each ID.
  The database lookup uses the timestamp behind Thunderbird's Received
  column and avoids streaming message content via `messages.getHeaders()`.
  [Message manager](https://searchfox.org/comm-central/source/mail/components/extensions/ExtensionMessages.sys.mjs#4105)
  · [Messages API](https://webextension-api.thunderbird.net/en/mv2/messages.html#getheaders-messageid-options)

  The live test in #421 checked 1,783 messages over a 20-day window. It found 95 recent messages, resolved all 95 to native headers, and started the filter run. The trace ends at the native handoff. [Test log](../issues/421%20-%20filter%20recent%20mails/results-01.log)

  A subsequent Thunderbird Beta test on 18 December checked 90 messages over
  14 days and handed the three recent messages to the native filter runner.
  The matching DistroKid messages from 5 and 10 December were visibly starred
  after the run. [Test protocol](../issues/421%20-%20filter%20recent%20mails/test-protocol.md)

  The production test on 18 December scanned 5,138 messages in 9.231 seconds
  and selected three. The native handoff returned after another 57 ms. Filter
  completion time was not recorded. That build retrieved message lists
  in 100-message pages and resolved the received timestamps in a second API
  call per page. The installed Thunderbird `messages.query({ fromDate })`
  implementation compares `msgHdr.dateInSeconds`, so it cannot substitute for
  the stored `dateReceived` check. [Production trace](../issues/421%20-%20filter%20recent%20mails/test-protocol-production.log)

  The next test uses `messages.query({ folderId, messagesPerPage: 1000 })`,
  available since Thunderbird 120. It retains the received-date check while
  reducing the number of pages. The sorting options introduced in 148 apply
  to `messages.list()` and sort by the sender's date. The query API does not
  expose those options. In the follow-up production test with 6.16.2pre13,
  the same 5,138-message Inbox scan took 6.576 seconds across six pages and
  returned the same three message IDs. This reduced scan time by 29%.
  [Query trace](../issues/421%20-%20filter%20recent%20mails/test-protocol-query.log)

  The descending-date `messages.list()` test took 7.289 seconds across 52
  pages. All three messages were found in the first page, but the remaining
  pages still needed a received-date check. Thunderbird prepares and sorts
  all message headers before returning the first page, which took 684 ms.
  [Sorted list trace](../issues/421%20-%20filter%20recent%20mails/test-protocol-sorted-list.log)

  The next test stops the sorted scan after processing a page whose last
  message has a known received date before the cutoff, then aborts the
  remaining list. This assumes sent-date order roughly follows received-date
  order. Delayed deliveries and out-of-order received dates in later pages
  can be missed. The 1,000-message query on older Thunderbird versions still
  scans every page. The production follow-up stopped after the first page of
  100 messages, selected the same three message IDs as the full scan, and
  took 756 ms (32 ms additional native handoff). This is a 92% scan-time
  reduction from the original 9.231 seconds.
  [Early-exit trace](../issues/421%20-%20filter%20recent%20mails/test-protocol-sorted-sent.log)

  The production test with the new 28-day default selected 56 messages in
  265 ms and stopped after the first page. FiltaQuilla evaluated its custom
  Subject regex search term 56 times, all returning false. Message-move events
  also occurred. Thunderbird subsequently reported `NS_MSG_FOLDER_BUSY`
  while updating a folder and building its summary file. The trace confirms
  custom search-term execution and message movement, but does not establish
  completion of every individual filter action.
  [28-day trace](../issues/421%20-%20filter%20recent%20mails/test-protocol-28days.log)

  A repeat test after removing the obsolete FiltaQuilla filter selected 53
  recent messages from the first page in 258 ms. The native handoff returned
  after another 1.212 seconds, with no custom search-term output or folder
  errors in the trace. [Repeat test](../issues/421%20-%20filter%20recent%20mails/test-protocol-28days-2.log)

  A subsequent sales-notification folder test with 10,000 messages selected 91 recent messages
  from the first page in 744 ms. The native handoff returned in another
  72 ms, with no errors in the trace.
  [Sales-folder test](../issues/421%20-%20filter%20recent%20mails/test-protocol-licenses-qi.log)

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
