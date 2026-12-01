---
name: mobile-fintech-pastel-ui
description: Provides design tokens, pastel color schemes, typography rules, and component patterns for personal finance, goal tracking, and multi-currency mobile apps built in React Native and Expo. Use when designing screens, creating UI components, configuring dark/light themes, styling charts, or optimizing numerical balance displays.
---
# Fintech Pastel UI Design System & Antigravity Agent Skill

This specification establishes the official mobile user interface design system and agent skill for personal finance, multi-currency budgeting, and goal-tracking applications built with React Native and the latest Expo SDK. Engineered for deployment within Google Antigravity IDE and Gemini agent workflows, this system pairs a calming, anxiety-reducing pastel color architecture with strict accessibility standards, tabular numerical precision, and tactile mobile ergonomics.

---

## 1. Skill Manifest & Antigravity Integration Protocol

In Google Antigravity, agent skills are packaged as modular, self-contained Markdown assets discovered dynamically by Gemini models during prompt orchestration. This architecture ensures specialized domain instructions are injected on demand without exhausting global context budgets.

To deploy this skill within your project repository, save this document in the standard Antigravity workspace location:

```text
your-project-root/
â””â”€â”€ .agents/
    â””â”€â”€ skills/
        â””â”€â”€ mobile-fintech-pastel-ui/
            â””â”€â”€ SKILL.md
```

### Frontmatter Manifest Definition

When placing this file in `.agents/skills/mobile-fintech-pastel-ui/SKILL.md`, the YAML frontmatter header below enables autonomous discovery by the agent whenever UI components, screens, styling, or color palettes are referenced:

```yaml
---
name: mobile-fintech-pastel-ui
description: Provides design tokens, pastel color schemes, typography rules, and component patterns for personal finance, goal tracking, and multi-currency mobile apps built in React Native and Expo. Use when designing screens, creating UI components, configuring dark/light themes, styling charts, or optimizing numerical balance displays.
---
```

### Progressive Disclosure and Execution Rules

1. **Context Efficiency**: The agent reads the frontmatter metadata on startup and activates the complete protocol only when addressing tasks tagged with mobile styling, theme configuration, or user experience enhancements.
2. **Deterministic Output**: When asked to generate React Native components, the agent must draw directly from the design tokens defined in this manifest, avoiding ad-hoc styling or arbitrary hex values.
3. **Execution Symmetry**: Developers can invoke this skill autonomously or trigger it manually within the Antigravity interactive CLI and IDE using the slash command `/mobile-fintech-pastel-ui`.

---

## 2. Harmonic Pastel Color Architecture & Semantic Tokens

Managing money in fluctuating economic environments often induces psychological stress. Traditional fintech interfaces rely on harsh, aggressive primary colors that exacerbate user anxiety. This design system adopts a balanced pastel palette that softens visual friction while preserving high-contrast readability through strict token separation.

### Core Pastel Tokens: Light Mode

Pastel backgrounds and tints must never be applied directly to body typography. Surfaces and cards use muted pastel fills, while text elements utilize high-contrast slate and charcoal tones to satisfy WCAG AA accessibility requirements (contrast ratio exceeding 4.5:1).

