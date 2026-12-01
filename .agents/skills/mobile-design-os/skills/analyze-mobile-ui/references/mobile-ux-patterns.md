# Mobile product and UX patterns

Use this checklist to identify mechanisms without assuming every successful app uses every pattern.

## Product mechanism

Map the sequence:

```text
context → trigger → action → feedback → accumulated value → return trigger
```

Distinguish:

- Utility loop: complete a practical task efficiently.
- Mastery loop: improve skill or status through visible progress.
- Collection loop: accumulate personally meaningful items or history.
- Creation loop: make, revise, publish, and receive feedback.
- Relationship loop: send, receive, respond, and strengthen a bounded connection.
- Care loop: perform an action for a dependent character, person, object, or future self.
- Discovery loop: browse, encounter relevance, save, and return.

Name the dominant loop and any supporting loop. Do not infer retention solely from badges or streak visuals.

## Activation and onboarding

Check whether onboarding:

- Demonstrates value before asking for commitment.
- Requests only information needed for the next step.
- Defers login or permissions until the reason is visible.
- Provides skip, back, correction, and recovery paths.
- Creates a useful first result instead of only explaining features.

Identify the activation moment in observable user terms, such as “first friend photo appears on the widget,” not “onboarding completed.”

## Navigation and hierarchy

Identify:

- Top-level destinations and persistent navigation.
- Hierarchical drill-down and back behavior.
- Modal tasks that should return users to prior context.
- Search, filter, creation, and account entry points.
- State preservation between destinations.
- Primary action reachability and one-handed use.

Flag web-like navigation when a mobile app relies on dense side navigation, tiny inline links, hover assumptions, or browser-style page composition without a product reason.

## Feedback and recovery

For each primary action, check:

- Immediate acknowledgement.
- In-progress status for delayed work.
- Success confirmation tied to the user's goal.
- Failure explanation and recovery action.
- Undo for reversible destructive actions.
- Idempotency or duplicate-submission protection when relevant.

## State matrix

Include applicable states:

| Category | States |
| --- | --- |
| Data | first-use, empty, partial, populated, stale |
| Network | loading, slow, offline, failed, retrying |
| Permission | not requested, allowed, limited, denied, restricted |
| Account | signed out, pending verification, active, suspended |
| Creation | draft, processing, published, failed, deleted |
| Social | no connections, invitation pending, blocked, reported |
| Subscription | free, trial, active, expired, restore purchase |
| Device surface | absent, setup pending, configured, refresh pending, current, stale, expired, unsupported |

## Device surfaces and freshness

Treat widgets, notifications, Live Activities, complications, lock-screen controls, and similar system-managed surfaces as separate product states rather than smaller copies of an app screen.

For every relevant surface define:

- Activation: how setup starts, how success is confirmed, and whether setup blocks core value.
- Freshness: last confirmed update, expiry rule, refresh pending, stale, and unavailable presentation.
- Delivery semantics: what the product can prove versus what the operating system or network may delay.
- Tap destination: exact deep-link target for current, stale, expired, and error states.
- Privacy: what can appear on a locked, shared, or casually visible device and the minimized alternative.
- Fallback: equivalent in-app path when the surface is absent, disabled, unsupported, or delayed.
- Platform expression: distinct families, controls, sizing, update behavior, and setup instructions for each platform.

Never preserve a positive or safety-relevant state after its defined expiry. Do not label system-managed updates as `live` or `instant` unless the delivery and freshness guarantee is technically established.

## Ethics and trust

Check whether the mechanism uses:

- Shame, loss aversion, artificial urgency, or punitive streaks.
- Public metrics that intensify social comparison.
- Contact access or notifications before value is clear.
- Sensitive mood, health, location, image, or relationship data.
- Children or vulnerable users.

Recommend proportional consent, privacy explanations, quiet recovery from lapses, and user control when these risks apply.
