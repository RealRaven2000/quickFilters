# Automate privileged API compatibility checks

Thunderbird can change a privileged API's parameter types without changing the
number of arguments. QuickFolders #728 is an example: Thunderbird 162 replaced
the sixth argument of `copyMessages()` with an `interactive` boolean. In
quickFilters, #416 exposed a missing `msgWindow` global and #418 exposed a
separate problem in the Run Filters path.

The generated inventory in `docs/xpcom/` lists privileged interfaces, call
sites, and borrowed window globals. Its usage tables show the upstream
parameter names and types alongside the values quickFilters passes.

## Proposed work

- [ ] Generate version-specific types from pinned upstream XPIDL. Verify
  borrowed globals in the Thunderbird window where each script runs.
- [ ] Strictly check the existing JavaScript call sites for
  `getEditableFilterList()`, `streamMessage()`, `updateFolder()`, and
  `applyFiltersToFolders()`. Check each compatibility branch against its own
  signature and flag unresolved types.
- [ ] Add regression tests that reject old argument layouts and incorrect
  types, including a message-window object passed to a boolean parameter.
- [ ] Make the check runnable locally and in CI. Use Thunderbird 140.0 ESR
  and 162.0 as the initial baseline pins.
- [ ] Keep beta spot checks in version-specific folders. Use them near a
  release or when investigating a regression. The first 163.0b2 source comparison
  found no changes across the eight sampled declarations. A future background
  job could compare signatures when Mozilla publishes a beta. Daily and Nightly
  are outside this workflow.

Related QuickFolders case: [#728](https://github.com/RealRaven2000/QuickFolders/issues/728).
