Below is a test prototype:

[quickFilters-6.16pre63.zip](https://github.com/user-attachments/files/35944965/quickFilters-6.16pre63.zip)

The assistant now checks for unavailable custom actions and search terms, including those used by custom templates and merge targets. A yellow warning panel explains what is missing, and Next/Create/Merge stays disabled until the requirements are available.

For example, when FiltaQuilla's Archive Message action is unavailable:

> The filter action “Archive Message” is unavailable. Install FiltaQuilla if needed, enable its Archive Message action, then check again. Reconfiguring actions may require a Thunderbird restart.

**Check again** refreshes availability without closing the assistant. While checking, the warning text is temporarily hidden and replaced by a centered spinner. If a warning remains, the spinner stays for at least half a second, making the response easy to see. The panel keeps its dimensions, and the button is temporarily disabled to prevent repeated clicks. When the requirement becomes available, the warning clears immediately and progression is enabled.

[Screenshot placeholder: assistant showing the recheck spinner]

The warning structure is reusable: localized messages insert the name of the missing action or search term, with optional guidance for resolving it. This supports other third-party dependencies and future error categories without needing a separate warning interface for each one. If the check itself fails, the assistant shows a validation error and blocks progression rather than assuming everything is available.

Live updates to FiltaQuilla action availability require the fix for [FiltaQuilla #426](https://github.com/RealRaven2000/FiltaQuilla/issues/426); otherwise a Thunderbird restart may be needed.

---

To install version above download zip file and drag the file into Thunderbird Add-ons Manager (do not extract contents, it won't install like that)
