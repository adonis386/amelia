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
import { useBusiness } from '../src/hooks/useBusiness';
import {
  Ergonomics,
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../src/theme/theme';
import { useAppTheme } from '../src/theme/useAppTheme';
import type { BusinessItemType, CurrencyCode } from '../src/types/amelia';

const CURRENCIES: CurrencyCode[] = ['USD', 'VES', 'USDT'];

export default function ModalBusinessItemScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { createItem, suppliers } = useBusiness();

  const [itemType, setItemType] = useState<BusinessItemType>('product');
  const [name, setName] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [stockQty, setStockQty] = useState('10');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [supplierId, setSupplierId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const parsedSale = Number(salePrice.replace(',', '.'));
    const parsedCost = Number(costPrice.replace(',', '.')) || 0;
    const parsedStock = Math.max(0, Math.floor(Number(stockQty) || 0));

    if (!name.trim() || !Number.isFinite(parsedSale) || parsedSale <= 0) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Datos incompletos',
        'Ingresa un nombre y un precio de venta válido.'
      );
      return;
    }

    setSaving(true);
    try {
      await createItem({
        name,
        item_type: itemType,
        sale_price: parsedSale,
        cost_price: parsedCost,
        currency,
        stock_qty: itemType === 'product' ? parsedStock : 0,
        supplier_id: supplierId,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Error',
        err instanceof Error ? err.message : 'No se pudo guardar.'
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
        <View style={[styles.segment, { backgroundColor: theme.surfaceSubtle }]}>
          {(
            [
              { key: 'product', label: 'Producto físico' },
              { key: 'service', label: 'Servicio' },
            ] as const
          ).map((t) => {
            const active = itemType === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setItemType(t.key)}
                style={[
                  styles.segBtn,
                  active && {
                    backgroundColor: theme.surface,
                    borderColor: theme.primary,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segText,
                    { color: active ? theme.textPrimary : theme.textSecondary },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          NOMBRE (EJ. GORRA NEGRA, DISEÑO LOGO)
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nombre del producto o servicio"
          placeholderTextColor={theme.textTertiary}
          style={[
            styles.input,
            { backgroundColor: theme.surfaceSubtle, color: theme.textPrimary },
          ]}
        />

        <Text style={[styles.label, { color: theme.textTertiary }]}>MONEDA</Text>
        <View style={styles.currencyRow}>
          {CURRENCIES.map((c) => {
            const active = currency === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCurrency(c)}
                style={[
                  styles.currChip,
                  {
                    backgroundColor: active
                      ? theme.primarySoft
                      : theme.surfaceSubtle,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.currText,
                    { color: active ? theme.onPrimary : theme.textSecondary },
                  ]}
                >
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          PRECIO DE VENTA ({currency})
        </Text>
        <TextInput
          value={salePrice}
          onChangeText={setSalePrice}
          placeholder="15.00"
          placeholderTextColor={theme.textTertiary}
          keyboardType="decimal-pad"
          style={[
            styles.input,
            styles.numInput,
            { backgroundColor: theme.surfaceSubtle, color: theme.textPrimary },
          ]}
        />

        <Text style={[styles.label, { color: theme.textTertiary }]}>
          COSTO UNITARIO ({currency}) · OPCIONAL
        </Text>
        <TextInput
          value={costPrice}
          onChangeText={setCostPrice}
          placeholder="8.00"
          placeholderTextColor={theme.textTertiary}
          keyboardType="decimal-pad"
          style={[
            styles.input,
            styles.numInput,
            { backgroundColor: theme.surfaceSubtle, color: theme.textPrimary },
          ]}
        />

        {itemType === 'product' && (
          <>
            <Text style={[styles.label, { color: theme.textTertiary }]}>
              STOCK INICIAL
            </Text>
            <TextInput
              value={stockQty}
              onChangeText={setStockQty}
              placeholder="10"
              placeholderTextColor={theme.textTertiary}
              keyboardType="number-pad"
              style={[
                styles.input,
                styles.numInput,
                {
                  backgroundColor: theme.surfaceSubtle,
                  color: theme.textPrimary,
                },
              ]}
            />
          </>
        )}

        {suppliers.length > 0 && (
          <>
            <Text style={[styles.label, { color: theme.textTertiary }]}>
              PROVEEDOR (OPCIONAL)
            </Text>
            <View style={styles.supWrap}>
              {suppliers.map((s) => {
                const active = supplierId === s.id;
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => setSupplierId(active ? null : s.id)}
                    style={[
                      styles.currChip,
                      {
                        backgroundColor: active
                          ? theme.primarySoft
                          : theme.surfaceSubtle,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.currText,
                        {
                          color: active ? theme.onPrimary : theme.textSecondary,
                        },
                      ]}
                    >
                      {s.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        <Pressable
          disabled={saving}
          onPress={handleSave}
          style={[
            styles.submitBtn,
            {
              backgroundColor: theme.primary,
              opacity: saving ? 0.75 : 1,
            },
          ]}
        >
          <Text style={[styles.submitText, { color: theme.onPrimary }]}>
            {saving ? 'Guardando...' : 'Guardar en catálogo'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: PastelSpacing.lg, gap: PastelSpacing.md },
  segment: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: PastelRadii.button,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: { fontFamily: FontFamily.semiBold, fontSize: 13 },
  label: { fontFamily: FontFamily.semiBold, fontSize: 11, letterSpacing: 0.6 },
  input: {
    minHeight: Ergonomics.minTouchSize,
    borderRadius: PastelRadii.input,
    paddingHorizontal: 14,
    fontFamily: FontFamily.regular,
    fontSize: 15,
  },
  numInput: { fontFamily: FontFamily.bold, fontVariant: ['tabular-nums'] },
  currencyRow: { flexDirection: 'row', gap: 8 },
  supWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  currChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: PastelRadii.button,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currText: { fontFamily: FontFamily.semiBold, fontSize: 13 },
  submitBtn: {
    minHeight: Ergonomics.minTouchSize,
    borderRadius: PastelRadii.button,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitText: { fontFamily: FontFamily.semiBold, fontSize: 15 },
});
