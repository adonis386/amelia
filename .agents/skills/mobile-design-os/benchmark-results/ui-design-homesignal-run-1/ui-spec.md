# HomeSignal UI Specification

> UX source: `benchmark-results/ux-architect-homesignal-run-1/ux-architecture.json` v0.1.0  
> Design DNA source: `benchmark-results/locket-run-1/design-dna.json` v0.1.0  
> Platform: iOS and Android  
> Date: 2026-08-05  
> Confidence: Medium

## 1. UI thesis and source contract

HomeSignal is a calm family-coordination interface. Status meaning and freshness lead; identity, one next action, and secondary context follow. The UI uses explicit labels, stable semantic icons, generous targets, warm neutral surfaces, and truthful recovery. It does not use photography as the payload, urgent social engagement, or Locket's camera-first black/yellow expression.

The UX architecture controls screen responsibility, state, consent, recovery, and acceptance. The Design DNA controls the visual thesis and specified target tokens. A visual choice may never remove a required state, hide partial delivery, weaken destructive consequences, or make a system surface the only path.

## 2. Foundations

- Canvas `#F5F3EE`, raised surface `#FFFFFF`, primary ink `#17201B`.
- `I'm okay` uses `#2F6F4E` plus check-circle and written label.
- `Call me` uses `#A95F20` plus phone and written label; it is not styled as an emergency error.
- `Thinking of you` uses `#3C5F8A` plus heart/message and written label.
- Expired/muted uses `#6D6F6B` plus changed copy, icon, and surface. Error/destructive warning uses the separately specified `#B3261E`.
- Platform semantic sans text styles scale without truncating status or consequence copy.
- A 4 pt/dp base supports 8/12/16/24/32 relationships. Status cards use a specified 16–20 pt/dp radius range.
- Borders and tonal separation precede shadows. Optional avatars are secondary; initials are the fallback.
- Motion communicates sending, acknowledgement, setup, and expiry continuity. Timing remains unspecified pending prototypes; Reduce Motion uses direct changes and accessible announcements.

These values are inherited from or deliberately specified for HomeSignal. None is presented as a measurement of Locket.

## 3. Screen specifications

| ID | Visual priority | Main components | Required states |
| --- | --- | --- | --- |
| S1 Start | Purpose → non-emergency boundary → start | App bar, status examples, notice, primary action | First use, accessibility pressure |
| S2 Invitation | Identity/state → consent → accept/share → recovery | Invitation card, state notice, primary action | Empty, pending, invalid/expired, unavailable |
| S3 Home | Current status → freshness → send → response | Status card, freshness, state notice, navigation | Empty, current, stale, expired, conflict, loading, revalidating, offline cache, accessibility, unavailable |
| S4 Composer | Label → recipients → expiry → confirm | Status choices, notice, primary action | Offline draft, accessibility, unavailable |
| S5 Delivery | Aggregate truth → recipient results → retry | Delivery rows, state notice, action | Offline, sending, partial failure, current, conflict, unavailable |
| S6 Status Detail | Meaning/freshness → acknowledge → call/reply | Expanded status, freshness, notice, actions | Current, stale, expired, restricted, conflict, unavailable |
| S7 Circle | Active members → pending invites → invite | Member rows, invitation cards, empty state | Empty, pending, invalid, restricted, loading, revalidating, offline cache, unavailable |
| S8 Member | Current access → visibility/mute → destructive controls | Member summary, notice, consequence dialog | Restricted, destructive pending, unavailable |
| S9 History | Historical grouping → records → retention | History rows, empty state, navigation | Empty, expired, deletion pending, loading, revalidating, offline cache, accessibility |
| S10 Settings | Surface state → privacy/data → accessibility/help | Setup rows, notice, navigation | Notification denied, widget absent/pending/unsupported, accessibility |
| S11 Surface Setup | Purpose/privacy → actual state → steps → test/fallback | Setup row, freshness, notice, action | Stale, expired, denied, absent, pending, unsupported, accessibility |
| S12 Data Controls | Retention → scoped action → consequence → result | Notice, destructive dialog, action | Destructive pending, unavailable |

### S1–S2: Entry and mutual consent

- S1 states “A simple family check-in — not an emergency service” before profile or invitation work.
- No permission prompt appears on S1.
- S2 combines identity, invitation state, expiry, consent consequence, and one primary action.
- Pending does not resemble active membership. Invalid or expired links expose no relationship-sensitive data and offer a new-link or safe-exit path.
- Large text stacks all content and actions; status examples retain icon and complete label.

### S3: Home

- Status cards always expose person, icon, written status, updated time, expiry, and response state in that order.
- `Updated 12 minutes ago` is different from `Status expired — open HomeSignal` through words, icon, color, and surface treatment.
- Stale surfaces retain the last timestamp but lose current emphasis. Expired status loses current actions and reassurance styling.
- Empty Home explains that no family member is connected and offers invitation; it is not an error.
- Home remains fully usable after notifications are denied or the widget is absent.
- Cold loading is not an empty state and contains no real-looking sensitive placeholder identities. Background revalidation keeps last-confirmed cards stable with `Updating`; slow/offline cache shows `Last confirmed <time>`, removes expired reassurance, and gates delivery-dependent actions.

