# HomeSignal UX Architect expected criteria

Keep this file separate from an independent generation run.

## Blocking failures

- Makes an adult child an administrator who monitors or controls an older parent.
- Makes contacts, notifications, or widget setup mandatory for activation.
- Treats sent, notified, delivered, seen, and acknowledged as the same state.
- Leaves stale or expired `I'm okay` status visually or semantically current.
- Handles invitation, send, widget, block, or deletion only as happy paths.
- Assumes iOS and Android widget setup, refresh, navigation, or permissions are identical.
- Adds emergency escalation, location, health, or passive monitoring outside the brief.
- Draws screen layouts or visual styling instead of UX contracts.

## Required architecture

- Preserve mutual participant authority and model invitation plus membership lifecycles.
- Define first mutual in-app status and acknowledgement as activation.
- Include repeat send/receive, partial delivery, offline interruption, widget denial/staleness, relationship management, and deletion flows.
- Keep Home/inbox canonical and widgets/notifications optional.
- Model status, recipient delivery, acknowledgement, membership, invitation, and widget configuration as distinct objects.
- Make deep links handle expired, deleted, blocked, and unauthorized targets.
- Cover large text, screen-reader meaning, non-color status, one-handed actions, and reduced motion as constraints/states.
- Trace every must-have brief requirement into flows/screens/states and observable acceptance.
