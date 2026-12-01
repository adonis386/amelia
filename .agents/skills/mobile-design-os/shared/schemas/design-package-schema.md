# Design Package schema

Use `schemaVersion: 0.1.0` to bundle one complete mobile-design workflow into a portable, integrity-checked JSON artifact.

## Top-level contract

```json
{
  "schemaVersion": "0.1.0",
  "meta": {},
  "artifacts": {},
  "dependencyGraph": [],
  "index": {},
  "qualityGates": {},
  "integrity": {}
}
```

## `meta`

- `packageId`: stable package identifier.
- `productName`: canonical target-product name.
- `platform`: `ios`, `android`, `cross-platform`, or `unknown`.
- `generatedAt`: ISO date.
- `packageMode`: `embedded` for v0.1.

## `artifacts`

Require exactly:

- `productBrief`
- `designDna`
- `uxArchitecture`
- `uiDesign`
- `review`

Each artifact contains:

```json
{
  "kind": "product-brief",
  "schemaVersion": "0.1.0",
  "path": "relative/source/path.json",
  "sourceSha256": "sha256 of source bytes",
  "dataSha256": "sha256 of canonical embedded JSON",
  "data": {}
}
```

`sourceSha256` proves the local source file used during assembly. `dataSha256` keeps the package independently verifiable after the source files are moved.

## `dependencyGraph`

Record directed artifact dependencies:

```text
productBrief → uxArchitecture
designDna → uiDesign
uxArchitecture → uiDesign
productBrief/designDna/uxArchitecture/uiDesign → review
```

## `index`

Expose stable IDs without requiring consumers to scan every embedded artifact:

- `requirementIds`
- `screenIds`
- `stateIds`
- `tokenIds`
- `componentIds`
- `findingIds`
- `counts`

The validator requires these sets and counts to match embedded data exactly.

## `qualityGates`

- `artifactValidation`: validator result for each source artifact during build.
- `reviewResult`: `pass`, `conditional-pass`, or `fail`.
- `reviewScore`: integer 0–100.
- `blockerCount`: open blocker count.
- `openP1Count`: open P1 count.
- `nextStage`: review-approved next stage.
- `conditions`: remaining review conditions.

The package reports quality; it does not turn a conditional review into a pass.

## `integrity`

- `artifactCount`: must be 5.
- `aggregateSha256`: SHA-256 of sorted `artifactKey:dataSha256` pairs joined by newlines.

Use [design-package.schema.json](design-package.schema.json) for a machine-readable structural schema and `shared/scripts/validate_design_package.py` for semantic and integrity validation.
