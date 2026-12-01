# Mobile screen-spec rules

## Mobile app-likeness gate

Establish the operable screen before styling it:

- Name the one current user question and the visible state that answers it.
- Use one primary navigation model; never duplicate tab, segment, or back destinations for visual balance.
- Keep the frequent primary action reachable by thumb or provide an equally visible reachable control.
- Give the primary task/content region more usable space and visual priority than branding, slogans, decorative type, or atmospheric imagery.
- Make controls look actionable through native semantics, state, placement, and feedback—not through labels alone.
- Specify what happens before, during, after, on interruption, and on failure.
- Recheck the screen at the hundredth use. Collapse or remove ceremonial copy and display treatments that become repetitive.

A device frame, status bar, or bottom tab bar does not make a poster into an app. If removing the phone frame leaves a campaign layout with controls attached, revise the information architecture and interaction skeleton before visual polish.

## Layout regions

Describe ordered regions such as system/status area, navigation, context summary, primary content, persistent action, and transient feedback. Do not write pixel coordinates as architecture.

For each region state:

- Information priority.
- Component and bound object.
- Scroll, pin, collapse, or reflow behavior.
- Empty/loading/error substitution.
- Accessibility reading order.

## Action hierarchy

One focused screen normally has one dominant action. Secondary and destructive actions must not compete visually. A disabled primary action explains what remains incomplete when the cause is not obvious.

## Content pressure

Specify behavior for:

- Long names and localization expansion.
- Large text and multiple lines.
- Keyboard and input-method visibility.
- Missing avatar/image or sensitive content.
- Dates, relative time, timezone, and expiry.
- Offline or stale data.

Prefer reflow and scroll to truncating status meaning or consequences.

## State substitution

Define which regions remain stable when content changes state. A full-screen state is justified only when the screen's main question cannot be answered. Otherwise use inline, banner, or component-level state with an explicit recovery action.

## Platform expression

Specify behavior, not cosmetic parity:

- iOS navigation stack, sheets, safe areas, Dynamic Type, VoiceOver, Reduce Motion, keyboard, and 44 pt default targets.
- Android predictive Back, edge-to-edge insets, process recreation, scalable text, TalkBack, reduced animation, and 48 dp default targets.
- Device surfaces use platform-supported families, interactions, privacy, and refresh behavior.
