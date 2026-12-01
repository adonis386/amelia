# Locket reference analysis → HomeSignal family check-in adaptation

> Run: Locket benchmark 1  
> Analysis date: 2026-08-05  
> Frozen iOS reference: Locket 2.58.0; public App Store page showed 2.58.1 during analysis  
> Android listing updated: 2026-08-04  
> Target: private family check-ins for adult children and older parents  
> Mode: Analyze and adapt

## 1. Executive summary

Locket's promoted mechanism combines a bounded relationship graph, a camera-first send action, and a Home Screen widget that turns incoming content into ambient presence. The store descriptions explicitly define the sequence: add the widget, receive a friend's photo on the widget, tap into the widget, take a photo, and send it back [E8, E16, E17]. Marketing screenshots reinforce the same loop on iOS and Android and add chat, history, reactions, friend management, and photo collection [E1–E7, E9–E15].

The transferable principle is **place a small, relationship-relevant signal on a surface people naturally revisit, then make acknowledgement one step away**. The camera-first expression is unsuitable for the target. A family check-in needs explicit meaning, expiry, consent, accessible controls, and recovery when a widget or notification is unavailable. The target concept, provisionally named **HomeSignal**, uses three labeled statuses—`I'm okay`, `Call me`, and `Thinking of you`—plus optional short context. It never treats a stale widget as proof of current safety.

Overall confidence is high for Locket's promoted core loop and visual positioning, medium for the bounded friend model and history/reaction extensions, and low for permission timing, send failure, moderation, deletion, widget refresh behavior, and accessibility because these states are not fully documented by the evidence.

## 2. Evidence inventory and coverage gaps

| IDs | Source | Direct support | Limitation |
| --- | --- | --- | --- |
| E1–E7 | iPhone App Store screenshots | Widget, send, Rollcall, chat, receive, camera, history | Marketing compositions; incomplete state coverage |
| E8 | Apple Search API metadata | Frozen version, 20-friend cap, widget loop, reactions, history, recap | Promotional description |
| E9–E15 | Google Play screenshots | Android widget, send, chat, receive, camera, friend list, history | Marketing compositions; no permission/error states |
| E16 | Current App Store listing | Current iOS description, privacy declaration, current version page | Store page changed after frozen API response |
| E17 | Current Google Play listing | Android description, data-safety declaration, updated date | Platform parity is not established by shared copy |

Coverage status:

- Entry and first run: not evidenced.
- Activation moment: documented at product level; setup screens not evidenced.
- Primary send/receive loop: strongly evidenced.
- Bounded relationship model: documented as a 20-friend cap and visible in friend-management screenshots [E8, E14, E16].
- Camera and widget: strongly evidenced.
- Contacts and notifications: collection/use is suggested by store disclosures and feature behavior; request timing is not evidenced [E16, E17].
- Empty, loading, offline, send failure, stale widget, block/report, delete, and account recovery: not evidenced.
- Android/iOS feature parity: not established. Similar store positioning and screenshots do not prove equal capabilities.
- Dynamic Type, TalkBack, VoiceOver, reduced motion, and high contrast: not evidenced; the App Store page states no accessibility features have been declared [E16].

## 3. Product mechanics

### Observations

- Locket positions a live friend photo directly on the Home Screen [E1, E5, E9, E12].
- Both store descriptions specify adding a widget, receiving a photo, tapping the widget to open the camera, and sending a reply photo [E8, E16, E17].
- The supplied interface makes the camera a dominant action, with recipient count and history close to capture [E6, E13].
- Chat, messages, reactions, and history extend an individual photo into a relationship thread [E4, E7, E11, E15].
- The product limits the network to 20 friends and promotes the absence of public follower and reaction counts [E8, E16, E17].
- Android marketing explicitly includes friend discovery/removal controls and an eight-friend state [E14].
- Rollcall and history turn ephemeral exchanges into a recurring collection [E3, E7, E15].

### Inferences

- **Core value:** create ambient closeness with a small circle by putting current personal moments on a surface outside the feed. Confidence: high from E1, E5, E8, E12, and E16.
- **Job to be done:** when close people are apart, reduce the effort of checking in and make ordinary presence visible without composing a full message or public post. Confidence: medium-high.
- **Activation moment:** the first accepted connection sends a photo that appears on the recipient's configured Home Screen widget. Confidence: high for intended outcome, low for setup steps.
- **Dominant loop:** relationship loop supported by creation and collection loops. Confidence: high.
- **Return loop:** passive receipt on Home Screen prompts capture/reply; history, chat, reactions, and periodic Rollcall add reasons to revisit. Confidence: high for promoted features, unknown for relative importance.
- **Social model:** deliberately bounded and nonpublic, but not inherently low-risk; private image exchange still requires consent, blocking, reporting, retention, and abuse handling. Confidence: high for boundedness, low for unevidenced safety mechanisms.

