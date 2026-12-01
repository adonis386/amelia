import React from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTransactions } from '../../src/hooks/useTransactions';
import { useAmeliaStore } from '../../src/store/useAmeliaStore';
import {
  Ergonomics,
  PastelRadii,
  PastelSpacing,
  getAccentToken,
} from '../../src/theme/theme';
import { useAppTheme } from '../../src/theme/useAppTheme';
import { formatCurrencyAmount, formatRateDisplay } from '../../src/utils/currency';

export default function TransactionsScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const { transactions, accountById, categoryById, deleteTransaction } =
    useTransactions();

  const handleDelete = (id: string) => {
    Alert.alert(
      'Eliminar movimiento',
      'Se revertirá el saldo de la cuenta asociada automáticamente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await deleteTransaction(id);
            void Haptics.notificationAsync(
              Haptics.NotificationFeedbackType.Success
            );
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.canvas }]}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: theme.surfaceSubtle },
              ]}
            >
              <Ionicons
                name="receipt-outline"
                size={24}
                color={theme.textTertiary}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              Sin actividad todavía
            </Text>
            <Text style={[styles.emptyBody, { color: theme.textSecondary }]}>
              Registra tus ingresos, gastos o cambios de divisa en 2 pasos.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const account = accountById.get(item.account_id);
          const category = item.category_id
            ? categoryById.get(item.category_id)
            : undefined;
          const accent = category
            ? getAccentToken(theme, category.color)
            : item.type === 'transfer'
              ? theme.accents.sky
              : theme.accents.mint;

          const sign =
            item.type === 'income' ? '+' : item.type === 'expense' ? '-' : '⇄';
          const amountColor =
            item.type === 'income'
              ? theme.status.incomeText
              : item.type === 'expense'
                ? theme.textPrimary
                : theme.accents.sky.text;

          return (
            <Pressable
              onLongPress={() => handleDelete(item.id)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: pressed ? theme.surfaceSubtle : theme.surface,
                  borderBottomColor: theme.divider,
                  borderBottomWidth: index < transactions.length - 1 ? 1 : 0,
                },
              ]}
            >
              <View style={[styles.iconCircle, { backgroundColor: accent.bg }]}>
                <Ionicons
                  name={
                    (category?.icon ??
                      (item.type === 'transfer'
                        ? 'swap-horizontal-outline'
                        : 'cash-outline')) as keyof typeof Ionicons.glyphMap
                  }
                  size={19}
                  color={accent.text}
                />
              </View>

              <View style={styles.meta}>
                <Text
                  style={[styles.title, { color: theme.textPrimary }]}
                  numberOfLines={1}
                >
                  {category?.name ??
                    (item.type === 'transfer' ? 'Transferencia' : 'Movimiento')}
                </Text>
                <Text
                  style={[styles.subtitle, { color: theme.textSecondary }]}
                  numberOfLines={1}
                >
                  {account?.name ?? 'Cuenta'}
                  {item.note ? ` · ${item.note}` : ''}
                </Text>
              </View>

              <View style={styles.amountCol}>
                <Text style={[styles.amount, { color: amountColor }]}>
                  {sign} {formatCurrencyAmount(item.amount, item.currency)}
                </Text>
                <Text style={[styles.baseEquiv, { color: theme.textSecondary }]}>
                  ≈ {formatCurrencyAmount(item.amount_in_base_currency, baseCurrency)}
                  {item.currency === 'VES'
                    ? ` · ${formatRateDisplay(item.exchange_rate)}`
                    : ''}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />

      <Pressable
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push('/modal-transaction');
        }}
        accessibilityRole="button"
        accessibilityLabel="Nuevo movimiento"
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: theme.ctaPrimary.bg,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Ionicons name="add" size={26} color={theme.ctaPrimary.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { paddingBottom: 104 },
  emptyBox: {
    paddingHorizontal: PastelSpacing.xxl,
    paddingTop: 72,
    alignItems: 'center',
    gap: 8,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600' },
  emptyBody: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: PastelSpacing.lg,
    paddingVertical: 14,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: { flex: 1, gap: 2 },
  title: { fontSize: 15, fontWeight: '600' },
  subtitle: { fontSize: 12 },
  amountCol: { alignItems: 'flex-end' },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  baseEquiv: {
    fontSize: 11,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  fab: {
    position: 'absolute',
    right: PastelSpacing.lg,
    bottom: PastelSpacing.lg,
    width: Ergonomics.minTouchSize + 8,
    height: Ergonomics.minTouchSize + 8,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
