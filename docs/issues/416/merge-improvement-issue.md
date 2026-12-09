# Preserve the selected merge target for starred messages

Tracked as #417.

When creating a filter from a starred message outside the Inbox, the assistant can offer an existing filter that moves messages to the current folder. Selecting that filter should extend it with the new condition.

Previously, the assistant and the legacy worker built their merge candidate lists using different criteria. The assistant could offer a Move to Folder filter while the worker inferred Mark Flagged from the message and excluded that filter from its own list. The handoff checked the selected index against the worker's list before looking up the filter by name, so it could silently create a new filter instead of merging.

The assistant now offers matching Mark Flagged filters alongside filters that move or copy to the current folder. The handoff resolves the selected target by name in the source account, independently of the worker's candidate list. If the selected filter cannot be identified uniquely, the operation stops rather than creating a different filter. The first-action-only preference remains in effect.

**Tested:** A By Subject merge from a starred message successfully extended the selected Move to Folder filter. The assistant also offered a disabled filter with an Add Star action and displayed the selected filter's actions.

Related: #416
