# Review JSON schema

Use schema version `0.1.0` with top-level keys:

```json
{
  "schemaVersion": "0.1.0",
  "meta": {},
  "sources": [],
  "validationRuns": [],
  "decision": {},
  "score": {},
  "findings": [],
  "strengths": [],
  "notTested": [],
  "nextActions": []
}
```

## Finding

Required: `id`, `severity`, `blocker`, `dimension`, `title`, `locations`, `evidenceType`, `evidence`, `affectedUsers`, `impact`, `fix`, `verification`, `confidence`, and `status`.

Allowed severities: `P0`, `P1`, `P2`, `P3`. Evidence types: `observed`, `derived`, `risk`, `not-tested`. Status: `open`, `fixed`, `accepted`, `not-applicable`.

## Score

`dimensions` contains all seven rubric dimensions, each with `maximum`, `awarded`, and `deductionFindingIds`. `total` must equal awarded points and `maximum` must total 100.

## Decision

Required: `result` (`pass`, `conditional-pass`, `fail`), `nextStage`, `conditions`, and `rationale`.
