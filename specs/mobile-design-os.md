# Amelia — Mobile Design OS Specification

Applied from `.agents/skills/mobile-design-os/skills/mobile-ui-design/`.

## 1. Visual Grammar Classification
- **Surface**: Pure White (`#FFFFFF`) in Light Mode / Deep Clean Slate (`#0B1120`) in Dark Mode.
- **Information Mode**: Calm Utility (uncluttered financial clarity without dashboard noise).
- **Asset Mode**: Restrained semantic line iconography (`@expo/vector-icons`) + hairline progress indicators.
- **Interaction Archetype**: Log & Plan (2-step ultra-fast transaction logging + goal pacing).

## 2. Token Architecture (`primitive → semantic → component`)
Implemented in `src/theme/theme.ts`:
- **Primitive Layer (`Primitives`)**: Raw palette values, radii, spacing scale, and tabular typography rules.
- **Semantic Layer (`PastelTheme`)**: Purpose-driven roles (`canvas`, `surface`, `surfaceSubtle`, `divider`, `textPrimary`, `currencies.*`, `accents.*`, `status.*`, `ctaPrimary`).
- **Component Layer (`getComponentTokens`)**: Local component contracts (`patrimonioHero`, `walletRow`, `goalCard`, `tabBar`, `fab`) ensuring screens never consume raw hex values.

## 3. Accessibility & Ergonomics Contract
- Minimum interactive target: `48x48 dp` (`Ergonomics.minTouchSize` + `hitSlop`).
- Explicit `accessibilityRole`, `accessibilityLabel`, `accessibilityState`, and `accessibilityValue` on interactive controls and progress indicators.
- Color-independent meaning: all currency and flow states pair icons, text labels, and +/- prefixes so meaning survives color removal.
- Tabular numerals (`fontVariant: ['tabular-nums']`) enforced on all balances, rates, and goal metrics.
