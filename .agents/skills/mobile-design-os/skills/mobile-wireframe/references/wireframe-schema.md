# Mobile wireframe schema

Use schema version `0.1.0`.

Top-level keys are `schemaVersion`, `meta`, `assumptions`, `navigation`, `screens`, `overlays`, `flowFrames`, `coverage`, and `openQuestions`.

Each `screens[]` record requires `sourceScreenId`, `name`, `userQuestion`, `primaryAction`, `stateIds`, `entryPoints`, `exitPoints`, and `regions`. Each region requires `id`, `order`, `name`, `semanticRole`, `layoutBehavior`, `contentPressure`, and `stateBehavior`. `layoutBehavior` must describe structure such as `fixed`, `scroll`, `sticky`, `keyboard-avoiding`, or `system-handoff`; it must not be a color, font, or visual token.

Each `overlays[]` record requires `id`, `kind`, `trigger`, `consequence`, `dismissal`, and `recovery`. Each `flowFrames[]` record requires `id`, `flowId`, `before`, `during`, `after`, and `failureRecovery`. Each `coverage[]` record requires `sourceScreenId`, `requiredStateIds`, `coveredStateIds`, and `acceptanceSignals`; the two state arrays must match when the wireframe is complete.
