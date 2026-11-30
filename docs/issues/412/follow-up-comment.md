## Update: evidence points to a Thunderbird 162 stylesheet access regression

I tested the same `common.css` in Thunderbird 161 and 162. The two saved stylesheet files are byte-for-byte identical. In both versions, I edited the sheet in Developer Tools to contain only:

```css
@import url("chrome://messenger/skin/shared/common.css");
@namespace html "http://www.w3.org/1999/xhtml";
```

In Thunderbird 161, the Style Editor count changed from 7 rules to 2. There was no Console error and no visible layout change.

In Thunderbird 162, the count also changed from 0 rules to 2, but the Console reported:

    Security Error: Content at moz-extension://…/html/quickfilters-settings.html may not load or link to chrome://messenger/skin/shared/common.css.

This is direct evidence that Thunderbird 162 blocks the add-on settings page from importing `chrome://messenger/skin/shared/common.css`, while Thunderbird 161 permits the same import without error. The missing system styles and resulting layout regression may therefore be caused by a new security boundary between extension pages and Thunderbird’s chrome skin stylesheets.

The exact policy change and intended compatibility path still need confirmation. If this boundary is intentional, add-ons may need a documented replacement for accessing the shared styles; if it is not intentional, this may require a Mozilla follow-up bug.
