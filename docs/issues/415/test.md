# #415 — Assistant dependency validation

Build: __________  Thunderbird: __________

Use disposable messages and test filters. Enable the assistant and allow Archive in its exclusions. Passed tests use ☑ in the Done column.

| # | Done | Test | Expected result |
| --- | --- | --- | --- |
| 1 | ☐ | Disable FiltaQuilla's Archive Message action, restarting Thunderbird if FiltaQuilla requires it. Archive a message. | A warning appears below the assistant header on the first visible page. It names Archive Message and explains how to enable it. Next/Create is disabled. |
| 2 | ☐ | Cancel that assistant, then repeat and close it with X. | No incomplete filter is created; the original message archive completes. The assistant can reopen. |
| 3 | ☑ | Enable Archive Message while the assistant remains open, then use Check again. | Warning clears and Next is enabled on the merge step without restarting Thunderbird or reopening the assistant. |
| 4 | ☐ | Select a custom template containing a disabled third-party action or search term. | Each unavailable dependency is named. Creation is blocked. No template conditions, grouping or actions are changed. |
| 5 | ☐ | Switch quickly between an invalid template and a valid template. | Only the current selection's warnings remain. Valid selection restores creation. |
| 6 | ☐ | Repeat the unavailable Archive test with automatic merge selection / silent merge enabled. | Automatic progression does not bypass the warning. Cancel remains available. |
| 7 | ☐ | Create ordinary move, copy and tag filters; merge compatible filters with available dependencies. | No unrelated warnings; existing behavior and resulting actions are preserved. |
| 8 | ☐ | After successful validation, disable a required action and attempt to continue without first pressing Check again (if the provider supports live changes). | A fresh validation blocks the result; the assistant stays open with a warning. |
| 9 | ☐ | Inspect warnings at a narrow width, in light/dark themes and in another full-UI locale. | Text wraps, controls remain accessible, and translated feature names are substituted correctly. |

Test 3 passed with the fix for [FiltaQuilla #426](https://github.com/RealRaven2000/FiltaQuilla/issues/426). This confirms live availability refresh; checking the resulting Archive Message action in the filter editor remains a separate follow-up.

Automated checks: `node --test docs/issues/415/assistant-validation.test.mjs docs/issues/404/assistant-lifecycle.test.mjs`.

The API inspects registered providers using `getCustomActions()` / `getCustomTerms()`. Actions must pass `isValidForType()` for the resulting filter type and account scope. Terms must pass `getAvailable()` and `getEnabled()` for that scope and their stored operator. Registry/provider errors become a blocking validation error rather than a false missing-dependency diagnosis.
