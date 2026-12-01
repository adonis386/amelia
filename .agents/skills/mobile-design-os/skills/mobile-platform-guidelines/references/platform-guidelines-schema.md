# Mobile platform guidelines schema

Use schema version `0.1.0`.

`sources[]` require `id`, `title`, `urlOrPath`, `platform`, `versionScope`, `checkedAt`, and `limitations`. `outcomeParity[]` require `id`, `outcome`, `iosExpression`, `androidExpression`, `differenceReason`, and `acceptanceSignal`.

`rules[]` require `id`, `platform`, `area`, `statement`, `priority`, `sourceIds`, and `verification`. `checks[]` require `id`, `ruleIds`, `target`, `status`, `evidence`, `owner`, `fix`, and `verification`; status is `pass`, `fail`, `not-tested`, or `not-applicable`. `pass` and `fail` require evidence; `not-tested` and `not-applicable` may leave it empty. `fallbacks[]` require `id`, `systemSurface`, `deniedOrUnavailableState`, `inAppFallback`, and `coreValuePreserved`.

The `decision.result` is `pass`, `conditional`, or `fail`. A `pass` requires no `fail` check and no open high-priority condition; a `conditional` decision must list conditions.
