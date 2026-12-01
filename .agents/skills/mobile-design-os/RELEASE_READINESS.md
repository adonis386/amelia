# Mobile Design OS release readiness

> Assessed: 2026-08-07  
> Recommended stage: Public preview
> Public preview release: Ready with disclosed limitations
> Validated stable release: Not yet ready

## Outcome

The core project is genuinely implemented: twelve callable Skill directories exist, including an end-to-end coordinator; the five core reference-to-review chains run end to end; both completed author chains can be packaged into integrity-checked machine-readable artifacts; and persistent positive/negative regression tests cover the core validators. The six extended stages add explicit research, wireframe, design-system, prototype, platform, and code-handoff contracts.

The project is ready to distribute as an evidence-limited public preview: the twelve Skills, validators, examples, and regression suite are implemented and inspectable. It is not ready to claim a validated stable release. All full design runs and the first visual review were authored in the same project context. A freshly generated narrow Flutter scaffold passes `flutter analyze` and its two widget tests, but no production app, independent blind visual review, physical-device/accessibility test, or user study is complete.

## MVP criteria

| Criterion | Target | Current evidence | Status |
| --- | ---: | --- | --- |
| Two benchmark chains complete | 100% | HomeSignal/Locket and Margin/Finch both reach Design Package | Achieved for author-run smoke tests |
| Required screen/state coverage | ≥90% | HomeSignal 12/12 screens; Margin 5/5; all assigned states covered by validator | Achieved structurally |
| Same-input structural consistency | ≥85% | No independent repeated full run with comparison metric | Unverified |
| P0/P1 miss rate | ≤10% | Fault injection tests decision consistency, not reviewer miss rate against a labeled issue set | Unverified |
| Output that looks like a web page | ≤15% | Eight Margin views passed an author-run anti-web visual review; no independent blind rating | Partially evidenced |
| Review recommendations directly executable | ≥80% | Findings contain fix and verification fields; no independent executor rating | Partially evidenced |
| Each core `SKILL.md` below 500 lines | 100% | 107–214 lines per skill | Achieved |

## Verified engineering evidence

- Twelve Skills pass deep Skill Creator validation when the declared `requirements.txt` dependency is installed. All twelve default prompts now explicitly invoke their exact `$skill-name`.
- Finch and Locket evidence manifests preserve 22 matching SHA-256 hashes.
- All structured benchmark artifacts pass their specific validators with zero warnings.
- HomeSignal package validates with 5 artifacts, 12 requirements, 12 screens, 21 states, 12 tokens, 14 components, and 8 review findings.
- Margin package validates with 5 artifacts, 11 requirements, 5 screens, 23 states, 14 tokens, 13 components, and 6 review findings.
- Repository regression tests cover the mobile reference balance, three-preview requirement, user-only selection source, posterization veto, and selected-direction native gates. The latest author-run adversarial probe found 13 validator false positives; every case is fixed and permanently covered.
- Package validation rejects ordinary embedded tampering, source drift, and rehashed embedded data that no longer equals the current source JSON.
- A deterministic package-comparison tool now scores artifact contracts, stable-ID structure, count stability, semantic stability, and review-decision stability against the 85-point target.
- Five additional product-type cases are defined and schema-validated: financial transaction, health/fitness sensing, time-sensitive commerce, dense offline content, and education gamification. Their execution status remains `not-run`.
- Internal package `0.2.0-alpha.2` contains twelve validated Skills, including the coordinator, and records exact payload hashes in its release manifest.
- The UI skill now includes an Impeccable-inspired, interaction-first mobile exploration contract: references are found and recorded first, exactly three like-for-like ImageGen 2 style previews are generated, user choice is required before full production, and selected directions retain before/during/after evidence, task/native/repeated-use gates, a posterization veto, and six operational mobile tests. It adapts concepts rather than vendoring Impeccable's Web detector or visual identity.
- Margin now has five core visual screens plus save-failure, index-failure, and delete-confirmation variants. The visual manifest records dimensions, state IDs, limitations, and SHA-256 hashes; the visual review validates at 91/100 with 0 blockers and correctly remains Conditional Pass.
- Margin visual exploration run 2 is retained as a negative example: Kinetic Manuscript was originally selected under distinctiveness-heavy rules and retrospectively rejected as poster-dominant under the new mobile-first contract.
- Margin extended handoff now contains valid reference-research, wireframe, design-system, prototype, UI→prototype alignment, platform-guidelines, and code-handoff artifacts generated from the core chain; the prototype covers all 35 UI states with 72 explicit transitions, while runtime evidence remains explicitly `not-tested` or `planned`.
- The repository regression suite now runs 57 tests, including Skill trigger metadata, coordinator manifests, original benchmark isolation, Flutter source generation, all six extended contract validators, UI→prototype alignment, the clickable prototype Runner, and builder round trips.
- A fresh Margin Flutter scaffold passes `flutter analyze` with zero issues and both generated widget tests. This proves only the narrow generated scaffold, not production persistence, device behavior, or platform integrations.
- The original Digital Passport and Bamboo Cicada benchmarks now have clean prompts, source boundaries, withheld expected criteria, and a runbook. Their execution status remains `not-run`; Bamboo Cicada cannot pass without physical motion/audio/haptic evidence.
- Margin's state-complete prototype now has a standalone [clean product preview](benchmark-results/extended-margin-run-1/prototype-runner/index.html) driven by the selected `Colorful Content Utility` visual lock and exact semantic theme tokens; the previous warm-paper/editorial fallback is blocked. Append `?inspect=1` to the URL for contract navigation, failure injection, event logging, and the recorded author-run browser smoke path. This is design/prototype evidence only; device accessibility and lifecycle evidence remain open.

