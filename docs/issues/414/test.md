# #414 — Minimal assistant regression test

Build: __________  Thunderbird: __________  Result/date: __________

## Setup

Use disposable messages and test folders, plus two compatible filters with the same action for merging. Disable automatic running of newly created filters while testing.

Set the old Config Editor preference `extensions.quickfilters.assistant.html` to `false` and restart Thunderbird. Run the checklist in this state: every entry must still use the HTML assistant. Confirm the HTML/XHTML choice is gone from settings.

## Entry paths

For each applicable row, confirm exactly one HTML assistant opens. Continue to the filter editor or finish the merge, and check the resulting conditions and action. Mark unavailable integrations **N/A**.

| # | Done | Entry | Check |
| --- | --- | --- | --- |
| 1 | ☑ | Message-list context menu → quickFilters create filter | Correct message preview; create a new filter. Use two selected messages and check both previews. |
| 2 | ☑ | Create-filter keyboard shortcut (`Ctrl+Alt+R`, or configured shortcut) | Correct selected message; no duplicate assistant. |
| 3 | ☑ | Drag a message onto a folder in Thunderbird's folder tree | Move action and correct destination; message preview remains available. |
| 4 | ☑ | Copy by dragging onto a folder with the platform's copy modifier | Copy action and correct destination. |
| 5 | ☑ | Message context menu → Move To | Move action and correct destination. Use a move across accounts for this row. Observation: moving from IMAP to Local Folders triggered “Preview data from legacy context (fallback)” — first observed on IMAP during this testing. Moving the message and generating the filter both succeeded. |
| 6 | ☑ | Message context menu → Copy To | Copy action and correct destination; source message remains. |
| 7 | ☑ | Add a tag | Enable tag listening; resulting action adds the selected tag. Reported: tagging in Inbox also prefilled Move Message to that Inbox. Added an Inbox exception for tagging; retested successfully. Check that tagging in Inbox defaults to no Move action, tagging outside Inbox retains its existing behavior, and explicit moves/copies between Inboxes still offer the correct folder action. |
| 8 | Partial fail | Delete a message | Allow Trash in assistant exclusions; resulting action deletes the message. Reported: pressing Delete did not trigger the assistant; dragging the message to Trash did. Generated filter action for the drag route not yet confirmed. |
| 9 | ☑ | Archive a message | Passed after enabling FiltaQuilla's Archive Message action; the generated filter correctly uses Archive message. Earlier test with that action disabled produced an empty Move Message to row (see `archive.log`). Follow-up: warn in the assistant when the required archive action is unavailable. |
| 10 | [ ] | Message Filters → select two compatible filters → toolbar Merge | Correct candidates, selected target and combined conditions/actions. |
| 11 | [ ] | Message Filters → select two compatible filters → lower Merge button | Same successful merge flow. |
| 12 | [ ] | QuickFolders move/copy entry points, if installed | Test both moving and copying via QuickFolders; correct action/destination and no duplicate assistant. |
| 13 | [ ] | External API caller, if available | Exercise both `createFilter` and `startAssistant`; supplied message data reaches the HTML assistant. |
| 14 | [ ] | Tools → quickFilters → Test → HTML assistant, if exposed | HTML test window opens and closes normally. |

Enable assistant mode for automatic triggers (move, copy, tag, delete, archive and QuickFolders). Explicit create-filter commands should also work with assistant mode off.

## Shared checks — run once

| 15 | [ ] | From a message-triggered assistant, choose an existing matching filter instead of creating a new one. Check its action summary and finish the merge. |
| 16 | [ ] | Cancel, reopen, close with **X**, and reopen again. Neither cancellation creates/changes a filter; reopening is never blocked. A message operation that triggered the assistant still completes normally. |
| 17 | [ ] | Resize the assistant, finish normally, then reopen. Layout, saved bounds and previews still work. |
| 18 | [ ] | Turn assistant mode off and move a message: no assistant opens. Turn it back on, exclude Trash, and delete a message: no assistant opens. |
| 19 | [ ] | No new assistant-related errors in Thunderbird's Error Console. |

Record failures with the row, steps, expected/actual result and console error. This checklist covers active user-facing routes; the disabled legacy move-completion listener is not a separate test path.
