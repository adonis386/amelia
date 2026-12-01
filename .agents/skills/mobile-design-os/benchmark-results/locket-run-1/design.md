# HomeSignal Design DNA

> Analysis date: 2026-08-05  
> Reference: Locket 2.58.x store evidence  
> Platform: iOS and Android  
> Evidence coverage: strong for promoted widget/photo loop; weak for runtime failure, permission, safety, and accessibility states  
> Overall confidence: medium

## 1. Product design thesis

### Core value

HomeSignal gives mutually connected family members a low-effort way to share an explicit, time-bounded status. It creates ambient reassurance without pretending to be live monitoring or an emergency service.

### Core loop

```text
choose a labeled status
→ confirm recipients and expiry
→ send with visible delivery state
→ recipient sees it in app, notification, or optional widget
→ recipient acknowledges, calls, or sends a status back
→ the status expires and a retention-controlled history remains
```

### Design principles

1. **Meaning before expression** — every signal uses a label, icon, sender, update time, and expiry; color is secondary.
2. **Freshness is part of truth** — pending, stale, and expired surfaces must look different from a current delivered status.
3. **Ambient, never dependent** — the widget improves visibility but the in-app experience remains complete if it is absent or delayed.
4. **Consent at every relationship boundary** — joining a circle, sharing a status, showing optional context, muting, blocking, and leaving are explicit choices.
5. **Calm actionability** — acknowledgements and calls are one step away; decorative engagement does not compete with family coordination.

## 2. Evidence and confidence

| IDs | Screen/source | Platform/state | What it supports | Limitation |
| --- | --- | --- | --- | --- |
| E1–E7 | App Store screenshots | iOS marketing | Widget, capture, chat, history, Rollcall | No onboarding, failure, or accessibility states |
| E8 | Frozen Apple Search API metadata | iOS 2.58.0 | Description, version, 20-friend cap | Promotional copy, not runtime verification |
| E9–E15 | Google Play screenshots | Android marketing | Widget, capture, friend list, chat, history | Visual parity does not prove feature parity |
| E16 | Current App Store listing | iOS 2.58.1 page | Current description and privacy declaration | Developer-declared information |
| E17 | Current Google Play listing | Android | Description, update date, data safety | Manufacturer and launcher differences remain unknown |

The transferable Locket principle is the placement of a small relationship signal on a naturally revisited device surface, with acknowledgement one step away [E1, E5, E9, E12]. HomeSignal does not transfer Locket's camera-first expression, photo-centered privacy model, reaction style, or black/yellow trade dress.

## 3. UX architecture

### Navigation model

- **Home:** current statuses, freshness, delivery state, and the dominant `Send check-in` action.
- **Circle:** members, invitation/consent state, visibility, mute, block, removal, and leave controls.
- **History:** recent statuses, acknowledgements, expiry, and retention controls.
- **Settings:** notification preferences, widget help, privacy, export/deletion, accessibility, and emergency disclaimer.
- Status composition and member management open as focused sheets or full-screen tasks. Preserve drafts and return users to their previous context after system settings.

### Primary actions

| Context | Action | Feedback | Recovery |
| --- | --- | --- | --- |
| Home | Choose `I'm okay`, `Call me`, or `Thinking of you` | Show recipients, expiry, and send confirmation | Edit or cancel before send |
| Sending | Confirm status | Per-recipient sending/delivered state | Retry failed recipients; keep successful deliveries |
| Incoming status | Acknowledge, call, or reply | Sender sees explicit acknowledgement state | Undo acknowledgement briefly; confirm before dialing |
| Empty circle | Invite with link, QR/code, phone, or email | Pending invitation card | Resend, copy link, cancel, or use another method |
| Widget | Tap current or stale status | Deep-link to status detail or Home | App remains usable when widget is absent |

### Permission strategy

- **Contacts:** optional. Offer link, QR/code, and manual phone/email invitation first. Explain matching before requesting contacts.
- **Notifications:** request after the first connection or when the user explicitly enables alerts. Denial leaves an in-app inbox and unread state.
- **Widget:** offer setup after the first mutual test status. Confirm configuration in app, but never make setup a product gate.
- **Calls:** hand off to the system dialer after confirmation. Do not request call logs or phone-state access for the core loop.
- **Sensitive context:** optional notes stay in-app by default and are shown only to selected recipients.

### Required states