| Token Name | Hex Code | Visual Role | Semantic Application |
| :--- | :--- | :--- | :--- |
| `pastel-bg-canvas` | `#FFFFFF` | Pure White | Application screen background (clean minimalist canvas) |
| `pastel-surface-card` | `#FFFFFF` | Pure White | Elevated cards and list containers |
| `pastel-border-subtle` | `#E8E6E1` | Muted Sand | 1px clean card and divider borders |
| `pastel-primary-mint` | `#D1F2D9` | Soft Spearmint | Primary brand accents, positive balance tags |
| `pastel-mint-text` | `#1B4D3E` | Deep Pine | High-contrast text on mint surfaces (7.2:1) |
| `pastel-accent-lilac` | `#E3D8F8` | Soft Lavender | Financial goals, savings buckets, milestone badges |
| `pastel-lilac-text` | `#3C2766` | Deep Amethyst | High-contrast text on lilac surfaces (8.4:1) |
| `pastel-accent-peach` | `#FDE2D2` | Soft Peach | Discretionary expenses, dining, entertainment |
| `pastel-peach-text` | `#6E2D08` | Deep Terracotta | High-contrast text on peach surfaces (7.8:1) |
| `pastel-accent-sky` | `#D6EBF8` | Soft Powder Blue | USD accounts, bank transfers, official rates |
| `pastel-sky-text` | `#113F67` | Deep Navy | High-contrast text on sky blue surfaces (7.5:1) |
| `pastel-accent-butter` | `#FEF3C7` | Soft Buttercream | Local currency (VES), cash in hand, alerts |
| `pastel-butter-text` | `#593E00` | Deep Ochre | High-contrast text on butter surfaces (7.1:1) |
| `pastel-accent-rose` | `#FCE4E4` | Soft Pastel Coral | Outflow warnings, debt payments, budget caps |
| `pastel-rose-text` | `#6B1D1D` | Deep Crimson | High-contrast text on rose surfaces (8.1:1) |
| `pastel-text-primary` | `#1E293B` | Slate Charcoal | Primary headers, balance figures, major titles |
| `pastel-text-secondary`| `#64748B` | Muted Slate | Metadata, timestamps, exchange rate labels |
| `pastel-text-tertiary` | `#94A3B8` | Light Slate | Inactive placeholders, subtle indicators |

### Core Pastel Tokens: Dark Mode (Nocturne Pastel)

Dark mode avoids pitch black in favor of deep slate and charcoal backdrops, allowing desaturated pastel accents to illuminate interface components without causing glare or eye strain.

| Token Name | Hex Code | Visual Role | Semantic Application |
| :--- | :--- | :--- | :--- |
| `dark-bg-canvas` | `#0F172A` | Midnight Slate | Dark mode background |
| `dark-surface-card` | `#1E293B` | Deep Card Slate | Dark mode elevated containers |
| `dark-border-subtle` | `#334155` | Charcoal Border | Dark mode container borders |
| `dark-pastel-mint` | `#2D4F3E` | Muted Mint Pod | Dark mode positive flow background |
| `dark-mint-text` | `#A7F3D0` | Luminescent Mint | High-contrast text on dark mint surfaces |
| `dark-pastel-lilac` | `#3B3355` | Muted Iris Pod | Dark mode goal and milestone background |
| `dark-lilac-text` | `#DDD6FE` | Luminescent Lilac | High-contrast text on dark lilac surfaces |
| `dark-pastel-rose` | `#4C292E` | Muted Wine Pod | Dark mode expense background |
| `dark-rose-text` | `#FECDD3` | Luminescent Coral | High-contrast text on dark rose surfaces |
| `dark-pastel-sky` | `#1E3A5F` | Muted Cobalt Pod | Dark mode foreign currency container |
| `dark-sky-text` | `#BAE6FD` | Luminescent Sky | High-contrast text on dark sky surfaces |
| `dark-text-primary` | `#F8FAFC` | Bright White Smoke | Major balances, titles, key inputs |
| `dark-text-secondary`| `#94A3B8` | Cool Gray | Supporting metrics, secondary indicators |

### Multi-Currency Pastel Identification Matrix

A critical design requirement for multi-currency environments is immediate wallet disambiguation without cognitive overhead:

- **United States Dollar (USD / Cash & Foreign Banking)**: Soft Sky Blue (`#D6EBF8` Light / `#1E3A5F` Dark). Conveys institutional liquidity and foreign reserve stability.
- **Tether (USDT / Crypto & P2P)**: Soft Seafoam Mint (`#C7F9CC` Light / `#1B4332` Dark). Highlights digital cash and high-speed settlement channels.
- **BolÃ­vares (VES / Mobile Payments & Local Accounts)**: Soft Buttercream Amber (`#FEF3C7` Light / `#45330A` Dark). Denotes everyday transactional liquidity and domestic exchange.
- **Patrimonio Consolidado (Net Worth)**: Soft Royal Lilac (`#E3D8F8` Light / `#3B3355` Dark). Represents overall wealth creation, long-term reserves, and milestones.

---

## 3. Typography & Numerical Formatting Standards

In financial software, numerical alignment is paramount. Traditional proportional typefaces cause visual jitter when digits change rapidly, degrading scannability during transactions and audits.

### Monospaced Digits & Tabular Numerals

