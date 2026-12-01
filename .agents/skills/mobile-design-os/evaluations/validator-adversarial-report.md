# Validator adversarial test report

> Date: 2026-08-05  
> Executor: project authoring agent  
> Mode: deterministic fault injection  
> Independence: no; this is an author-run engineering test

## Outcome

The first adversarial probe injected 13 contract violations that should have been rejected. All 13 incorrectly passed the pre-test validators. The validators and case catalog were then hardened, each mutation was converted into a permanent regression test, and all 13 now fail validation as intended.

The complete repository suite now passes 34/34 tests. Existing HomeSignal and Margin artifacts continue to pass with zero validator warnings; two additional tests cover valid and deliberately shallow replacement visual-exploration contracts.

## False-positive cases found and fixed

| ID | Validator | Injected defect | Before | After |
| --- | --- | --- | --- | --- |
| FP1 | Product Brief | Unsupported claim status `fabricated` | Incorrect pass | Rejected |
| FP2 | Product Brief | Claim references unknown source `S999` | Incorrect pass | Rejected |
| FP3 | Product Brief | Empty core loop | Incorrect pass | Rejected |
| FP4 | UX Architecture | Requirement priority outside `must/should/could` | Incorrect pass | Rejected |
| FP5 | UX Architecture | Flow node type outside the allowed state machine | Incorrect pass | Rejected |
| FP6 | UX Architecture | State owned by unknown screen | Incorrect pass | Rejected |
| FP7 | UX Architecture | Object transition targets a nonexistent lifecycle state | Incorrect pass | Rejected |
| FP8 | UI Design | Platform set to `web` | Incorrect pass | Rejected |
| FP9 | UI Design | Component token references stored as a string instead of an array | Incorrect pass | Rejected |
| FP10 | UI Design | State actions stored as a string instead of an array | Incorrect pass | Rejected |
| FP11 | Design Review | Finding status outside the allowed lifecycle | Incorrect pass | Rejected |
| FP12 | Design Review | Decision omits required `conditions` | Incorrect pass | Rejected |
| FP13 | Evaluation catalog | Reference-driven UI case omits `analyze-mobile-ui`/Design DNA dependency | Incorrect pass | Rejected |

## Additional regression correction

The Design Review validator previously counted any `blocker: true` finding as active even when its status was `fixed`. This could prevent a legitimate regression review from passing after a P0 was resolved. Active blocker counting now applies only to open findings, while every P0 record must still preserve `blocker: true`. A positive regression test proves that a fixed P0 no longer forces a false failure.

## New enforced contracts

- Product Brief validates source-ID shape, source kinds, claim statuses/references, observable mechanism fields, required array types, and risk record fields.
- UX validates requirement/scenario/node enums, lifecycle transitions, state owners, permission/device/platform requirement references, and state-array types.
- UI validates platform, component arrays, screen arrays/platform variants, state action/text types, and coverage-array types.
- Review validates decision structure, finding lifecycle/confidence/blocker/location/content types, dimension structure, and active versus fixed blockers.
- Evaluation cases enforce dependency closure between reference analysis, Design DNA, UX, UI, Review, and their expected artifacts.

## Remaining boundary

These tests establish stronger deterministic rejection behavior. They do not measure whether the Skills produce good designs from unseen prompts, whether a reviewer finds unlabeled P0/P1 issues, or whether rendered/device behavior is correct. Independent clean-context generation remains a separate release gate.