### S4–S5: Compose and delivery

- Three full-row status choices use icon, label, consequence, and selected state.
- The confirmation presents exact status, recipient names, expiry, optional context visibility, and non-emergency boundary.
- An offline draft notice says what is stored. Keyboard or large text cannot cover the confirm action or recovery.
- Delivery Detail uses one row per recipient and distinct `Sending`, `Accepted by HomeSignal`, `Failed`, `Retrying`, `Seen`, and `Acknowledged` labels.
- Partial success says `Delivered to 2 of 3` and exposes the three rows. Retry affects failures only.

### S6: Status detail

- Every entry re-authorizes the relationship and re-resolves freshness before rendering sensitive content.
- Closing does not acknowledge. `Seen` is not `Acknowledged`.
- The dialer action says `Call Mei`, confirms the person, and re-resolves the status after return.
- Expired, deleted, blocked, superseded, or unavailable entries use specific notices and safe Home/Circle routes.

### S7–S8: Circle and relationship control

- Active members and pending invitations occupy separate labeled sections.
- Muted, blocked, and unavailable are written labels; dimming is not sufficient.
- Neither participant is styled or described as administrator.
- `Block Mei?` and similar actions state future sharing, history effect, deep-link effect, and reversibility. Cancel returns focus to the invoking action.
- Circle loading is not a no-members state. Revalidation preserves cached rows with `Updating`, while slow/offline cache disables invite/block/remove/leave until membership authorization is current.

### S9: History

- History rows always say they are historical or expired and use explicit dates when relative time is ambiguous.
- The retention period remains `TBD` until policy is decided.
- Empty history, loading/failure, expiry, and deletion pending are separate presentations.
- Swipe actions, if used, require an accessible visible/menu alternative.
- Initial loading contains neutral structure without real event text; revalidation preserves cached historical rows; offline cache remains read-only and labels its last-confirmed time.

### S10–S11: Settings and optional surfaces

- Setup rows show actual `Off`, `Denied`, `System muted`, `Not set up`, `Refresh pending`, or `Unsupported` state.
- Opening OS Settings or a widget gallery is not success; returning re-detects the actual state.
- Surface setup begins with purpose, privacy, and Home fallback. Skip remains available.
- Widget preview contains sender, semantic status, update time, and expiry. Optional context is hidden by default.
- iOS receives WidgetKit-specific steps. Android receives launcher sizing, refresh, and battery-behavior guidance.

### S12: Privacy and data

- Delete record, clear history, leave relationship, and delete account are distinct actions.
- Confirmation names exact data, other-participant effect, delay, and reversibility.
- Pending deletion is server-authoritative and resumes after interruption.
- Error/destructive meaning is not communicated by red alone.

## 4. State composition rules

- Current: full semantic label, icon, update time, expiry, and valid response.
- Sending: stable recipient list plus progress; no delivered claim.
- Partial failure: successful rows remain stable; failed rows gain explicit error/retry.
- Stale: prior data may remain with a stale label, old timestamp, and Home action; current emphasis is removed.
- Expired: replace positive styling with expired icon/copy and historical actions.
- Restricted: hide unauthorized content, explain only the safe relationship state, and route to Circle/Home.
- Initial loading: show neutral structure without sensitive example data and never substitute empty/current truth before authorization resolves.
- Background revalidation: retain last-confirmed content, label `Updating`, preserve focus/scroll, and announce only material changes.
- Slow/offline cache: label cached ownership and last-confirmed time, remove expired reassurance, gate server-dependent actions, and reconcile on reconnect.
- Destructive: present scope before action, preserve cancel, prevent duplicate submission, and expose pending result.
- Accessibility pressure: reflow and scroll; never truncate semantic status, recipient, expiry, or consequence.

## 5. Platform and accessibility

- iOS uses navigation stacks, native sheets/alerts, Dynamic Type, VoiceOver, Reduce Motion, safe areas, and at least 44 × 44 pt default targets.
- Android uses predictive Back, native dialogs, edge-to-edge insets, process restoration, scalable text, TalkBack, reduced animation, and at least 48 × 48 dp default targets.
- Both preserve the same meaning and recovery. They do not require identical tab, sheet, widget, settings, or notification presentation.
- Reading order follows visible hierarchy; inserted errors/progress announce once without stealing focus unnecessarily.
- Every icon has a written equivalent. Every motion transition has a direct-state equivalent.

## 6. Open questions

- Default status expiry.
- Technically provable delivery vocabulary.
- History retention period.
- Minimum OS versions and widget families.
- Privacy-minimized surface identity.
- Final contrast adjustments after device testing.

The complete per-screen state changes, content, interactions, and acceptance signals are authoritative in `ui-design.json`.
