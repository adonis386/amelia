# UI design JSON schema

Use version `0.1.0` with these top-level keys:

```json
{
  "schemaVersion": "0.1.0",
  "meta": {},
  "sources": {},
  "designThesis": {},
  "visualExploration": {},
  "decisions": [],
  "tokens": [],
  "foundations": {},
  "components": [],
  "screens": [],
  "overlays": [],
  "systemSurfaces": [],
  "coverage": [],
  "openQuestions": [],
  "confidence": "unknown"
}
```

`visualExploration` is optional only for legacy `0.1.0` artifacts and required for new or replacement visual work. When present, it contains:

- `mode`: `refine`, `amplify`, or `replace`.
- `intensity`: `restrained`, `expressive`, `bold`, or `experimental`.
- `productMechanism`, `usageScene`, `categoryRut`, and `delightThesis`.
- `sharedFrame`: the invariant 3-screen flow, copy/state, device frame, canvas, density, and primary action used by all previews.
- `referenceFingerprint`: observed presentation grammar, density, color hierarchy, module rhythm, asset integration, type hierarchy, navigation treatment, surface depth, device treatment, and evidence IDs.
- `referenceField`: at least five records for `replace`/`amplify` or three for `refine`. Each record has `id`, `source`, `name`, `kind`, `evidenceStatus`, `borrow`, and `avoid`. Allowed kinds are `native-mobile`, `platform-surface`, `graphic-tradition`, `physical-world`, and `motion-sensory`; at least 60% must be `native-mobile` or `platform-surface`, including at least one `native-mobile` record.
- `antiConvergence`: non-empty rejected patterns. `antiDefault` additionally names banned defaults, required reference carryovers, and the no-invention fallback rule.
- `candidates`: exactly three comparable visual directions. Each candidate has `id`, `name`, `interactionArchetype`, `thesis`, `styleSystem`, `nativeStructure`, `stateSequence`, `visualRole`, `posterizationRisk`, `risk`, and `scores`. The three candidates keep the same product/task/state comparison frame while differing in visual style.
- Each candidate also has `styleFamily`, `familyEvidence`, and `referenceIds`.
- `styleSystem`: non-empty `palette`, `typography`, `materials`, `composition`, `signatureAsset`, and `themeVariant` strings, plus exact semantic `themeTokens` for surfaces, text, action, border, radius, spacing, and type roles.
- `nativeStructure`: non-empty `navigationModel`, `primaryAction`, `contentHierarchy`, `thumbReach`, `systemSurfaces`, and `repeatedUse` strings.
- `stateSequence`: non-empty `before`, `during`, and `after` strings for the same core task.
- `posterizationRisk`: `low`, `medium`, or `high`; a high-risk preview must be regenerated and cannot be part of a completed set.
- Candidate scores are integers from 1–5 named `taskClarity`, `nativeBehavior`, `interactionDelight`, `repeatedUseComfort`, `visualIdentity`, and `feasibility`. If shown in a comparison table, use fixed weights of 25%, 20%, 20%, 15%, 10%, and 10%, respectively; the weights never select a direction for the user.
- `previewSet`: exactly three records, one per candidate, with `id` (`PR1`), `directionId`, `model` (`imagegen2`), `imagePath`, `promptPath`, non-empty `standalonePaths`, `boardPath`, `status` (`generated` or `revised`), `inspected` (`true`), and non-empty `notes`.
- Before choice, use `selectionStatus: awaiting-user-selection`, `selectionSource: pending`, `chosenDirectionId: ""`, and `visualLock.status: unlocked`. After choice, use `selectionStatus: user-selected`, `selectionSource: user` or `user-delegated`, a matching `chosenDirectionId`, and `visualLock.status: locked`. Do not use an automatic or score-based selection source.
- `expressionBudget`: non-empty `interactionSignature`, `visualSignature`, `materialSystem`, `motionGrammar`, `delightMoment`, and `restraintRules`, plus at most two `decorativeMotifs`.
- `tests` with non-empty `appLikeness`, `thumbReach`, `hundredthUse`, `stateContinuity`, `nativeTask`, and `accessibilityPressure` outcomes.

All three previews must clear a baseline of 3/5 for task clarity, native behavior, and repeated-use comfort and cannot have high posterization risk. The user-selected candidate must score at least 4/5 for `taskClarity`, `nativeBehavior`, and `repeatedUseComfort`. `expressive`, `bold`, or `experimental` work also requires at least 4/5 for `interactionDelight`; `restrained` work requires at least 3/5. The user may select any candidate that passes these gates; the validator must not require the highest weighted score.

## IDs

- Tokens: `T1`, `T2`, …
- Components: `C1`, `C2`, …
- Overlays: `OV1`, `OV2`, …
- Preserve upstream Screen (`S1`) and State (`ST1`) IDs.

## Token

Required fields: `id`, `role`, `value`, `valueType`, `origin` (`inherited`, `specified`, `estimated`), `sourcePath`, `confidence`, and `notes`.

## Component

Required fields: `id`, `name`, `purpose`, `anatomy`, `variants`, `states`, `tokenIds`, `contentRules`, `accessibility`, and `platformNotes`.

## Screen

Required fields: `sourceScreenId`, `name`, `userQuestion`, `visualPriority`, `layoutRegions`, `componentIds`, `stateSpecs`, `contentExamples`, `interactions`, `accessibility`, `platformVariants`, and `acceptanceSignals`.

Each state spec includes `stateId`, `changes`, `actions`, and `feedback`. Every state assigned to the source screen must be covered.

Treat `stateSpecs` and `interactions` as the source contract for the behavior prototype. A downstream prototype must preserve every `stateId`, map every explicit interaction to a transition or an explicitly recorded rule/system-surface edge, and carry forward the corresponding acceptance signals.

## Coverage

One record per upstream screen with `sourceScreenId`, `requiredStateIds`, `coveredStateIds`, `componentIds`, and `acceptanceSignals`.
