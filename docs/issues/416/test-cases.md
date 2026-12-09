# Issue 416: message-window context tests

Test with the issue 416 build on Thunderbird 162 and, if available, an earlier supported Thunderbird version. Use a disposable test account or profile and messages without sensitive data. Open Thunderbird's Browser Toolbox and console so exceptions and breakpoints can be observed. Record the Thunderbird version, account type, result and any exception for each case.

At each breakpoint below, inspect `context` after its assignment: record whether it is an `nsIMsgWindow` or `null` and which window supplied it. A successful UI result alone does not establish that the context is the intended one. If the breakpoint is not hit, the test has not covered that call.

## 1. Create a filter from a message

**Call:** `sourceFolder.getEditableFilterList(context)` in `qFilters-worker.js`, in the filter-creation flow.

1. Select a message in an account that can have filters. Set a breakpoint on the `getEditableFilterList(context)` call.
2. Use quickFilters' create-filter-from-message command. When the breakpoint stops, inspect `context`, then continue.
3. Choose a standard template, finish the editor and save the filter. Open the account's Message Filters list and verify the new filter and its conditions and action.
4. Repeat with an existing filter targeting the same folder and exercise the assistant's merge option, if offered.

**Expected:** The breakpoint is hit, the assistant opens, creation and merge work, and the console has no `msgWindow is not defined` or filter-list exception. Record the actual context; `null` is a fallback and does not by itself prove correct prompt behavior.

**Reported result:** Creating a By Subject filter worked. A subsequent merge opened an editor containing only the new subject; `test1.log` says a new filter was added. Retest the merge with the updated build: confirm the original filter retains its original condition and also receives the new one, and that no extra filter is inserted. Check the filter's match-all/match-any setting as well: two distinct subject conditions generally need match-any to match either message.

## 2. Find a filter for a folder

**Call:** `ac.getFilterList(context)` in `searchFiltersFromFolder` in `quickFilters.js`. This is a Pro feature, subject to its normal license or trial gate.

1. Create or identify a filter with a Move or Copy action targeting a known folder. If possible, use a filter in a different account from the target folder to exercise the account scan.
2. Select the target folder in the folder pane. Set a breakpoint on `ac.getFilterList(context)`.
3. Invoke quickFilters' find-filter/search-filters command for that folder. Inspect `context` for each account reached, then continue.
4. Verify that the filter list opens and identifies the matching filter. Repeat with a folder that has no matching filter and check that the list still opens without an exception.

**Expected:** The breakpoint is hit for filter-capable accounts, the correct filter is found in the matching case, and there is no message-window or filter-list exception.

**Reported result:** The quickFilters folder-tree context menu found and selected the matching `quickfilters » issue 331` filter for the quickFilters folder. The screenshot confirms the matching-filter UI; the message-window context and no-match case have not been independently reported.

## 3. Stream message headers for a custom template

**Call:** `messageService.streamMessage(messageURI, messageStream, context, ...)` in `quickFilters.clsGetHeaders.read()` in `qFilters-utils.js`.

1. Prepare a custom filter template containing a search value with a message variable such as `%subject%`, and a test message with a distinctive subject. Set a breakpoint on the `streamMessage` call.
2. Start filter creation from that message, select the custom template and proceed to create the filter. Inspect `context` and `messageURI` at the breakpoint, then continue.
3. Verify that the resulting filter contains the message's actual subject in place of the variable, and save it. Check the console for streaming and header-parsing errors.
4. Repeat with a message in another account or folder, preferably one with a different storage type (local versus IMAP), and verify that the second message's own subject is used.

**Expected:** The streaming breakpoint is hit for each message, the URI refers to the intended message, and the template variable is populated correctly without an exception. If the template does not trigger the breakpoint, adjust the template and repeat; a fallback or cached value is not proof of streaming coverage.

**Reported result:** The breakpoint was reached in the main mail window; `context` equaled that 3-pane window's `msgWindow`, and the 3-pane window was the current window. The captured `docs/issues/417/custom-log.log` shows populated MIME headers for the selected message, including From and Subject. The sample has no Reply-To header, so it cannot verify substitution of a present Reply-To value. The resulting filter values and the second-message/storage test remain to be checked.

**Follow-up:** A second message with a bracketed subject produced the expected `[quickFilters]` subject condition and a populated From condition. The earlier message without a bracketed subject produced `??`; the regex no-match path throws when it reads the length of a null match. A present Reply-To and different storage type remain unverified.

## Window-context follow-up

Repeat the applicable cases with two main mail windows open, starting the action in the window that is not most recently active if possible. Record which window supplied `context` and whether prompts and the resulting UI appear in the expected window. The current code prefers the most recent 3-pane window, so this check is needed to assess cross-window behavior. A null fallback or a successful filter operation does not establish that prompts are associated with the right window.
