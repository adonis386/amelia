# HomeSignal Design Review

> Review mode: Complete package review  
> Date: 2026-08-05  
> Result: Conditional pass  
> Score: 85/100  
> Blockers: 0  
> Open P1 findings: 4

## 1. Decision

HomeSignal is structurally strong enough to proceed to a **bounded prototype and technical/accessibility validation**, but not directly to high-fidelity implementation or release. The package preserves mutual authority, consent, non-emergency boundaries, system-surface fallback, freshness, partial delivery, destructive scope, and clear differentiation from Locket.

The conditional pass requires resolution of delivery semantics, expiry policy, identity verification, and accessibility/device validation. Canonical-screen loading/revalidation has been fixed at specification level and remains included in runtime validation. The previous generation-stage score of 98/100 measured specification quality; this review score evaluates readiness and therefore does not treat untested requirements as passes.

## 2. Sources and validation

| ID | Source | Validator | Result | Limitation |
| --- | --- | --- | --- | --- |
| S1 | Product Brief JSON | Product Brief validator | 0 errors, 0 warnings | Hypotheses are not user research |
| S2 | Design DNA JSON | Design DNA validator | 0 errors, 0 warnings | No rendered target UI |
| S3 | UX Architecture JSON | UX validator | 0 errors, 0 warnings | Specified, not runtime-tested |
| S4 | UI Design JSON | UI validator | 0 errors, 0 warnings | No prototype, code, measurements, or device tests |

A passing schema proves structural consistency, not usability, accessibility, platform correctness, or product truth.

## 3. Score

| Dimension | Awarded | Maximum | Deductions |
| --- | ---: | ---: | --- |
| Product and task match | 15 | 20 | I1, I2, I8 |
| Information architecture and UX | 19 | 20 | I8 |
| Visual hierarchy and consistency | 18 | 20 | I5 |
| Platform-native behavior | 12 | 15 | I4, I6, I7 |
| State completeness | 9 | 10 | I2 |
| Accessibility, privacy, ethics | 7 | 10 | I4, I5, I8 |
| Brand differentiation | 5 | 5 | — |
| **Total** | **85** | **100** | Conditional pass |

## 4. Priority findings

### I1 — P1 — Delivery labels exceed the decided technical contract

The artifacts leave backend delivery semantics unresolved while the UI already uses `Accepted by HomeSignal`, `Delivered to 2 of 3`, `Seen`, and `Acknowledged`. Define the authoritative event model first, then remove every label the system cannot prove.

Verify by mapping every visible state to a logged event under success, notification denial, offline, timeout, duplicate retry, and recipient inactivity.

### I2 — P1 — Expiry behavior exists without a validated default

Stale and expired UI is thoughtfully designed, but the default duration remains open and `8:00 PM` appears repeatedly in examples. Until comprehension testing chooses a policy, require explicit expiry selection and label times as scenario data.

Verify that adult family pairs distinguish current, stale, and expired without explanation and do not interpret expiry as monitoring or guaranteed safety.

### I3 — P1 fixed — Loading/revalidation specification gap closed

The UX and UI artifacts now include ST19 Initial loading and authorization, ST20 Background revalidation, and ST21 Slow or offline cached data for Home, Circle, and History.

The fix specifies neutral privacy-safe loading, last-confirmed `Updating`, offline cache labeling, freshness downgrade, destructive/delivery action gating, stable focus/scroll, and reconnect reconciliation. Both validators pass. Cold launch, stale cache, session loss, slow network, and process restoration still require runtime validation under I4.

### I4 — P1 — Accessibility and device behavior are not tested

The specifications are strong, but no contrast measurement, target measurement, large-text capture, VoiceOver/TalkBack run, keyboard test, reduced-motion test, or widget/device test exists. Build a bounded prototype covering S2–S6, S10–S12, and widget states, then execute the declared matrix.

### I8 — P1 — Invitation identity proof remains unresolved

S2 explains identity and consent, but account binding, forwarded links, replay protection, recycled identifiers, wrong-account recovery, reporting, and cancellation remain open. Resolve this trust model before final onboarding and invitation UI.

### I5–I7 — P2 — System-level implementation gaps

- Add explicit foreground/background semantic token pairs and component action-role mappings.
- Choose minimum OS versions and create an iOS/Android widget/notification capability matrix.
- Define timezone, relative/absolute time, locale, pluralization, RTL, long-name, and DST behavior.

## 5. Strengths

- Both generations use one mutual participant role; there is no remote administrator.
- Home is canonical after contacts, notification, or widget denial.
- Status, delivery, seen, acknowledgement, stale, and expired meanings are separate.
- Relationship and data deletion actions specify consequences and recovery.
- Twelve screens and all assigned states have structured UI coverage.
- The target expression does not reproduce Locket's camera/photo/social trade dress.

## 6. Not tested

- Rendered hierarchy, spacing, clipping, keyboard, safe areas, and scrolling.
- Measured contrast and targets.
- Large text, screen readers, reduced motion, alternate input, and one-hand tasks.
- Backend delivery, offline retry, idempotency, deep-link authorization, and deletion.
- Widgets/notifications across OS versions and Android launchers.
- User comprehension, coercion risk, and expiry meaning.

## 7. Prioritized next actions

1. Product/backend: finalize delivery, expiry, and invitation identity contracts.
2. Design system: add semantic contrast pairs and component token mappings.
3. Mobile engineering: define minimum OS and surface capability matrix.
4. Design/QA: build a bounded prototype and run accessibility, device, loading/revalidation, localization, timezone, and task validation.

Exit condition for unconditional pass: all P1 findings are fixed or validated with evidence, no blocker appears, and the review is rerun against updated artifacts.
