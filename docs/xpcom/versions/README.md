# Thunderbird versions for privileged API checks

| Version | Role | Source pin |
| --- | --- | --- |
| 140.0 ESR | Routine baseline at quickFilters’ minimum supported version | [140.0esr](140.0esr/api.json) |
| 162.0 | Routine baseline for the release channel | [162.0](162.0/api.json) |
| 163.0b2 | Beta spot check | [163.0b2](163.0b2/api.json) |

Each snapshot records the official build metadata, exact Thunderbird and
Gecko revisions, and the sampled upstream XPIDL declarations with their
ordered parameter names, types, and optional arguments. The snapshots are
inputs to the [generated usage tables](../interfaces.md).

Keep a separate folder for each beta build checked, named for the complete
version, such as `163.0b2/`. Run a beta spot check close to an add-on release
or when investigating a reported regression. Keep Daily and Nightly out of
this workflow.

A future background check can detect a newly published beta in Mozilla’s
release archive, deduplicate it by version and build ID, and compare the
tracked signatures with the release baseline. Report changed signatures
and affected callers for review. Keep it separate from baseline validation
and leave Thunderbird smoke tests for release preparation or a regression
investigation.

## First beta spot check

All eight sampled upstream declarations, across five IDL files, matched
between 162.0 and 163.0b2. The sample includes the copy-service change from
QuickFolders #728 for cross-project reference. This comparison checked
published source signatures. Add-on execution in Thunderbird and strict
type checking of the call sites are still pending.
