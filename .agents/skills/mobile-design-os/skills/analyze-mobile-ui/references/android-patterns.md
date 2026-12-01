# Android analysis reference

Verified against Android Developers mobile design guidance on 2026-08-05. Recheck current official guidance before making version-specific claims.

Official entry points:

- [Android mobile design](https://developer.android.com/design/ui/mobile)
- [Layouts and navigation patterns](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns)
- [Adaptive layouts](https://developer.android.com/design/ui/mobile/guides/layout-and-content/adapt-layout)
- [Edge-to-edge design](https://developer.android.com/design/ui/mobile/guides/layout-and-content/edge-to-edge)
- [Accessibility](https://developer.android.com/design/ui/mobile/guides/foundations/accessibility)

## Navigation

- Treat navigation bars as primary navigation between destinations at the same hierarchy level.
- Use three to five destinations as the standard compact navigation-bar range from current Android guidance.
- Treat tabs as secondary navigation among sibling content, not as a substitute for unrelated destinations.
- Consider navigation rail or other adaptive presentation on larger widths instead of stretching bottom navigation.
- Account for predictive back and system back behavior when evaluating custom transitions or nested flows.

## Layout and system surfaces

- Evaluate edge-to-edge backgrounds together with system-bar and gesture insets.
- Keep text, primary controls, and drag targets clear of cutouts and system gesture regions.
- Analyze reflow, reveal, and component-presentation changes across window size classes.
- Consider phones, tablets, foldables, cover screens, landscape, multi-window, and keyboard states when relevant.
- Avoid interpreting a compact handset screenshot as proof that the design adapts correctly.

## Controls and accessibility

- Check for at least 48 × 48 dp touch targets for interactive elements.
- Use scalable text units and test enlarged font settings.
- Provide content descriptions and semantic labels in implementation; screenshots cannot prove their presence.
- Provide visible or accessible alternatives to gesture-only actions.
- Do not communicate critical feedback through haptics, sound, or color alone.

## Material and custom design

- Identify whether components follow Material behavior, custom behavior, or a hybrid.
- Judge customization by usability and consistency rather than visual similarity to stock Material components.
- Distinguish dynamic color from a manually chosen palette; static screenshots alone may not prove the source.
- Check the complete component state set: enabled, pressed, focused, selected, disabled, loading, and error when relevant.

## Screenshot analysis cautions

- Do not infer device density or convert screenshot pixels directly into dp.
- Do not assume a bottom bar is a Material navigation bar without behavioral evidence.
- Record Android version, manufacturer skin, and form factor when they materially affect system UI.
- Treat store marketing frames and mock device chrome as presentation material, not in-app evidence.

