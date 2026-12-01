import type { TextStyle } from 'react-native';

export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export interface PastelAccentToken {
  bg: string;
  text: string;
  border: string;
}

export interface PastelThemePalette {
  mode: 'light' | 'dark';
  canvas: string;
  surface: string;
  surfaceSubtle: string;
  surfaceElevated: string;
  border: string;
  divider: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  /** Binance-inspired primary action role adapted to Pastel Blue */
  primary: string;
  primaryActive: string;
  onPrimary: string;
  primarySoft: string;
  tradingUp: string;
  tradingDown: string;
  currencies: {
    USD: PastelAccentToken;
    VES: PastelAccentToken;
    USDT: PastelAccentToken;
    NET_WORTH: PastelAccentToken;
  };
  accents: {
    mint: PastelAccentToken;
    lilac: PastelAccentToken;
    peach: PastelAccentToken;
    sky: PastelAccentToken;
    butter: PastelAccentToken;
    rose: PastelAccentToken;
  };
  status: {
    incomeBg: string;
    incomeText: string;
    incomeDot: string;
    expenseBg: string;
    expenseText: string;
    expenseDot: string;
    neutralBg: string;
    neutralText: string;
  };
  progress: {
    track: string;
    gradientStart: string;
    gradientEnd: string;
  };
  shadow: {
    pastelColor: string;
    cardColor: string;
    pastelOpacity: number;
    cardOpacity: number;
  };
  ctaPrimary: {
    bg: string;
    text: string;
  };
}

/**
 * Amelia — Binance DESIGN.md Architecture adapted to Pure White & Pastel Blue
 * - Geometry & hierarchy: Binance DESIGN.md (6px/8px/12px radii, #FFFFFF canvas, #EAECEF hairlines, #181A20 ink)
 * - Brand Accent: Pastel Blue (#A8D8FF primary, #EFF6FF soft tint, #0B2E4E deep navy ink)
 * - Typography: Plus Jakarta Sans + tabular numerals
 */
export const PastelTheme: {
  light: PastelThemePalette;
  dark: PastelThemePalette;
} = {
  light: {
    mode: 'light',
    canvas: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceSubtle: '#F5F7FA',
    surfaceElevated: '#FAFAFA',
    border: '#EAECEF',
    divider: '#EAECEF',
    textPrimary: '#181A20',
    textSecondary: '#707A8A',
    textTertiary: '#929AA5',
    primary: '#A8D8FF', // Signature Pastel Blue CTA (replaces Binance yellow)
    primaryActive: '#8CC9FF',
    onPrimary: '#0B2E4E',
    primarySoft: '#EFF7FF',
    tradingUp: '#0ECB81',
    tradingDown: '#F6465D',
    currencies: {
      USD: { bg: '#EFF7FF', text: '#0B3B66', border: '#CBE6FF' },
      VES: { bg: '#F4F8FC', text: '#1E3A5F', border: '#D9E8F6' },
      USDT: { bg: '#E6F7F1', text: '#087A50', border: '#BDEBD9' },
      NET_WORTH: { bg: '#EFF7FF', text: '#0B2E4E', border: '#A8D8FF' },
    },
    accents: {
      mint: { bg: '#E6F7F1', text: '#087A50', border: '#BDEBD9' },
      lilac: { bg: '#EFF7FF', text: '#0B3B66', border: '#CBE6FF' },
      peach: { bg: '#F5F7FA', text: '#181A20', border: '#EAECEF' },
      sky: { bg: '#EFF7FF', text: '#0B3B66', border: '#CBE6FF' },
      butter: { bg: '#F4F8FC', text: '#1E3A5F', border: '#D9E8F6' },
      rose: { bg: '#FEF0F2', text: '#C92A42', border: '#FAD1D7' },
    },
    status: {
      incomeBg: '#E6F7F1',
      incomeText: '#0ECB81',
      incomeDot: '#0ECB81',
      expenseBg: '#FEF0F2',
      expenseText: '#F6465D',
      expenseDot: '#F6465D',
      neutralBg: '#F5F7FA',
      neutralText: '#707A8A',
    },
    progress: {
      track: '#EAECEF',
      gradientStart: '#A8D8FF',
      gradientEnd: '#60A5FA',
    },
    shadow: {
      pastelColor: '#181A20',
      cardColor: '#181A20',
      pastelOpacity: 0.04,
      cardOpacity: 0.03,
    },
    ctaPrimary: {
      bg: '#A8D8FF',
      text: '#0B2E4E',
    },
  },
  dark: {
    mode: 'dark',
    canvas: '#0B0E11', // Binance official canvas-dark
    surface: '#1E2329', // Binance official surface-card-dark
    surfaceSubtle: '#2B3139', // Binance official surface-elevated-dark
    surfaceElevated: '#2B3139',
    border: '#2B3139',
    divider: '#2B3139',
    textPrimary: '#EAECEF',
    textSecondary: '#848E9C',
    textTertiary: '#5E6673',
    primary: '#93C5FD',
    primaryActive: '#60A5FA',
    onPrimary: '#0B0E11',
    primarySoft: '#16263A',
    tradingUp: '#0ECB81',
    tradingDown: '#F6465D',
    currencies: {
      USD: { bg: '#16263A', text: '#BAE6FD', border: '#1E3A5F' },
      VES: { bg: '#1E293B', text: '#CBD5E1', border: '#334155' },
      USDT: { bg: '#0F2E24', text: '#6EE7B7', border: '#14533C' },
      NET_WORTH: { bg: '#16263A', text: '#BAE6FD', border: '#2563EB' },
    },
    accents: {
      mint: { bg: '#0F2E24', text: '#6EE7B7', border: '#14533C' },
      lilac: { bg: '#16263A', text: '#BAE6FD', border: '#1E3A5F' },
      peach: { bg: '#2B3139', text: '#EAECEF', border: '#3B424D' },
      sky: { bg: '#16263A', text: '#BAE6FD', border: '#1E3A5F' },
      butter: { bg: '#1E293B', text: '#CBD5E1', border: '#334155' },
      rose: { bg: '#35171E', text: '#FDA4AF', border: '#5A2230' },
    },
    status: {
      incomeBg: '#0F2E24',
      incomeText: '#0ECB81',
      incomeDot: '#0ECB81',
      expenseBg: '#35171E',
      expenseText: '#F6465D',
      expenseDot: '#F6465D',
      neutralBg: '#2B3139',
      neutralText: '#848E9C',
    },
    progress: {
      track: '#2B3139',
      gradientStart: '#93C5FD',
      gradientEnd: '#38BDF8',
    },
    shadow: {
      pastelColor: '#000000',
      cardColor: '#000000',
      pastelOpacity: 0.25,
      cardOpacity: 0.2,
    },
    ctaPrimary: {
      bg: '#93C5FD',
      text: '#0B0E11',
    },
  },
};

