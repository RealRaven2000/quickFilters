## Handover: QuickFilters styling regressions in Thunderbird 162

**Goal:** Investigate and fix the QuickFilters style regressions reported after upgrading to Thunderbird 162.

The draft for issue 412 reports that buttons and tabs lost outlines and vertical padding, while the root font size increased. It suspects Thunderbird’s chrome stylesheets are no longer accessible and includes before-and-after screenshots. The draft is at `E:\Dev\Mozilla\Dev\quickFilters\_Github\branches\ESR140\docs\issues\412\description.md`.

### What we learned from the QuickFolders investigation

A related Thunderbird 162 regression was investigated in QuickFolders. Its options pages import `chrome://global/skin/in-content/common.css`, which in turn imports `common-shared.css`. There was no direct `common-shared.css` import, and the investigation did **not** establish that the shared stylesheet had stopped loading. Instead, tab rendering depended on shared button defaults for spacing and font size.

The QuickFolders fix added explicit, scoped tab spacing and font rules in `qf-compatibility.css`, and adjusted page and label font sizes to inherit the root size. Those changes were not visually verified in Thunderbird 162.

### Suggested approach for quickFilters

1. Reproduce the reported regressions in Thunderbird 161 and 162, using the screenshots in issue 412 as references.
2. Check whether `common.css` and its shared imports load in both versions. Compare computed and matched styles for affected buttons and tabs.
3. Inspect `padding`, `margin`, `outline`, `border`, `font-size`, `line-height`, `min-height`, and `appearance` to identify which defaults changed or stopped applying.
4. Add small, component-scoped overrides for confirmed differences. Avoid copying all of `common-shared.css` or changing stylesheet URLs without evidence that an import is missing.
5. Check root font sizing separately from control spacing; they may have different causes.
6. Verify the fix visually in Thunderbird 162 and check nearby options pages for unintended effects.

Treat “loss of chrome stylesheets” as the issue’s current hypothesis, not a confirmed cause. The QuickFolders investigation offers a useful diagnostic pattern, but its selectors and fixes need to be adapted to QuickFilters.