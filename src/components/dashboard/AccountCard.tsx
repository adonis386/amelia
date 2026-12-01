import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  Ergonomics,
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../../theme/theme';
import { useAppTheme } from '../../theme/useAppTheme';
import type { Account, BaseCurrency } from '../../types/amelia';
import {
  convertCurrency,
  formatCurrencyAmount,
  formatRateDisplay,
} from '../../utils/currency';

const ACCOUNT_TYPE_LABELS: Record<Account['type'], string> = {
  bank_ves: 'Banco · Pago Móvil',
  cash_usd: 'Efectivo',
  usdt_crypto: 'Cripto · P2P',
  foreign_usd: 'Banco exterior',
};

export interface AccountCardProps {
  account: Account;
  baseCurrency: BaseCurrency;
  activeRateValue: number;
  rateLabel: string;
  showDivider?: boolean;
  onPress?: (account: Account) => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  baseCurrency,
  activeRateValue,
  rateLabel,
  showDivider = true,
  onPress,
}) => {
  const { theme } = useAppTheme();
  const currencyTokens = theme.currencies[account.currency];

  const equivalentInBase = convertCurrency(
    account.current_balance,
    account.currency,
    baseCurrency,
    activeRateValue
  );

  const showEquivalent = account.currency !== baseCurrency;

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.(account);
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={`Cuenta ${account.name}, saldo ${formatCurrencyAmount(account.current_balance, account.currency)}`}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
          borderBottomColor: theme.divider,
          borderBottomWidth: showDivider ? 1 : 0,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: currencyTokens.bg,
            borderColor: currencyTokens.border,
          },
        ]}
      >
        <Ionicons
          name={account.icon as keyof typeof Ionicons.glyphMap}
          size={18}
          color={currencyTokens.text}
        />
      </View>

      <View style={styles.metaColumn}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.accountName, { color: theme.textPrimary }]}
            numberOfLines={1}
          >
            {account.name}
          </Text>
        </View>
        <Text
          style={[styles.subtitle, { color: theme.textSecondary }]}
          numberOfLines={1}
        >
          {account.currency} · {ACCOUNT_TYPE_LABELS[account.type]}
        </Text>
      </View>

      <View style={styles.balanceColumn}>
        <Text
          style={[styles.balanceText, { color: theme.textPrimary }]}
          numberOfLines={1}
        >
          {formatCurrencyAmount(account.current_balance, account.currency, {
            showCode: account.currency === 'VES',
          })}
        </Text>
        {showEquivalent && (
          <Text
            style={[styles.equivalentText, { color: theme.textSecondary }]}
            numberOfLines={1}
          >
            ≈ {formatCurrencyAmount(equivalentInBase, baseCurrency, { showCode: false })}
            {' · '}
            {rateLabel} {formatRateDisplay(activeRateValue)}
          </Text>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: Ergonomics.minTouchSize + 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PastelSpacing.lg,
    paddingVertical: 12,
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: PastelRadii.card,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaColumn: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  accountName: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
  },
  balanceColumn: {
    alignItems: 'flex-end',
    maxWidth: '44%',
  },
  balanceText: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.2,
  },
  equivalentText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
});
