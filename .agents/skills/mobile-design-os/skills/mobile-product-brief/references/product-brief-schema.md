# Product brief JSON schema

Use schema version `0.1.0`. Preserve these top-level keys:

```json
{
  "schemaVersion": "0.1.0",
  "meta": {},
  "sources": [],
  "problem": {},
  "audiences": [],
  "jobs": [],
  "valueProposition": {},
  "productMechanism": {},
  "scope": {},
  "constraints": [],
  "risksAndHypotheses": [],
  "success": {},
  "uxHandoff": {},
  "openDecisions": []
}
```

## Required fields

### `meta`

- `productName`: working name or `unknown`.
- `briefMode`: `create`, `refine`, or `feature`.
- `platform`: `ios`, `android`, `cross-platform`, or `unknown`.
- `generatedAt`: ISO date.
- `confidence`: `high`, `medium`, `low`, or `unknown`.

### `sources[]`

- `id`: stable `S1`, `S2`, and so on.
- `kind`: `user-stated`, `document`, `research`, `prior-analysis`, or `other`.
- `source`: description, file path, or URL.
- `capturedAt`: ISO date or `unknown`.
- `notes`: scope and limitations.

### Claim provenance

Important objects may include:

- `status`: `fact`, `assumption`, `hypothesis`, or `decision`.
- `sources`: supporting IDs. Assumptions may use an empty array if their origin is explained.
- `confidence`: `high`, `medium`, `low`, or `unknown`.

### `productMechanism`

Include `entry`, `activationMoment`, `coreLoop`, `accumulatedValue`, and `returnTriggers`. Core-loop steps should be observable actions or feedback.

### `scope`

Include `mvpCapabilities`, `nonGoals`, and `laterIdeas`. A non-goal is an explicit boundary, not an omitted thought.

### `risksAndHypotheses[]`

Each item includes `statement`, `status`, `whyItMatters`, `validation`, and `decisionInformed`.

### `success`

Include `userOutcomes`, `productSignals`, and `guardrails`. Numeric targets remain `TBD` unless sourced.

### `uxHandoff`

Include `primaryScenarios`, `objects`, `requiredStates`, `deviceIntegrations`, `platformNotes`, `acceptanceSignals`, and `blockingQuestions`.
