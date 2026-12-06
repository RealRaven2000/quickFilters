title:
Filter action validation in assistant

The filter assistant should detect unavailable filter actions and search terms before creating a filter, explain what is missing, and prevent incomplete filters from being generated.

During testing for #414, archiving a message opened the assistant successfully, but FiltaQuilla's Archive Message action was disabled. The resulting filter editor showed a default Move Message to row with no destination. Enabling the FiltaQuilla action resolved the problem. The missing dependency should have been explained on the first assistant page.

**Screenshot**

<!-- Replace this placeholder with a screenshot of the missing-action warning in the assistant. -->

[Screenshot placeholder: assistant showing an unavailable Archive Message action warning]

**Requirements**

- Show dependency warnings immediately below the assistant header, above the merge/template area. They must be visible on whichever page opens first, including when the merge page is skipped.
- Start with validation of the Archive Message custom action when archiving triggers the assistant. Thunderbird's built-in Archive command does not itself supply this filter action; quickFilters currently uses FiltaQuilla's action.
- Check whether the required custom action is registered and available for use. Do not rely solely on an add-on window global or an assumed preference value.
- Explain how to resolve the problem, such as installing FiltaQuilla or enabling its Archive Message action. Only distinguish these cases when the availability check can establish the difference.
- A missing required dependency blocks Next/Create/Merge, including automatic silent-merge progression. Cancel remains available, and cancellation must not prevent the original message operation from completing.
- Do not silently substitute another action, omit a required action or search term, or open an incomplete filter for editing.
- Clear obsolete warnings when the selected template changes. An asynchronous result for a previously selected template must not overwrite the current selection's validation state.
- If validation fails unexpectedly, show a validation error rather than treating the dependency as available or falsely claiming that it is missing.

**Architecture**

Keep validation orchestration in the background. Extend the existing experimental `FiltersAPI` with a focused availability check for Thunderbird's registered custom filter actions and, subsequently, custom search terms. Privileged registry access belongs in that API; warning selection and user-facing flow belong in the background and assistant page.

The background already receives the original `filterAction` and `filterActionExt`. Use these to identify the Archive requirement, independently of the message-preview context. Pass an additional `warnings` structure to the assistant page. The page renders and localizes the warnings and enforces blocking state; it does not need to infer the original action.

For template selection, the assistant requests validation from the background and receives the same warning structure. Ensure the current selection has completed validation before allowing progression, and recheck required dependencies before committing the filter if their availability may have changed.

**Warning contract and localization**

Use categorized localization keys, with translated feature names supplied as substitutions:

```js
warnings: [{
  code: "action-missing",
  messageKey: "assistant.warnings.action-missing",
  substitutions: [
    { messageKey: "assistant.action.archive" }
  ],
  helpMessageKey: "assistant.warnings.archive-help",
  blocking: true
}]
```

- `assistant.warnings.action-missing`: “The filter action ‘$action$’ is unavailable.”
- `assistant.action.archive`: “Archive Message”
- `assistant.warnings.archive-help`: instructions for enabling or installing the required action, selected according to the known availability state.

Resolve the substitution's localized name before formatting the warning. Keep help text separate from the generic warning so the category can be reused. Render messages as text using the existing localization conventions and preserve placeholder definitions.

The same contract should support `assistant.warnings.searchterm-missing` with a feature key such as `assistant.searchterm.bodyRegex`. For third-party features without a quickFilters translation key, support a plain-text display name, falling back to the registered identifier when necessary.

**Custom template extension**

Custom filter templates can contain third-party actions and search terms. Validate the selected template's dependencies and list each missing requirement using the same warning mechanism. Check both actions and search terms that will be retained in the generated filter. Preserve valid actions, conditions and grouping; validation must not rewrite the template.

Implement Archive validation first, with custom-template action and search-term checks as the next application of the shared mechanism.

**Acceptance checks**

| # | Scenario | Expected result |
| --- | --- | --- |
| 1 | Archive trigger with FiltaQuilla's Archive Message action enabled | No missing-action warning; the generated filter contains Archive Message. |
| 2 | Archive trigger with the action disabled or absent | Warning appears on the first visible page; progression is blocked; Cancel works and the original archive operation completes. |
| 3 | Missing dependency with merge auto-selection or silent merge enabled | Automatic progression cannot bypass validation. |
| 4 | Ordinary move, copy or tag trigger with available dependencies | Existing assistant behavior is preserved; no unrelated Archive warning. |
| 5 | Select a custom template with an unavailable action or search term | Each missing dependency is identified and filter creation is blocked. |
| 6 | Switch from an invalid template to a valid one, including rapid selection changes | Warnings reflect only the current selection; progression resumes after successful validation. |
| 7 | Availability check fails or a dependency disappears before creation | A clear error blocks incomplete filter creation; failure is not treated as successful validation. |
| 8 | Localized assistant and narrow window | Warning text, feature names and help are readable, wrap correctly and remain accessible without relying on color alone. |