### Reference core loop

```text
see a friend's new photo on the Home Screen
→ tap the widget
→ capture a photo
→ choose recipient(s) and send
→ photo appears on friends' Home Screens
→ recipient views, reacts, chats, or replies with another photo
→ history and Rollcall accumulate shared moments
```

### Ethical and trust risks

- Home Screen content can reveal private relationships or moments to anyone who sees an unlocked device [E1, E5, E9, E12].
- Photos, contact information, contact lists, identifiers, location categories, and user content appear in App Store privacy disclosures; Google Play also declares multiple collected data categories [E16, E17]. These are developer declarations, not independently verified practices.
- A limited friend count reduces public-scale exposure but does not solve unwanted content, coercion, account compromise, or intimate-image risk.
- “Instant” widget language can create a false freshness expectation because system widget refresh and network delivery can be delayed; the screenshots do not document a stale or failed state.
- Private reactions without public counts may lower comparison pressure, but this is a design inference, not proof of user well-being [E8, E16, E17].

## 4. UX and platform patterns

### Observed patterns

- The widget is not a secondary accessory; it is both the product's ambient display and an entry point to capture [E1, E2, E5, E6, E9, E10, E12, E13].
- Locket keeps capture visually dominant with a large shutter control and minimal surrounding actions [E6, E13].
- History and conversation preserve context after the Home Screen moment passes [E4, E7, E11, E15].
- Both platforms share a dark, photo-dominant marketing expression, but screenshot similarity does not prove identical navigation, permissions, widget families, update cadence, or feature availability.

### Required target permission strategy

- **Contacts:** do not require full contact access. Offer invite link, QR/code, and manual phone/email entry first; ask for contacts only after explaining matching behavior.
- **Notifications:** request after the first family connection or after a user explicitly enables alerts. Provide in-app inbox and unread state after denial.
- **Widget:** treat setup as a guided activation step but not a gate. Verify configuration inside the app and provide platform-specific instructions.
- **Calls:** launch the system dialer after confirmation; do not request call-log or phone-state access for the core experience.
- **Sensitive status:** keep the status label visible only to the chosen circle; make optional context hidden from widgets by default.

### Freshness contract

Every HomeSignal surface must show sender, semantic status, and `updated <time>`. Define status expiry. A widget older than its expiry must show `Status expired — open app to refresh`, not the last positive state as if it were current. Urgent needs must use notifications or calls and must never depend solely on widget refresh.

### Platform differences

- **iOS:** use WidgetKit families and deep links into the check-in composer or detail view; follow iOS notification prompts, Dynamic Type, VoiceOver, and 44 × 44 pt default targets. Widget controls and refresh behavior must be tested against supported OS versions.
- **Android:** use app widgets with explicit update and stale states, edge-to-edge insets in the app, predictive back, scalable text, TalkBack, and 48 × 48 dp targets. Account for launcher and manufacturer differences.
- Do not promise equal widget dimensions, interactive controls, update timing, or setup steps across platforms.

## 5. Visual Design DNA

### Observations

- Locket marketing uses near-black backgrounds, warm yellow brand accents, large bold white headlines, gray device silhouettes, and full-bleed personal photography [E1–E15].
- The camera view gives photography most of the screen and centers a large circular shutter control [E6, E13].
- Conversation views retain dark backgrounds while images remain the largest content object [E4, E11].
- Widget previews use yellow outlines and photo tiles to make the Home Screen placement unmistakable [E1, E2, E5, E9, E10, E12].

### Inferences

- High contrast and sparse framing communicate immediacy and keep personal photos emotionally dominant. Confidence: high.
- Yellow acts as brand and action emphasis, but exact runtime tokens cannot be reliably extracted from the compressed marketing images. Confidence: medium.
- The tilted-device marketing composition adds energy but should not be confused with in-app layout. Confidence: high.
- Motion, widget refresh transitions, haptics, camera performance, and reaction animation timing are unknown from static evidence.

## 6. Transfer, transform, and reject

