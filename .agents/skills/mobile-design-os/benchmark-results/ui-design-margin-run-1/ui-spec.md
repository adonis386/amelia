# Margin UI Specification

> UX source: `benchmark-results/ux-architect-margin-run-1/ux-architecture.json` v0.1.0  
> Design DNA: `benchmark-results/finch-run-1/design-dna.json` v0.1.0  
> Platform: iOS first  
> Date: 2026-08-05  
> Confidence: Medium

## 1. UI thesis and source contract

Margin is a quiet editorial writing room: user-authored prose has the highest visual weight; task controls and exact local-persistence truth come next; prompts, rhythm, and settings remain subordinate. Warm paper, ink, restrained rust, semantic serif prose, and system sans controls produce a distinct target expression.

The boundary is explicit: no mascot, room scene, reward card bundle, currency, shop, level, streak repair, confetti, character palette, or dependent-care framing. The page itself is the feedback and accumulated value.

Current reversible assumptions are no default countdown, local-only storage expressed as “on this iPhone,” neutral weekly rhythm, and irreversible deletion after named confirmation. None is presented as tested.

## 2. Coverage ledger

| Screen | Required states | Covered | Main acceptance |
| --- | ---: | ---: | --- |
| S1 Today | 10 | 10 | Prompt failure/lapse/permission never block entry |
| S2 Editor | 9 | 9 | Draft survives interruption, offline, and injected save failure |
| S3 Volume | 8 | 8 | Confirmed pages survive reindex UI and rhythm is non-punitive |
| S4 Page Detail | 4 | 4 | Edit/export/delete are deliberate and preserve page truth |
| S5 Reminder & Settings | 4 | 4 | Permission is contextual, optional, private, and recoverable |

All 23 upstream State IDs are represented; shared states receive screen-specific UI behavior.

## 3. Foundations

- Color: `#F4F0E6` canvas, `#FFFDF8` raised paper, `#1E1F22` primary ink, and `#B94F35` dominant action. Secondary/border/status values are prototype specifications and require rendered contrast measurement.
- Type: Dynamic Type-compatible semantic serif for prompts, excerpts, and prose; system sans for navigation, controls, status, and metadata.
- Spacing: 4 pt grid, 16 pt phone insets, 24–32 pt section rhythm; reflow takes priority over fixed geometry.
- Shape: flat writing plane, subtle borders, 12–16 pt contained sheets/controls, minimal elevation.
- Imagery: no mascot or motivational stock art; only optional nonsemantic ink texture and familiar system symbols.
- Motion: continuity and status only, with timing deferred to prototype; Reduce Motion uses direct state changes and equivalent announcements.
- Content: exact, calm truth—“Draft saved on this iPhone,” “Your words are still here,” and operation-specific failures.
- Accessibility: logical reading order, 44 pt targets, VoiceOver names/values/states, non-color meaning, keyboard-safe scroll, Dynamic Type reflow, and focus restoration.

## 4. Screen specifications

### S1 — Today

- Question: What can I continue or begin right now?
- Priority: retained draft; prompt plus Blank page; lapse-safe context; optional settings.
- Regions: navigation, neutral context, primary entry, accumulated value, localized state.
- Components: C1, C2, C3, C4, C9, C10, C12.
- State behavior: prompt loading/failure never disables Blank page; a retained draft becomes dominant; a lapse says “Welcome back. Your pages are still here”; notification denial only appears in reminder context; large text stacks actions and converts rhythm to a semantic list.
- Acceptance: one decision reaches the editor; a simulated seven-day lapse has no repair/loss treatment; VoiceOver reaches both entry choices.

### S2 — Editor

- Question: Can I write or revise this page without losing it?
- Priority: prose, persistence truth, Save, safe close, optional time guidance.
- Regions: pinned editor navigation, collapsible prompt context, keyboard-safe writing plane, reserved persistence area.
- Components: C1, C4, C5, C6, C7, C10, C13.
- State behavior: empty editor explains disabled Save; autosaving and locally saved remain distinct; offline preserves local Save; failure names Draft/Page/Index and retains prose; completion shows one saved page without reward mechanics; discard is confirmed; large text never hides Save or Close.
- Acceptance: force-quit restores text; failure injection preserves Retry/Export; idempotent Save produces one page; keyboard plus large text remains usable.

### S3 — Volume

- Question: Which pages exist on this device, and what can I open now?
- Priority: truthful list/state, page identity, neutral rhythm, recovery.
- Regions: navigation, accumulated summary, page list, inline recovery.
- Components: C1, C4, C6, C8, C9, C10.
- State behavior: empty state starts writing; initial load times out into a precise failure; confirmed rows remain interactive during reindex; index failure says the list may be incomplete and does not claim deletion; lapse rhythm uses neutral counts; failed deletion keeps the row.
- Acceptance: cached rows stay usable, reindex failure preserves page truth, and large text retains all actions.

### S4 — Page Detail

- Question: What did I write, and which deliberate action should I take?
- Priority: full prose, page identity/local status, edit/export, separated delete.
- Regions: native navigation/action menu, metadata, complete reading plane, destructive/state feedback.
- Components: C1, C6, C10, C11, C13.
- State behavior: export appears only after explicit action; delete confirmation names the page and irreversible consequence; success returns to Volume, failure leaves the page visible; prose never truncates.
- Acceptance: edit retains stable ID, share cancellation changes nothing, and delete cannot occur silently.

### S5 — Reminder & Settings

- Question: Which optional reminder and privacy/storage choices are actually active?
- Priority: real permission status, time, private preview/local storage truth, safe recovery.
- Regions: navigation, purpose, system-aware control, trust copy.
- Components: C1, C4, C6, C10, C12.
- State behavior: pre-prompt precedes system prompt; allowed shows actual time; denial says writing still works and offers Settings; return refreshes system truth; large text uses a scroll-safe native form.
- Acceptance: no system prompt before Continue, denial never gates writing, preview contains no prose/title/count/lapse state.

## 5. Overlays and system surfaces

- OV1 Saved Page Sheet: confirms exact page, excerpt, word count, and local durability; no score/confetti; interruption cannot undo the save.
- OV2 Discard Draft: names retained content and returns focus safely on cancel/failure.
- OV3 Delete Page: names the page and irreversible local consequence; no false Undo.
- OV4 Localized State Notice: names prompt/draft/page/index operation and preserves safe content.
- Notifications: privacy-safe generic copy, valid Today/draft destination, full in-app fallback.
- Share sheet: only the selected page/draft, no preselected recipient, cancellation preserves local state.
- Keyboard/restoration: stable IDs, latest retained text, safe-area reflow, and a Today Resume fallback.

## 6. Open questions

- Prototype timer variants; do not treat the current no-countdown choice as validated.
- Measure contrast for every actual text/action pairing and supported appearance.
- Resolve whether iCloud backup blocks beta, then add pending/failure/conflict/restored-device states if needed.
- Test rhythm after lapse for guilt or disguised-streak interpretation.
- Device-test Dynamic Type, VoiceOver, Reduce Motion, landscape, keyboard, restoration, and app-switcher privacy.
