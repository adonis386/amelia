# 日记本 APP · v2 风格预览清单

- Status: `awaiting-user-selection`
- Reference set: [`reference-set.md`](reference-set.md)
- Supplied reference: `/Users/jasoncao/Desktop/截屏2026-08-06 00.43.36.png`
- Generation model: ImageGen2
- Preview contract: 3 comparable directions for the same diary product and the same three-screen mini-flow
- Current presentation: each preview is a light board containing three related phone screens; full source-screen exports and final UI specifications happen after a direction is selected

## Preview directions

| ID | Direction | Three-screen flow | Preview board | Prompt record | What changes |
|---|---|---|---|---|---|
| VD1 | 柔彩生活 | Today → 写下今天 → 回忆 | [`VD1-soft-color.png`](previews/VD1-soft-color.png) | [`VD1-soft-color.md`](prompts/VD1-soft-color.md) | Soft lavender / peach / coral consumer-app warmth, rounded modules, gentle photo-led memory cards |
| VD2 | 清透记录 | Today → 写下今天 → 回忆 | [`VD2-clear-record.png`](previews/VD2-clear-record.png) | [`VD2-clear-record.md`](prompts/VD2-clear-record.md) | White / cyan / cobalt utility clarity, tighter card rhythm, calmer functional emphasis |
| VD3 | 活力拼贴 | Today → 写下今天 → 回忆 | [`VD3-vivid-collage.png`](previews/VD3-vivid-collage.png) | [`VD3-vivid-collage.md`](prompts/VD3-vivid-collage.md) | Cobalt / coral / yellow / mint feature modules, more expressive collage and illustration energy |

## Selection

- Selected direction: `pending`
- Do not expand into the complete screen set until the user selects `VD1`, `VD2`, or `VD3`.
- After selection: export each screen as its own portrait reference, lock tokens and component grammar, then build the complete diary flow.

## Evaluation notes

All three directions keep the supplied board’s important structural cues: multiple screens presented together, consistent iPhone framing, a light tonal background, bright purposeful color, moderate-to-high information density, compact labels, and a real bottom navigation. The previous single-screen editorial / paper-like direction is intentionally excluded from this v2 test.
