# HomeSignal Screen Map

## 1. Information architecture

HomeSignal uses four persistent destinations based on recurring goals:

```text
Home (S3)
├── Status Composer (S4)
├── Delivery Detail (S5)
└── Status Detail (S6)

Circle (S7)
├── Invitation Task (S2)
└── Member Detail (S8)

History (S9)
├── Status Detail (S6)
└── Privacy & Data Controls (S12)

Settings (S10)
├── Notification & Widget Setup (S11)
└── Privacy & Data Controls (S12)

First run / signed out
└── Start & Purpose (S1) → Invitation Task or Home
```

Status creation, invitation, setup, and destructive controls are focused tasks. System settings, widget gallery/launcher, share sheet, and dialer are explicit handoffs with defined return behavior.

## 2. Screen inventory

| ID | Screen | Single responsibility | Primary action | Main flows |
| --- | --- | --- | --- | --- |
| S1 | Start & Purpose | Explain product boundary and starting routes | Start/continue invite | F1 |
| S2 | Invitation Task | Create or resolve one invitation | Share or accept | F1 |
| S3 | Home | Show latest authorized family status and freshness | Send check-in | F1–F5 |
| S4 | Status Composer | Choose label, audience, and expiry | Confirm and send | F1, F2, F4 |
| S5 | Delivery Detail | Show truthful recipient-level result | Retry failed recipients | F2, F4 |
| S6 | Status Detail | Explain one status and available response | Acknowledge/respond | F3 |
| S7 | Circle | Show membership and invitations | Invite member | F1, F6 |
| S8 | Member Detail | Control one relationship | Change visibility/mute | F6 |
| S9 | History | Show retained historical context | Open record | F7 |
| S10 | Settings | Route system, privacy, data, accessibility controls | Open setting | F5, F7 |
| S11 | Surface Setup | Configure/recover notification or widget | Continue setup | F5 |
| S12 | Privacy & Data | Explain and execute scoped data actions | Review/confirm action | F7 |

## 3. Screen contracts

### S1 — Start & Purpose

- Answers: “What does this do, what does it not do, and how do I begin?”
- Must expose the non-emergency boundary before invitation.
- Does not request contacts, notifications, or widget setup.
- Exits to S2 or an already active S3.

### S2 — Invitation Task

- Handles create, sent, pending, opened, accepted, expired, declined, canceled, invalid, and reported invitation states.
- Shows inviter identity, relationship consequence, expiry, and consent before acceptance.
- Link/code/manual paths work without contacts. Optional contacts stays inside this task.
- Invalid deep links reveal no private relationship data.

### S3 — Home

- Answers: “What is each selected family member's latest confirmed status, and is it current?”
- Each card exposes sender, label, update time, expiry, and acknowledgement/delivery meaning.
- Empty Circle leads to invitation; system-surface absence does not alter Home capability.
- The primary `Send check-in` action remains reachable with one hand and large text.
- On cold launch, S3 shows authorization/loading structure without real-looking family placeholders. During background revalidation it keeps last-confirmed content stable with `Updating`; slow/offline cache shows `Last confirmed <time>` and removes current reassurance when freshness is exceeded.

### S4 — Status Composer

- Handles exactly one draft.
- Requires label, exact recipients, and expiry before confirmation.
- Optional context is explicitly recipient-scoped and excluded from system surfaces by default.
- Cancellation distinguishes keep draft from discard; interruption preserves safe draft.

### S5 — Delivery Detail

- Separates service acceptance, failed, retrying, seen, and acknowledged per recipient.
- Partial success cannot display a generic success message.
- Retry targets failed recipients only; reopening reconciles with service truth.
- Withdrawal explains which prior recipient views or records cannot be undone.

### S6 — Status Detail

- Re-authorizes and refreshes object state on every Home, notification, widget, history, or dialer return entry.
- Expired, blocked, deleted, superseded, and unavailable targets receive distinct meaning and a safe Home route.
- Closing does not acknowledge. Acknowledgement is explicit and reversible only within its defined window.
- Call confirms recipient before system handoff.

### S7/S8 — Circle and Member Detail

- Circle owns active, pending, muted, blocked, removed, left, and unavailable relationship presentation.
- Member Detail explains who will see what after visibility, mute, block, remove, or leave.
- Neither adult can configure the other participant's account, permissions, or device.
- Stale membership is refreshed before destructive confirmation.
- S7 distinguishes initial loading from an empty circle. Cached membership may remain readable during revalidation, but block/remove/invite actions wait for current authorization; offline cache is labeled explicitly.

### S9 — History