- First use: minimal profile, invitation or acceptance, status explanation, mutual test, optional widget setup.
- Circle: no members; invite pending, accepted, expired, declined, canceled, blocked, removed, or account unavailable.
- Permissions: not asked, limited where supported, allowed, denied, or system-muted.
- Widget: absent, configured, refresh pending, current, stale, expired, and unsupported.
- Status: draft, sending, delivered, partially delivered, failed, retrying, withdrawn, superseded, and expired.
- Connectivity: offline with retained draft, reconnecting, and conflicting newer status from another device.
- Accessibility: large text, screen reader, reduced motion, high contrast, one hand, and increased touch accommodation.
- Destructive actions: remove member, leave circle, delete history, and delete account require explicit scope, confirmation, and outcome.

### Freshness contract

- Every surface shows sender, status label, `Updated <time>`, and expiry.
- `I'm okay` expires by policy; an expired widget changes to `Status expired — open HomeSignal` and never preserves reassurance styling.
- `Call me` uses notification and direct-call affordances but never promises guaranteed delivery.
- Delivery is shown per recipient. `Delivered to 2 of 3` must not collapse into a generic success state.
- Widget refresh latency is system-dependent. The product may show the last confirmed update, but cannot label it “live.”

## 4. Visual language

### Color

All values below are original target specifications, not samples from Locket.

| Role | Value | Origin | Confidence | Estimated | Usage |
| --- | --- | --- | --- | --- | --- |
| Warm canvas | `#F5F3EE` | Specified | High | No | App background |
| Raised surface | `#FFFFFF` | Specified | High | No | Cards and sheets |
| Primary ink | `#17201B` | Specified | High | No | Main text and icons |
| Okay | `#2F6F4E` | Specified | High | No | `I'm okay` icon and emphasis |
| Call | `#A95F20` | Specified | High | No | `Call me` icon and emphasis |
| Thinking | `#3C5F8A` | Specified | High | No | `Thinking of you` icon and emphasis |
| Muted/expired | `#6D6F6B` | Specified | High | No | Secondary and stale states |

Use semantic error red only for actual failures or destructive warnings. Never encode a status solely by hue; pair it with a stable icon and written label. Validate all text/background combinations during implementation.

### Typography

- Use the platform system sans and semantic text styles. Do not identify or imitate Locket's marketing font.
- Status labels are short, bold, and allowed to scale. Metadata remains readable and must not disappear at large text sizes.
- Avoid all-caps paragraphs, tightly tracked labels, or text embedded in images.
- Prefer one clear heading and one dominant action per focused screen.

### Spacing and layout

- Specify a 4 pt/dp base grid for the target; use 8, 12, 16, 24, and 32 for common relationships.
- iOS interactive targets are at least 44 × 44 pt; Android targets are at least 48 × 48 dp.
- Keep status choices vertically stackable and usable one-handed. At large text sizes, allow cards and bottom actions to grow or scroll instead of truncating labels.
- Respect safe areas, keyboard insets, and Android edge-to-edge system bars.

### Shape and elevation

- Use 16–20 pt/dp status-card radii, specified for HomeSignal rather than measured from Locket.
- Use borders and tonal surfaces before shadows. Reserve elevation for sheets, menus, and drag relationships.
- Current, pending, and expired states must differ through labels, icons, surface treatment, and accessibility descriptions.

### Imagery and iconography

- Do not use profile photography as the primary status payload. An optional avatar may identify the sender, with initials as fallback.
- Use platform-familiar symbols with text labels: check-circle for `I'm okay`, phone for `Call me`, and heart/message for `Thinking of you`.
- Do not reuse Locket's yellow photo frame, tilted-device marketing composition, camera shutter, or emoji-rain reaction language.

### Motion and feedback

- Animate only state continuity: sending → delivered, fresh → expired, and widget setup progress.
- Exact durations remain unspecified until prototyping. Reduced Motion uses direct state changes without loss of feedback.
- Pair important visual feedback with accessible announcements and, where appropriate, restrained haptics. Failure cannot be haptic-only.

## 5. Component rules

