title:
Retire the legacy XHTML filter assistant

For quickFilters 6.16, retire the old XHTML filter assistant and use the existing HTML assistant for all filter creation and merging. Maintaining two implementations adds unnecessary code and leaves users able to switch back to an obsolete interface.

**Changes**

- Remove the legacy XHTML dialog, its JavaScript controller and its exclusive stylesheet.
- Remove the settings checkbox for choosing the HTML assistant, its translations and the `assistant.html` preference defaults and accessor.
- Remove the legacy launch branches from filter creation and merging. Always use the existing HTML assistant path, including when a user previously disabled the HTML option.
- Preserve the HTML assistant's message previews, merge target selection, cancellation, reopening and window state handling.
- Bump the target version to 6.16 while retaining the prerelease suffix and cumulative testing revision.

**Implementation scope**

Keep this primarily a code removal. The HTML assistant's own JavaScript, markup and styles remain unchanged. Preserve existing local scopes and the notification bridge used to launch the assistant and return its result. Retain shared styles used by the filter editor and filter list.

**Validation**

JavaScript syntax checks and the three existing assistant lifecycle tests pass. Locale JSON, manifest/revision consistency and the ATN release-note tag whitelist have also been checked.

Manual Thunderbird testing is still needed for creating filters from messages, moving or copying messages, merging selected filters, and cancelling or closing the assistant before reopening it. Include a profile with the old `assistant.html` preference set to `false` to confirm that it now opens the HTML assistant.


