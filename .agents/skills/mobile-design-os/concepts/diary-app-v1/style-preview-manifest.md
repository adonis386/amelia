# 拾光 / Diary App Style Preview Manifest

## Selection gate

- Status: `awaiting-user-selection`
- Platform: iOS-first
- Shared comparison frame: Today view, same diary entry and Chinese copy, same iPhone frame, same portrait crop, same primary action and bottom navigation.
- Reference set: [reference-set.md](reference-set.md)
- Image generation path: ImageGen 2, one separate call per direction

## Three comparable directions

| ID | Direction | Image | Strength | Trade-off / risk | Prompt |
| --- | --- | --- | --- | --- | --- |
| VD1 / PR1 | 纸上微光 | [VD1-paper-light.png](previews/VD1-paper-light.png) | Strongest tactile diary-object feeling; calm hierarchy and readable paper card. | Could become too book/editorial if the operational controls are not kept quiet but obvious. | [VD1 prompt](prompts/VD1-paper-light.md) |
| VD2 / PR2 | 夜航 | [VD2-night-archive.png](previews/VD2-night-archive.png) | Strongest private-archive mood; clear current state and action contrast. | Cobalt glow must stay localized so the app does not drift toward a generic neon dashboard. | [VD2 prompt](prompts/VD2-night-archive.md) |
| VD3 / PR3 | 雾中留痕 | [VD3-mist-ribbon.png](previews/VD3-mist-ribbon.png) | Strongest emotional atmosphere and signature memory-ribbon asset. | Background atmosphere and translucency need stricter contrast rules in the full flow. | [VD3 prompt](prompts/VD3-mist-ribbon.md) |

## Inspection record

| Preview | Status | Inspection result |
| --- | --- | --- |
| VD1 | generated / inspected | Native Today structure, readable Chinese labels, one clear primary action, no collage. |
| VD2 | generated / inspected | Native Today structure, readable Chinese labels, clear selected tab and action, restrained glow. |
| VD3 | generated / inspected | Native Today structure, readable Chinese labels, clear entry card and action, spatial motif remains recognizable. |

## User decision

- Selected direction: **等待选择**
- Selection source: —
- User rationale: —
- Next action: after the user chooses VD1, VD2, or VD3, expand only that direction into the full diary flow.
