# Margin Design DNA

> Analysis date: 2026-08-05  
> Platform: iOS first; Android planned  
> Evidence coverage: 8 Finch App Store screenshots, Apple metadata, and 3 first-party help articles  
> Overall confidence: medium

## 1. Product design thesis

### Core value

Help an inconsistent writer leave one small, durable piece of authorship behind in five minutes. Make the growing private manuscript—not a streak, score, mascot, or currency—the reward.

### Core loop

```text
gentle cue or self-initiated opening
→ choose prompt or blank page
→ write for up to five minutes
→ save a titled fragment
→ see one page added to a personal volume
→ return to a new prompt or an optional resurfaced line
```

### Design principles

1. **Leave something real behind** — Every completed session creates a readable, editable, exportable fragment; this transfers Finch's immediate meaningful feedback without its companion economy [E4, E6, E10].
2. **Continuity without debt** — Preserve lifetime pages and flexible weekly rhythm; never punish missed days or sell repair [E7, E12].
3. **The writer's work is the protagonist** — Use typography, paper, ink, and past lines as the emotional layer; reject Finch characters, currencies, and illustration system [E1–E8].
4. **Create before configuring** — Open with one prompt and a blank-page choice; defer account, reminder, backup, and style setup until after the first saved fragment [E10].

## 2. Evidence and confidence

| ID | Screen/source | Platform/state | What it supports | Limitation |
| --- | --- | --- | --- | --- |
| E1–E8 | Finch App Store screenshots | iPhone marketing | Promoted companion, goals, social support, progress, streak, visual expression | Not complete runtime flows |
| E9 | Apple Search API metadata | Store record | Version and promoted feature description | Promotional copy |
| E10 | Finch New User Guide | First-party documentation | Starter goals, energy, adventures, widget, friends, events | No visual implementation |
| E11 | Finch self-care approach | First-party rationale | Small steps, support, companion bond, flexibility | Does not prove causal outcomes |
| E12 | Finch streak guide | First-party documentation | Check-in streak, repair, pause | No supplied runtime screens |

## 3. UX architecture

### Navigation model

Use four stable destinations only if all ship in v0.1:

- `Today`: start or resume writing.
- `Volume`: read, search, edit, and export fragments.
- `Reflection`: optional nonconsecutive weekly summaries and resurfaced lines.
- `Settings`: reminder, privacy, backup, export, typography, and accessibility.

If Reflection lacks useful content in v0.1, omit it rather than shipping an empty top-level destination. Preserve Today and Volume state when switching. Use sheets for prompt selection, completion, reminder explanation, and export.

### Primary actions

| Context | Action | Feedback | Recovery |
| --- | --- | --- | --- |
| First launch | Choose prompt or blank page | Editor opens immediately | Back returns to the two choices |
| Editor | Save fragment | Local save acknowledgement, then completion sheet | Retain local draft and offer retry/export on failure |
| Completion | Done or keep writing | Page appears in current volume | Undo title change; retain edit route |
| Volume | Open fragment | Read view with edit/export | Preserve scroll and filter state on return |
| Reminder setup | Allow reminder | System request follows a purpose screen | Settings route after denial; no repeated nagging |

### Required states

- First use: one optional prompt plus `Blank page`; no login wall.
- Empty: explain that the first fragment will start `Volume 01`; lead to writing.
- Loading: use only for remote backup or long archive operations; local editor must remain available.
- Error: name the failed operation and preserve the draft.
- Offline: continue local writing; show unobtrusive pending-backup status.
- Permission denied: keep the product fully usable and offer a settings route.
- Missed day: say “Welcome back. Your pages are still here.”

## 4. Visual language

The following values are original target specifications, not sampled Finch tokens.

### Color

| Role | Value | Origin | Confidence | Estimated | Evidence/rationale |
| --- | --- | --- | --- | --- | --- |
| Canvas paper | `#F4F0E6` | specified | high | no | Target specification; replaces Finch's blue character world |
| Raised paper | `#FFFDF8` | specified | high | no | Target specification for writing and sheets |
| Primary ink | `#1E1F22` | specified | high | no | Target specification for legible editorial hierarchy |
| Secondary ink | `#67645E` | specified | high | no | Target specification; verify contrast by text size |
| Action rust | `#B94F35` | specified | high | no | Original restrained action accent, unrelated to Finch palette |
| Reflection sage | `#63745C` | specified | high | no | Optional secondary semantic accent, not reward color |
| Error | system semantic red | specified | high | no | Preserve platform accessibility behavior |

Never use color alone to communicate saved, failed, selected, or missed states. Validate final combinations with contrast tooling.

### Typography

| Role | Family/class | Behavior | Confidence | Evidence/rationale |
| --- | --- | --- | --- | --- |
| Writing and excerpts | iOS system serif | Use semantic styles; prioritize reading rhythm | high | Original target expression |
| Navigation and controls | iOS system sans | Use semantic text styles and Dynamic Type | high | Platform convention |
| Metadata | system sans, regular/medium | Keep dates, word count, and status subordinate | high | Target hierarchy |

