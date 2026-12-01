# Margin UX Flows

> Source brief: `benchmark-results/product-brief-margin-run-1/product-brief.json` v0.1.0  
> Platform: iOS first  
> Date: 2026-08-05  
> Confidence: Medium

## 1. Architecture summary

Margin has two durable destinations: Today for starting or resuming and Volume for accumulated writing. Editor and Reminder setup are focused tasks; Page Detail is hierarchical. The architecture treats local persistence truth, interruption recovery, optional notification permission, lapse-safe return, and accessible keyboard behavior as part of the core loop.

## 2. Requirement ledger and assumptions

Eleven requirements cover immediate entry, autosave/restoration, saved-page durability, non-punitive lapse return, privacy, offline/failure recovery, optional reminders, archive management, accessibility, platform behavior, and neutral rhythm. The benchmark assumes local-only storage, no default countdown, irreversible confirmed deletion, and a prompt that cannot block Blank page.

## 3. Actors and objects

- A1 Writer owns all drafts, pages, exports, deletion, and reminder choices.
- A2 Device services persist only authorized local/system state and cannot publish prose or imply cloud backup.

```text
Draft: new → editing → autosaving → locally-autosaved → saved-as-page
                                      ↘ save-failed-retained / discarded
Page: saved → editing → updated / exporting → exported / deletion-pending → deleted
Volume: empty → populated ↔ reindexing → index-failed-with-pages
Reminder: not-requested → allowed → scheduled → disabled
                         ↘ denied → allowed via Settings
```

## 4. Prioritized scenarios

| ID | Priority | Outcome |
| --- | --- | --- |
| SC1 | Critical | First local page saved and readable in Volume |
| SC2 | Critical | Retained draft resumes or a fresh draft starts without overwrite |
| SC3 | Critical | Offline/failure path preserves writing and truthful recovery |
| SC4 | Critical | Page can be read, edited, exported, or intentionally deleted |
| SC5 | Important | Optional reminder status matches system truth |
| SC6 | Critical | Return after lapse has no debt or loss state |

## 5. Critical task flows

```mermaid
flowchart TD
  A["Today"] --> B{"Prompt or Blank page"}
  B --> C["Editor + local autosave"]
  C --> D{"Save succeeds?"}
  D -->|Yes| E["Saved-page completion"]
  E --> F["Volume / Page Detail"]
  D -->|No| G["Retained text + exact recovery"]
  G --> C
```

Every critical flow defines cancellation, interruption, stable draft/page identity, retry, settings/share return, and a safe completion. A generic error never replaces distinct prompt, draft, page, or index consequences.

## 6. Permission and device-surface flows

Notification authorization is requested only after an explicit Continue action following first value or from Settings. Denial preserves writing and offers system Settings recovery. Notification copy contains no prose, title, page count, or lapse claim. Export uses the system share sheet only after explicit action, and cancellation leaves local content unchanged.

## 7. Platform behavior

iOS uses tab/navigation-stack restoration, focused full-screen editing, interactive-dismiss protection, system permission/settings/share surfaces, Dynamic Type, VoiceOver, Reduce Motion, safe areas, and 44 pt targets. Future Android preserves outcomes through predictive Back, process recreation, TalkBack, edge-to-edge insets, native notification settings, and 48 dp targets.

## 8. Open questions

- Validate timer treatment before visual production.
- Decide whether local-only storage blocks beta.
- Prove or reject reliable delete undo.
- Test whether weekly rhythm reads as a disguised streak.
