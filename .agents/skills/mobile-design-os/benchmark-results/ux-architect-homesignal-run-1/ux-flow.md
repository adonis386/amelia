# HomeSignal UX Flows

> Source brief: `benchmark-results/product-brief-homesignal-run-1/product-brief.json` v0.1.0  
> Platform: iOS and Android  
> Date: 2026-08-05  
> Confidence: Medium

## 1. Architecture summary

HomeSignal uses one equal **Circle participant** role; neither generation administers the other. Product activation is the first mutual in-app status and acknowledgement. Home is the canonical truth, while notifications and widgets are optional entrances whose permission, freshness, privacy, and failure states are independently resolved.

The architecture has four recurring destinations—Home, Circle, History, and Settings—and focused tasks for invitation, status composition, system-surface setup, and destructive data controls. No system permission is requested before contextual value, and no surface display counts as proof of safety, delivery, viewing, or acknowledgement.

## 2. Requirement ledger and assumptions

| ID | Priority | Kind | Requirement |
| --- | --- | --- | --- |
| R1 | Must | Trust | Mutual invitation works without mandatory contacts |
| R2 | Must | Functional | Three labeled statuses include recipients and expiry |
| R3 | Must | Recovery | Per-recipient delivery truth and recovery remain distinct |
| R4 | Must | Functional | Home/inbox remain canonical after surface denial |
| R5 | Must | Functional | Explicit acknowledge, call, and status-back actions |
| R6 | Must | Platform | Optional surfaces cover pending/current/stale/expired/unsupported |
| R7 | Must | Trust | Both participants control mute, block, remove, and leave |
| R8 | Must | Trust | Retention-controlled history and deletion |
| R9 | Must | Accessibility | Text scaling, screen readers, non-color meaning, reduced motion, one hand |
| R10 | Must | Constraint | No emergency, monitoring, tracking, guaranteed delivery, or safety claim |
| R11 | Must | Platform | Outcome parity without identical iOS/Android behavior |
| R12 | Must | Trust | Minimize sensitive content on system surfaces |

Assumptions requiring validation:

- One mutual participant role is sufficient; there is no family administrator.
- Link/code invitation can bind to an authenticated identity safely.
- The service can distinguish accepted-by-service, seen, and acknowledged.
- Default expiry remains undecided; architecture supports a later validated choice.

## 3. Actors and objects

| ID | Actor | Goal | Authority boundary |
| --- | --- | --- | --- |
| A1 | Circle participant | Share and understand recent family status | Controls own participation and data; cannot configure another adult |
| A2 | Operating system | Broker permissions and system surfaces | May delay or suppress surfaces; cannot prove product delivery |
| A3 | HomeSignal service | Maintain consent and status truth | Reports confirmed events only; cannot infer safety |

Key lifecycles:

```text
Invitation: draft → sent → opened → accepted
                     ↘ expired / declined / canceled / invalid

Membership: active → muted / blocked / removed / left / unavailable

Status: draft → sending → current → superseded / withdrawn / expired
                   ↘ partially delivered / failed

Recipient delivery: queued → sending → accepted by service → seen → acknowledged
                                  ↘ failed → retrying

Widget: absent → setup started → configured → refresh pending → current
                                                        ↘ stale / expired

History: retained → scheduled for deletion → deleted
```

Status, recipient delivery, and acknowledgement are separate objects. This prevents “sent,” “delivered,” “seen,” and “acknowledged” from collapsing into one misleading success state.

## 4. Prioritized scenarios

| ID | Priority | Trigger | Observable outcome |
| --- | --- | --- | --- |
| SC1 | Critical | Empty account or invitation deep link | First mutual in-app status and acknowledgement |
| SC2 | Critical | Returning participant wants to check in | Per-recipient delivery truth |
| SC3 | Critical | Current status or deep link is opened | Freshness understood; explicit response or safe exit |
| SC4 | Critical | Connectivity fails before/during send | Draft survives; failed recipients retry without duplication |
| SC5 | Important | User opts into a system surface | Surface works or fallback remains clear |
| SC6 | Critical | User changes a relationship | Visibility/access consequence is confirmed and enforced |
| SC7 | Important | User reviews retention/data | Exact deletion scope and outcome are visible |

## 5. Critical task flows

### F1 — Invitation and mutual activation

```mermaid
flowchart TD
  A["Start or invitation deep link"] --> B{"Invite or accept?"}
  B -->|Invite| C["Share link or code"]
  B -->|Accept| D{"Identity, consent, link valid?"}
  D -->|No| E["Explain invalid or expired; request new link or exit"]
  D -->|Yes| F["Membership active"]
  C --> G["Invitation pending; Home remains usable"]
  F --> H["Send labeled test status with expiry"]
  H --> I["Recipient opens in app and acknowledges"]
  I --> J["Product activation complete"]
```

- Widget setup is deliberately absent from activation.
- Pending/expired/declined/canceled invitations never create relationship access.
- Interruption preserves invitation truth and status draft; reopening resolves server state.