Do not hard-code display sizes. Test the largest accessibility sizes for clipped titles, editor controls, and completion sheets.

### Spacing and layout

- Use a 4 pt base grid as a deliberate target specification.
- Keep writing measure constrained for readability rather than filling all iPad width.
- Give the editor a quiet centered column with persistent safe-area and keyboard handling.
- Use whitespace as containment before cards or borders.
- Keep one dominant decision per first-run and completion sheet.

### Shape and elevation

- Use restrained 12–16 pt corner radii on sheets and prompt controls; this is a target range, not a Finch measurement.
- Keep writing pages nearly flat with a 1 pt warm-gray divider or subtle tonal change.
- Avoid bubbly pills, layered reward cards, glossy game materials, and floating currency surfaces.

### Imagery and iconography

- Use no mascot or character illustration.
- Let the user's text and optional abstract ink texture provide identity.
- Use SF Symbols where a familiar system metaphor exists.
- Keep decorative texture hidden from assistive technologies.

### Motion and feedback

- Use motion only to preserve continuity: editor → saved page → volume.
- Do not infer timing from Finch screenshots.
- Specify duration during prototype testing; provide a direct state change under Reduce Motion.
- Use haptics only as optional secondary acknowledgement, never the only save signal.

## 5. Component rules

| Component | Anatomy | States | Usage rule | Evidence |
| --- | --- | --- | --- | --- |
| Prompt choice | Category, short prompt, refresh, blank option | default, selected, loading, unavailable | Suggest without blocking blank writing | Transforms starter goals [E10] |
| Writing canvas | Title, body, optional timer, save | empty, active, autosaved, offline, failed | Keep draft local and keyboard-safe | Target requirement |
| Completion sheet | Title, excerpt, words, volume destination, done/continue | saved, pending backup, failed | Celebrate durable output, not streak | Transforms explicit celebration [E5, E7] |
| Volume row | Date, title, excerpt, status | normal, editing, pending backup, conflict | Preserve edit/read value over score | Transforms progress [E6] |
| Return card | Past line, new prompt, dismiss | available, dismissed, unavailable | Make resurfacing optional | Transforms adventure return [E10] |
| Reminder explainer | purpose, schedule preview, allow/not now | undecided, allowed, denied | Explain before system request | Target trust requirement |

## 6. Platform expression

### iOS

- Use semantic navigation, safe areas, system sheets, Dynamic Type, VoiceOver order, and system notification permission.
- Maintain at least 44 × 44 pt default touch targets.
- Consider iCloud only after the local-first flow works; do not require an account before first value.
- Ensure export uses familiar system sharing behavior.

### Android

- Preserve the same product principles but use Android navigation, back behavior, edge-to-edge insets, 48 × 48 dp touch targets, and adaptive layouts.
- Do not force identical typography, sheets, or permission presentation.

## 7. Content voice

Use calm, specific, non-evaluative language:

- “Write for five minutes” instead of “Complete today's challenge.”
- “Page added to Volume 01” instead of “Reward earned.”
- “Welcome back. Your pages are still here.” instead of “Repair your streak.”
- “Not now” instead of guilt-inducing reminder copy.
- Name save and sync failures plainly; never imply the user's writing quality caused an error.

## 8. Accessibility and trust

- Support Dynamic Type, VoiceOver, Reduce Motion, high contrast, and keyboard-safe layout.
- Preserve drafts locally before attempting remote sync.
- Keep reminders optional and reversible.
- Keep all writing private by default.
- Explain backup, export, deletion, and retention in plain language.
- Do not make mental-health, therapeutic, or productivity guarantees.

## 9. Adaptation decisions

| Class | Source principle | Target decision | Rationale | Difference from source |
| --- | --- | --- | --- | --- |
| Transfer | Small action → meaningful feedback [E4, E10] | Save a titled fragment and show its destination | Creates closure | Durable writing, not pet energy |
| Transfer | Accumulated progress [E6] | Build a private volume | Intrinsic long-term value | No levels or currency |
| Transform | Companion returns with a story [E10] | Resurface the user's past line | Supports curiosity | User's work carries meaning |
| Transform | Starter goals [E10] | One optional prompt plus blank page | Reduces first-use uncertainty | No self-care setup |
| Reject | Mascot bond [E1, E11] | Editorial manuscript identity | Prevents cloning/dependency | No characters |
| Reject | Streak repair [E7, E12] | Lifetime pages and flexible rhythm | Avoids debt after lapses | No broken chain or repair |
| Reject | Reward shops/events [E10] | No currency or store in v0.1 | Keeps focus on writing | No collection economy |

## 10. Open questions

- Should the timer be visible, hidden, or optional?
- Is local-only storage acceptable for v0.1, or is iCloud backup required?
- Should Reflection ship as a destination or remain inside Volume until it has enough utility?
- What minimum fragment length, if any, constitutes completion without creating pressure?
- How should export handle very large volumes and attachment-free plain text?
