import React, { useState } from 'react';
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
import * as Haptics from 'expo-haptics';
import { useGoals } from '../src/hooks/useGoals';
import { SuccessCheckOverlay } from '../src/components/common/SuccessCheckOverlay';
import {
  Ergonomics,
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../src/theme/theme';
import { useAppTheme } from '../src/theme/useAppTheme';
import type { CurrencyCode } from '../src/types/amelia';

const CURRENCIES: CurrencyCode[] = ['USD', 'USDT', 'VES'];

export default function ModalGoalScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { createGoal } = useGoals();

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [daysHorizon, setDaysHorizon] = useState('90');
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [createdGoalTitle, setCreatedGoalTitle] = useState('');

  const handleSave = async () => {
    const parsedTarget = Number(targetAmount.replace(',', '.'));
    const parsedDays = Math.max(Number(daysHorizon) || 30, 1);

    if (!title.trim() || !Number.isFinite(parsedTarget) || parsedTarget <= 0) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Campos incompletos',
        'Ingresa un título y un monto objetivo válido.'
      );
      return;
    }

    const deadlineDate = new Date(
      Date.now() + parsedDays * 24 * 60 * 60 * 1000
    ).toISOString();

    setSaving(true);
    try {
      await createGoal({
        title,
        target_amount: parsedTarget,
        currency,
        deadline: deadlineDate,
        color: 'lilac',
        enableNudge: true,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCreatedGoalTitle(title.trim());
      setShowSuccess(true);
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo crear la meta.'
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
        <Text style={[styles.label, { color: theme.textTertiary }]}>
          NOMBRE DE LA META
        </Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Fondo de emergencia, Laptop, Viaje"
          placeholderTextColor={theme.textTertiary}
          style={[
            styles.input,
            { backgroundColor: theme.surfaceSubtle, color: theme.textPrimary },
          ]}
        />

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          MONEDA
        </Text>
        <View style={styles.currencyRow}>
          {CURRENCIES.map((code) => {
            const active = currency === code;
            const cToken = theme.currencies[code];
            return (
              <Pressable
                key={code}
                onPress={() => {
                  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setCurrency(code);
                }}
                style={[
                  styles.currencyChip,
                  {
                    backgroundColor: active ? cToken.bg : theme.surfaceSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.currencyText,
                    { color: active ? cToken.text : theme.textSecondary },
                  ]}
                >
                  {code}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          MONTO OBJETIVO ({currency})
        </Text>
        <TextInput
          value={targetAmount}
          onChangeText={setTargetAmount}
          placeholder="500.00"
          placeholderTextColor={theme.textTertiary}
          keyboardType="decimal-pad"
          style={[
            styles.input,
            styles.numericInput,
            { backgroundColor: theme.surfaceSubtle, color: theme.textPrimary },
          ]}
        />

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          PLAZO (DÍAS)
        </Text>
        <TextInput
          value={daysHorizon}
          onChangeText={setDaysHorizon}
          placeholder="90"
          placeholderTextColor={theme.textTertiary}
          keyboardType="number-pad"
          style={[
            styles.input,
            styles.numericInput,
            { backgroundColor: theme.surfaceSubtle, color: theme.textPrimary },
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
            {saving ? 'Creando...' : 'Crear meta'}
          </Text>
        </Pressable>
      </ScrollView>

      <SuccessCheckOverlay
        visible={showSuccess}
        title="¡Meta creada!"
        subtitle={createdGoalTitle}
        onAnimationEnd={() => {
          setShowSuccess(false);
          router.back();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: PastelSpacing.lg, gap: PastelSpacing.md },
  label: { fontSize: 11, fontWeight: '600', letterSpacing: 0.7, marginTop: 4 },
  input: {
    minHeight: Ergonomics.minTouchSize + 4,
    borderRadius: PastelRadii.input,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  numericInput: { fontVariant: ['tabular-nums'], fontWeight: '600' },
  currencyRow: { flexDirection: 'row', gap: PastelSpacing.sm },
  currencyChip: {
    flex: 1,
    minHeight: Ergonomics.minTouchSize,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyText: { fontSize: 14, fontWeight: '600' },
  submitBtn: {
    minHeight: Ergonomics.minTouchSize + 4,
    borderRadius: PastelRadii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: PastelSpacing.md,
  },
  submitText: { fontSize: 15, fontWeight: '600' },
});
