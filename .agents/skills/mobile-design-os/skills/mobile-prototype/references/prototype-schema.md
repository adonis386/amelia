# Mobile prototype schema

Use schema version `0.1.0`.

When the prototype is derived from a UI Design contract, include `meta.sourceUiPath`, `coverage[]`, and `interactionCoverage[]`. `coverage[]` must map every UI `sourceScreenId` and `stateSpec.stateId` to prototype nodes. `interactionCoverage[]` must preserve each UI interaction, its explicit target screens when known, and the transition IDs that implement it. Validate the pair with `python3 scripts/validate_ui_prototype_alignment.py --ui-design <ui-design.json> --prototype <prototype.json>`.

`nodes[]` require `id`, `screenId`, `stateId`, `kind`, `entry`, `primaryAction`, `feedback`, and `exit`. `transitions[]` require `id`, `fromNodeId`, `trigger`, `systemResponse`, `motion`, `feedback`, `toNodeId`, and `recovery`. `failureHooks[]` require `id`, `area`, `trigger`, `injectedOutcome`, and `expectedTruth`.

`runtimeChecks[]` require `id`, `category`, `case`, `deviceOrSetting`, `expected`, `status`, and `evidence`. `status` is `not-tested`, `pass`, `fail`, or `blocked`; `pass` and `fail` require non-empty evidence, while `not-tested` and `blocked` may leave evidence empty. `testCases[]` require `id`, `flowId`, `preconditions`, `actions`, `expectedResult`, `status`, and `evidence` with the same evidence rule.

`evidenceStatus` describes the package as a whole: `planned`, `built`, or `tested`. `tested` requires at least one passing core test and one passing accessibility/system check; otherwise keep the status lower and record the gap.

## Browser review runner

When the goal is to review UI and prototype behavior before implementation, use `scripts/render_prototype_html.py` with `--ui-design` and, when available, `--design-system` to generate a standalone `prototype-runner/index.html` and `runner-report.json`. The generated surface must open as a clean product preview; append `?inspect=1` to expose the state/transition/failure bench. It may simulate local state, system sheets, and deterministic failures, but it must keep `runtimeEvidence` at `not-tested` until the corresponding browser/device evidence is recorded. Validate it with `scripts/validate_prototype_runner.py` and keep the source contract IDs and semantic token values embedded for traceability.
