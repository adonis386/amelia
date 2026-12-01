# Mobile design review rubric

| Dimension | Maximum | Full-credit standard |
| --- | ---: | --- |
| Product and task match | 20 | Core value, activation, primary task, trust boundary, and non-goals remain clear |
| Information architecture and UX | 20 | Navigation, thumb reach, flows, before/during/after continuity, feedback, repeated-use comfort, recovery, consent, and destructive behavior are complete |
| Visual hierarchy and consistency | 20 | Task content outranks spectacle; semantic tokens, type, spacing, components, action hierarchy, restrained visual signature, material, and motion form one operable system rather than a poster in a phone frame |
| Platform-native behavior | 15 | iOS/Android navigation, permissions, surfaces, insets, text, and restoration differ meaningfully |
| State completeness | 10 | Entry, empty, loading, slow, offline, partial, error, denied, blocked, stale, expired, conflict, and deletion states are covered as applicable |
| Accessibility, privacy, and ethics | 10 | Non-color meaning, targets, text scaling, assistive tech, motion, sensitive data, and user control are designed and testable |
| Brand differentiation | 5 | Expression serves interaction, resists category/AI convergence, remains comfortable at the hundredth use, and does not copy reference trade dress |

## Blocking conditions

- Core task cannot complete or can produce silent destructive/financial/privacy harm.
- Sensitive data is exposed without consent or an unauthorized path is designed.
- A safety-relevant stale state appears current.
- Mandatory permission/system surface has no fallback for core value.
- Must requirements or required states are materially absent.
- Accessibility is falsely claimed as tested/compliant.
- Reference trade dress or distinctive protected expression is reproduced.

## Score interpretation

- `90–100`: strong; pass only if no P1 or required high-risk validation remains.
- `80–89`: useful but conditional; resolve P1 and high-impact gaps.
- `70–79`: major revision before downstream work.
- `<70`: fail the design handoff.
