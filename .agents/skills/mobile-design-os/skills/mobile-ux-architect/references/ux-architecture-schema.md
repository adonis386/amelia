# UX architecture JSON schema

Use schema version `0.1.0` and preserve these top-level keys:

```json
{
  "schemaVersion": "0.1.0",
  "meta": {},
  "sourceBrief": {},
  "requirements": [],
  "assumptions": [],
  "actors": [],
  "objects": [],
  "scenarios": [],
  "journeys": [],
  "flows": [],
  "informationArchitecture": {},
  "screens": [],
  "stateMatrix": [],
  "permissions": [],
  "deviceSurfaces": [],
  "platformDifferences": [],
  "traceability": [],
  "openQuestions": [],
  "confidence": "unknown"
}
```

## Stable identifiers

- Requirements: `R1`, `R2`, …
- Actors: `A1`, `A2`, …
- Objects: `O1`, `O2`, …
- Scenarios: `SC1`, `SC2`, …
- Journeys: `J1`, `J2`, …
- Flows: `F1`, `F2`, …
- Flow nodes: `F1-N1`, `F1-N2`, …
- Screens: `S1`, `S2`, …
- States: `ST1`, `ST2`, …

IDs are permanent within a version. Rename labels without renumbering IDs.

## Required records

### Requirement

`id`, `statement`, `priority` (`must`, `should`, `could`), `sourcePath`, and `kind` (`value`, `functional`, `trust`, `accessibility`, `recovery`, `platform`, or `constraint`).

### Object

`id`, `name`, `owner`, `lifecycleStates`, and `transitions`. Each transition names `from`, `to`, and `trigger`.

### Scenario

`id`, `name`, `actorIds`, `trigger`, `outcome`, `priority` (`critical`, `important`, `supporting`), and `requirementIds`.

### Flow

`id`, `scenarioId`, `name`, `entryConditions`, `nodes`, `completion`, `interruption`, and `requirementIds`. Each node contains `id`, `type`, `description`, `next`, and optional `screenId`.

### Screen

`id`, `name`, `responsibility`, `requirementIds`, `flowIds`, `entryPoints`, `primaryAction`, `secondaryActions`, `objectIds`, `stateIds`, `exits`, and `platformNotes`.

### State

`id`, `name`, `scope`, `trigger`, `meaning`, `availableActions`, `recovery`, `ownerIds`, and `requirementIds`.

### Traceability

One record per must-have requirement with `requirementId`, `scenarioIds`, `flowIds`, `screenIds`, `stateIds`, and `acceptanceSignals`.

Keep empty arrays when a category was checked but not applicable. Do not fill them with invented behavior.
