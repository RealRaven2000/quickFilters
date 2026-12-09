
Version 6.16.1 retires the legacy XHTML filter assistant and improves Email Preview reliability, the update experience, settings page compatibility and filter backup guidance.


**Improvements**

- **Filter creation:** Fix an error when the message window global is unavailable in Thunderbird 162. #416
- **Filter assistant:** Preserve the selected merge target and offer matching flag and folder actions for starred messages. #417

- **Filter validation:** The assistant checks for unavailable custom actions and search terms before creating or merging filters. Warnings explain missing requirements, including FiltaQuilla’s Archive Message action, and prevent incomplete filters. #415

- **Filter assistant:** The HTML assistant is now used for all filter creation and merging, including profiles that previously selected the legacy interface. Removed the XHTML dialog, its exclusive scripts and styles, and the setting for switching between assistants. The existing HTML assistant workflow is preserved. #414
- **Email Preview:** Improved previews when moving messages across accounts. #327
- **Toolbar news indicator:** Keep the “quickFilters updated!” announcement hidden in all button modes when the news label option is enabled. #410
- **Changelog tab:** Open change logs in a Thunderbird content tab without resizing the main window, and reuse the existing tab when opening the change log again. Short change logs are centered; longer ones remain scrollable from the top. If the tab has not been visited for 24 hours, it closes the next time Thunderbird starts. #411
- **Thunderbird 162 settings:** Restore button and tab styling in the settings page. #412
- **Selected-filter backup:** Add guidance for selecting and backing up individual filters from one account. #413

**Miscellaneous**

- Added a privacy policy and removed obsolete experimental API functionality.
- Removed remaining Thunderbird branding and changed shop links to secure HTTPS addresses.

The full history with screenshots is available in the [quickFilters Change Log](https://quickfilters.quickfolders.org/version.html#6.16).

All development and free support work for quickFilters is financed via the [quickFilters Pro license](https://sites.fastspring.com/quickfolders/product/quickfilters?referrer=ATN), which also adds [additional features](https://quickfilters.quickfolders.org/premium.html#featureList).