All currency figures, account totals, exchange rates, and transaction amounts must enforce tabular numbers in React Native:

```typescript
// Essential Style Directive for Financial Values
const balanceTypography = {
  fontVariant: ['tabular-nums'] as const,
  fontWeight: '700' as const,
  letterSpacing: -0.5,
};
```

### Type Hierarchy Scale

| Role | Size | Line Height | Weight | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- |
| `Display Balance` | 36px | 44px | Bold (700) | -0.8px |
| `Section Header` | 22px | 28px | SemiBold (600) | -0.4px |
| `Card Title` | 17px | 22px | SemiBold (600) | -0.2px |
| `Body Text` | 15px | 20px | Regular (400) | 0.0px |
| `Currency Badge` | 12px | 16px | Medium (500) | +0.4px |
| `Micro Metadata` | 11px | 14px | Regular (400) | +0.2px |

---

## 4. Mobile Component Specifications for Personal Finance

### Consolidated Net Worth Header Card

The primary dashboard component consolidates dispersed monetary holdings into a single, cohesive figure.

- **Background**: Soft gradient or solid card utilizing `pastel-surface-card` with an accent perimeter border (`pastel-accent-lilac`).
- **Main Metric**: Displayed in 36px Bold with explicit base currency notation (e.g., `\$ 2,450.80 USD`).
- **Rate Indicator Badge**: Pill badge positioned at the upper right corner displaying the current official BCV exchange rate with a subtle sky-blue pastel background (`#D6EBF8`), allowing immediate verification without opening external tools.
- **Quick Action Bar**: Floating horizontal bar containing rounded pastel icon buttons (Quick Add Transaction, New Goal, Exchange Conversion).

### Multi-Currency Wallet Breakdown Cards

Individual account cards summarize balances across bank institutions, cash envelopes, and crypto wallets.

- **Card Structure**: 16px internal padding, 16px border radius, 1px perimeter border (`#E8E6E1`).
- **Left Column**: 44x44 dp circular container styled with the specific currency pastel token enclosing a clean line icon.
- **Middle Column**: Account title in 16px SemiBold accompanied by an underlying subtitle indicating the account type.
- **Right Column**: Right-aligned balance rendered in native currency and a secondary line expressing the converted base equivalent in muted slate.

### Goal Progress and Bucket Rings

The goal achievement engine provides visual reinforcement to cultivate disciplined savings habits.

- **Progress Track**: 8px height, rounded ends, filled with neutral pastel gray (`#F1F5F9`).
- **Progress Fill**: Gradient transition between `pastel-primary-mint` (`#A8E6CF`) and `pastel-accent-lilac` (`#DFCCF1`).
- **Status Indicator**: Percentage badge with target deadline countdown (e.g., `Faltan 45 dÃ­as Â· 68% alcanzado`).

---

## 5. Ergonomics, Accessibility & Micro-Interactions

Mobile interfaces for personal money management must accommodate one-handed thumb interaction and guarantee effortless legibility under varied lighting conditions.

### Touch Targets and Ergonomics

1. **Thumb-Zone Optimization**: Critical actions, including the transaction modal trigger and wallet selectors, must be located within the bottom 40% of the display.
2. **Touch Target Dimensions**: Interactive elements must provide a minimum clickable area of 48x48 dp. When visual icon sizes are smaller (e.g., 20px icons), add explicit `hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}`.
3. **Form Entry & Keyboard Avoidance**: Input sheets must utilize `KeyboardAvoidingView` with automatic scroll offset to ensure numeric keypads do not obscure submission controls.

### Sensory Haptics & Feedback Loops

Fintech applications require tactile confirmation to establish transactional trust:

- **Transaction Submission**: Execute `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)`.
- **Wallet Selection & Mode Switch**: Execute light impact tactile feedback `Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)`.
- **Validation Error / Budget Limit Reached**: Execute `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)`.

---

## 6. Implementation Code Snippets for React Native & Expo

### Theme Definition Module (`theme.ts`)

