import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTransactions } from '../src/hooks/useTransactions';
import { useAmeliaStore } from '../src/store/useAmeliaStore';
import {
  Ergonomics,
  PastelRadii,
  PastelSpacing,
  PastelTypography,
  getAccentToken,
} from '../src/theme/theme';
import { useAppTheme } from '../src/theme/useAppTheme';
import type { TransactionType } from '../src/types/amelia';
import {
  calculateTransactionConversion,
  formatCurrencyAmount,
  formatRateDisplay,
} from '../src/utils/currency';

export default function ModalTransactionScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const accounts = useAmeliaStore((s) => s.accounts);
  const categories = useAmeliaStore((s) => s.categories);
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const activeRateValue = useAmeliaStore((s) => s.activeRateValue);
  const activeRateSource = useAmeliaStore((s) => s.activeRateSource);
  const { createTransaction } = useTransactions();

  const [txType, setTxType] = useState<TransactionType>('expense');
  const [amountText, setAmountText] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState(
    accounts[0]?.id ?? ''
  );
  const [targetAccountId, setTargetAccountId] = useState(accounts[1]?.id ?? '');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  );
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) ?? accounts[0],
    [accounts, selectedAccountId]
  );

  const filteredCategories = useMemo(
    () =>
      categories.filter((c) =>
        txType === 'income' ? c.type === 'income' : c.type === 'expense'
      ),
    [categories, txType]
  );

  const numericAmount = Number(amountText.replace(',', '.')) || 0;

  const previewConversion = useMemo(() => {
    if (!selectedAccount || numericAmount <= 0) return null;
    return calculateTransactionConversion(
      numericAmount,
      selectedAccount.currency,
      baseCurrency,
      activeRateValue
    );
  }, [selectedAccount, numericAmount, baseCurrency, activeRateValue]);

  const handleSave = async () => {
    if (!selectedAccount) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('Cuenta requerida', 'Selecciona una cuenta origen.');
      return;
    }

    if (numericAmount <= 0) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('Monto inválido', 'Ingresa un monto mayor que cero.');
      return;
    }

    setSaving(true);
    try {
      await createTransaction({
        account_id: selectedAccount.id,
        category_id:
          txType === 'transfer'
            ? null
            : (selectedCategoryId ?? filteredCategories[0]?.id ?? null),
        amount: numericAmount,
        type: txType,
        note,
        target_account_id: txType === 'transfer' ? targetAccountId : null,
      });

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'No se pudo registrar',
        err instanceof Error ? err.message : 'Error inesperado.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: theme.canvas }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Minimal Segmented Type Switcher */}
        <View
          style={[styles.segmentBar, { backgroundColor: theme.surfaceSubtle }]}
        >
          {(
            [
              { key: 'expense', label: 'Gasto' },
              { key: 'income', label: 'Ingreso' },
              { key: 'transfer', label: 'Cambio' },
            ] as const
          ).map((item) => {
            const active = txType === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setTxType(item.key);
                  setSelectedCategoryId(null);
                }}
                style={[
                  styles.segmentChip,
                  active && {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    {
                      color: active ? theme.textPrimary : theme.textSecondary,
                      fontWeight: active ? '600' : '500',
                    },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Clean Borderless Amount Area */}
        <View style={[styles.amountBlock, { borderBottomColor: theme.divider }]}>
          <Text style={[styles.stepLabel, { color: theme.textTertiary }]}>
            MONTO EN {selectedAccount?.currency ?? 'USD'}
          </Text>
          <TextInput
            value={amountText}
            onChangeText={setAmountText}
            placeholder="0.00"
            placeholderTextColor={theme.textTertiary}
            keyboardType="decimal-pad"
            autoFocus
            style={[
              PastelTypography.displayBalance,
              styles.amountInput,
              { color: theme.textPrimary },
            ]}
          />
          {previewConversion && selectedAccount && (
            <Text style={[styles.previewText, { color: theme.textSecondary }]}>
              ≈{' '}
              {formatCurrencyAmount(
                previewConversion.amountInBaseCurrency,
                baseCurrency
              )}{' '}
              · {activeRateSource === 'bcv' ? 'BCV' : 'Pers.'}{' '}
              {formatRateDisplay(activeRateValue)}
            </Text>
          )}
        </View>

        {/* Origin Account */}
        <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>
          CUENTA ORIGEN
        </Text>
        <View style={styles.chipWrap}>
          {accounts.map((acc) => {
            const selected = acc.id === selectedAccount?.id;
            const cToken = theme.currencies[acc.currency];
            return (
              <Pressable
                key={acc.id}
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedAccountId(acc.id);
                }}
                style={[
                  styles.selectorChip,
                  {
                    backgroundColor: selected ? cToken.bg : theme.surfaceSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.selectorChipText,
                    { color: selected ? cToken.text : theme.textSecondary },
                  ]}
                >
                  {acc.name} · {acc.currency}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {txType === 'transfer' ? (
          <>
            <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>
              CUENTA DESTINO
            </Text>
            <View style={styles.chipWrap}>
              {accounts
                .filter((a) => a.id !== selectedAccount?.id)
                .map((acc) => {
                  const selected = acc.id === targetAccountId;
                  const cToken = theme.currencies[acc.currency];
                  return (
                    <Pressable
                      key={acc.id}
                      onPress={() => {
                        void Haptics.impactAsync(
                          Haptics.ImpactFeedbackStyle.Light
                        );
                        setTargetAccountId(acc.id);
                      }}
                      style={[
                        styles.selectorChip,
                        {
                          backgroundColor: selected
                            ? cToken.bg
                            : theme.surfaceSubtle,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.selectorChipText,
                          {
                            color: selected ? cToken.text : theme.textSecondary,
                          },
                        ]}
                      >
                        {acc.name} · {acc.currency}
                      </Text>
                    </Pressable>
                  );
                })}
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.sectionLabel, { color: theme.textTertiary }]}>
              CATEGORÍA
            </Text>
            <View style={styles.chipWrap}>
              {filteredCategories.map((cat) => {
                const selected =
                  (selectedCategoryId ?? filteredCategories[0]?.id) === cat.id;
                const accent = getAccentToken(theme, cat.color);
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => {
                      void Haptics.impactAsync(
                        Haptics.ImpactFeedbackStyle.Light
                      );
                      setSelectedCategoryId(cat.id);
                    }}
                    style={[
                      styles.selectorChip,
                      {
                        backgroundColor: selected
                          ? accent.bg
                          : theme.surfaceSubtle,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon as keyof typeof Ionicons.glyphMap}
                      size={15}
                      color={selected ? accent.text : theme.textSecondary}
                    />
                    <Text
                      style={[
                        styles.selectorChipText,
                        { color: selected ? accent.text : theme.textSecondary },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Nota opcional"
          placeholderTextColor={theme.textTertiary}
          style={[
            styles.noteInput,
            {
              backgroundColor: theme.surfaceSubtle,
              color: theme.textPrimary,
            },
          ]}
        />

        <Pressable
          disabled={saving}
          onPress={handleSave}
          style={({ pressed }) => [
            styles.submitBtn,
            {
              backgroundColor: theme.ctaPrimary.bg,
              opacity: pressed || saving ? 0.82 : 1,
            },
          ]}
        >
          <Text style={[styles.submitText, { color: theme.ctaPrimary.text }]}>
            {saving ? 'Guardando...' : 'Guardar movimiento'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: PastelSpacing.lg, gap: PastelSpacing.md, paddingBottom: 40 },
  segmentBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: PastelRadii.button,
    gap: 4,
  },
  segmentChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: { fontSize: 13 },
  amountBlock: {
    paddingVertical: PastelSpacing.md,
    borderBottomWidth: 1,
  },
  stepLabel: { fontSize: 11, fontWeight: '600', letterSpacing: 0.7 },
  amountInput: {
    marginTop: 6,
    paddingVertical: 4,
    fontVariant: ['tabular-nums'],
  },
  previewText: {
    fontSize: 13,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.7,
    marginTop: 6,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  selectorChip: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: PastelRadii.pill,
  },
  selectorChipText: { fontSize: 13, fontWeight: '600' },
  noteInput: {
    minHeight: Ergonomics.minTouchSize,
    borderRadius: PastelRadii.input,
    paddingHorizontal: 16,
    fontSize: 15,
    marginTop: 4,
  },
  submitBtn: {
    minHeight: Ergonomics.minTouchSize + 4,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: PastelSpacing.sm,
  },
  submitText: { fontSize: 15, fontWeight: '600' },
});
