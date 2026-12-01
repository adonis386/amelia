# Margin Design Review

> Review mode: Package  
> Date: 2026-08-05  
> Result: Conditional Pass  
> Score: 90/100  
> Blockers: 0

## 1. Decision

Margin is ready for visual prototype and a narrow persistence implementation spike. It is not ready for release or a claim of accessibility/platform compliance. The package is structurally complete, fully traceable, state-complete, and recognizably different from Finch, but durability is unresolved and the highest-risk persistence, privacy, assistive, device, and lapse-response behavior has not been tested.

Conditions are to resolve the beta durability boundary, prove persistence/idempotency under failure, render and device-test the state-complete UI, and validate timer/rhythm choices with target users.

## 2. Sources and validation

| ID | Source | Result | Limitation |
| --- | --- | --- | --- |
| SRC1 | Product Brief v0.1.0 | Pass, 0 warnings | No external user/beta research |
| SRC2 | Finch-derived Design DNA v0.1.0 | Pass, 0 warnings | Target specification, not runtime measurement |
| SRC3 | UX Architecture v0.1.0 | Pass, 0 warnings | No runtime/device proof |
| SRC4 | UI Design v0.1.0 | Pass, 0 warnings | No rendered frames or implementation |

## 3. Score

| Dimension | Awarded | Maximum | Deductions |
| --- | ---: | ---: | --- |
| Product and task match | 19 | 20 | I1 |
| Information architecture and UX | 19 | 20 | I2 |
| Visual hierarchy and consistency | 18 | 20 | I3 |
| Platform-native behavior | 12 | 15 | I2, I4, I6 |
| State completeness | 10 | 10 | — |
| Accessibility, privacy, and ethics | 7 | 10 | I4, I5 |
| Brand differentiation | 5 | 5 | — |

## 4. Findings

### I1 — P1 — Beta durability boundary unresolved

Local-only copy is honest, but device-loss recovery remains an unaccepted product decision. Choose explicit local-only risk or add complete iCloud pending/failure/conflict/restore semantics before implementation commitment. Verify with exact-copy comprehension interviews and a recorded owner decision.

### I2 — P1 — Persistence/idempotency not proven

Stable IDs, atomic writes, retained-text recovery, one-page Save, index rebuild, and restoration are specifications only. Build a fault-controlled persistence spike and automate termination, repeated Save, low-storage/write failure, index corruption, and external-handoff tests.

### I3 — P2 — Rendered hierarchy and contrast unmeasured

Token roles and provenance are strong, but no actual screen or foreground/background measurement exists. Render the five screens and high-risk states, then tune semantic tokens from measured results.

### I4 — P1 — iOS device/accessibility/privacy behavior not executed

VoiceOver, Dynamic Type, Reduce Motion, keyboard, lifecycle, settings/share return, notification preview, and app-switcher privacy remain untested. Run a task-based iPhone matrix and attach evidence before any compliance or release claim.

### I5 — P2 — Timer and rhythm require lapse testing

Avoiding obvious punitive patterns does not prove the rhythm feels non-punitive or that hidden time supports a five-minute start. Compare variants after a simulated missed week and ask users to explain what they believe was lost or owed.

### I6 — P2 — Android is future scope

The outcome contract is meaningful but not an Android design or validation result. Keep Android outside v0.1 release claims and rerun the full state/platform process before Android production.

## 5. Strengths

- All 10 Must requirements have scenario, flow, screen, state where relevant, and observable acceptance coverage.
- All five screens and every assigned state instance are covered without hiding failure behind a generic error.
- Optional prompts, reminders, and system surfaces never become the only core-value path.
- Local draft, saved page, index, export, and future backup semantics remain distinct.
- Design DNA provenance and anti-copying boundaries are explicit and materially change the product expression.

## 6. Prioritized next actions

1. Resolve beta durability.
2. Build and fault-test persistence/restoration.
3. Render all screens and high-risk states.
4. Run device/accessibility/privacy QA.
5. Test timer, rhythm, and storage comprehension with target users.
