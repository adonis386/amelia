# Finch reference analysis → Margin writing-practice adaptation

> Run: Finch benchmark 1  
> Analysis date: 2026-08-05  
> Reference version: Finch 3.73.194 on the US iPhone App Store  
> Target: iOS-first five-minute creative-writing practice  
> Mode: Analyze and adapt

## 1. Executive summary

Finch's promoted mechanism is not merely a colorful habit tracker. It binds small self-care actions to care for a customizable companion, converts completion into immediate energy and celebration, and turns repeated actions into adventures, discoveries, progress, social encouragement, and collection value. This gives an otherwise effortful task an emotionally legible consequence. The product's own documentation describes this link directly; the screenshots visually reinforce goals, celebration, companion growth, friends, and progress [E2–E7, E10–E12].

For the target writing product, the transferable principle is **make a tiny personal action create visible, meaningful accumulated value**. The Finch expression should not transfer. The target concept, provisionally named **Margin**, replaces the companion, currency, bright character world, and streak repair with a growing personal volume of writing. A completed session produces a saved fragment, a visible page added to the user's archive, and a gentle future return point. Missing a day never removes progress.

Overall confidence is medium-high for promoted product mechanics and visible visual characteristics, but low for complete navigation, first-run behavior, runtime motion, error recovery, accessibility metadata, and dark mode because the evidence consists primarily of marketing screenshots plus first-party help articles.

## 2. Evidence inventory and coverage gaps

| ID | Source | Direct support | Limitation |
| --- | --- | --- | --- |
| E1 | App Store screenshot 01 | Companion-led social self-care positioning | Marketing composition, not a live screen |
| E2 | App Store screenshot 02 | Shared Goal Buddies and goal completion | No invitation or error flow |
| E3 | App Store screenshot 03 | Themed support message and social gesture | Does not prove frequency or recipient controls |
| E4 | App Store screenshot 04 | Daily goals, energy, adventure timer, completion affordance | Cropped runtime screen in a marketing frame |
| E5 | App Store screenshot 05 | Celebration sheet and encouragement CTA | No dismissal, undo, or failure state |
| E6 | App Store screenshot 06 | Progress grouped by self-care areas | No interaction or historical range shown |
| E7 | App Store screenshot 07 | 30-day streak celebration | Celebration alone does not prove streak policy |
| E8 | App Store screenshot 08 | Character variety and community-scale message | Brand statement, not a product state |
| E9 | Apple Search API metadata | Version, description, promoted exercises and check-ins | Store copy is first-party promotion, not independent outcome evidence |
| E10 | Finch New User Guide | Starter goals, energy, adventure, widget, shops, quests, friends, streaks, events | Text describes intended behavior, not visual implementation |
| E11 | Finch self-care approach | Small-step philosophy, companion bond, flexible structure | First-party rationale, not causal research proof |
| E12 | Finch streak guide | Check-in counting, repair, saved repair, pause mode | No screenshot of these states in this evidence bundle |

Coverage status:

- Entry and first-run: partially documented by E10; not visually evidenced.
- Activation moment: inferred from documented first goals and first adventure in E10.
- Primary task and feedback: visually and textually evidenced by E4, E9, and E10.
- Navigation: not sufficiently evidenced.
- Empty, loading, error, offline: not evidenced.
- Notifications and widget: widget is documented by E10; notification behavior is not evidenced.
- Dynamic Type, VoiceOver, Reduce Motion, and contrast testing: not evidenced.
- Dark appearance and localization pressure: not evidenced.

## 3. Product mechanics

### Observations

- Finch promotes small goal completion as a way to energize a companion and send it on an adventure [E4, E10].
- The first-party guide says new users begin with starter goals and that completing them gives the companion energy [E10].
- Adventure completion returns a story and may create a discovery about the companion [E10].
- Customization, shops, quests, seasonal events, friends, invitations, and optional subscription benefits extend the loop [E10].
- The product promotes shared goals, encouragement, and themed social gestures [E2, E3, E5].
- Progress appears both as task completion and grouped self-care-area progress [E4, E6].
- A 30-day streak is celebrated visually; first-party documentation adds streak repair and pause behavior [E7, E12].

### Inferences

