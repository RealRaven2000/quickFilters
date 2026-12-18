Paste this into Codex in the quickFilters workspace:

---

Please implement a new quickFilters feature called **“Filter recent mails”**.

### Goal
Add a command that runs the configured filters on messages in the **current folder**, but only on messages received within a predefined timeframe—for example, the last 2 weeks.

This should be a practical alternative to Thunderbird’s “Run filters on folder,” which is currently unreliable or “rotted.” It should use the same reliable execution behavior as quickFilters’ existing “run filters on selected messages” path.

### Requirements
1. Inspect the current quickFilters codebase to find:
   - the existing “run filters on selected messages” implementation
   - the existing folder/filter-run commands and UI
   - preference/settings patterns
   - localization patterns
   - tests or validation scripts

2. Add a **“Filter recent mails”** command to the appropriate current-folder/context-menu or toolbar UI.

3. The command should:
   - operate on the currently selected folder
   - process only messages whose received date is within the configured timeframe
   - reuse the existing selected-message execution logic wherever possible
   - avoid running filters on all messages in the folder
   - handle empty folders, no matching messages, and unsupported folder types gracefully
   - preserve existing filter behavior and avoid changing existing commands

4. Add a configurable timeframe, preferably in quickFilters preferences/settings:
   - use a sensible default, such as 14 days
   - allow the user to choose a number of days
   - persist the setting
   - use the setting when the command runs
   - validate invalid values and fall back safely

5. Add localization strings for the command and settings. Add translations only if the repository’s conventions require them; otherwise add the English source strings and follow existing localization structure.

6. Add focused tests for:
   - selecting messages within the timeframe
   - excluding older messages
   - boundary behavior around the cutoff
   - the configured timeframe being persisted and applied
   - no matching messages

7. Run the smallest relevant test/lint/build commands, then expand validation if needed.

### Important implementation constraint
Do not simply call Thunderbird’s general “run filters on folder” API and hope it behaves correctly. Investigate and reuse the reliable mechanism used by “run filters on selected messages,” adapting it to pass only the recent messages from the current folder.

### Deliverables
- implementation
- preference/UI changes
- localization entries
- focused tests
- brief summary of the changed files and validation performed
- any issues or assumptions that require user input

Please inspect the repository first and report your implementation plan before making significant changes if the repository structure or existing APIs make the approach unclear.