# Mobile visual direction and expressive-craft rules

Use these rules for a new mobile visual world, a redesign, or any request for a bolder, more distinctive, premium, delightful, or “fancy” result.

These rules adapt the useful design-direction concepts in [Impeccable](https://github.com/pbakaus/impeccable) for native mobile product work. Preserve product truth and platform behavior; do not copy Impeccable's own visual identity or treat its Web detector as a mobile validator.

For the handoff requirements behind these rules, read [visual-lock-contract.md](visual-lock-contract.md). The contract exists because a beautiful reference analysis is useless if a downstream renderer silently resets the product to a familiar theme.

## 1. Decide the change mode

- **Refine:** preserve the current visual world and fix hierarchy, spacing, consistency, or craft.
- **Amplify:** preserve the world but make one named surface more expressive using motifs and type already owned by the system.
- **Replace:** keep product truth, content, function, native affordances, and safety constraints; treat the old look as an anti-reference and choose a new visual world.

Do not blend a discarded direction with its replacement. If the user says the current design is ugly or generic, assume `replace` unless they explicitly ask for local polish.

## 2. Name the category rut

Before proposing a direction, write the predictable design this category usually receives. Exclude it from candidate directions unless the brief explicitly pins it.

Common AI convergence clusters include:

- warm cream canvas + editorial serif + terracotta or signal-red accent;
- near-black surface + neon accent + glow;
- purple/blue gradient + glass panels;
- pastel wellness cards + soft blobs;
- white surface + rounded cards + generic outline icons;
- monochrome bento grid + oversized metric;
- broadsheet hairlines + italic serif + tracked micro-labels.

A cluster is not inherently forbidden. When the brief requires it, make the product-specific mechanism, material, composition, and interaction impossible to confuse with a template.

## 3. Build a mobile-first reference field before styling

Record a source path or URL, evidence status, what to borrow, and what not to copy for every reference. Use at least five records for `replace` or `amplify`, and at least three for `refine`; include supplied screenshots and search for additional references when the set is too narrow. If the user supplies a multi-screen board, treat its board grammar, density, color confidence, module rhythm, and device presentation as primary visual evidence rather than defaulting to a sparse editorial style.

At least 60% of the records must be real native-mobile products or platform surfaces, including at least one native-mobile product. Use them to establish navigation, density, control behavior, thumb reach, content hierarchy, keyboard/system integration, and repeated-use comfort.

The remaining references may come from graphic traditions, physical objects/rituals, or motion/sound/light behavior. They may influence material, tone, assets, or transition character. They must not supply the screen skeleton. A poster, book, package, or architectural interior is never evidence that a mobile task flow works.

Use every reference as evidence of a specific decision, not as a mood-board label. Do not claim a proposed reference was inspected. Complete the reference set before generating visual concepts; a missing source or uninspected screenshot is a blocker for the preview gate.

When a supplied board contains multiple product categories or the user asks to add styles, read [mobile-style-family-catalog.md](mobile-style-family-catalog.md). Classify the board by surface, information mode, asset mode, and interaction archetype, then name the reusable family before naming a candidate. A family is a visual grammar, not a domain lock: the same Warm Trust Utility family can support finance, diary, planning, or wellness when the task structure changes.

When the user asks to add the board to the library, preserve the existing catalog, append the board as a new reference record, and add only the new repeatable grammars. Treat presentation backgrounds, logos, single colors, and copied layouts as evidence—not new families.

Before direction generation, write a `referenceFingerprint` with presentation grammar, density, color hierarchy, module rhythm, asset integration, type hierarchy, navigation treatment, surface depth, and device treatment. Every candidate must cite its `referenceIds` and carry exact `themeTokens`. A style family name without visible evidence is insufficient.

## 4. Create exactly three comparable style directions

Create exactly three materially different **visual style directions** for the same product, core flow, screen responsibilities, copy, device frame, presentation canvas, and aspect ratio. Vary palette, typography, material, composition, lighting, module treatment, and signature-asset treatment. Keep the native task and comparison frame fixed so the user can choose a style rather than a lucky rendering. When the reference is a multi-screen board, each direction must be represented by the same 3-screen mini-flow: home/today, core action/detail, and review/result or management.

Each direction must specify:

- `name` and `interactionArchetype`;
- `styleFamily`, `familyEvidence`, `surfaceMode`, `informationMode`, and `assetMode`;
- one-sentence thesis tied to the product mechanism;
- `styleSystem`: palette, typography, materials, composition, and signature asset;
- native structure: navigation model, primary action, content hierarchy, thumb reach, system surfaces, and repeated-use behavior;
- a three-part state sequence covering before, during, and after the core action;
- an honest `posterizationRisk` of `low`, `medium`, or `high`;
- honest production or accessibility risk.

Score each direction from 1–5 on:

- core-task clarity — 25%;
- native behavior — 20%;
- interaction delight — 20%;
- repeated-use comfort — 15%;
- visual identity — 10%;
- implementation feasibility — 10%.

Every preview must clear a baseline of task clarity, native behavior, and repeated-use comfort before it is shown. The direction the user chooses must score at least 4/5 for task clarity, native behavior, and repeated-use comfort. Expressive, bold, or experimental work must also score at least 4/5 for interaction delight; a high-posterization-risk direction must be regenerated. Scores are quality evidence, not a selection algorithm. Do not pick the highest-scoring direction for the user.

Do not average the three into a compromise. Present their strengths and trade-offs, then wait for the user's choice. Record why the selected direction works at the hundredth use and what the rejected directions would have weakened.

## 5. Render the ImageGen 2 preview trio

Generate one preview package per direction with separate ImageGen 2 calls. For a multi-screen reference, generate at least three standalone portrait screens per direction and compose them into a clean 3-device board; do not ask one prompt to hide weak screens inside a single collage. Keep the shared brief, screen responsibilities, copy, device treatment, light presentation canvas, and state coverage constant; change only the direction's style system. Inspect all standalone renders and boards, revise weak outputs, and record each image path, board path, prompt reference, model, inspection result, and quality note in `style-preview-manifest.md`.

## 6. Pause for user selection

Show the reference synthesis and all three preview boards together with a compact comparison table. Show standalone source screens whenever the board could conceal text, density, or component weakness. Stop and ask the user to choose `VD1`, `VD2`, or `VD3`. Do not generate the selected direction's full screen set, implementation specification, or a final `chosenDirectionId` before that choice. If the user explicitly delegates selection, record `selectionSource: user-delegated`; otherwise record `selectionSource: user`.

If the user rejects the generated previews or asks for ChatGPT's in-chat image creation, offer the manual fallback: generate an alternative there, upload it to the current task, and treat it as a new observed reference. Do not imply that Codex can directly call ChatGPT's chat-image UI or switch generators automatically.

## 7. Set an expression budget after selection

Mobile product UI is usually an `Operate` surface: task clarity outranks spectacle, while brand lives in precise details. Lock a small expressive system:

- **One interaction signature:** an unmistakable but efficient behavior in the primary loop.
- **One restrained visual signature:** a recognizable visual move that stays subordinate to the task region.
- **One material system:** paper, glass, ink, enamel, foil, light, fabric, ceramic, metal, photographic atmosphere, or another product-relevant material—not a random effect stack.
- **One motion grammar:** a recognizable behavior such as folding, gliding, aperture, parallax depth, elastic material, or cinematic focus. Keep reduced-motion equivalence.
- **Up to two decorative motifs:** authored marks that support identity without becoming generic icon tiles.
- **One delight moment per primary loop:** concentrate personality at first use, meaningful completion, recovery, or discovery.
- **Explicit restraint rules:** name what remains visually quiet and how display treatments collapse, reflow, or disappear under task, keyboard, localization, and large-text pressure.

Do not make every element expressive. Commit the signature move, then quiet the surrounding controls so it remains legible.

## 8. Make fancy structural

Prefer, in order:

1. A faster, clearer, or more satisfying core interaction.
2. State continuity that makes the product feel physically coherent.
3. Thumb-reachable controls and discoverable gestures with visible alternatives.
4. Product-specific imagery or authored assets that support content.
5. Typography with purposeful contrast and rhythm inside a usable density.
6. Material depth that survives at mobile scale.
7. Microcopy, sound, or haptics that make an earned moment feel human.

Avoid treating gradients, glow, glass, blur, 3D, noise, oversized type, or animation as proof of creativity. Allow color-rich cards, soft gradients, translucency, and image-led modules when they carry the supplied reference grammar or product meaning. On an operate screen, a brand statement or display treatment must not consume more usable space than the primary task region, compete with the primary action, or force routine controls below the fold. An effect is allowed only when it carries the chosen world and remains readable, performant, native, and comfortable after repeated use.

## 9. Define the delight thesis

Write one sentence: what should the user feel, at which meaningful moment, and why that feeling belongs to this product.

- Routine saves should feel certain, not celebratory.
- Error recovery may feel humane but must lead with truth and recovery.
- Empty states orient before they charm.
- Repeated interactions must remain satisfying after the hundredth use.
- Delight must not delay, block, obscure, infantilize, manipulate, expose private data, or override platform/accessibility behavior.

## 10. Run six mobile-product tests

- **App-likeness test:** without the phone frame, does the screen still look operable, stateful, and connected rather than like a poster or campaign visual?
- **Thumb-reach test:** is the frequent primary action comfortably reachable and are gestures backed by visible controls?
- **Hundredth-use test:** what becomes tiring, space-wasting, or slow after repeated daily use? Revise it.
- **State-continuity test:** do before, during, success, interruption, and recovery feel like states of the same product rather than separate compositions?
- **Native-task test:** can a first-time user still identify navigation, current state, primary action, recovery, and destructive consequences?
- **Accessibility-pressure test:** under large text, localization, keyboard, Reduce Motion, and screen-reader order, does the task remain complete without relying on the visual trick?

Revise when any test fails. Never trade task completion, accessibility, privacy, or state truth for distinctiveness.

## 11. Record the exploration

Store the result in `visualExploration`:

- `mode`, `intensity`, `productMechanism`, `usageScene`, and `categoryRut`;
- a typed `referenceField` with source paths/URLs, whose mobile/platform records are at least 60%, plus `antiConvergence`;
- exactly three style candidates, each tied to one ImageGen 2 preview package;
- each candidate's reusable `styleFamily` and the observed reference evidence that justifies it;
- `previewSet` with exactly three preview records, one per candidate; each record includes standalone source renders and a board when the reference is multi-screen;
- `selectionStatus`, `selectionSource`, `chosenDirectionId`, and `selectionRationale` after the user chooses;
- `expressionBudget` and `delightThesis`;
- `appLikeness`, `thumbReach`, `hundredthUse`, `stateContinuity`, `nativeTask`, and `accessibilityPressure` outcomes.

The preview trio should visualize the same core-action mini-flow for all three directions before a full screen set is produced. Keep equal framing, content, device, canvas, density, and state coverage so selection is about style rather than rendering luck. A preview can screen out a weak direction, but it cannot approve a winner; only the user's choice unlocks the full screen set.