- **Core value:** make self-care feel emotionally rewarding and less lonely by linking it to a companion relationship. Confidence: high, because E11 states this intention directly and E1–E5 reinforce it.
- **Job to be done:** when self-care feels effortful or abstract, help a person take one manageable action and feel supported rather than judged. Confidence: medium-high from E9 and E11.
- **Activation moment:** the user completes an initial goal, sees the companion gain energy, and understands that caring for themself advances the companion. Confidence: medium; E10 documents the sequence, but the full onboarding screen flow is absent.
- **Dominant loop:** care loop supported by mastery, collection, and relationship loops. Confidence: high from E2–E7 and E10.
- **Return loop:** unfinished goals, adventure return stories, progress, customization, events, friends, and streak continuity create several reasons to return. Confidence: high for presence, unknown for relative importance.
- **Emotional drivers:** care, companionship, progress, celebration, belonging, and curiosity. Confidence: high for promoted intent, not proof of individual user outcomes.

### Reference core loop

```text
need for a small self-care action
→ choose or complete a goal
→ receive energy, celebration, and progress
→ companion explores, grows, or returns with a story
→ customize, reflect, connect, or choose another goal
→ return for the companion, next action, event, friend, or streak
```

### Ethical risks

- A streak can become a loss-aversion mechanism even when repair and pause reduce the penalty [E7, E12].
- Companion attachment may motivate action but can also make a vulnerable user feel responsible for a dependent character. This is a risk inference, not an observed user outcome [E1, E4, E11].
- Reward currencies, shops, events, and social invitations can shift attention from self-care toward collection or completion pressure [E10].
- Mental-health and mood information is sensitive; this evidence does not establish data-handling, privacy controls, or clinical suitability [E9].

## 4. UX and platform patterns

### Observed patterns

- Finch uses large illustrated contexts surrounding compact white task and progress surfaces [E2–E6].
- Goal rows show an icon, short label, reward indicator, and circular completion control [E2, E4].
- Celebration is treated as a dedicated moment rather than a silent state change [E5, E7].
- Social support is framed as bounded encouragement and shared goals, not a public feed in the supplied evidence [E2, E3, E5].
- The widget is documented as an optional reminder surface configured from settings [E10].

### Platform assessment

The evidence is iPhone marketing material, but it does not establish whether every visible control is native SwiftUI/UIKit or custom. The target should use iOS semantic navigation, Dynamic Type, safe areas, and system permission patterns rather than copying Finch's custom surfaces. A 44 × 44 pt default target, gesture alternatives, VoiceOver ordering, and Reduce Motion behavior remain implementation requirements, not claims about Finch.

### Missing-state implications for the target

The target specification must define:

- First session with no archive.
- Active draft and autosave state.
- Empty prompt response.
- Offline writing and later sync.
- Save or sync failure with retained local draft.
- Reminder not requested, allowed, or denied.
- Missed day without loss or repair purchase.
- Dynamic Type reflow and keyboard occlusion.

## 5. Visual Design DNA

### Observations

- A pale sky-blue marketing field unifies all eight screenshots, while white rounded panels separate actionable content [E1–E8].
- Finch characters use simplified rounded geometry, large facial expressions, and varied pastel body colors [E1–E8].
- Dark saturated blue display headlines create strong contrast against the pale background [E1–E8].
- Product screens use multiple category colors, round icons, pill controls, soft containment, and celebration effects [E2–E7].
- Layout density stays low at the marketing-frame level, with one headline and one dominant product scene per image [E1–E8].

### Inferences

- The visual system makes effort feel safe and approachable through softness, direct language, and frequent positive feedback. Confidence: medium-high.
- Illustration is part of the product mechanism because the character carries relationship and progress meaning; it is not interchangeable decoration. Confidence: high from E1–E5 and E11.
- Multiple vivid category colors support differentiation and collection energy, but exact runtime color tokens cannot be derived reliably from these compressed marketing images. Confidence: medium.
- Motion likely supports celebration and companion response, but no timing, easing, transition, or Reduce Motion behavior can be inferred from static screenshots. Confidence: unknown.

## 6. Transfer, transform, and reject

