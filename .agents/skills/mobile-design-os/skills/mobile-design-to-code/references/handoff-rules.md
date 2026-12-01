# Mobile code handoff rules

- Map semantic design roles to code tokens; do not hard-code screenshot pixels as the primary contract.
- Preserve state IDs and object identity from UX through view model, route, persistence, and test.
- Treat accessibility as component behavior: labels, values, state, reading order, focus, actions, target size, and nonvisual feedback.
- Keep iOS and Android implementations behaviorally native where their system contracts differ.
- Make loading, offline, failure, retry, stale, permission, destructive, and interruption paths first-class implementation tasks.
- Define deterministic test seams for network, persistence, indexing, authorization, and lifecycle failures.
- Keep generated code small and reviewable; leave product decisions and unknown API behavior explicit.