- Shows retained statuses and acknowledgements as historical, never current reassurance.
- Empty and retention-deleted states are distinct from loading/failure.
- Opens S6 for authorized records or S12 for retention/deletion.
- S9 distinguishes initial loading, background revalidation, and offline cached history. Cached records remain historical/read-only until authorization is current; deletion is unavailable while revalidation is unresolved.

### S10/S11 — Settings and Surface Setup

- Settings routes to purpose-specific controls rather than embedding OS state assumptions.
- S11 explains benefit, privacy, and fallback before system action.
- Returning from settings or launcher triggers re-detection.
- Widget supports absent, pending, current, stale, expired, and unsupported presentation.

### S12 — Privacy & Data Controls

- Separates delete record, clear retained history, relationship exit, and account deletion.
- Each action names scope, delay, other-participant effect, and reversibility.
- Server-authoritative pending deletion resumes after interruption.

## 4. State matrix

| ID | State | Meaning | Main action/recovery | Owners |
| --- | --- | --- | --- | --- |
| ST1 | First use/empty | No content; not a failure | Invite/accept | S1, S2, S3, S7, S9 |
| ST2 | Invite pending | Membership inactive | Copy/resend/cancel | S2, S7 |
| ST3 | Invite invalid/expired | No access created | New link or exit | S2, S7 |
| ST4 | Offline/interrupted | Draft or delivery truth incomplete | Reconcile then retry | S4, S5 |
| ST5 | Sending | No final result yet | Wait/leave safely | S5 |
| ST6 | Partial/failed | Recipient results differ | Retry failed only | S5 |
| ST7 | Current | Latest confirmed, not expired | Open/respond | S3, S5, S6 |
| ST8 | Stale surface | Surface freshness uncertain | Open Home | S3, S6, S11 |
| ST9 | Expired | Historical, not current safety | Send new/open history | S3, S6, S9, S11 |
| ST10 | Notification denied/muted | OS surface unreliable | In-app inbox/settings | S10, S11 |
| ST11 | Widget absent | Ambient surface unavailable | Set up, skip, Home | S10, S11 |
| ST12 | Widget refresh pending | Old surface may remain | Open Home | S10, S11 |
| ST13 | Widget unsupported | Device cannot provide it | Supported fallback | S10, S11 |
| ST14 | Relationship restricted | Visibility/actions reduced | Review or unmute | S6, S7, S8 |
| ST15 | Destructive/pending deletion | Scope needs confirmation | Confirm/cancel/resume | S8, S9, S12 |
| ST16 | Superseded/conflict | Newer status wins | Open newer | S3, S5, S6 |
| ST17 | Accessibility pressure | Same task must remain complete | Reflow, semantics, announcements | All core screens |
| ST18 | Account/service unavailable | No current claim possible | Retry/recover/Start | Relevant screens |
| ST19 | Initial loading/authorization | Empty/current truth is not resolved | Wait, retry, or recover identity | S3, S7, S9 |
| ST20 | Background revalidation | Visible content is last-confirmed and updating | Read safely or retry refresh | S3, S7, S9 |
| ST21 | Slow/offline cached data | Cached content may not be current | Retry, read labeled cache, draft where safe | S3, S7, S9 |

## 5. Traceability summary

| Requirement group | Flows | Screens | Key acceptance signal |
| --- | --- | --- | --- |
| Invitation and mutual consent (R1) | F1 | S1, S2, S7 | Activation completes without contacts |
| Status and delivery truth (R2–R3) | F1, F2, F4 | S3–S5 | Partial failure retries failed recipients only |
| Canonical fallback and response (R4–R6) | F1–F5 | S3, S5, S6, S10, S11 | Widget/notification denial never blocks core tasks |
| Relationship/data control (R7–R8, R12) | F6, F7 | S7–S12 | Scope and resulting access are observable |
| Accessibility and safety boundary (R9–R10) | All critical flows | All core screens | No visual-only meaning or implied safety |
| Cross-platform behavior (R11) | F5 plus system returns | S10, S11 and platform notes | Distinct setup/back/refresh/target specifications |

The authoritative JSON contains one full traceability record for every must requirement.

## 6. Complexity and orphan check

- Orphan screens: none.
- Dead ends: none; destructive account deletion intentionally exits to Start/signed-out state.
- Duplicate responsibilities: none identified. S10 routes settings; S11 performs surface setup; S12 performs data actions.
- Unresolved modal stacks: none. Focused tasks return to their logical source or canonical Home.
- Screens created from mere states: none; stale, expired, partial failure, and permission denial remain states inside their owning responsibilities.
