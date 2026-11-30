# Unclutter the Update Experience with a Changelog Tab

## Context

This continues the uncluttering work in #410, which focuses on the toolbar: when an update is available, quickFilters signals it with an orange badge on the toolbar button, supports the `news.minimal` preference, and highlights the **News / Change Log** menu item. Selecting that item acknowledges the update and clears the news state.

The current changelog opens in a separate window. A content tab would be less disruptive and would give the update notes room to scroll and adapt to the user's window size. However, users may leave the tab open and accumulate clutter, especially when Thunderbird restores the session after a restart.

## Requirements

1. When the user selects **News / Change Log**, show the existing changelog content in a Thunderbird content tab instead of a separate window.
2. Open the tab in the foreground. Opening it counts as viewing the update, preserving the current behavior that clears the orange news badge and `hasNews` state.
3. Keep the changelog tab available when the user switches to another tab or restarts Thunderbird, so they can return to it during the next day. Do not open a changelog tab automatically for every update; the existing toolbar news indicator remains the prompt to open it.
4. Avoid duplicate changelog tabs. If the changelog is already open, activate and reuse that tab.
5. Start or refresh a 24-hour cooldown whenever the user activates the changelog tab. Do not measure time spent on the page.
6. If Thunderbird restarts and restores a changelog tab whose cooldown has expired, close that tab during startup cleanup. Keep it if it was revisited within the last 24 hours. This lets users continue working through the current session while cleaning up a tab that has been ignored for a full day.
7. Closing or automatically cleaning up the changelog tab must not restore the news badge. Users can still reopen the changelog from the toolbar menu whenever they want to read it.

## Acceptance criteria

- Selecting **News / Change Log** opens the changelog in a content tab, not a separate window, and clears the news badge.
- Switching away from the changelog leaves it available for later in the session.
- Reopening the changelog tab within 24 hours refreshes its cooldown.
- A restored tab remains open if it was revisited within the preceding 24 hours.
- A restored tab that has not been revisited for 24 hours is closed after Thunderbird starts, without reopening the news badge.
- The toolbar menu can open the changelog again after its tab has been closed.
