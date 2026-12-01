# {{Target or reference product}} Design DNA

> Analysis date: {{YYYY-MM-DD}}  
> Platform: {{iOS / Android / cross-platform}}  
> Evidence coverage: {{summary}}  
> Overall confidence: {{high / medium / low}}

## 1. Product design thesis

### Core value

{{User outcome, not feature list}}

### Core loop

```text
{{trigger → action → feedback → accumulated value → return trigger}}
```

### Design principles

1. **{{Principle}}** — {{Behavioral consequence and evidence IDs}}
2. **{{Principle}}** — {{Behavioral consequence and evidence IDs}}
3. **{{Principle}}** — {{Behavioral consequence and evidence IDs}}

## 2. Evidence and confidence

| ID | Screen/source | Platform/state | What it supports | Limitation |
| --- | --- | --- | --- | --- |
| E1 | {{source}} | {{state}} | {{claim}} | {{gap}} |

## 3. UX architecture

### Navigation model

{{Top-level destinations, hierarchy, modal tasks, state preservation}}

### Primary actions

| Context | Action | Feedback | Recovery |
| --- | --- | --- | --- |
| {{screen}} | {{action}} | {{feedback}} | {{error/undo path}} |

### Required states

- First use: {{rule or unknown}}
- Empty: {{rule or unknown}}
- Loading: {{rule or unknown}}
- Error: {{rule or unknown}}
- Offline: {{rule or unknown}}
- Permission denied: {{rule or not applicable}}

## 4. Visual language

### Color

| Role | Value/range | Origin | Confidence | Estimated | Evidence |
| --- | --- | --- | --- | --- | --- |
| {{role}} | {{value}} | {{observed/estimated/specified}} | {{level}} | {{yes/no}} | {{IDs}} |

### Typography

| Role | Family/class | Weight/size behavior | Confidence | Evidence |
| --- | --- | --- | --- | --- |
| {{role}} | {{verified family or category}} | {{rule}} | {{level}} | {{IDs}} |

### Spacing and layout

{{Rhythm, alignment, grid, density, safe-area and adaptive behavior. Mark estimates.}}

### Shape and elevation

{{Radius families, borders, materials, shadows, containment, and their purpose.}}

### Imagery and iconography

{{Photography, illustration, cropping, icon family, and accessibility considerations.}}

### Motion and feedback

{{Observed motion or explicitly unknown timing. Describe purpose before duration.}}

## 5. Component rules

| Component | Anatomy | States | Usage rule | Evidence |
| --- | --- | --- | --- | --- |
| {{component}} | {{parts}} | {{states}} | {{when/how}} | {{IDs}} |

## 6. Platform expression

### iOS

{{Native patterns, adaptations, system surfaces, unknowns}}

### Android

{{Native patterns, adaptations, system surfaces, unknowns}}

## 7. Content voice

{{Tone, sentence style, labels, encouragement, errors, sensitive language}}

## 8. Accessibility and trust

{{Visible risks, documented support, untested areas, privacy and ethical constraints}}

## 9. Adaptation decisions

| Class | Source principle | Target decision | Rationale | Difference from source |
| --- | --- | --- | --- | --- |
| Transfer | {{principle}} | {{decision}} | {{reason}} | {{difference}} |
| Transform | {{principle}} | {{decision}} | {{reason}} | {{difference}} |
| Reject | {{pattern}} | {{alternative}} | {{reason}} | {{difference}} |

## 10. Open questions

- {{Missing screen, state, behavior, token, or implementation evidence}}
