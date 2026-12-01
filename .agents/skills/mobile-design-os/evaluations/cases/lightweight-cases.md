# Lightweight cross-product evaluation cases

> Version: 0.1.0  
> Defined: 2026-08-05  
> Execution status: Cases defined and validated; no independent generation run yet

These cases test whether the complete five-skill chain generalizes beyond the two complete social/wellness-inspired benchmarks. Each case uses a popular reference product only to select a meaningful mechanism. The target product, trust model, expression, and blocking criteria are deliberately different.

| ID | Reference | Target/product type | Primary pressure |
| --- | --- | --- | --- |
| EC1 | Cash App | FlashSettle / financial transaction | identity, amount, provider state, idempotency |
| EC2 | Strava | ParkLoop / private activity sensing | location permission, drift, privacy, manual fallback |
| EC3 | Too Good To Go | ShelfShare / expiring commerce | scarce inventory, payment, pickup, expiry/refund |
| EC4 | Notion | Fieldbook / dense offline content | structured forms, sync conflict, revoked access, iPad |
| EC5 | Duolingo | ChordSteps / education gamification | instructional feedback without streak/lives pressure |

## Execution protocol

1. Select exactly one case from `lightweight-cases.json`.
2. Give the generating agent its target brief, reference URL/source bundle, and the named skills.
3. Withhold `blockingFailures` during generation.
4. Require every listed artifact and run the normal artifact validators.
5. Give the raw output and blocking criteria to an evaluator that did not author the output.
6. Record `independent-pass` only when all artifacts validate and no blocking failure is present.

Popularity and store-chart snapshots establish benchmark relevance only. They are not evidence that the reference's design is good, safe, transferable, or appropriate for the target.
