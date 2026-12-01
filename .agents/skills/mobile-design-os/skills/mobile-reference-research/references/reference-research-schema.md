# Mobile reference research schema

Use schema version `0.1.0`.

Required top-level keys:

```json
{
  "schemaVersion": "0.1.0",
  "meta": {},
  "sources": [],
  "comparisons": [],
  "decisions": [],
  "coverage": {},
  "shortlist": {},
  "openQuestions": [],
  "confidence": "unknown"
}
```

`sources[]` require `id`, `name`, `kind`, `source`, `platform`, `evidenceStatus`, `accessedAt`, and `limitations`. `kind` is one of `native-mobile`, `platform-surface`, `graphic-tradition`, `physical-world`, or `motion-sensory`; at least 60% of sources must be the first two kinds and at least one must be `native-mobile`.

`comparisons[]` require `id`, `sourceIds`, `productMechanic`, `taskPattern`, `nativeBehavior`, `visualGrammar`, `borrow`, `avoid`, `targetDecision`, and `confidence`. `decisions[]` require `id`, `sourceIds`, `decision`, `type`, `targetApplication`, `rationale`, and `confidence`; `type` is `transfer`, `transform`, or `reject`.

`shortlist` contains arrays of source IDs for `uxSourceIds`, `platformSourceIds`, and `visualSourceIds`, plus `rejectedPatterns`. Every referenced source ID must exist.
