# Margin Screen Map

## 1. Information architecture

Two persistent destinations—Today and Volume—support the recurring goals. Editor and Reminder setup are focused tasks; Page Detail is a navigation-stack child. Completion, discard, delete, and transient status are overlays. Notification permission, Settings, share sheet, and keyboard are explicit system handoffs.

## 2. Navigation tree

```text
Today (S1)
├── Editor (S2)
└── Reminder & Settings (S5)

Volume (S3)
└── Page Detail (S4)
    └── Editor (S2, edit mode)
```

## 3. Screen inventory

| ID | Screen | Responsibility | Primary action | Flows |
| --- | --- | --- | --- | --- |
| S1 | Today | Start or resume without setup/lapse debt | Resume, prompt, or Blank page | F1, F2, F3, F5, F6 |
| S2 | Editor | Create/edit with persistence truth and safe exit | Save page/changes | F1, F2, F3, F4, F6 |
| S3 | Volume | Show which local pages exist | Open page or start writing | F1, F4, F6 |
| S4 | Page Detail | Read and deliberately manage one page | Read | F4 |
| S5 | Reminder & Settings | Reflect actual optional permission/preferences | Enable/change/disable | F5 |

## 4. State matrix summary

The authoritative JSON defines 23 states: first use; prompt loading/unavailable/available; empty editor; autosaving; locally autosaved; interrupted draft; offline; retained-text failure; saved completion; empty/loading/populated/reindexing/index-failed Volume; lapse-safe return; notification not-requested/allowed/denied; discard/delete confirmation; deletion result; and accessibility/keyboard pressure.

## 5. Traceability and complexity check

- All 10 Must requirements map to at least one scenario, flow, screen, state where applicable, and observable acceptance signal.
- Orphan screens: none.
- Dead ends: none; permission, system settings, share cancellation, failure, and destructive paths return to a defined context.
- Duplicate responsibilities: none; Editor intentionally supports create/edit under one persistence contract.
- Unresolved modal stacks: none; destructive confirmations cannot stack over completion or system share.