| Class | Source principle | Target decision | Rationale | Difference from Locket |
| --- | --- | --- | --- | --- |
| Transfer | Put relationship content on a naturally revisited surface [E1, E5, E9, E12] | Show latest family status on an optional widget | Enables ambient reassurance | Semantic status, not photo |
| Transfer | Keep reply one step from the widget [E6, E13] | Deep-link widget tap to acknowledge, call, or send a status | Reduces dexterity and navigation cost | No camera-first reply |
| Transfer | Use a bounded relationship graph [E8, E14, E16] | Require mutual family-circle consent and per-person visibility | Limits accidental audience growth | No best-friend/follower framing |
| Transform | History accumulates shared moments [E7, E15] | Keep a short audit trail of statuses and acknowledgements with retention controls | Supports accountability and context | Not a photo memory archive |
| Transform | Reactions provide lightweight acknowledgement [E4, E11] | Use explicit `Seen`, `Calling`, and `Thinking of you too` responses | Clear meaning for older adults | No emoji rain or ambiguous reactions |
| Transform | Widget is part of activation [E1, E8, E16] | Complete connection and first test status, then guide platform-specific widget setup | Preserves value when setup is skipped | Widget optional, not a hard gate |
| Reject | Camera-first creation [E6, E13] | Use three large labeled status choices | Improves clarity, privacy, and dexterity | No photos required |
| Reject | Photo-dominant dark/yellow trade dress [E1–E15] | Use calm high-legibility semantic status cards and original palette | Avoids cloning and improves accessibility | No yellow photo frame or tilted devices |
| Reject | “Instant” without visible freshness [E8, E16, E17] | Always show timestamp, expiry, pending, stale, and failed states | Prevents false reassurance | Never equate widget display with live safety |
| Reject | Public or decorative engagement extensions unrelated to family care | Keep v0.1 free of artist content, streaks, public discovery, and photo Rollcall | Preserve trust and focus | No social entertainment layer |

## 7. Target-product recommendation: HomeSignal

### Product thesis

**HomeSignal lets family members share a small, explicit status with a mutually chosen circle and makes that status visible without requiring a conversation.** It is a reassurance and coordination tool, not an emergency-monitoring service.

### Target core loop

```text
choose a labeled status
→ confirm recipients and expiry
→ send with visible delivery state
→ recipient sees it in app, notification, or optional widget
→ recipient acknowledges, calls, or sends a status back
→ status expires and history remains according to retention settings
```

### Activation

1. Create a minimal profile.
2. Invite or accept one family member without requiring full contacts access.
3. Explain the three statuses and privacy rules.
4. Send a test `I'm okay` status and receive an acknowledgement.
5. Offer platform-specific widget setup and confirm that it displays the test status.

The first mutual status is product activation. Correct widget display is surface activation. The product remains usable if widget setup is skipped.

### Information architecture

- **Home:** latest family statuses, freshness, and large `Send check-in` action.
- **Circle:** members, consent state, invitation, visibility, mute, block, and removal.
- **History:** recent status changes, acknowledgements, expiry, and retention controls.
- **Settings:** notifications, widget help, privacy, data export/deletion, accessibility, and emergency disclaimer.

### Required states

- No family members; invitation pending, accepted, expired, or declined.
- Contacts not requested, limited, allowed, or denied.
- Notifications not requested, allowed, denied, or system-muted.
- Widget absent, configured, refresh pending, stale, expired, or platform-unsupported.
- Status draft, sending, delivered, partially delivered, failed, retrying, withdrawn, or expired.
- Recipient muted, blocked, removed, offline, or account unavailable.
- Conflicting newer status from another device.
- Large text, screen reader, reduced motion, low connectivity, and one-handed use.

### Safety boundary

Display: “HomeSignal is not an emergency service. Call local emergency services when immediate help is needed.” A `Call me` status must offer a direct call action but cannot imply guaranteed delivery. Do not add `Emergency` until delivery, escalation, monitoring, and legal requirements are separately designed.

### Acceptance signals

- A person can send a status in two taps after opening Home.
- Every status shows sender, label, update time, expiry, and delivery state.
- Widget absence or staleness never blocks in-app access or preserves an expired `I'm okay` state.
- Full contacts permission is never required for invitation.
- Status text and icons remain understandable without color.
- Core tasks work with large text and one hand.
- iOS and Android specifications state platform-specific widget and permission behavior.

## 8. Confidence and unanswered questions

Overall confidence: **high for the promoted Locket loop, medium for relationship and history extensions, and low for unevidenced runtime safety and recovery states.**

Unanswered questions:

- What exact onboarding and permission sequence appears in current Locket versions?
- How are widget delays, failed sends, offline capture, and stale images communicated?
- What block, report, delete, and retention controls exist in current production builds?
- Which features differ between Locket iOS and Android beyond the supplied screenshots?
- For HomeSignal, what default expiry balances reassurance and stale-state risk: 4, 8, or 12 hours?
- Should optional context ever appear on widgets, or remain in-app only?
- Should history be local to each device, end-to-end encrypted, or server-backed with explicit retention?

