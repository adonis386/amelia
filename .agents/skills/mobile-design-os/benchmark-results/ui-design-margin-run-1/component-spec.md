# Margin Component Specification

## 1. Token inventory

| IDs | Roles | Origin |
| --- | --- | --- |
| T1–T4 | Paper surfaces, primary ink, rust action | Inherited from target Design DNA; originally specified for Margin, not observed from Finch |
| T5–T8 | Secondary text, subtle border, success, warning | Specified prototype values; contrast unverified |
| T9–T10 | Semantic serif writing and system sans UI | Inherited target direction |
| T11–T12 | 4 pt grid and 12–16 pt contained radius | Inherited target direction |
| T13 | 44 pt iOS minimum target | Specified from platform/accessibility contract |
| T14 | 30–36 em-equivalent reading measure | Estimated; device verification required |

## 2. Component inventory

| ID | Component | Purpose | Main states |
| --- | --- | --- | --- |
| C1 | App Navigation | Native destinations/back/context | root, detail, focused, large text |
| C2 | Prompt Choice | Optional inspiration plus always-available Blank page | available, loading, unavailable |
| C3 | Draft Resume Panel | Restore without overwrite | retained, lapse-safe, refreshing |
| C4 | Primary Text Action | One dominant verb-object action | default, disabled, loading, success, failure |
| C5 | Writing Canvas | Prose entry under stable identity | empty, editing, autosaved, offline, retained failure |
| C6 | Persistence Status | Exact local Draft/Page/Index truth | pending, success, warning, failure, revalidating |
| C7 | Saved Page Sheet | Quiet completion based on authored output | first/new/edited page |
| C8 | Page Row | Identify one local page | default, revalidating, unavailable |
| C9 | Neutral Rhythm | Activity without streak loss | no/some/multiple pages, lapse-safe |
| C10 | State Notice | Localized empty/loading/failure/recovery | loading, empty, warning, failure, resolved |
| C11 | Page Action Menu | Edit, explicit export, separated delete | menu, share, confirmation |
| C12 | Reminder Control | System-aware optional reminder | not-requested, allowed, denied, disabled |
| C13 | Destructive Confirmation | Truthful irreversible removal | presented, cancelled, confirming, failed, completed |

## 3. Core contracts

- C2 never blocks Blank page and never moves focus when its optional content resolves.
- C3 states that Start fresh preserves the prior draft; private excerpts never leave the app surface.
- C5 never truncates prose, announces autosave sparingly, and keeps controls reachable above the keyboard.
- C6 never says synced/backed up; every state names Draft, Page, or Volume index and the actual device scope.
- C7 celebrates the existence of authored work without confetti, rating, streak, currency, or forced reminder setup.
- C8 groups page identity, excerpt, count, and exceptional status into one accessible link.
- C9 never uses current/best streak, missed, broken, repair, perfect, or red empty dates; large text uses a semantic list.
- C10 preserves confirmed data and avoids full-screen replacement when recovery can remain inline.
- C11 requires explicit Export and separates Delete; context gestures are optional supplements.
- C12 requests notification permission only after Continue and refreshes status after Settings return.
- C13 names the object and irreversible consequence; it never promises unavailable Undo.

## 4. State composition rules

- Loading: localize the pending region, reserve space, keep safe actions available, and define timeout.
- Offline: keep writing, local saving, existing browse, and export of local content; label network-only omissions.
- Failure: preserve prose/pages, name the failed operation, offer Retry plus a safe alternate path, and retain focus.
- Revalidation/indexing: leave verified page rows interactive and never blank the archive.
- Permission: explain purpose first, preserve core value after Not now/denial, and re-read system truth on return.
- Destructive: name the draft/page, show consequence before action, and report failure without false disappearance.
- Accessibility pressure: reflow/scroll, keep 44 pt targets, replace compact visuals with semantic lists, preserve non-color meaning, and use direct transitions under Reduce Motion.
