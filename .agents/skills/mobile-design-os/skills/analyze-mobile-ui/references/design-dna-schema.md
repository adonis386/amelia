# Design DNA schema

Use this schema to make analyses comparable and suitable for downstream design agents.

## Contents

- Evidence records
- Confidence rules
- Required sections
- Visual token records
- JSON contract

## Evidence records

Assign every source a stable identifier:

| Field | Requirement |
| --- | --- |
| `id` | Unique `E1`, `E2`, and so on |
| `kind` | `screenshot`, `store-listing`, `official-doc`, `video`, or `other` |
| `source` | File path or direct URL |
| `screen` | Screen or product state represented |
| `platform` | `ios`, `android`, `cross-platform`, or `unknown` |
| `capturedAt` | ISO date or `unknown` |
| `notes` | Cropping, version, localization, or other limits |

Reference evidence IDs from individual claims using `evidence: ["E1"]`.

## Confidence rules

- `high`: directly visible in multiple consistent sources or explicitly documented by a first party.
- `medium`: directly visible once, measured approximately, or strongly implied by several observations.
- `low`: plausible inference with limited evidence.
- `unknown`: insufficient evidence; do not convert this into a recommendation without stating the gap.

Use `estimated: true` for any value not extracted from an authoritative specification or reliable measurement. Confidence and estimation are independent: a repeated visible spacing pattern can be high-confidence but still estimated.

Declare token origin separately:

- `observed`: measured or documented from the reference; use `estimated: false`.
- `estimated`: approximated from visual evidence; use `estimated: true`.
- `specified`: deliberately chosen for the target product; use `estimated: false` and explain that supporting evidence justifies the principle, not the exact value.

## Required sections

### Product mechanics

Capture:

- `coreValue`: the user outcome, not a feature list.
- `jobToBeDone`: context, motivation, and desired progress.
- `activationMoment`: first point at which the product proves value.
- `coreLoop`: ordered actions and feedback.
- `returnLoop`: triggers and accumulated value that support return.
- `emotionalDrivers`: reassurance, mastery, belonging, curiosity, expression, or other supported drivers.
- `growthMechanisms`: invitations, sharing, network effects, or discovery only when evidenced.
- `ethicalRisks`: pressure, shame, compulsive loops, privacy, or vulnerable-user concerns.

### UX

Capture:

- Navigation model and hierarchy.
- Primary and secondary actions.
- Progressive disclosure.
- Feedback and system status.
- Empty, loading, error, offline, permission-denied, and destructive-action states.
- Device integrations such as camera, notifications, widgets, sensors, biometrics, or haptics.
- Platform-native and custom patterns.

### Visual

Capture:

- Style characteristics using concrete properties rather than trend labels alone.
- Color roles and relationships.
- Type roles, hierarchy, weight, width, and density.
- Spacing rhythm, alignment, grid, and content width.
- Shape language, borders, radius, and elevation.
- Imagery, illustration, iconography, and data visualization.
- Component families and state variations.
- Motion purpose, trigger, and observed behavior.
- Content voice, label style, and feedback tone.

### Adaptation

For each decision capture:

- `classification`: `transfer`, `transform`, or `reject`.
- `sourcePrinciple`: abstract finding from the reference.
- `targetDecision`: concrete decision for the new product.
- `rationale`: user, product, platform, or ethical reason.
- `difference`: how the result avoids copying the reference expression.
- `evidence`: supporting IDs.

## Visual token records

Represent any claimed token with provenance:

```json
{
  "role": "surface-primary",
  "value": "#F6F3EC",
  "valueType": "color",
  "origin": "estimated",
  "confidence": "medium",
  "estimated": true,
  "evidence": ["E2", "E3"],
  "notes": "Approximate sampled appearance; verify against source assets."
}
```

Use ranges for uncertain dimensions:

```json
{
  "role": "card-radius",
  "value": { "min": 20, "max": 24, "unit": "pt" },
  "origin": "estimated",
  "confidence": "low",
  "estimated": true,
  "evidence": ["E1"]
}
```

Do not convert pixels in a scaled screenshot into points or dp without the device scale and original resolution.

## JSON contract

Use schema version `0.1.0` and preserve these top-level keys:

```json
{
  "schemaVersion": "0.1.0",
  "meta": {
    "referenceProduct": "",
    "analysisMode": "analyze",
    "targetProduct": null,
    "platform": "unknown",
    "generatedAt": ""
  },
  "evidence": [],
  "productMechanics": {
    "coreValue": "",
    "jobToBeDone": "",
    "activationMoment": "",
    "coreLoop": [],
    "returnLoop": [],
    "emotionalDrivers": [],
    "growthMechanisms": [],
    "ethicalRisks": []
  },
  "ux": {
    "navigation": {},
    "primaryActions": [],
    "feedbackPatterns": [],
    "states": [],
    "deviceIntegrations": [],
    "platformPatterns": []
  },
  "visual": {
    "characteristics": [],
    "colorTokens": [],
    "typography": [],
    "spacingAndLayout": [],
    "shapeAndElevation": [],
    "imageryAndIcons": [],
    "components": [],
    "motion": [],
    "contentVoice": []
  },
  "adaptation": [],
  "confidence": {
    "overall": "unknown",
    "coverageGaps": [],
    "unansweredQuestions": []
  }
}
```

Keep arrays empty when a required category was checked but no evidence exists. Omit only optional extension fields.
