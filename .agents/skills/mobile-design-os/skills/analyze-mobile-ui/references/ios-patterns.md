# iOS analysis reference

Verified against Apple Human Interface Guidelines on 2026-08-05. Recheck current official guidance before making version-specific claims.

Official entry points:

- [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- [Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- [Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)
- [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)

## Navigation

- Treat tab bars as top-level navigation, not action containers.
- Preserve tab availability and state across navigation; do not hide destinations merely because content is empty.
- Prefer fewer, clearly labeled top-level destinations; treat overflow as a discoverability cost.
- Use hierarchical navigation for drill-down and sheets for focused, temporary tasks when appropriate.
- Expect standard back and dismissal behavior; provide explicit alternatives for gesture-only actions.

## Layout and system surfaces

- Respect safe areas, Dynamic Island, camera housings, toolbars, tab bars, and keyboard occlusion.
- Distinguish background that may extend edge-to-edge from controls and text that need safe placement.
- Preserve content hierarchy across compact and regular widths; do not scale a phone canvas uniformly onto iPad.
- Evaluate widgets, notifications, Live Activities, Share Sheet, and Shortcuts as separate system surfaces when relevant.

## Controls and gestures

- Prefer familiar system gestures for common actions.
- Avoid making a custom or complex gesture the only path to core functionality.
- Use a 44 × 44 pt default control target as the primary accessibility check; Apple documents smaller platform minimums, but do not use them as the design default.
- Check separation between adjacent controls, destructive-action confirmation, and an accessible non-gesture alternative.

## Typography and accessibility

- Check whether text can support Dynamic Type and reflow without clipping or hiding controls.
- Prefer semantic type roles over hard-coded visual sizes.
- Check VoiceOver order and labels only when implementation or accessibility metadata is available; static screenshots cannot prove them.
- Do not communicate state through color, sound, or haptics alone.
- Check Reduce Motion implications for essential transitions.

## Screenshot analysis cautions

- Do not call every translucent surface “Liquid Glass”; require visible material behavior or current documentation.
- Do not infer native implementation merely because an interface resembles UIKit or SwiftUI.
- Do not infer exact safe-area or system-component dimensions from cropped marketing screenshots.
- Record the iOS version when system styling affects the conclusion.

