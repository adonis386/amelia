# HomeSignal Product Brief

> Mode: Create  
> Platform: iOS and Android  
> Date: 2026-08-05  
> Confidence: Medium

## 1. Summary

HomeSignal is a private family check-in product for mutually connected adult family members who live apart. It lets a person share one explicit, expiring status—`I'm okay`, `Call me`, or `Thinking of you`—and lets recipients acknowledge or call without requiring a conversation. The core product works in app; notifications and widgets improve visibility but cannot prove delivery, freshness, or safety. HomeSignal is not an emergency, location-tracking, or passive-monitoring service.

## 2. Source ledger and assumptions

| ID | Kind | Input | Limitation |
| --- | --- | --- | --- |
| S1 | User-stated | Locket benchmark target brief | Defines audience, statuses, platform, consent, legibility, and non-copying constraints; does not establish market demand |
| S2 | Prior analysis | `benchmark-results/locket-run-1/analysis-report.md` | Evidence-based product/design transfer; not user research for HomeSignal |

Assumptions used to proceed:

- Family members can accept mutual invitations without an administrator role; validate through interviews and concept testing.
- Most routine check-ins tolerate bounded delay, but `Call me` needs clearer notification and call fallback; validate acceptable latency and wording.
- A short status history is useful for context; validate desired retention and privacy before implementation.
- Phone/email invitation can support v0.1 without requiring the full address book; validate delivery and identity risks technically.

## 3. Problem, audience, and jobs

### Problem

Adult family members living apart may want routine reassurance without starting a call or composing a message. Existing alternatives can be high effort, ambiguous, easy to miss, or feel like surveillance. The consequence is unnecessary uncertainty, repeated checking, or pressure to remain constantly available. This framing is a product hypothesis, not a proven market fact.

### Primary audience

Mutually consenting adult family members who live apart, use a smartphone, and want a low-effort routine check-in. The design must support different levels of dexterity, vision, technology confidence, and notification reliability without assigning control to one generation.

### Jobs and outcomes

- Functional: send or understand a recent, explicit family status with minimal composition.
- Emotional: reduce ambiguity while avoiding alarm, obligation, or surveillance.
- Social: communicate care and availability while preserving each person's autonomy.

## 4. Value proposition and principles

For adult family members living apart who want lightweight routine reassurance, HomeSignal helps them share and acknowledge an explicit recent status through a mutually consented circle, unlike repeated calls or ambiguous messages, while never presenting a device surface as proof of safety.

1. **Mutual, not managed** — every person controls membership, recipients, visibility, mute, block, and exit.
2. **Freshness is meaning** — sender, label, update time, expiry, and delivery state travel together.
3. **Core value survives system denial** — contacts, notifications, and widgets are optional enhancements with in-app fallbacks.
4. **Explicit beats expressive** — labeled statuses and acknowledgements replace photos, emoji, and color-only meaning.
5. **No emergency theater** — copy and behavior never imply monitoring, guaranteed delivery, or dispatch.

## 5. Product mechanism and scope

### Activation

Two invited family members complete a first mutual test: one sends a labeled status and the other sees and acknowledges it in app. Widget setup is a later surface-activation step.

### Core loop

```text
open from routine or family prompt
→ choose status, recipients, and expiry
→ send with per-recipient delivery state
→ recipient sees in app or an optional system surface
→ acknowledge, call, or send a status back
→ status expires and recent history preserves bounded context
```

### MVP capabilities

- Minimal profile and mutual invitation through link/code or manual phone/email entry.
- Three labeled statuses with recipient selection and explicit expiry.
- Per-recipient sending, delivered, partial, failed, withdrawn, superseded, and expired states.
- Home status list and in-app inbox as the canonical fallback.
- Explicit acknowledgements and system-dialer handoff.
- Optional notifications and platform-specific widget setup with current/stale/expired states.
- Circle controls: visibility, mute, block, remove, leave, and unavailable account.
- Short retention-controlled history plus account/data deletion path.
- Large text, screen-reader semantics, non-color meaning, reduced motion, and adequate touch targets.

### Non-goals

- Emergency response, fall detection, health monitoring, or guaranteed welfare checks.
- Passive location, activity, sensor, or background surveillance.
- Public feed, followers, discovery, streaks, reactions, photos, or entertainment recap.
- Mandatory contacts access, notification permission, or widget installation.
- Identical widget UI or refresh behavior across iOS and Android.

