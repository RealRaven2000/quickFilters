Some styles are missing since Thunderbird 162

Since upgrading to Thunderbird 162, several controls in the quickFilters settings page appear to have lost styling. Buttons and tabs have less or no vertical padding and no visible outlines. Text also appears larger than it did in Thunderbird 161.

The strongest clue is the system stylesheet rule count reported by Developer Tools. The quickFilters page includes Thunderbird's in-content stylesheet using this exact link:

```html
<link rel='stylesheet' type='text/css' href="chrome://global/skin/in-content/common.css">
```

That stylesheet contains this import:

```css
@import url("chrome://messenger/skin/shared/common.css");
```

The source/import chain is present, but Developer Tools reports a different result across Thunderbird versions:

- Thunderbird 161: `common.css` is listed with 7 rules. The imported `common-shared.css` is listed with 156 rules.
- Thunderbird 162: `common.css` is listed with 0 rules. `common-shared.css` is not listed.

The `0 rules` result for `common.css` is the key observation. The include itself is still visible in the Style Editor in 162, but it contributes no rules there, unlike in 161. This may indicate that the chrome stylesheet URL resolves differently, that its contents/imports are not being loaded or applied, or that Developer Tools reports chrome stylesheet contents differently in 162. The screenshots alone do not distinguish among these explanations.

The 161 Style Editor listed 11 stylesheets in total. Besides the quickFilters stylesheets, it showed these Thunderbird system stylesheets:

- `common.css` — 7 rules in the stylesheet comparison for this include (the Style Editor list also showed a separate `common.css` entry with 40 rules).
- `common-shared.css` — 156 rules.
- `tokens-brand.css` — 13 rules.
- `tokens-shared.css` — 19 rules.
- `text-and-typography.css` — 8 rules.
- `layout.css` — 3 rules.

In 162, the Style Editor list showed five entries: one Thunderbird supplied sheet, `common.css` (0 rules), and four Add-on supplied sheets: `quickfilters-themes.css` (10 rules), `quickfilters-dialogs.css` (24 rules), `quickfilters-settings.css` (176 rules), and `license.css` (18 rules). In 161, the system sheets shown alongside the Add-on sheets included `common-shared.css`, `tokens-brand.css`, `tokens-shared.css`, `text-and-typography.css`, and `layout.css`; none appeared in the 162 list. This distinction is significant: the Add-on's own four sheets remain visible, while the Thunderbird supplied styling is reduced to a single listed sheet with 0 rules. Note that the 161 screenshots show `common.css` in two contexts: the rule panel for the imported in-content `common.css` shows 7 rules, while the Style Editor stylesheet list contains a `common.css` entry with 40 rules. These may be distinct sheets with the same filename; their full URLs should be captured when investigating.

The selected Edit button's quickFilters rule is effectively unchanged between 161 and 162. It sets `min-block-size` and `min-height` to `28px`, `padding` to `4px 12px`, and `line-height` to `1.2`. In 161, shared stylesheet rules also matched the button; in 162, those rules were absent from its Rules panel. The 162 Inspector also shows `body { font-size: 115%; }` from `quickfilters-settings.css`, which may account for some of the larger text independently of the missing system styles.

The current leading hypothesis is that Firefox/Gecko introduced new, undocumented separation boundaries affecting access from the Add-on settings page to Thunderbird's chrome skin stylesheets. That could explain why the Add-on's local sheets remain available while the Thunderbird supplied stylesheet chain is missing or empty. This is not confirmed: a moved or renamed sheet, changed import structure, or a Developer Tools reporting change could produce some of the same evidence.

Related Mozilla regression: [Bug 2093072](https://bugzilla.mozilla.org/show_bug.cgi?id=2093072), which reports that extensions can no longer access browser icons under `chrome://global/skin/icons/` in Firefox 162. That bug identifies [Bug 2088635](https://bugzilla.mozilla.org/show_bug.cgi?id=2088635) as the change that restricted content-accessible files in `toolkit/content`. The same security change appears to affect extension settings pages that import Thunderbird's shared chrome stylesheets. The stylesheet import and Console comparison here provide a Thunderbird-specific example and broader impact, including the responsive SmartTemplates settings UI.

Other possibilities to check:

1. Thunderbird's chrome stylesheet locations or import structure changed (for example, sheets were moved or renamed), leaving the existing `chrome://` include or one of its imports unresolved.
2. Developer Tools in Thunderbird 162 reports chrome stylesheet rules differently, even if some styles continue to load or apply.

If the new-boundary hypothesis is confirmed, an urgent follow-up bug report to Mozilla is needed. Compare the resolved stylesheet URLs and loaded contents in 161 and 162, inspect the `common.css` import chain, and check the 162 Console for stylesheet load or access errors. In particular, establish why the included Thunderbird `common.css` reports 7 rules in 161 but 0 in 162, and why its imported `common-shared.css` and related system sheets are no longer listed while the four Add-on supplied sheets remain present.

Thunderbird 161:

<img width="1110" height="764" alt="image" src="https://github.com/user-attachments/assets/102361a1-709d-46c3-afee-add81bba138a" />

Thunderbird 162:

<img width="1076" height="816" alt="image" src="https://github.com/user-attachments/assets/99df7bb0-470c-44d3-bdce-3e34ac11ddb0" />
