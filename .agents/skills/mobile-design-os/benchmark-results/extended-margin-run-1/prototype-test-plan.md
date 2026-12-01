# Margin Prototype Test Plan

Core tests: 6; runtime checks: 6; UI interactions: 16; all current statuses are intentionally `not-tested`.

## Core flows

| ID | Flow | Preconditions | Expected result | Covered states | Status |
| --- | --- | --- | --- | --- | --- |
| `TC1` | F1 | App installed; No saved pages; No reminder decision required | Exactly one local page exists, appears in Volume, and remains readable after relaunch. | ST1; ST10; ST11; ST16; ST21; ST4; ST5; ST6; ST7 | `not-tested` |
| `TC2` | F2 | App relaunch or Today selected | The intended draft is open without overwritten or duplicate content. | ST6; ST8 | `not-tested` |
| `TC3` | F3 | Connectivity unavailable or a local persistence/index operation fails | No text is silently discarded and a usable next action remains. | ST10; ST4; ST5 | `not-tested` |
| `TC4` | F4 | At least one local page or a valid page deep link | The selected management action completes or cancels without unintended content change. | ST14; ST15; ST21; ST22; ST7 | `not-tested` |
| `TC5` | F5 | First page saved or Settings opened | Reminder status and scheduled time match system truth, or the user safely declines. | ST18; ST19; ST20 | `not-tested` |
| `TC6` | F6 | One or more missed calendar days; Prior pages may exist | A new or prior page is reachable with no punitive lapse treatment. | ST13; ST17; ST8 | `not-tested` |

## Runtime pressure

| ID | Category | Case | Expected | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| `RC1` | accessibility | Large text and assistive order | No clipping; focus, names, values, and state meaning remain usable. | `not-tested` | — |
| `RC2` | accessibility | VoiceOver/TalkBack and non-color state feedback | Core actions, status changes, and recovery are announced in order. | `not-tested` | — |
| `RC3` | interaction | Keyboard, focus, and back interruption | Draft identity and entered text survive dismissal or backgrounding. | `not-tested` | — |
| `RC4` | system | Permission denial and Settings return | Writing remains available and status is re-read on return. | `not-tested` | — |
| `RC5` | lifecycle | Background and termination restore | Draft/page identity and current destination restore truthfully. | `not-tested` | — |
| `RC6` | recovery | Persistence, index, duplicate submission, and destructive failure injection | Text remains visible, stable IDs are reused, and false success is impossible. | `not-tested` | — |

## Interruption rule

Every test must record device/OS, text size, locale, appearance, and capture limits. Do not convert `not-tested` to `pass` without runtime evidence.
