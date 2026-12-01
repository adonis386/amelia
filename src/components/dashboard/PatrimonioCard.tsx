import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAmeliaStore } from '../../store/useAmeliaStore';
import {
  Ergonomics,
  FontFamily,
  PastelRadii,
  PastelSpacing,
  PastelTypography,
  getComponentTokens,
} from '../../theme/theme';
import { useAppTheme } from '../../theme/useAppTheme';
import { formatCurrencyAmount, formatRateDisplay } from '../../utils/currency';

export interface PatrimonioCardProps {
  onQuickAddTransaction?: () => void;
  onQuickNewGoal?: () => void;
  onPressExchangeRates?: () => void;
}

/**
 * Binance-inspired Mobile Portfolio Header adapted to Pure White & Pastel Blue.
 * Features:
 * - Privacy eye toggle (`••••••`) + inline base currency switcher (`USD` / `VES`)
 * - Right-aligned sharp-radius (`8px`) Pastel Blue primary CTA button
 * - Live dual-rate ticker bar (`BCV` vs `Personalizada`)
 * - 4-column Binance quick-action grid with Plus Jakarta Sans typography
 */
export const PatrimonioCard: React.FC<PatrimonioCardProps> = ({
  onQuickAddTransaction,
  onQuickNewGoal,
  onPressExchangeRates,
}) => {
  const { theme } = useAppTheme();
  const heroTokens = getComponentTokens(theme).patrimonioHero;
  const [hideBalance, setHideBalance] = useState(false);

  const totalNetWorth = useAmeliaStore((s) => s.totalNetWorth);
  const totalNetWorthUSD = useAmeliaStore((s) => s.totalNetWorthUSD);
  const totalNetWorthVES = useAmeliaStore((s) => s.totalNetWorthVES);
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const exchangeRates = useAmeliaStore((s) => s.exchangeRates);
  const activeRateSource = useAmeliaStore((s) => s.activeRateSource);
  const setActiveRateSource = useAmeliaStore((s) => s.setActiveRateSource);
  const toggleBaseCurrency = useAmeliaStore((s) => s.toggleBaseCurrency);

  const handleToggleCurrency = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleBaseCurrency();
  };

  const handleToggleMask = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setHideBalance((prev) => !prev);
  };

  const handleSelectRate = (source: 'bcv' | 'custom') => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveRateSource(source);
  };

  const handleAction = (cb?: () => void) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    cb?.();
  };

  const alternateDisplay =
    baseCurrency === 'USD'
      ? formatCurrencyAmount(totalNetWorthVES, 'VES')
      : formatCurrencyAmount(totalNetWorthUSD, 'USD');

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: heroTokens.bg,
          borderBottomColor: heroTokens.divider,
        },
      ]}
    >
      {/* Binance Top Balance + Right-Aligned Primary CTA */}
      <View style={styles.heroRow}>
        <View style={styles.balanceCol}>
          <View style={styles.labelRow}>
            <Text style={[styles.eyebrow, { color: theme.textSecondary }]}>
              Valor total ({baseCurrency})
            </Text>
            <Pressable
              onPress={handleToggleMask}
              hitSlop={Ergonomics.hitSlop}
              accessibilityRole="button"
              accessibilityLabel={
                hideBalance ? 'Mostrar saldo' : 'Ocultar saldo'
              }
            >
              <Ionicons
                name={hideBalance ? 'eye-off-outline' : 'eye-outline'}
                size={16}
                color={theme.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={handleToggleCurrency}
              hitSlop={Ergonomics.hitSlop}
              accessibilityRole="button"
              accessibilityLabel="Cambiar divisa base"
              style={[
                styles.currencySwitch,
                { backgroundColor: theme.surfaceSubtle },
              ]}
            >
              <Text
                style={[styles.currencySwitchText, { color: theme.textPrimary }]}
              >
                {baseCurrency === 'USD' ? 'USD ▾' : 'VES ▾'}
              </Text>
            </Pressable>
          </View>

          <Text
            style={[
              PastelTypography.displayBalance,
              styles.balanceText,
              { color: theme.textPrimary },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {hideBalance
              ? '••••••'
              : formatCurrencyAmount(totalNetWorth, baseCurrency, {
                  showCode: baseCurrency === 'VES',
                })}
          </Text>

          <Text style={[styles.subBalance, { color: theme.textSecondary }]}>
            {hideBalance ? '≈ ••••••' : `≈ ${alternateDisplay}`}
          </Text>
        </View>

        {/* Binance Iconic Primary CTA Button (Pastel Blue) */}
        <Pressable
          onPress={() => handleAction(onQuickAddTransaction)}
          accessibilityRole="button"
          accessibilityLabel="Registrar movimiento"
          style={({ pressed }) => [
            styles.primaryCta,
            {
              backgroundColor: pressed ? theme.primaryActive : theme.primary,
            },
          ]}
        >
          <Text style={[styles.primaryCtaText, { color: theme.onPrimary }]}>
            Registrar
          </Text>
        </Pressable>
      </View>

      {/* Binance Market-Style Exchange Rate Ticker Bar */}
      <View
        style={[
          styles.tickerBar,
          {
            backgroundColor: theme.surfaceSubtle,
            borderColor: theme.border,
          },
        ]}
      >
        <Pressable
          onPress={() => handleSelectRate('bcv')}
          accessibilityRole="button"
          accessibilityLabel="Activar tasa BCV"
          style={[
            styles.tickerItem,
            activeRateSource === 'bcv' && {
              backgroundColor: theme.surface,
              borderColor: theme.primary,
              borderWidth: 1,
            },
          ]}
        >
          <View style={styles.tickerTop}>
            <Text style={[styles.tickerLabel, { color: theme.textSecondary }]}>
              BCV / USD
            </Text>
            {activeRateSource === 'bcv' && (
              <View
                style={[styles.activeDot, { backgroundColor: theme.tradingUp }]}
              />
            )}
          </View>
          <Text style={[styles.tickerValue, { color: theme.textPrimary }]}>
            {formatRateDisplay(exchangeRates.bcv_rate)}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => handleSelectRate('custom')}
          accessibilityRole="button"
          accessibilityLabel="Activar tasa personalizada"
          style={[
            styles.tickerItem,
            activeRateSource === 'custom' && {
              backgroundColor: theme.surface,
              borderColor: theme.primary,
              borderWidth: 1,
            },
          ]}
        >
          <View style={styles.tickerTop}>
            <Text style={[styles.tickerLabel, { color: theme.textSecondary }]}>
              PERS / USD
            </Text>
            {activeRateSource === 'custom' && (
              <View
                style={[styles.activeDot, { backgroundColor: theme.tradingUp }]}
              />
            )}
          </View>
          <Text style={[styles.tickerValue, { color: theme.textPrimary }]}>
            {formatRateDisplay(exchangeRates.custom_rate)}
          </Text>
        </Pressable>
      </View>

      {/* Binance 4-Column Utility Shortcut Grid */}
      <View style={styles.gridRow}>
        {[
          {
            icon: 'arrow-down-outline' as const,
            label: 'Ingreso',
            onPress: onQuickAddTransaction,
          },
          {
            icon: 'arrow-up-outline' as const,
            label: 'Gasto',
            onPress: onQuickAddTransaction,
          },
          {
            icon: 'flag-outline' as const,
            label: 'Metas',
            onPress: onQuickNewGoal,
          },
          {
            icon: 'swap-horizontal-outline' as const,
            label: 'Tasas',
            onPress: onPressExchangeRates,
          },
        ].map((item) => (
          <Pressable
            key={item.label}
            onPress={() => handleAction(item.onPress)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            style={({ pressed }) => [
              styles.gridItem,
              { opacity: pressed ? 0.72 : 1 },
            ]}
          >
            <View
              style={[
                styles.gridIconBox,
                {
                  backgroundColor: theme.primarySoft,
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons name={item.icon} size={20} color={theme.onPrimary} />
            </View>
            <Text style={[styles.gridLabel, { color: theme.textPrimary }]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: PastelSpacing.lg,
    paddingTop: PastelSpacing.md,
    paddingBottom: PastelSpacing.lg,
    borderBottomWidth: 1,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: PastelSpacing.md,
  },
  balanceCol: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  currencySwitch: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: PastelRadii.badge,
  },
  currencySwitchText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
  },
  balanceText: {
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  subBalance: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  primaryCta: {
    minHeight: 40,
    paddingHorizontal: 18,
    borderRadius: PastelRadii.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCtaText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  tickerBar: {
    flexDirection: 'row',
    gap: 8,
    padding: 4,
    borderRadius: PastelRadii.card,
    borderWidth: 1,
    marginTop: PastelSpacing.lg,
  },
  tickerItem: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  tickerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tickerLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: PastelRadii.pill,
  },
  tickerValue: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: PastelSpacing.lg,
  },
  gridItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  gridIconBox: {
    width: 44,
    height: 44,
    borderRadius: PastelRadii.card,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
});