### Later ideas

- User-defined status labels after semantic and abuse testing.
- Care-team roles only if mutual autonomy and regulatory implications are resolved.
- Encrypted export or extended history after retention research.

## 6. Constraints and trust boundaries

- Status data is relationship-sensitive; minimize collection, disclose retention, and support revocation and deletion.
- Optional context remains off widgets by default because system surfaces can be casually visible.
- A stale or expired positive status cannot retain current reassurance styling.
- Contacts are optional; explain matching scope before any system prompt.
- Notification denial and widget absence preserve the entire in-app loop.
- `Call me` offers a dialer action but cannot claim the recipient was notified.
- iOS and Android need distinct widget, permission, back-navigation, target-size, and system-settings specifications.
- The product must scale text, expose complete screen-reader labels, avoid color-only state, and support one-handed completion.

## 7. Risks, hypotheses, and validation

| Risk or hypothesis | Why it matters | Earliest validation | Decision informed |
| --- | --- | --- | --- |
| Labeled check-ins reduce routine effort without feeling clinical | Core value may not beat messaging | Paired concept interviews and a clickable task test | Continue, reposition, or stop |
| Expiry is understood as freshness rather than pressure | Wrong framing can increase anxiety | Test 4/8/12-hour concepts and comprehension | Default expiry and copy |
| Mutual invitation feels safe and manageable | Identity errors create privacy harm | Prototype invite/accept/remove scenarios | Identity and consent model |
| Older and younger adults can complete the loop independently | A caretaker bias would undermine autonomy | Moderated large-text and screen-reader usability sessions | Navigation and assistance model |
| Widget improves recall without creating false safety | Misinterpretation is a core trust risk | Test current/stale/expired widgets without explanation | Widget launch scope and copy |
| Delivery states are technically and mentally understandable | Ambiguous delivery can create false reassurance | Technical spike plus comprehension test | Delivery vocabulary and platform scope |

## 8. Success signals and guardrails

User outcomes:

- Invited pairs can complete and correctly explain the first mutual check-in.
- Recipients can identify sender, status, update time, expiry, and delivery meaning.
- Users can recover after denied permissions, failed delivery, or a stale widget.
- Each participant can mute, block, leave, and delete without assistance.

Product signals, with targets TBD pending baseline research:

- Invitation-to-first-mutual-check-in completion.
- Median steps/time for a returning user to send a status.
- Acknowledgement or call completion from an incoming status.
- Widget setup success among users who opt in, separated by platform.
- Send failure recovery and permission-denial fallback completion.

Guardrails:

- Users who misinterpret stale/expired status as current safety.
- Unwanted invitations, mistaken identity, block/report rate, and removal difficulty.
- Contacts or notification prompts shown before contextual explanation.
- Accessibility task failure by text size, input method, or assistive technology.
- Reports of coercive checking, alarm, or implied emergency coverage.

## 9. UX handoff

- Primary scenarios: invite/accept; first mutual test; send status; receive and acknowledge; call; set up widget; recover from denial/failure; manage circle; leave/delete.
- Objects: person, circle membership, invitation, status, recipient delivery, acknowledgement, widget configuration, notification preference, history record.
- Required states: first-use, empty circle, invite lifecycle, permission lifecycle, status lifecycle, device-surface lifecycle, offline/conflict, blocked/unavailable contact, destructive confirmations.
- Device integrations: optional contacts, notifications, iOS/Android widgets, system dialer, deep links.
- Platform differences: distinct setup, widget families/sizing/update behavior, navigation/back behavior, settings recovery, and 44 pt versus 48 dp default targets.
- Acceptance signals: first mutual status is possible without contacts/widget; returning send takes two taps after Home; every surface exposes freshness; partial failure is truthful; expired status cannot look current.
- Blocking questions: default expiry; identity verification strength; history retention; exact deliverability proof; whether context ever appears on widgets.

## 10. Open decisions

- Choose a default expiry only after comprehension testing.
- Define account identity and recovery before detailed onboarding flows.
- Confirm the technically provable delivery state per platform and backend.
- Decide retention and deletion implementation before history wireframes.
- Decide whether v0.1 ships widgets on both platforms or sequences them after in-app validation.
