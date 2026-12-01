# FORM Product Brief

> Mode: create  
> Platform: iOS  
> Date: 2026-08-07  
> Confidence: medium

## 1. Summary

FORM is an iOS-first, private fitness record for recreational strength trainees. Its smallest coherent loop is: start or resume a workout, record sets with previous-value context, receive explicit save/rest feedback, finish, and keep a durable summary. Social feeds, medical advice, calorie prescriptions, and mandatory accounts are outside this concept.

## 2. Source ledger and assumptions

| ID | Kind | Input | Limitation |
| --- | --- | --- | --- |
| S1 | user-stated | Generate a fitness record/check-in UI as a Skill test | Confirms category and requested outcome only |
| S2 | research | `reference-research.json` | Current first-party pages; store pages do not prove runtime behavior |

Assumptions: iOS-first; primary users are recreational strength trainees; the app is private/local-first; English microcopy is used for image-rendering accuracy and can be localized after direction selection.

## 3. Problem, audience, and jobs

During a gym session, people need to record load, reps, sets, and perceived effort while distracted and physically active. Slow or ambiguous capture breaks rhythm and makes later history untrustworthy. The primary audience repeats strength routines weekly and wants a dependable private log rather than a social network.

- Functional: record a set in a few taps, see the prior value, and finish with a trustworthy summary.
- Emotional: feel consistent and informed without guilt or public comparison.

## 4. Value proposition and principles

For recreational lifters during a gym session, FORM helps capture a dependable workout record through thumb-ready set logging, previous-value context, and a calm completion summary, unlike paper notes or social fitness feeds, while staying private and non-medical.

1. **Logging speed wins** — keep the active set and completion action in thumb reach.
2. **State stays visible** — active, saved, paused, offline, and failed-save states never look identical.
3. **Progress without pressure** — report facts without streak shame or medical readiness claims.
4. **Private by default** — no social or account gate blocks the loop.

## 5. Product mechanism and scope

Activation occurs when the first set is visibly saved with its load, reps, effort, and rest state.

```text
Today → start/resume → inspect previous value → log set → saved/rest feedback → finish → durable summary → return
```

MVP: Today, active workout logging, pause/resume, explicit saved/error/offline recovery, completion summary, local history. Non-goals: social feed, nutrition, medical guidance, coaching marketplace, AI programming, payments, required HealthKit or account access.

## 6. Constraints and trust boundaries

- iOS-first native structure; no Android parity claim in this run.
- Preserve unsaved workout data across interruption and offline use.
- Support Dynamic Type, contrast, VoiceOver order, reduced motion, and non-color feedback.
- Treat fitness data as sensitive and make no medical claims.
- This run validates visual direction, not runtime behavior.

## 7. Risks, hypotheses, and validation

| Risk or hypothesis | Why it matters | Earliest validation | Decision informed |
| --- | --- | --- | --- |
| Inline previous values reduce memory load without excess density | Core logging speed | Five-person clickable test | Inline vs detail-sheet history |
| Weekly count motivates without streak pressure | Return behavior and tone | Concept interviews | Home progress language |
| Offline retention and save recovery are mandatory | Trust and durable value | Interruption/relaunch prototype | Persistence and finish behavior |

## 8. Success signals and guardrails

Users can save the first set without instruction, later find the same workout, and recover an interrupted save without re-entry. Numeric targets remain TBD. Guardrails: no tested data loss, no color-only status, no guilt/medical escalation, and no public fitness data by default.

## 9. UX handoff

- Scenarios: start Upper Body, log bench press, finish with reflection, resume/retry.
- Objects: routine, workout, exercise, set, reflection with explicit lifecycles.
- States: Today/empty, active, paused, saving, saved, corrected, completed, failed-save retained, offline, resumed, large text.
- Device integrations: none required; HealthKit/Watch/Live Activity are later possibilities.
- Acceptance: continuous data story, thumb-ready actions, non-color state equivalence, future interruption recovery.
- Blocking question: user must select VD1, VD2, or VD3 before expansion.

## 10. Open decisions

- Select the visual direction.
- Decide workout breadth and final localization after selection.