| Component | Anatomy | States | Usage rule |
| --- | --- | --- | --- |
| Status choice | Icon, label, short consequence | Default, pressed, selected, disabled | Large full-row target; never color-only |
| Family status card | Avatar/initials, sender, label, update time, expiry, acknowledgement | Current, pending, stale, expired, superseded | Freshness is always visible |
| Delivery panel | Recipient, delivery state, retry | Sending, delivered, failed, partial | Show per-person truth |
| Circle member row | Identity, consent, visibility, overflow menu | Active, pending, muted, blocked, unavailable | Destructive actions live behind an explicit menu and confirmation |
| Widget | Sender, label, relative time, expiry marker | Pending, current, stale, expired, unavailable | Optional context is hidden by default; tap opens detail/Home |
| Permission explainer | Benefit, requested scope, alternatives | Pre-prompt, denied, enabled | Show the fallback before the system prompt |
| Safety notice | Plain-language boundary, call action | Informational, urgent context | Never imply monitoring or emergency dispatch |

## 6. Platform expression

### iOS

Use WidgetKit families, deep links, system sheets, Dynamic Type, VoiceOver order, safe areas, and semantic notification actions. Default controls meet 44 × 44 pt. Test actual widget families and supported interaction on each minimum OS version; do not infer update cadence from Android.

### Android

Use app widgets with explicit current/stale/expired presentation, scalable text, TalkBack, predictive back, edge-to-edge insets, and 48 × 48 dp targets. Test launcher resizing, process restoration, battery restrictions, and manufacturer update behavior. Do not promise identical widget dimensions or controls across launchers.

## 7. Content voice

Use calm, literal, non-alarming language:

- `I'm okay until 8:00 PM`
- `Updated 12 minutes ago`
- `Status expired — open HomeSignal`
- `Delivered to 2 of 3`
- `We couldn't notify Mei. Her status will still appear when she opens HomeSignal.`
- `HomeSignal is not an emergency service. Call local emergency services when immediate help is needed.`

Avoid “live,” “instant,” “safe,” or “everyone got it” unless the system can prove the claim.

## 8. Accessibility, privacy, and trust

- Status meaning survives grayscale, large text, screen readers, and reduced motion.
- Full contacts access is never required. Explain purpose, scope, fallback, and revocation.
- Widget content is visible on a device surface; optional context is hidden there by default and users can choose a privacy-minimized widget.
- Mutual consent precedes status sharing. Provide mute, block, leave, export, delete, and retention controls.
- Never treat a lack of new status, widget delay, or notification receipt as evidence that a person is safe.
- Test the core loop with large text and one hand, then with VoiceOver and TalkBack before release.

## 9. Adaptation decisions

| Class | Source principle | Target decision | Rationale | Difference from source |
| --- | --- | --- | --- | --- |
| Transfer | Relationship content on a revisited surface [E1, E5, E9, E12] | Optional widget with latest family status | Ambient reassurance | Semantic status, not photo |
| Transfer | Reply one step from widget [E6, E13] | Acknowledge, call, or send a status | Reduces navigation and dexterity cost | No camera-first reply |
| Transfer | Bounded social graph [E8, E14, E16] | Mutual family-circle consent | Limits audience growth | No follower or best-friend framing |
| Transform | History preserves moments [E7, E15] | Short status/acknowledgement audit trail | Coordination and accountability | Retention-controlled, not a photo archive |
| Transform | Lightweight reactions [E4, E11] | `Seen`, `Calling`, or `Thinking of you too` | Explicit meaning | No emoji rain |
| Transform | Widget contributes to activation [E1, E8, E16] | First mutual status activates product; widget setup follows | Core value survives setup failure | Widget is optional |
| Reject | Camera-first creation [E6, E13] | Three large labeled statuses | Clarity, privacy, dexterity | No photo required |
| Reject | Dark/yellow photo trade dress [E1–E15] | Warm neutral surfaces and semantic cards | Accessibility and originality | No visual cloning |
| Reject | “Instant” without freshness [E8, E16, E17] | Timestamp, expiry, pending, stale, and failed states | Prevent false reassurance | Never equate widget with live safety |

## 10. Acceptance signals and open questions

Acceptance signals:

- A returning user can send a status in two taps after opening Home.
- Every status shows sender, label, update time, expiry, and delivery state.
- Widget absence or staleness never blocks in-app access or preserves an expired `I'm okay` state.
- Invitation works without contacts permission.
- Status icons and labels remain understandable without color.
- Core tasks work with large text and one hand.
- iOS and Android specifications state their distinct widget and permission behavior.

Open questions:

- Should default status expiry be 4, 8, or 12 hours?
- Should optional context ever appear on widgets?
- What history retention default balances coordination and privacy?
- Which acknowledgement states are useful without increasing obligation?
- What delivery semantics are technically provable on each platform?