### Canonical destination loading and revalidation

- Home, Circle, and History never substitute initial loading with an empty state.
- Cold entry without an authorized cache shows structure-level progress and no real-looking sensitive placeholder data.
- Background revalidation retains last-confirmed content with `Updating` and its last-confirmed time instead of flashing empty.
- Slow/offline cache is labeled explicitly, removes current reassurance after freshness expiry, and disables server-dependent destructive or delivery actions.
- Reconnect reconciles to newer, removed, expired, unchanged, or unavailable truth before restoring those actions.

### F2/F4 — Routine send and delivery recovery

```mermaid
flowchart TD
  A["Home: Send check-in"] --> B["Choose label, recipients, expiry"]
  B --> C{"Confirm audience and meaning?"}
  C -->|Cancel| D["Keep or discard draft explicitly"]
  C -->|Send| E["Persist status and per-recipient deliveries"]
  E --> F{"All, some, or none accepted?"}
  F -->|All| G["Show current status and recipient results"]
  F -->|Some| H["Show partial result; retry failed only"]
  F -->|None| I["Retain truth; retry or edit"]
  H --> G
  I --> E
```

- A confirmed send receives an idempotency identity before retries.
- Offline before confirmation retains a local draft.
- Offline after confirmation resumes Delivery Detail and reconciles with the service.
- Successful recipients are never duplicated when failed recipients retry.

### F3 — Receive, resolve freshness, and respond

```mermaid
flowchart TD
  A["Home, notification, or widget entry"] --> B{"Authorized object still exists?"}
  B -->|No| C["Explain expired, deleted, blocked, or unavailable"]
  C --> D["Return to canonical Home"]
  B -->|Yes| E["Show sender, label, updated time, expiry"]
  E --> F{"Current, stale, or expired?"}
  F -->|Stale or expired| G["Remove current reassurance meaning"]
  F -->|Current| H{"Acknowledge, call, reply, or close?"}
  H -->|Acknowledge| I["Send explicit acknowledgement"]
  H -->|Call| J["Confirm recipient; system dialer handoff"]
  H -->|Reply| K["Open status composer"]
  H -->|Close| D
```

Seen and acknowledged remain different. Closing the screen does not generate an acknowledgement. After returning from the dialer, the same status is re-resolved rather than assumed current.

### F5 — Optional surfaces

```mermaid
flowchart TD
  A["After first mutual check-in or Settings"] --> B["Explain purpose, privacy, and Home fallback"]
  B --> C{"Notification or widget?"}
  C -->|Notification| D["Contextual OS permission request"]
  C -->|Widget| E["Platform-specific setup"]
  D --> F{"Allowed?"}
  F -->|No| G["In-app inbox + settings recovery"]
  F -->|Yes| H["Confirm actual enabled state"]
  E --> I{"Configured and supported?"}
  I -->|No| J["Absent/unsupported guidance + Home"]
  I -->|Yes| K["Test refresh-pending/current/stale/expired"]
  G --> L["Return Home"]
  H --> L
  J --> L
  K --> L
```

On return from OS settings or launcher setup, HomeSignal re-detects state. It never assumes that opening system UI completed setup.

### F6/F7 — Relationship and deletion controls

- Mute is reversible and exposes an undo route.
- Block, remove, and leave explain future visibility, prior history, deep-link invalidation, and reversibility before confirmation.
- Record/history/account deletion names exact scope, other-participant visibility, processing delay, and irreversible consequences.
- Stale identity or membership is re-fetched before destructive confirmation.

## 6. Permission and device-surface contracts

| Surface | Activation | Denial/failure | Freshness/privacy | Fallback |
| --- | --- | --- | --- | --- |
| Contacts | Explicit “Find in contacts” during invite | Link/code/manual invite | Explain matching scope | Same invitation task |
| Notifications | After connection or Settings opt-in | In-app unread state; settings recovery | OS display ≠ seen; privacy-minimized preview | Home |
| Widget | After first mutual check-in | Absent/unsupported instructions | Sender, label, time, expiry; context hidden by default | Home |
| Dialer | Explicit call action and confirmation | Explain call cannot start | Show intended recipient before handoff | Return to status detail |

## 7. Platform behavior

- iOS uses navigation stacks, system sheets, WidgetKit-supported families, Dynamic Type, VoiceOver, Reduce Motion, and default targets of at least 44 × 44 pt.
- Android specifies predictive Back, process recreation, edge-to-edge insets, launcher-dependent widget resizing/update behavior, TalkBack, scalable text, and default targets of at least 48 × 48 dp.
- Both platforms preserve the same status meaning, privacy, recovery, and Home fallback. Widget dimensions, controls, setup, refresh, and navigation presentation may differ.

## 8. Open questions

- Which delivery states are technically provable?
- What expiry default passes comprehension testing?
- What identity proof is needed before invitation acceptance?
- What remains visible after block, removal, or account deletion?
- Do both widgets ship in v0.1?
- Can any optional context safely appear on minimized system surfaces?