## Open release gates

1. Run at least two independent clean-context executions of the same benchmark input and calculate structural/major-conclusion consistency with `compare_design_packages.py`. The current 100/100 self-check validates the tool only.
2. Give the package and runbook to an external evaluator who did not author the expected criteria; measure P0/P1 detection and recommendation executability.
3. Complete the remaining Margin state views and obtain an independent blind visual review. Author-run hierarchy, safe-area, keyboard composition, state-truth, and anti-web review now exists; measured contrast, real text reflow, target sizes, and independent scoring do not.
4. Implement or prototype the highest-risk flows and execute VoiceOver, Dynamic Type, Reduce Motion, lifecycle restoration, permission/settings, notification privacy, and destructive recovery on supported devices.
5. Execute and independently score the five defined lightweight cases; case definition and validation are complete, but no case is currently marked passed.
6. The owner selected the MIT License on 2026-08-07 and the repository now includes `LICENSE`. Contribution and security guidance can be added as the public contributor base grows.
7. Forward-test the six extended Skills on clean inputs and add their artifacts to the independent evaluation catalog; the UI→prototype alignment contract now exists, but no benchmark result should be claimed until a clean independent run produces evidence.
8. Execute the restored Digital Passport and Bamboo Cicada benchmarks twice each in clean contexts. Keep Bamboo Cicada blocked from pass until the physical-device sensor/audio/haptic matrix is complete.

## Current product-level conditions

- HomeSignal remains Conditional Pass at 85/100 with four open P1 conditions around delivery semantics, expiry, identity, and device/accessibility proof.
- Margin remains Conditional Pass at 90/100 with three open P1 conditions around durability choice, persistence/idempotency proof, and iOS device/accessibility/privacy proof.
- Margin's rendered visual layer separately remains Conditional Pass at 91/100 with 0 blockers. It is cleared for an interactive prototype after clarifying the denied reminder-time affordance; large text, remaining states, and runtime accessibility/system behavior are still required.

Neither score authorizes a release claim; both correctly preserve untested evidence as conditions.

## Recommended next execution

For product development, the highest-value next step is the first clean Digital Passport run through `$mobile-design-os`, including an evaluator-selected visual direction. Follow it with Bamboo Cicada through the prototype and platform stages, then execute its physical-device matrix. For release validation, independent scoring and repeatability remain more valuable than adding more Skills.