export type ThemeType = PastelThemePalette;

/** Binance DESIGN.md sharp, structured corner radii */
export const PastelRadii = {
  heroCard: 12,
  card: 8,
  button: 8,
  input: 8,
  badge: 4,
  pill: 999,
} as const;

export const PastelSpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Ergonomics = {
  minTouchSize: 48,
  hitSlop: { top: 12, bottom: 12, left: 12, right: 12 },
} as const;

export const PastelTypography: Record<string, TextStyle> = {
  displayBalance: {
    fontFamily: FontFamily.bold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    fontFamily: FontFamily.semiBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  cardTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0,
  },
  body: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0,
  },
  currencyBadge: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.2,
  },
  microMetadata: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
  },
  tabularNumber: {
    fontFamily: FontFamily.semiBold,
    fontVariant: ['tabular-nums'],
  },
};

export type AccentKey = keyof PastelThemePalette['accents'];

export function getAccentToken(
  theme: PastelThemePalette,
  key: string
): PastelAccentToken {
  if (key in theme.accents) {
    return theme.accents[key as AccentKey];
  }
  return theme.accents.sky;
}

export function getComponentTokens(theme: PastelThemePalette) {
  return {
    patrimonioHero: {
      bg: theme.surface,
      divider: theme.divider,
      ratePillBg: theme.primarySoft,
      ratePillText: theme.onPrimary,
      toggleBg: theme.surfaceSubtle,
      toggleText: theme.textPrimary,
    },
    walletRow: {
      bg: theme.surface,
      pressedBg: theme.surfaceSubtle,
      divider: theme.divider,
    },
    goalCard: {
      bg: theme.surface,
      border: theme.border,
      divider: theme.divider,
      progressTrack: theme.progress.track,
      progressStart: theme.progress.gradientStart,
      progressEnd: theme.progress.gradientEnd,
      contributeBg: theme.primary,
      contributeText: theme.onPrimary,
    },
    fab: {
      bg: theme.primary,
      icon: theme.onPrimary,
      shadow: theme.shadow.cardColor,
    },
  } as const;
}
