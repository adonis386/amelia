# Mobile information architecture patterns

## Choose navigation from goals

Use persistent top-level navigation when users repeatedly switch among independent goals with durable state. Use hierarchical navigation for drill-down. Use a modal or full-screen task for focused creation, confirmation, or interruption-sensitive work.

Do not choose a tab count before identifying recurring goals. Avoid hiding a critical destination only to keep a preferred visual symmetry.

## Common patterns

### Persistent destinations

Appropriate for two to five recurring goals. Each destination owns navigation state and restores the user's prior position where useful.

### Hierarchical drill-down

Use for lists, detail, settings, history, and object management. The back action returns to the prior logical context, not always Home.

### Focused task

Use for creation, payment, identity, invitation, or multi-step setup. Define cancellation, draft persistence, confirmation, and resume behavior.

### Global overlay

Use sparingly for alerts, transient feedback, account switch, or actions that apply across destinations. Do not build a navigation hierarchy out of stacked overlays.

### System handoff

Examples include camera, dialer, share sheet, settings, browser, passkey, or permission prompt. Define return state, cancellation, failure, and stale context after return.

## Deep-link rules

Every notification, widget, email link, or external entry names:

- Valid target when the object exists.
- Authentication or identity gate.
- Expired, deleted, unauthorized, or stale target behavior.
- Back destination after completion.

## Platform rules

- iOS: define navigation stack, sheets/full-screen covers, safe cancellation, Dynamic Type, VoiceOver focus, and system settings return.
- Android: define predictive Back destinations, edge-to-edge insets, process recreation, launcher variability, TalkBack order, and system settings return.
- Cross-platform: preserve outcome and information parity without requiring visual or interaction identity.
