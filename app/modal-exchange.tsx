import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { fetchBcvRates } from '../src/services/bcvScraper';
import { useAmeliaStore } from '../src/store/useAmeliaStore';
import {
  Ergonomics,
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../src/theme/theme';
import { useAppTheme } from '../src/theme/useAppTheme';
import { formatRateDisplay } from '../src/utils/currency';

export default function ModalExchangeScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const exchangeRates = useAmeliaStore((s) => s.exchangeRates);
  const updateExchangeRates = useAmeliaStore((s) => s.updateExchangeRates);

  const [bcvText, setBcvText] = useState(String(exchangeRates.bcv_rate));
  const [customText, setCustomText] = useState(
    String(exchangeRates.custom_rate)
  );
  const [bcvEurRate, setBcvEurRate] = useState<number | null>(null);
  const [syncSource, setSyncSource] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSyncBcv = async () => {
    setSyncing(true);
    try {
      const result = await fetchBcvRates();
      setBcvText(String(result.usd));
      setBcvEurRate(result.eur);
      setSyncSource(
        result.source === 'bcv_direct' ? 'bcv.org.ve' : 'DolarApi (BCV)'
      );
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Sin conexión al BCV',
        err instanceof Error
          ? err.message
          : 'No se pudo sincronizar. Puedes editar la tasa manualmente.'
      );
    } finally {
      setSyncing(false);
    }
  };

  const handleSave = async () => {
    const bcv = Number(bcvText.replace(',', '.'));
    const custom = Number(customText.replace(',', '.'));

    if (
      !Number.isFinite(bcv) ||
      bcv <= 0 ||
      !Number.isFinite(custom) ||
      custom <= 0
    ) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert('Tasas inválidas', 'Ambas tasas deben ser mayores a cero.');
      return;
    }

    setSaving(true);
    try {
      await updateExchangeRates(bcv, custom);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Error',
        err instanceof Error
          ? err.message
          : 'No se pudieron actualizar las tasas.'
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
        <Text style={[styles.hint, { color: theme.textSecondary }]}>
          Sincroniza las tasas oficiales del BCV (USD y EUR) o ingrésalas
          manualmente para operar 100% offline.
        </Text>

        {/* Live BCV Scraper Button */}
        <Pressable
          disabled={syncing}
          onPress={handleSyncBcv}
          style={({ pressed }) => [
            styles.syncBtn,
            {
              backgroundColor: theme.primarySoft,
              borderColor: theme.primary,
              opacity: pressed || syncing ? 0.78 : 1,
            },
          ]}
        >
          {syncing ? (
            <ActivityIndicator size="small" color={theme.onPrimary} />
          ) : (
            <Ionicons
              name="refresh-outline"
              size={18}
              color={theme.onPrimary}
            />
          )}
          <Text style={[styles.syncBtnText, { color: theme.onPrimary }]}>
            {syncing ? 'Consultando BCV...' : 'Sincronizar BCV (USD y EUR)'}
          </Text>
        </Pressable>

        {bcvEurRate !== null && (
          <View
            style={[
              styles.eurBanner,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.eurLabel, { color: theme.textSecondary }]}>
              Euro oficial BCV ({syncSource})
            </Text>
            <Text style={[styles.eurValue, { color: theme.textPrimary }]}>
              {formatRateDisplay(bcvEurRate)} / EUR
            </Text>
          </View>
        )}

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          TASA OFICIAL BCV (BS. / USD)
        </Text>
        <TextInput
          value={bcvText}
          onChangeText={setBcvText}
          keyboardType="decimal-pad"
          style={[
            styles.input,
            { backgroundColor: theme.surfaceSubtle, color: theme.textPrimary },
          ]}
        />

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          TASA PERSONALIZADA (BS. / USD)
        </Text>
        <TextInput
          value={customText}
          onChangeText={setCustomText}
          keyboardType="decimal-pad"
          style={[
            styles.input,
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
            {saving ? 'Guardando...' : 'Guardar tasas'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: PastelSpacing.lg, gap: PastelSpacing.md },
  hint: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  syncBtn: {
    minHeight: Ergonomics.minTouchSize,
    borderRadius: PastelRadii.button,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  syncBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  eurBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: PastelRadii.card,
    borderWidth: 1,
  },
  eurLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  eurValue: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    letterSpacing: 0.6,
    marginTop: 4,
  },
  input: {
    minHeight: Ergonomics.minTouchSize + 4,
    borderRadius: PastelRadii.input,
    paddingHorizontal: 16,
    fontSize: 20,
    fontFamily: FontFamily.bold,
    fontVariant: ['tabular-nums'],
  },
  submitBtn: {
    minHeight: Ergonomics.minTouchSize + 2,
    borderRadius: PastelRadii.button,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: PastelSpacing.md,
  },
  submitText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
  },
});
