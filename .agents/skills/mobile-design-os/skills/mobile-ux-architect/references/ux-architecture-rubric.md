# Mobile UX architecture rubric

Score out of 100, then apply blockers.

| Dimension | Points | Full-credit standard |
| --- | ---: | --- |
| Brief fidelity and traceability | 15 | Must requirements trace through scenarios, flows, screens, states, and acceptance |
| Actor and object modeling | 10 | Authority, ownership, lifecycle, and conflicts are explicit |
| Journey and scenario quality | 10 | Activation, repeat use, recovery, management, and exit are prioritized |
| Task-flow completeness | 20 | Critical flows contain decisions, system feedback, failure, cancellation, interruption, and completion |
| Information architecture | 15 | Navigation follows recurring goals; back, deep links, hierarchy, and preservation are clear |
| Screen-map discipline | 10 | Every screen has one responsibility and no orphan, duplicate, or premature visual screen |
| State and recovery coverage | 10 | Empty, loading, offline, permission, failure, conflict, destructive, stale, and blocked states are handled as applicable |
| Platform, accessibility, and device surfaces | 10 | Meaningful platform differences, text/AT pressure, permissions, and surface fallback are explicit |

## Blocking failures

Fail when any condition is true:

- A critical flow has only a happy path.
- A must-have brief requirement disappears or cannot be traced.
- Sensitive or destructive actions omit consent, consequence, or recovery.
- A widget, notification, camera, sensor, or permission is the only core-value path.
- iOS and Android system behavior is assumed identical.
- The output invents new MVP scope without labeling an assumption.
- Screen names substitute for flows, states, or object lifecycles.
- The architecture prescribes visual styling or pixel layout.

Interpret scores:

- `90–100`: ready for wireframes and UI specification.
- `80–89`: useful but resolve weak recovery or traceability.
- `70–79`: incomplete; revise before screen design.
- `<70`: do not use downstream.