```typescript
export const PastelTheme = {
  light: {
    canvas: '#FAF9F6',
    surface: '#FFFFFF',
    border: '#E8E6E1',
    textPrimary: '#1E293B',
    textSecondary: '#64748B',
    textTertiary: '#94A3B8',
    currencies: {
      USD: { bg: '#D6EBF8', text: '#113F67', border: '#BEE1E6' },
      VES: { bg: '#FEF3C7', text: '#593E00', border: '#FDE68A' },
      USDT: { bg: '#D1F2D9', text: '#1B4D3E', border: '#A8E6CF' },
      NET_WORTH: { bg: '#E3D8F8', text: '#3C2766', border: '#DDD6FE' },
    },
    status: {
      incomeBg: '#D1F2D9',
      incomeText: '#1B4D3E',
      expenseBg: '#FCE4E4',
      expenseText: '#6B1D1D',
      neutralBg: '#F1F5F9',
      neutralText: '#475569',
    },
  },
  dark: {
    canvas: '#0F172A',
    surface: '#1E293B',
    border: '#334155',
    textPrimary: '#F8FAFC',
    textSecondary: '#94A3B8',
    textTertiary: '#64748B',
    currencies: {
      USD: { bg: '#1E3A5F', text: '#BAE6FD', border: '#2563EB' },
      VES: { bg: '#45330A', text: '#FDE68A', border: '#B45309' },
      USDT: { bg: '#1B4332', text: '#A7F3D0', border: '#059669' },
      NET_WORTH: { bg: '#3B3355', text: '#DDD6FE', border: '#7C3AED' },
    },
    status: {
      incomeBg: '#1B4332',
      incomeText: '#A7F3D0',
      expenseBg: '#4C292E',
      expenseText: '#FECDD3',
      neutralBg: '#1E293B',
      neutralText: '#94A3B8',
    },
  },
};

export type ThemeType = typeof PastelTheme.light;
```

### Production Account Card Component (`AccountCard.tsx`)

```tsx
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PastelTheme } from './theme';

interface AccountCardProps {
  name: string;
  currency: 'USD' | 'VES' | 'USDT';
  balance: number;
  equivalentUSD: number;
  isDark?: boolean;
  onPress?: () => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  name,
  currency,
  balance,
  equivalentUSD,
  isDark = false,
  onPress,
}) => {
  const theme = isDark ? PastelTheme.dark : PastelTheme.light;
  const currencyTokens = theme.currencies[currency];

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  const formattedBalance = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(balance);

  const formattedEquivalent = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(equivalentUSD);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          opacity: pressed ? 0.92 : 1.0,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: currencyTokens.bg,
                borderColor: currencyTokens.border,
              },
            ]}
          >
            <Text style={[styles.badgeText, { color: currencyTokens.text }]}>
              {currency}
            </Text>
          </View>
          <Text style={[styles.accountName, { color: theme.textPrimary }]}>
            {name}
          </Text>
        </View>
      </View>

      <View style={styles.balanceContainer}>
        <Text style={[styles.balanceText, { color: theme.textPrimary }]}>
          {formattedBalance}{' '}
          <Text style={styles.currencySubscript}>{currency}</Text>
        </Text>
        {currency !== 'USD' && (
          <Text style={[styles.equivalentText, { color: theme.textSecondary }]}>
            â‰ˆ {formattedEquivalent}
          </Text>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
  },
  balanceContainer: {
    marginTop: 4,
  },
  balanceText: {
    fontSize: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.5,
  },
  currencySubscript: {
    fontSize: 14,
    fontWeight: '500',
  },
  equivalentText: {
    fontSize: 13,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
});
```

---

## 7. Agent Quality Verification Checklist

Before finalizing any mobile interface implementation, the Antigravity agent must evaluate the codebase against this verification matrix:

1. **Contrast Validation**: Verify that every colored surface uses the paired high-contrast text token (`pastel-mint-text` with `pastel-primary-mint`, never plain white or pastel text on light backgrounds).
2. **Numerical Rendering**: Confirm all currency totals, balances, and exchange rate metrics include `fontVariant: ['tabular-nums']`.
3. **Ergonomic Safety**: Ensure every interactive button or touch zone satisfies the 48x48 dp boundary.
4. **Theme Purity**: Prohibit hardcoded hex strings inside screen templates; all visual properties must reference `theme.ts` semantic tokens.
5. **Multi-Currency Clarity**: Guarantee that any converted value explicitly displays its underlying reference exchange rate to maintain user transparency.