| Class | Source principle | Target decision | Rationale | Difference from Finch |
| --- | --- | --- | --- | --- |
| Transfer | Make a small action produce immediate meaningful feedback [E4, E10] | After five minutes, save a titled fragment and show “one page added” | Makes completion concrete | No companion energy or currency |
| Transfer | Let repeated actions create accumulated value [E6, E11] | Build a private chronological volume of fragments | The archive becomes intrinsically useful | No levels, shops, or collectibles |
| Transfer | Celebrate progress explicitly [E5, E7] | Use a quiet completion sheet with the new fragment and word count | Recognition supports closure | No confetti character scene or streak badge |
| Transform | Companion returns with a story [E10] | Resurface one line from an earlier fragment as tomorrow's optional starting point | Preserves curiosity and continuity | The user's own writing, not a character, carries meaning |
| Transform | Starter goals reduce first-use uncertainty [E10] | Provide one optional five-minute prompt and open the editor immediately | Creates value before configuration | No goal setup or self-care questionnaire |
| Transform | Flexible structure plus recommendations [E11] | Offer prompt modes but keep a blank page and dismissible suggestions | Supports ownership | No prescribed self-care areas |
| Reject | Virtual pet and character bond [E1, E4, E11] | Use editorial manuscript and margin-note metaphors | Avoids cloning and emotional dependency | No mascot or care obligation |
| Reject | Streak loss and repair economy [E7, E12] | Show lifetime pages and a nonconsecutive weekly rhythm | Missing days do not create debt | No repair currency or frozen streak |
| Reject | Reward currencies, shops, seasonal collection [E10] | Keep the initial product free of currency and stores | Preserve attention on writing | No collectible economy |
| Reject | Finch illustration, blue field, rounded bird forms, branded voice [E1–E8] | Use restrained paper, ink, typographic hierarchy, and original language | Establish distinct trade dress | No Finch-like visual expression |

## 7. Target-product recommendation: Margin

### Product thesis

**Margin helps an inconsistent writer leave one small, durable piece of authorship behind each time they open the app.** The accumulated manuscript—not a streak, score, or character—is the reward.

### Target core loop

```text
gentle daily cue or self-initiated opening
→ choose a prompt or blank page
→ write for up to five minutes
→ save a titled fragment
→ see it added to a personal volume
→ return to a new prompt or an optional resurfaced line
```

### Activation moment

Save the first fragment and immediately show it typeset inside `Volume 01`, with a clear “1 page made” summary and a visible route back to edit. Acceptance signal: a new user can reach this moment without account creation, notification permission, or preferences setup.

### Information architecture

- **Today:** prompt, blank-page option, active draft, resume affordance.
- **Volume:** chronological fragments, search, edit, export.
- **Reflection:** optional weekly themes and resurfaced lines; no consecutive-day score.
- **Settings:** reminders, backup, privacy, typography, export, accessibility preferences.

Keep writing as the central action. Do not place rewards, social metrics, or configuration above it.

### Completion feedback

Show the saved title, one excerpt, word count, and “Page added to Volume 01.” Offer `Done` and `Keep writing`. Do not use confetti by default. When Reduce Motion is enabled, use a direct state change; otherwise use a short page-settling transition whose timing must be specified during prototyping.

### Missed-day recovery

Use: “Welcome back. Your pages are still here.” Offer `Write for five minutes` and `Read a past line`. Never display a broken chain, lost day, repair cost, or red failure state.

### Accessibility and trust

- Support Dynamic Type and semantic text roles.
- Keep primary controls at least 44 × 44 pt on iOS.
- Preserve local drafts during offline and save failures.
- Provide explicit reminder purpose before requesting notification permission.
- Keep writing private by default and explain backup/export destinations.
- Avoid making mood or mental-health claims.

### Acceptance signals

- A new user can save the first fragment in two decisions after launch: prompt/blank and save.
- Missing a day does not remove or visually damage accumulated progress.
- Every completed fragment remains useful through reading, search, edit, or export.
- Core writing and recovery flows work without notifications.
- The interface remains recognizable without mascots, currency, streaks, or bright game-like illustration.

## 8. Confidence and unanswered questions

Overall confidence: **medium-high for reference positioning and promoted mechanics; medium for target adaptation; low for unevidenced Finch runtime states.**

Unanswered questions:

- What exact Finch navigation and first-run sequence appear in version 3.73.194?
- How does Finch behave offline or after a goal-completion failure?
- What notification timing and controls are offered?
- How do Dynamic Type, VoiceOver, Reduce Motion, and dark appearance behave?
- Which reference colors and type families are defined in source assets rather than marketing compositions?
- For Margin, should backup require an account, use iCloud first, or remain local-only in v0.1?
- Should the five-minute timer be visible, hidden, or optional for anxious users?

