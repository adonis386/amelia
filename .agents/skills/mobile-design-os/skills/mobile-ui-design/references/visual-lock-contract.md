# Visual lock contract

Use this contract to carry the selected reference language into every downstream artifact. A reference set and three previews are not enough if the Design System or prototype can silently rebuild a different visual world.

## Reference fingerprint

Record observed evidence before proposing a style. The fingerprint must describe the reference board at the level that can survive handoff:

- `presentationGrammar`: device count, canvas, gutters, framing, and shadow treatment.
- `density`: how many purposeful content groups fit in a normal viewport.
- `colorHierarchy`: dominant field, supporting surfaces, and how accents assign content roles.
- `moduleRhythm`: relationship between hero modules, compact rows, chips, cards, and navigation.
- `assetIntegration`: whether photos, illustrations, maps, 3D objects, or covers carry product meaning.
- `typeHierarchy`: display scale, interface label character, and readable body treatment.
- `navigationTreatment`: top controls, bottom navigation, current-state cue, and action placement.
- `surfaceDepth`: flat, tonal, layered, translucent, photographic, or object-stage depth.
- `deviceTreatment`: status area, device frame, safe-area relationship, and presentation scale.

Every statement must point to one or more observed `referenceField` IDs in `evidenceIds`. Do not turn a family name into evidence.

## Candidate style system

Each candidate must carry:

- a reusable `styleFamily`;
- `familyEvidence` explaining which observed fingerprint qualities justify it;
- `referenceIds` naming the evidence it inherits;
- a `themeVariant` that a downstream renderer can recognize without guessing;
- exact semantic `themeTokens` for surfaces, text, action, border, radius, spacing, and type roles.

The three candidates share `sharedFrame` (`screenFlow`, copy/state, device, canvas, density, and primary action). Only the visual system changes.

## Selection and downstream handoff

Before selection:

- set `selectionStatus: awaiting-user-selection`;
- set `selectionSource: pending`;
- set `visualLock.status: unlocked`;
- set `chosenDirectionId` empty;
- do not build a full screen set, Design System, or prototype Runner.

After explicit user selection (or explicit user delegation):

- set `selectionStatus: user-selected`;
- set `selectionSource: user` or `user-delegated`;
- set `visualLock.status: locked`;
- copy the chosen direction ID, style family, theme variant, and reference IDs into `visualLock`;
- copy the chosen `themeTokens` into the Design System and make them the renderer's source of truth.

If the selected style cannot be represented by the available renderer or implementation surface, stop and report the gap. Never substitute warm paper/editorial serif, purple glass, anonymous cards, or another familiar AI default without evidence from the reference fingerprint.

## Anti-default gate

`antiDefault.bannedDefaults` lists convergent patterns that are forbidden unless a reference ID explicitly supports them. `requiredCarryovers` lists the qualities that must remain visible in the final screen set. `fallbackRule` must say what happens when a token or asset is missing; the safe behavior is to stop for a decision or preserve the selected system, not to invent a new theme.
