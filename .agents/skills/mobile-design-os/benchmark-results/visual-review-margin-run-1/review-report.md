# Margin Visual Design Review

> Review mode: Visual review  
> Date: 2026-08-05  
> Result: Conditional pass  
> Score: 91/100  
> Blockers: 0

## 1. Decision

The eight-view concept is ready to become an interactive iOS prototype. It forms one credible visual system, keeps authored prose central, and materially demonstrates the three highest-risk visual promises: retained text after save failure, preserved verified pages during index failure, and deliberate destructive confirmation.

The handoff remains conditional. Before implementation is treated as design-complete, the denied reminder-time affordance must be clarified, six representative states must be rendered, and runtime accessibility/system behavior must be measured on a working prototype. Static generated images are not evidence of contrast compliance, target sizes, Dynamic Type, VoiceOver, focus, persistence, or permission behavior.

## 2. Sources and validation

| ID | Source | Version/date | Limitation |
| --- | --- | --- | --- |
| SRC1 | Product brief | 0.1.0 / 2026-08-05 | No external research or beta evidence |
| SRC2 | Finch reference Design DNA | 0.1.0 / 2026-08-05 | Reference analysis, not measured Finch tokens |
| SRC3 | UX architecture | 0.1.0 / 2026-08-05 | Runtime behavior not proven |
| SRC4 | UI design package | 0.1.0 / 2026-08-05 | Contract used as comparison baseline |
| SRC5 | Margin visual prototype manifest and V01–V08 | run-1 / 2026-08-05 | Generated English/light/portrait concepts, not executable UI |

All four structured upstream artifacts pass their validators with 0 errors and 0 warnings. All eight RGB PNG files are readable, inventoried with SHA-256 hashes, and were inspected as views rather than inferred from filenames.

## 3. Score

| Dimension | Awarded | Maximum | Deductions |
| --- | ---: | ---: | --- |
| Product and task match | 20 | 20 | — |
| Information architecture and UX | 19 | 20 | I2 |
| Visual hierarchy and consistency | 18 | 20 | I2, I4 |
| Platform-native behavior | 14 | 15 | I1 |
| State completeness | 8 | 10 | I3 |
| Accessibility, privacy, and ethics | 7 | 10 | I1 |
| Brand differentiation | 5 | 5 | — |

## 4. Findings

### I1 — P1 — Runtime accessibility and system behavior remain untested

- Location/evidence: V01–V08 plus the accessibility/system-surface contracts in the UI package.
- Affected user/task: Large-text and VoiceOver users, keyboard/settings users, and every writer during lifecycle or persistence events.
- Impact: Controls or prose could clip, focus/announcements could fail, or storage feedback could diverge from runtime truth.
- Fix: Build a semantic iOS prototype with real text styles, native surfaces, authoritative persistence, and deterministic failure hooks.
- Verify: Record the core writing/recovery flows across supported phones, accessibility text sizes, VoiceOver, Reduce Motion, keyboard, Settings return, background/termination, and injected failures.

### I2 — P2 — Denied reminder time still looks independently actionable

- Location/evidence: V05, where Reminder time retains normal weight and a disclosure chevron despite notification denial.
- Affected user/task: People trying to understand what remains configurable after denying permission.
- Impact: The row suggests in-app scheduling still works and weakens the otherwise truthful permission model.
- Fix: Remove the chevron and mute the row while denied, or route the reminder group to one clearly named Open iOS Settings action.
- Verify: Reviewers should correctly identify the time as unavailable until the system permission changes.

### I3 — P2 — Six specified states still lack rendered proof

- Location/evidence: UI states versus V01–V08 inventory.
- Affected user/task: First-time, offline, reindexing, draft-discarding, and large-text users.
- Impact: Implementation may improvise these states and break content retention, recovery copy, or hierarchy.
- Fix: Render empty Volume, loading/reindex, offline editor, saved-page sheet, discard-draft confirmation, and large-text pressure.
- Verify: Map every frame to state IDs and confirm safe content, named recovery, and reachable controls.

### I4 — P3 — Today tab glyph is less resolved than Volume

- Location/evidence: V01, V03, and V07 bottom navigation.
- Affected user/task: People scanning the two primary destinations.
- Impact: Today is marginally harder to recognize and its selected/unselected forms are inconsistent.
- Fix: Define one stable vector Today mark with non-color selected/unselected treatment.
- Verify: Compare the exported asset across all frames and perform a brief recognition check with labels retained.

## 5. Strengths

- All eight views share the same palette, typography, paper surface, spacing logic, action language, and subtle device framing.
- V06 retains visible editable prose, names page creation failure, and provides both retry and continued editing.
- V07 preserves verified pages beneath a localized index notice and avoids implying deletion.
- V08 names the page and irreversible on-device consequence, with safe Cancel before destructive Delete page.
- V05 keeps reminders optional, provides a complete writing fallback, and uses private generic notification content.
- The art direction is clearly differentiated from Finch and avoids its pet, care, reward, streak, room, and celebratory bundle.

## 6. Not tested

- Contrast, point sizes, targets, Dynamic Type, VoiceOver, localization, Reduce Motion, dark appearance, landscape, and additional device sizes.
- Real keyboard, focus, selection, lifecycle restoration, persistence, idempotent save, index rebuild, low-storage behavior, and app-switcher privacy.
- Notification authorization/scheduling/Settings return, share sheet, deep links, and target-user comprehension.

## 7. Prioritized next actions

1. Product Design: revise V05 and standardize the Today tab vector.
2. Product Design: render the six missing representative states.
3. iOS Engineering: build the narrow executable prototype with fault injection.
4. Accessibility QA and iOS Engineering: run device tests and complete a regression review.
