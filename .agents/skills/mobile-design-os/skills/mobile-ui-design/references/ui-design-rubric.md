# Mobile UI design rubric

Use the visual-production rubric for rendered concepts and the specification rubric for formal handoff packages. Apply blockers after scoring.

## Visual-production rubric

| Dimension | Points | Full-credit standard |
| --- | ---: | --- |
| Product and app-likeness | 15 | Operable native structure, obvious navigation/current state/primary action, safe areas, and thumb reach survive without the device frame |
| Art direction and specificity | 20 | One memorable product-specific visual thesis, signature asset family, material language, and no generic AI/category default |
| Composition and hierarchy | 15 | Clear focal point, readable foreground/midground/background, disciplined density, and strong action hierarchy |
| Palette and typography | 15 | Controlled palette, decisive accent, readable text, short copy, consistent type character, and no muddy or decorative-small typography |
| Multi-screen system | 15 | Screens form a logical flow, carry state forward, vary rhythm, and preserve one palette/component/icon/device system |
| Visual asset quality | 10 | Purposeful photography, 3D, illustration, or visualization is well integrated, well cropped, and relevant to the product |
| Presentation craft | 5 | Standalone screens are strong; multi-screen board uses consistent devices, scale, gutters, light tonal backdrop, and restrained grounding shadows |
| Iteration evidence | 5 | Renders were inspected and at least one explicit critique/revision pass addressed visible weaknesses |

### Visual blocking failures

- A visual-design request produces only prose, specifications, wireframes, or JSON.
- The reference set is missing, uninspected, or not recorded before style exploration.
- The selection gate has fewer or more than three like-for-like ImageGen 2 previews, or the three previews change the task/frame instead of only changing style.
- A full screen set, board, or implementation package is generated before the user chooses a direction.
- A new visual package omits the reference fingerprint/theme token lock, or downstream output is generated from a legacy theme after the lock is missing or unlocked.
- When the supplied reference is a multi-screen board, the selection preview contains only one hero screen or a sparse poster instead of a comparable 3-screen mini-flow.
- A multi-screen request is represented by one hero screen or one collage with no standalone source renders.
- The result is a website/poster inside a phone, has fake navigation, or hides the primary task below spectacle.
- Important text is tiny, broken, nonsensical, or unreadable at normal viewing size.
- Screens drift into different palettes, type systems, icon families, component logic, or device treatments.
- Generic dashboard cards, arbitrary charts, random pills, stock icons, or unmotivated gradients/glass effects substitute for product-specific hierarchy.
- A bright, color-rich supplied reference is flattened into an empty monochrome or overly muted composition without a product reason.
- No strong focal asset exists when the chosen visual thesis depends on imagery, objects, or illustration.
- A presentation board hides weak or missing standalone screens.
- The output directly copies a reference product's distinctive layout, branded assets, copy, or trade dress.

Scores of 90+ are presentation-ready visual concepts; 80–89 require targeted revision; below 80 must be regenerated.

## Specification rubric

| Dimension | Points | Full-credit standard |
| --- | ---: | --- |
| Upstream fidelity and coverage | 10 | Every source screen/state/acceptance signal is represented without scope drift |
| Mobile task and app-likeness | 20 | Native structure, single navigation model, thumb reach, usable density, clear actions, and repeated-use comfort precede visual styling |
| Interaction delight and continuity | 15 | Product-specific delight exists across before/during/after states and remains useful under interruption, failure, and Reduce Motion |
| Visual thesis and foundations | 10 | Coherent semantic foundations, provenance, anti-copying direction, restrained visual signature, and no posterization |
| Component system | 10 | Reusable anatomy, states, content, tokens, accessibility, and platform behavior |
| Screen specification quality | 15 | Every screen has ordered regions, action hierarchy, content, states, interactions, and acceptance |
| Non-happy state design | 10 | Failure, offline, stale, expired, blocked, destructive, and permission states have precise UI/recovery |
| Platform, adaptive, and accessibility behavior | 10 | Platform differences, text scaling, localization, keyboard, insets, focus, targets, non-color feedback, and device variation are meaningful |

## Blocking failures

- Any upstream screen or required state is missing.
- A visual choice removes consent, recovery, privacy, accessibility, or destructive-action clarity.
- Target tokens are presented as measured from a reference without provenance.
- The result copies a reference product's distinctive layout, trade dress, branded assets, or component bundle.
- Only ideal screens are specified.
- iOS and Android are forced into identical system UI.
- Color, animation, imagery, or icon alone communicates essential meaning.
- The output adds new MVP features without a labeled upstream decision.
- Replacement work skips visual exploration, blends incompatible directions, or converges on a named category/AI default without product-specific justification.
- The final package records an automatic, assistant-made, or highest-score style selection instead of a user selection (unless the user explicitly delegated the choice).
- The final package does not preserve exactly three inspected ImageGen 2 previews tied one-to-one to the candidate directions.
- The selected direction's style family, reference evidence, theme variant, and semantic theme tokens are not copied into the Design System/prototype handoff.
- Native/platform references are less than 60% of the reference field, or non-UI references determine the screen skeleton.
- The chosen direction scores below 4/5 for task clarity, native behavior, or repeated-use comfort; expressive work also requires at least 4/5 interaction delight.
- A high-posterization-risk preview is presented as final evidence, one static hero frame is used as approval evidence, or visual identity compensates for a weaker selected mobile task.
- A routine operate screen gives more priority or usable space to brand spectacle than to the current task, duplicates navigation, or pushes frequent controls out of reach.

Scores of 90+ are ready for visual production or implementation smoke testing; 80–89 require revision; below 80 should not proceed.
