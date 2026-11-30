# Make selected-filter backup easier to discover

Improve the selected-filter backup workflow discussed in #183.

On the backup page, when exactly one account is selected, show a concise Ctrl-click hint and a **Select filters now…** action. Returning to Message Filters lets users choose filters, then hold Ctrl while clicking Backup Filters to export that selection.

In Message Filters, show a compact reminder below the Backup Filters toolbar button only after the user starts this workflow. Reveal it on hover or keyboard focus after the toolbar icon’s zoom transition completes, then hide it when the button is no longer hovered or focused. Keep the reminder short: “Hold Ctrl + click to export selection.” Tighten the existing tooltip spacing so it does not reserve excessive room around the cursor.

The prototype files in this folder demonstrate the backup-page guidance and toolbar reminder. The toolbar reminder and tooltip styling may be rejected in review; keep the user guidance on the backup page as the reliable path.
