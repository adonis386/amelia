import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTransactions } from '../../hooks/useTransactions';
import { useAmeliaStore } from '../../store/useAmeliaStore';
import {
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../../theme/theme';
import { useAppTheme } from '../../theme/useAppTheme';
import { evaluateFinancialHealth } from '../../utils/financialHealth';

const HAPPY_AVATAR = require('../../../assets/bebe_feliz.png');
const SAD_AVATAR = require('../../../assets/bebe_triste.png');

/**
 * Displays Amelia's live emotional state (`bebe_feliz` / `bebe_triste`)
 * computed reactively from net worth, monthly cashflow, and goal deadlines.
 */
export const AmeliaMoodBanner: React.FC = () => {
  const { theme } = useAppTheme();
  const totalNetWorthUSD = useAmeliaStore((s) => s.totalNetWorthUSD);
  const goals = useAmeliaStore((s) => s.goals);
  const transactions = useAmeliaStore((s) => s.transactions);
  const { monthlyTotals } = useTransactions();

  const health = useMemo(
    () =>
      evaluateFinancialHealth({
        totalNetWorthUSD,
        monthlyIncome: monthlyTotals.income,
        monthlyExpense: monthlyTotals.expense,
        goals,
        hasTransactions: transactions.length > 0,
      }),
    [
      totalNetWorthUSD,
      monthlyTotals.income,
      monthlyTotals.expense,
      goals,
      transactions.length,
    ]
  );

  const isHappy = health.mood === 'happy';
  const avatarSource = isHappy ? HAPPY_AVATAR : SAD_AVATAR;
  const badgeBg = isHappy ? theme.status.incomeBg : theme.status.expenseBg;
  const badgeText = isHappy ? theme.tradingUp : theme.tradingDown;
  const borderAccent = isHappy ? theme.primary : theme.accents.rose.border;

  return (
    <View
      accessible
      accessibilityLabel={`${health.headline}. ${health.reason}`}
      style={[
        styles.container,
        {
          backgroundColor: theme.surfaceSubtle,
          borderColor: borderAccent,
        },
      ]}
    >
      <Image source={avatarSource} style={styles.avatar} resizeMode="contain" />

      <View style={styles.textCol}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.headline, { color: theme.textPrimary }]}
            numberOfLines={1}
          >
            {health.headline}
          </Text>
          <View style={[styles.badge, { backgroundColor: badgeBg }]}>
            <Text style={[styles.badgeText, { color: badgeText }]}>
              {health.badge}
            </Text>
          </View>
        </View>
        <Text
          style={[styles.reason, { color: theme.textSecondary }]}
          numberOfLines={2}
        >
          {health.reason}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: PastelSpacing.lg,
    marginTop: PastelSpacing.md,
    padding: 12,
    borderRadius: PastelRadii.card,
    borderWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: PastelRadii.card,
  },
  textCol: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headline: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    flexShrink: 1,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: PastelRadii.badge,
  },
  badgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
  },
  reason: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
  },
});
