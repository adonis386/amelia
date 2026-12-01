# HomeSignal Component Specification

## 1. Token inventory

| ID | Role | Value | Origin |
| --- | --- | --- | --- |
| T1 | Canvas | `#F5F3EE` | Inherited target token |
| T2 | Raised surface | `#FFFFFF` | Inherited target token |
| T3 | Primary text | `#17201B` | Inherited target token |
| T4 | I'm okay | `#2F6F4E` | Inherited target token |
| T5 | Call me | `#A95F20` | Inherited target token |
| T6 | Thinking of you | `#3C5F8A` | Inherited target token |
| T7 | Muted/expired | `#6D6F6B` | Inherited target token |
| T8 | Error/destructive | `#B3261E` | Specified UI token; verify contrast |
| T9 | Subtle border | `#D7D6D1` | Specified UI token; verify contrast |
| T10 | Typography | Platform semantic styles | Inherited rule |
| T11 | Spacing base | 4 pt/dp | Inherited target token |
| T12 | Status-card radius | 16–20 pt/dp | Inherited target range |

All exact values are target specifications with source paths in `ui-design.json`; none is a claimed Locket measurement.

## 2. Component inventory

| ID | Component | Purpose | Key states |
| --- | --- | --- | --- |
| C1 | App navigation bar | Destination/context navigation | Root, detail, focused task, large text |
| C2 | Destination navigation | Home/Circle/History/Settings switching | Default, selected, badge, large text |
| C3 | Status choice row | Select labeled status | Default, pressed, selected, disabled |
| C4 | Family status card | Summarize person/status/freshness | Current, stale, expired, blocked, loading |
| C5 | Freshness label | State current/pending/stale/expired truth | Static, updating |
| C6 | Recipient delivery row | Show per-recipient result | Queued through acknowledged/failed |
| C7 | Invitation card | Explain invitation identity/consent | Pending, accepted, expired, invalid |
| C8 | Circle member row | Summarize membership/access | Active, muted, blocked, unavailable |
| C9 | State notice | Explain state and recovery | Info, loading, revalidating, offline, warning, failure, stale |
| C10 | Primary action | Dominant focused-task action | Default, pressed, disabled, loading |
| C11 | Consequence dialog | Confirm sensitive/destructive action | Ready, submitting, failed, pending |
| C12 | Purposeful empty state | Explain absence and next action | No members/history/current status |
| C13 | Surface setup row | Show actual notification/widget state | Enabled, denied, absent, pending, unsupported |
| C14 | History row | Present retained event as historical | Status, acknowledgement, withdrawn, expired |

## 3. Core component contracts

### C3 — Status choice row

- Anatomy: semantic icon, complete written label, short consequence, selection indicator.
- Entire row is interactive and meets platform target minimum.
- Selection is exposed to VoiceOver/TalkBack and survives grayscale.
- `Call me` uses the orange semantic role, not error red or alarm language.
- At large text, content grows vertically; label never truncates.

### C4/C5 — Family status and freshness

- Accessible summary order: person → status → updated time → expiry → acknowledgement.
- Current, stale, expired, superseded, and unavailable differ through label, icon, surface, and available actions.
- Optional context is absent from collapsed cards and system surfaces by default.
- A stale or expired `I'm okay` cannot retain the current green emphasis.

### C6 — Recipient delivery row

- Anatomy: identity, state icon, explicit state label, optional timestamp, recipient-specific retry.
- `Accepted by HomeSignal`, `Seen`, and `Acknowledged` are different variants.
- Aggregate copy may say `Delivered to 2 of 3` only when the list exposes the three results.
- Progress and result changes announce without repeatedly interrupting focus.

### C7/C8 — Invitation and membership

- Invitation identity, state, expiry, consent, and action form one coherent contract.
- Invalid links reveal no sensitive relationship content.
- Member rows expose active/muted/blocked/unavailable in text.
- No administrator badge, caretaker hierarchy, or remote-device control exists.

### C9 — State notice

- Names what happened, what remains safe, and the exact recovery action.
- Avoids generic `Something went wrong` copy.
- Inline/banner presentation preserves surrounding context; full-screen use requires absence of the screen's main object.
- Failure recovery remains visible after transient announcements end.
- Loading, background revalidation, and offline-cache variants name data ownership: unresolved, last-confirmed-and-updating, or cached-and-may-be-outdated. Loading never uses real-looking sensitive placeholder content.

### C11 — Destructive consequence dialog

- Title names the exact action and person/data.
- Body states future access, history/data scope, delay, other-party effect, and reversibility.
- Cancel remains visually and semantically distinct.
- Initial and returned focus follow platform conventions.

### C13 — System-surface setup row

- Shows actual—not assumed—OS state.
- Explains privacy and the canonical Home fallback.
- Re-detects permission/widget state after returning from system UI.
- iOS and Android share meaning but use different setup instructions and supported states.

## 4. Composition rules

- One focused screen has one C10 primary action.
- C9 accompanies C4/C6/C13 when state meaning needs recovery; it does not replace their state.
- C11 is invoked by a labeled destructive control, never by ambiguous icon-only menus.
- C12 replaces main content only for a true empty state, not loading or failure.
- C5 must accompany any C4 or widget content that could be mistaken for current.
- C2 unread badges represent unread items only; they never represent safety, urgency, or an unacknowledged welfare state.

Detailed anatomy, tokens, content rules, accessibility, and platform notes for all components are in `ui-design.json`.
