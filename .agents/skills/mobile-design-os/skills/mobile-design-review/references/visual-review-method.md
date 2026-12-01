# Visual and implementation review method

## Inspect supplied views

For every screenshot/frame/runtime state record platform, device/viewport, theme, text size, locale, state, and capture limitation when known. Compare repeated components side by side.

Check:

- Visual priority matches the screen's user question.
- Primary, secondary, destructive, disabled, loading, and selected actions remain distinguishable.
- Long text, keyboard, safe areas, system bars, and content scroll do not hide essential controls.
- Empty, loading, partial, failure, stale, expired, permission, and destructive states preserve context and recovery.
- Icons, color, motion, image, or haptic feedback never carry essential meaning alone.
- The set does not fall into a predictable AI convergence cluster unless the brief explicitly justifies it.
- The screen uses one navigation model, keeps frequent actions thumb-reachable, and gives more priority/usable space to the current task than to slogans, display type, or atmospheric art.
- One interaction signature, restrained visual signature, material system, and motion grammar are visible or intentionally absent; decorative effects do not substitute for structure.
- The delight moment occurs at an earned product event and remains useful, private, repeatable, and optional.
- Introductory or ceremonial treatments collapse when they would become tiring at the hundredth use.

When a `visualExploration` contract exists, verify that native-mobile/platform references form at least 60% of the reference field, the chosen direction passes the mobile score gates, and no higher-weighted eligible candidate was ignored. Non-UI references may inform craft but must not determine the screen skeleton.

Run six mobile-product checks:

- **App likeness:** remove the device frame mentally; if the result reads as a campaign visual with controls attached, record a posterization finding.
- **Thumb reach:** verify that the frequent primary action is reachable and gestures have visible alternatives.
- **Hundredth use:** identify repeated copy, oversized display treatment, ceremony, or motion that becomes tiring or wastes task space.
- **State continuity:** compare before, during, success, interruption, and recovery; they must preserve object identity and one interaction model.
- **Native task:** verify that expression does not obscure navigation, state, primary action, recovery, or destructive consequences.
- **Accessibility pressure:** verify the task under large text, localization, keyboard, Reduce Motion, and screen-reader order without depending on the visual trick.

A single static hero frame may reject a weak direction but cannot approve a winner. Require comparable before/during/after evidence for visual-direction approval; otherwise mark interaction delight and continuity `not-tested`.

## Measurements

Measure only from reliable source dimensions or implementation values. Mark screenshot-derived estimates. Do not convert screenshot pixels into pt/dp without scale information.

For contrast, targets, Dynamic Type/scalable text, VoiceOver/TalkBack, Reduce Motion, keyboard, performance, widgets, and process restoration, state the exact test performed. If not performed, report `not-tested` rather than pass.

## Implementation checks

When runtime access exists, test interruption, back navigation, duplicate submission, offline/reconnect, settings return, denied permissions, deep links, process recreation, stale cache, and assistive-technology focus. Preserve logs/screenshots as evidence when practical.
