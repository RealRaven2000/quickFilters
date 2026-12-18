## 6.16.2 maintenance release

- **New Pro feature:** Choose **Filter recent mails** from the quickFilters toolbar menu to run enabled manual filters on messages received within the last 28 days in the current folder. Change the time window under **Premium Features** in quickFilters Settings. If filter-run notifications are enabled, quickFilters shows how many messages were passed to Thunderbird's filter runner. Unusually delayed messages may be missed. #421
- Fixed a Thunderbird 162 regression that prevented **Run Filters on Folder** from working, including from the folder context menu and keyboard shortcut. #418 #422
- Restored alphabetical sorting of selected message filters in Thunderbird 162 and later and corrected the alphabetical sort order. #420
- Centered the toolbar icons when hovering over buttons in the Message Filters dialog in Thunderbird 163.
- Updated the settings page to use the system font.
- Added a developer inventory of privileged Thunderbird APIs and version-specific reference documentation to help detect future compatibility changes. #419

## 6.16.1 maintenance release

This update fixes filter creation on Thunderbird 162 and includes all changes from 6.16.

- **Filter creation:** Fixed a missing `msgWindow` global that could prevent creating a filter from a message, including with a custom template. The fix also covers the folder command for finding filters. #416
- **Filter assistant:** Preserve the selected merge target for starred messages. The assistant can offer filters that add a star and, outside the Inbox, filters that move or copy messages to the current folder. #417
- **Changelog tab:** The changelog no longer opens automatically by default. Opening it leaves the Thunderbird window at its current size. Short changelogs are centered, and longer ones remain scrollable from the top.

## Changes introduced in 6.16

**Improvements**

- **Compatibility:** Added support for Thunderbird 163. The minimum supported version remains Thunderbird 140.
- **Filter validation:** The assistant checks for unavailable custom actions and search terms before creating or merging filters. Warnings explain missing requirements, including FiltaQuilla’s Archive Message action, and prevent incomplete filters. #415
- **Filter assistant:** The HTML assistant is now used for all filter creation and merging, including profiles that previously selected the legacy interface. Removed the XHTML dialog, its exclusive scripts and styles, and the setting for switching between assistants. The existing HTML assistant workflow is preserved. #414
- **Filter merging and previews:** Toolbar merges preserve a filter’s sole Normal-priority action, and the assistant reliably displays previews for existing filter actions when merging.
- **Email Preview:** Improved previews when moving messages across accounts. #327
- **Toolbar news indicator:** Keep the “quickFilters updated!” announcement hidden in all button modes when the news label option is enabled. #410
- **Changelog tab:** Open the changelog in a Thunderbird content tab and reuse that tab when opening it again. A restored tab closes on startup after 24 hours without a visit. #411
- **Thunderbird 162 settings:** Restore button and tab styling in the settings page. #412
- **Selected-filter backup:** Add guidance for selecting and backing up individual filters from one account. #413

**Miscellaneous**

- Added a privacy policy and removed obsolete experimental API functionality.
- Removed remaining Thunderbird branding and changed shop links to secure HTTPS addresses.

The full history with screenshots is available in the [quickFilters Change Log](https://quickfilters.quickfolders.org/version.html#6.16).

All development and free support work for quickFilters is financed via the [quickFilters Pro license](https://sites.fastspring.com/quickfolders/product/quickfilters?referrer=ATN), which also adds [additional features](https://quickfilters.quickfolders.org/premium.html#featureList).
