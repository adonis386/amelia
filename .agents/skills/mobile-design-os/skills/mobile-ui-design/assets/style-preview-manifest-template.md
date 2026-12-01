# {{Product}} Style Preview Manifest

## Selection gate

- Status: `awaiting-user-selection` / `user-selected`
- Shared comparison frame: {{same screen responsibilities, state, copy, device, light canvas, crop, aspect ratio, and content density}}
- Reference presentation mode: {{single screen / multi-screen contact sheet / 3-by-2 device board}}
- Reference set: {{path to reference-set.md}}
- Image generation path: ImageGen 2, one separate call per direction

## Three comparable directions

| ID | Direction / style family | Style difference | Shared task/flow | Standalone source renders | Preview board | Prompt reference | Quality status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| VD1 / PR1 | {{name}} / {{styleFamily}} | {{palette, type, material, composition, asset treatment; familyEvidence; reference IDs; theme variant}} | {{unchanged 3-screen mini-flow or representative state}} | {{paths}} | {{board path}} | {{prompt path or identifier}} | {{generated / revised; inspected}} |
| VD2 / PR2 | {{name}} / {{styleFamily}} | {{palette, type, material, composition, asset treatment; familyEvidence; reference IDs; theme variant}} | {{unchanged 3-screen mini-flow or representative state}} | {{paths}} | {{board path}} | {{prompt path or identifier}} | {{generated / revised; inspected}} |
| VD3 / PR3 | {{name}} / {{styleFamily}} | {{palette, type, material, composition, asset treatment; familyEvidence; reference IDs; theme variant}} | {{unchanged 3-screen mini-flow or representative state}} | {{paths}} | {{board path}} | {{prompt path or identifier}} | {{generated / revised; inspected}} |

## Comparison

| Direction | Best at | Trade-off | Implementation/accessibility risk |
| --- | --- | --- | --- |
| VD1 | {{strength}} | {{trade-off}} | {{risk}} |
| VD2 | {{strength}} | {{trade-off}} | {{risk}} |
| VD3 | {{strength}} | {{trade-off}} | {{risk}} |

## User decision

- Selected direction: {{leave blank until the user chooses}}
- Selection source: {{user / user-delegated}}
- User rationale: {{quote or faithful summary of the choice}}
- Next action: {{expand only the selected direction into the full screen sequence}}

Before choice, keep `visualLock.status: unlocked` and do not build the full screen set, Design System, or prototype Runner. After choice, copy the selected style family, theme variant, reference IDs, and exact theme tokens into the visual lock.
