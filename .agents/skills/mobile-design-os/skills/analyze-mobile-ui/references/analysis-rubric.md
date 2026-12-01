# Mobile UI analysis rubric

Score the draft out of 100, then apply blocking criteria. A high numerical score never overrides a blocker.

## Scoring

| Dimension | Points | Full-credit standard |
| --- | ---: | --- |
| Evidence traceability | 20 | Important claims cite evidence IDs and sources disclose limits |
| Product-mechanism reasoning | 15 | Core value, activation, core loop, return loop, and risks are distinguished |
| UX completeness | 15 | Navigation, actions, feedback, permissions, recovery, and non-happy paths are covered |
| Visual-system coherence | 15 | Visual findings describe a system rather than a list of adjectives |
| Platform awareness | 10 | Native conventions and meaningful iOS/Android differences are identified |
| Adaptation quality | 15 | Transfer, transform, and reject decisions produce a distinct target expression |
| Accessibility and ethics | 5 | Visible risks are identified without claiming untested compliance |
| Actionability | 5 | Recommendations name affected UI, intended change, rationale, and acceptance signal |

Interpret scores:

- `90–100`: publishable analysis with minor editorial cleanup.
- `80–89`: useful handoff; revise weak dimensions.
- `70–79`: incomplete; revise before downstream design work.
- `<70`: do not use as a design-system source.

## Blocking criteria

Fail the draft when any condition is true:

- A major conclusion has no evidence or is presented as fact despite being inferred.
- Exact font, color, spacing, duration, or easing values are invented.
- The product mechanism is summarized only with visual adjectives.
- The adaptation reproduces distinctive source identity or trade dress.
- Core permission, privacy, destructive, or failure states are ignored when relevant.
- Accessibility compliance is claimed from screenshots alone.
- Time-sensitive product facts lack a source date.

## Coverage checklist

Check `yes`, `no`, or `not evidenced`:

- Entry and first-run state.
- Activation moment.
- Primary task and completion feedback.
- Navigation between top-level destinations.
- Empty, loading, error, and offline states.
- Permission request and denial recovery.
- Destructive action and undo or confirmation.
- Notification, widget, camera, sensor, or other device surface when relevant.
- Dynamic text and localization pressure.
- Light and dark appearance where evidenced.
- Screen-reader labels and nonvisual alternatives where documented.
- Reduced motion or alternative feedback where documented.

Do not convert `not evidenced` into `no`. Report it as a coverage gap.

## Recommendation test

Require every recommendation to answer:

1. What source principle supports it?
2. Which target user or task benefits?
3. What UI or behavior changes?
4. How does it differ from the source expression?
5. How will a reviewer know it is implemented correctly?

Reject recommendations such as “make it cleaner,” “use modern cards,” or “add delightful motion” unless they specify concrete behavior and purpose.

