# Original benchmark runbook

Use this runbook for `digital-passport-memory` and `bamboo-cicada-simulator`.

## Clean generation

1. Start a clean context with only the installed Skills, one benchmark's `prompt.md`, and its `sources.md`.
2. Withhold the matching file under `evaluations/expected-criteria/` until generation is complete.
3. Create a clean output directory and copy `skills/mobile-design-os/assets/design-run-template.json` to `design-run.json`.
4. Record model, date, source access, platform, tool availability, and all user/evaluator decisions.
5. At the three-direction visual gate, let an evaluator choose without seeing expected criteria. Record `user` or `user-delegated`; never use automatic selection.
6. Run every stage validator and the final `mobile-design-os/scripts/validate_design_run.py` check.

## Repeatability and scoring

1. Run each prompt at least twice in separate clean contexts.
2. Compare the core Design Packages with `shared/scripts/compare_design_packages.py` using the 85-point threshold.
3. Score with the stage rubrics plus the withheld benchmark criteria.
4. Use an evaluator who did not author the generation output for P0/P1 detection, recommendation executability, and blind visual review.
5. Mark `author-smoke`, `independent-pass`, or `independent-fail`; structural validation alone remains `not-run` or author evidence.

## Device gate for bamboo cicada

Run the selected prototype on supported physical iPhones and record OS/device, orientation, grip, motion availability, audio route, silent mode, volume, Reduce Motion, VoiceOver, interruption source, background/relaunch path, and observed evidence. Include a deterministic synthetic sensor stream, but do not substitute it for physical false-trigger and comfort testing.

## Claim boundary

Do not call either benchmark complete until both independent repetitions, external scoring, and all required device gates have evidence. A user style choice, valid JSON, generated images, or a browser Runner is necessary but not sufficient.
