# Mobile flow modeling

## Actor rules

An actor has a distinct goal, authority, or system responsibility. Do not create separate actors from demographics alone. For mutual products, avoid silently turning one participant into an administrator.

For each actor record:

- Goal and entry context.
- Objects they can create, view, change, or delete.
- Actions they cannot perform.
- Consent, identity, and recovery boundary.

## Object rules

Model objects that persist, change state, or determine permissions. Use lifecycle names that describe system truth rather than screen labels.

Example:

```text
Invitation: drafted → sent → opened → accepted
                         ↘ expired / declined / canceled
```

Define who owns each transition, whether it is reversible, and what happens when two devices act concurrently.

## Scenario rules

A scenario contains:

```text
actor + trigger + intent + observable outcome
```

Priorities:

- `critical`: required for activation, dominant loop, safety, or recovery from high-impact failure.
- `important`: recurring management or secondary value.
- `supporting`: infrequent setup, preference, or administrative work.

## Flow node rules

Use these node types:

- `entry`: precondition or external entry.
- `action`: explicit user action.
- `decision`: branch based on user choice or known state.
- `system`: background or system-owned operation.
- `feedback`: user-visible result or progress.
- `recovery`: action restoring progress after failure or interruption.
- `completion`: observable outcome and safe exit.

Every decision has named branches. Every delayed system step has progress, timeout, or retry behavior. Every failure says what remained safe and what the user can do next.

## Interruption rules

For critical flows define:

- What is persisted before interruption.
- Where a deep link lands.
- Whether the action is safe to repeat.
- How duplicate submissions are prevented.
- Which newer state wins after conflict.

## State versus screen

Use a state inside an existing screen when the user's question and primary action remain the same. Create a new screen only when responsibility, hierarchy, or task focus changes materially.
