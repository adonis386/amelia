# FORM Mobile Reference Research

## 1. Research question

- Target: a private iOS strength-workout log focused on fast set capture and a dependable completion record.
- Core task: Today → active set logging → saved workout summary.
- Decision: define interaction constraints and three original visual directions without copying competitors.

## 2. Evidence inventory

| ID | Source | Kind | Evidence | Accessed | Limitation |
| --- | --- | --- | --- | --- | --- |
| RF1 | [Hevy App Store](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350) | native-mobile | Set logging, timers, progress, iOS surfaces | 2026-08-07 | Marketing evidence, not runtime proof |
| RF2 | [Gentler Streak App Store](https://apps.apple.com/us/app/gentler-streak-workout-tracker/id1576857102) | native-mobile | RPE, humane pacing, summaries, accessibility claims | 2026-08-07 | Algorithms and accessibility unverified |
| RF3 | [Strava App Store](https://apps.apple.com/us/app/strava-run-bike-walk/id426826309) | native-mobile | Durable training log and concise activity story | 2026-08-07 | Social/multi-sport product, runtime unverified |
| RF4 | [Apple HIG: Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) | platform-surface | Top-level navigation is separate from actions | 2026-08-07 | Not fitness-task proof |
| RF5 | [Apple HIG: Charts](https://developer.apple.com/design/human-interface-guidelines/charts) | platform-surface | Highlight a few decision-relevant facts | 2026-08-07 | Metric validity not established |
| RF6 | [Apple HIG: Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) | platform-surface | Large controls, spacing, text, redundant cues | 2026-08-07 | Not an accessibility pass |

Native/platform coverage: 6/6 (100%).

## 3. Comparison matrix

| Reference | Mechanic | Borrow | Avoid |
| --- | --- | --- | --- |
| Hevy | Explicit set operations and rest feedback | Fast input, previous values, clear saved state | Social/routine trade dress and copied set rows |
| Gentler Streak | Effort context and non-punitive progress | Optional RPE and humane reflection | Distinctive Activity Path and recovery diagnosis |
| Strava | Durable workout story | Compact result and history continuity | Orange social feed/map identity |
| Apple HIG | Navigation, chart, and accessibility constraints | Stable top-level tabs, restrained metrics, large controls | Treating system chrome as brand or conformance as proof |

## 4. Transfer decisions

- Transform previous-value context into an original vertical set rail.
- Transform optional RPE and humane tone into a non-medical reflection.
- Transform the durable activity story into a private completion card with duration, sets, and volume.
- Transfer native navigation semantics and large, visible controls.
- Reject social comparison, copied layouts, branded activity paths, and competitor color identity.

## 5. Shortlist and handoff

- UX: RF1, RF2, RF3.
- Platform: RF4, RF5, RF6.
- Visual: RF1, RF2, RF3 as evidence of density and product rhythm only.
- Gaps: no installed-app walkthrough, no user brand board, no device/accessibility test.
