import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AccountCard } from '../../src/components/dashboard/AccountCard';
import { AmeliaMoodBanner } from '../../src/components/dashboard/AmeliaMoodBanner';
import { PatrimonioCard } from '../../src/components/dashboard/PatrimonioCard';
import { useTransactions } from '../../src/hooks/useTransactions';
import { useAmeliaStore } from '../../src/store/useAmeliaStore';
import {
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../../src/theme/theme';
import { useAppTheme } from '../../src/theme/useAppTheme';
import { formatCurrencyAmount } from '../../src/utils/currency';

export default function DashboardScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();

  const accounts = useAmeliaStore((s) => s.accounts);
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const activeRateSource = useAmeliaStore((s) => s.activeRateSource);
  const activeRateValue = useAmeliaStore((s) => s.activeRateValue);
  const { monthlyTotals } = useTransactions();

  const rateLabel = activeRateSource === 'bcv' ? 'BCV' : 'Pers.';

  return (
    <View style={[styles.container, { backgroundColor: theme.canvas }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <PatrimonioCard
          onQuickAddTransaction={() => router.push('/modal-transaction')}
          onQuickNewGoal={() => router.push('/modal-goal')}
          onPressExchangeRates={() => router.push('/modal-exchange')}
        />

        {/* Binance-style Compact Monthly PnL / Cashflow Strip */}
        <View
          style={[
            styles.pnlStrip,
            {
              borderBottomColor: theme.divider,
            },
          ]}
        >
          <View style={styles.pnlBlock}>
            <Text style={[styles.pnlLabel, { color: theme.textSecondary }]}>
              Ingresos mes
            </Text>
            <Text style={[styles.pnlValue, { color: theme.tradingUp }]}>
              +{formatCurrencyAmount(monthlyTotals.income, baseCurrency, { showCode: false })}
            </Text>
          </View>

          <View style={[styles.pnlSep, { backgroundColor: theme.divider }]} />

          <View style={styles.pnlBlock}>
            <Text style={[styles.pnlLabel, { color: theme.textSecondary }]}>
              Gastos mes
            </Text>
            <Text style={[styles.pnlValue, { color: theme.tradingDown }]}>
              -{formatCurrencyAmount(monthlyTotals.expense, baseCurrency, { showCode: false })}
            </Text>
          </View>
        </View>

        {/* Amelia Financial Health Mascot Banner */}
        <AmeliaMoodBanner />

        {/* Binance Asset Table Header */}
        <View style={styles.tableHeader}>
          <View style={styles.activeTabWrap}>
            <Text style={[styles.tableTitle, { color: theme.textPrimary }]}>
              Billeteras
            </Text>
            <View
              style={[styles.activeUnderline, { backgroundColor: theme.primary }]}
            />
          </View>
          <Text style={[styles.tableColumnHint, { color: theme.textTertiary }]}>
            Saldo / Equiv.
          </Text>
        </View>

        <View>
          {accounts.map((account, index) => (
            <AccountCard
              key={account.id}
              account={account}
              baseCurrency={baseCurrency}
              activeRateValue={activeRateValue}
              rateLabel={rateLabel}
              showDivider={index < accounts.length - 1}
              onPress={() => router.push('/modal-transaction')}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  pnlStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PastelSpacing.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  pnlBlock: { flex: 1, gap: 2 },
  pnlLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
  },
  pnlValue: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  pnlSep: { width: 1, height: 28, marginHorizontal: 14 },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: PastelSpacing.lg,
    paddingTop: PastelSpacing.lg,
    paddingBottom: 8,
  },
  activeTabWrap: { gap: 4 },
  tableTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
  },
  activeUnderline: {
    height: 3,
    width: 24,
    borderRadius: PastelRadii.pill,
  },
  tableColumnHint: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    marginBottom: 6,
  },
});
