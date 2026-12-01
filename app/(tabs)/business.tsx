import React, { useMemo, useState } from 'react';
import {
  Alert,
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
import { SuccessCheckOverlay } from '../../src/components/common/SuccessCheckOverlay';
import { useBusiness } from '../../src/hooks/useBusiness';
import { useAmeliaStore } from '../../src/store/useAmeliaStore';
import {
  Ergonomics,
  FontFamily,
  PastelRadii,
  PastelSpacing,
} from '../../src/theme/theme';
import { useAppTheme } from '../../src/theme/useAppTheme';
import type { BusinessItem, PosCartLine } from '../../src/types/amelia';
import { convertCurrency, formatCurrencyAmount } from '../../src/utils/currency';

type BusinessSubTab = 'pos' | 'catalog' | 'customers' | 'suppliers';

export default function BusinessScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const accounts = useAmeliaStore((s) => s.accounts);
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const activeRateValue = useAmeliaStore((s) => s.activeRateValue);

  const {
    items,
    suppliers,
    customers,
    kpis,
    adjustStock,
    createSupplier,
    deleteSupplier,
    createCustomer,
    completePosSale,
    recordCustomerPayment,
  } = useBusiness();

  const [subTab, setSubTab] = useState<BusinessSubTab>('pos');
  const [cart, setCart] = useState<PosCartLine[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState(
    accounts[0]?.id ?? ''
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null
  );
  const [saleSuccess, setSaleSuccess] = useState(false);

  // Quick-add Customer / Supplier forms
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [supName, setSupName] = useState('');
  const [supCategory, setSupCategory] = useState('');
  const [supPhone, setSupPhone] = useState('');

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) ?? accounts[0],
    [accounts, selectedAccountId]
  );

  const cartTotalInAccount = useMemo(() => {
    if (!selectedAccount) return 0;
    return cart.reduce((sum, line) => {
      const unit = convertCurrency(
        line.item.sale_price,
        line.item.currency,
        selectedAccount.currency,
        activeRateValue
      );
      return sum + unit * line.quantity;
    }, 0);
  }, [cart, selectedAccount, activeRateValue]);

  const addToCart = (item: BusinessItem) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.item.id === item.id);
      if (idx >= 0) {
        return prev.map((l, i) =>
          i === idx ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateCartQty = (itemId: string, delta: number) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCart((prev) =>
      prev
        .map((l) =>
          l.item.id === itemId ? { ...l, quantity: l.quantity + delta } : l
        )
        .filter((l) => l.quantity > 0)
    );
  };

  const handleCheckout = async (isCredit = false) => {
    if (!selectedAccount) {
      Alert.alert('Cuenta requerida', 'Configura al menos una billetera.');
      return;
    }
    try {
      await completePosSale({
        lines: cart,
        account_id: selectedAccount.id,
        customer_id: selectedCustomerId,
        paid_amount: isCredit ? 0 : undefined,
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCart([]);
      setSaleSuccess(true);
    } catch (err) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'No se pudo cobrar',
        err instanceof Error ? err.message : 'Error en la venta POS.'
      );
    }
  };

  const handleQuickCustomerPayment = (customerId: string, name: string, dueUsd: number) => {
    if (!selectedAccount) return;
    Alert.alert(
      'Registrar abono',
      `¿Registrar pago total de ${formatCurrencyAmount(dueUsd, 'USD')} de ${name} en ${selectedAccount.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar pago',
          onPress: async () => {
            const amt = convertCurrency(
              dueUsd,
              'USD',
              selectedAccount.currency,
              activeRateValue
            );
            await recordCustomerPayment(customerId, selectedAccount.id, amt);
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
      {/* Compact Business KPI Bar */}
      <View style={[styles.kpiBar, { borderBottomColor: theme.divider }]}>
        <View style={styles.kpiItem}>
          <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
            Ventas hoy
          </Text>
          <Text style={[styles.kpiValue, { color: theme.tradingUp }]}>
            {formatCurrencyAmount(kpis.todaySalesBase, baseCurrency, {
              showCode: baseCurrency === 'VES',
            })}
          </Text>
        </View>
        <View style={[styles.kpiSep, { backgroundColor: theme.divider }]} />
        <View style={styles.kpiItem}>
          <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
            Por cobrar
          </Text>
          <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>
            {formatCurrencyAmount(kpis.totalReceivablesUSD, 'USD', {
              showCode: false,
            })}
          </Text>
        </View>
        <View style={[styles.kpiSep, { backgroundColor: theme.divider }]} />
        <View style={styles.kpiItem}>
          <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>
            Stock bajo
          </Text>
          <Text
            style={[
              styles.kpiValue,
              {
                color:
                  kpis.lowStockCount > 0 ? theme.tradingDown : theme.textPrimary,
              },
            ]}
          >
            {kpis.lowStockCount}
          </Text>
        </View>
      </View>

      {/* Binance-Style Underline Sub-Tabs */}
      <View style={[styles.subTabRow, { borderBottomColor: theme.divider }]}>
        {(
          [
            { key: 'pos', label: 'POS' },
            { key: 'catalog', label: 'Catálogo' },
            { key: 'customers', label: 'Clientes' },
            { key: 'suppliers', label: 'Proveedores' },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSubTab(tab.key);
              }}
              style={styles.subTabBtn}
            >
              <Text
                style={[
                  styles.subTabText,
                  {
                    color: active ? theme.textPrimary : theme.textSecondary,
                    fontFamily: active ? FontFamily.bold : FontFamily.medium,
                  },
                ]}
              >
                {tab.label}
              </Text>
              {active && (
                <View
                  style={[
                    styles.subTabLine,
                    { backgroundColor: theme.primary },
                  ]}
                />
              )}
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* POS TAB */}
        {subTab === 'pos' && (
          <View style={styles.sectionPad}>
            {items.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                  Crea tu primer producto o servicio
                </Text>
                <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                  Ej. Gorras, camisetas, diseño, asesorías. Luego toca para vender
                  desde el POS.
                </Text>
                <Pressable
                  onPress={() => router.push('/modal-business-item')}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                >
                  <Text
                    style={[styles.primaryBtnText, { color: theme.onPrimary }]}
                  >
                    + Agregar producto / servicio
                  </Text>
                </Pressable>
              </View>
            ) : (
              <>
                <Text style={[styles.miniLabel, { color: theme.textTertiary }]}>
                  TOCA PARA AGREGAR AL CARRITO
                </Text>
                <View style={styles.posGrid}>
                  {items.map((item) => {
                    const inCart = cart.find((l) => l.item.id === item.id);
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => addToCart(item)}
                        style={[
                          styles.posTile,
                          {
                            backgroundColor: inCart
                              ? theme.primarySoft
                              : theme.surfaceSubtle,
                            borderColor: inCart ? theme.primary : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.posTileName,
                            { color: theme.textPrimary },
                          ]}
                          numberOfLines={1}
                        >
                          {item.name}
                        </Text>
                        <Text
                          style={[
                            styles.posTilePrice,
                            { color: theme.onPrimary },
                          ]}
                        >
                          {formatCurrencyAmount(item.sale_price, item.currency)}
                        </Text>
                        <Text
                          style={[
                            styles.posTileMeta,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {item.item_type === 'service'
                            ? 'Servicio'
                            : `Stock: ${item.stock_qty}`}
                          {inCart ? ` · x${inCart.quantity}` : ''}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {cart.length > 0 && (
                  <View
                    style={[
                      styles.cartBox,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.cartTitle, { color: theme.textPrimary }]}
                    >
                      Carrito POS ({cart.reduce((s, l) => s + l.quantity, 0)})
                    </Text>

                    {cart.map((line) => (
                      <View
                        key={line.item.id}
                        style={[
                          styles.cartRow,
                          { borderBottomColor: theme.divider },
                        ]}
                      >
                        <Text
                          style={[
                            styles.cartItemName,
                            { color: theme.textPrimary },
                          ]}
                          numberOfLines={1}
                        >
                          {line.item.name}
                        </Text>
                        <View style={styles.qtyControls}>
                          <Pressable
                            onPress={() => updateCartQty(line.item.id, -1)}
                            style={[
                              styles.qtyBtn,
                              { backgroundColor: theme.surfaceSubtle },
                            ]}
                          >
                            <Text style={{ color: theme.textPrimary }}>-</Text>
                          </Pressable>
                          <Text
                            style={[
                              styles.qtyVal,
                              { color: theme.textPrimary },
                            ]}
                          >
                            {line.quantity}
                          </Text>
                          <Pressable
                            onPress={() => updateCartQty(line.item.id, 1)}
                            style={[
                              styles.qtyBtn,
                              { backgroundColor: theme.surfaceSubtle },
                            ]}
                          >
                            <Text style={{ color: theme.textPrimary }}>+</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))}

                    <Text
                      style={[styles.miniLabel, { color: theme.textTertiary }]}
                    >
                      RECIBIR PAGO EN
                    </Text>
                    <View style={styles.chipRow}>
                      {accounts.map((acc) => {
                        const active = acc.id === selectedAccount?.id;
                        return (
                          <Pressable
                            key={acc.id}
                            onPress={() => setSelectedAccountId(acc.id)}
                            style={[
                              styles.smallChip,
                              {
                                backgroundColor: active
                                  ? theme.primarySoft
                                  : theme.surfaceSubtle,
                                borderColor: active
                                  ? theme.primary
                                  : theme.border,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.smallChipText,
                                {
                                  color: active
                                    ? theme.onPrimary
                                    : theme.textSecondary,
                                },
                              ]}
                            >
                              {acc.name} ({acc.currency})
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    {customers.length > 0 && (
                      <>
                        <Text
                          style={[
                            styles.miniLabel,
                            { color: theme.textTertiary },
                          ]}
                        >
                          CLIENTE (OPCIONAL / PARA FIADO)
                        </Text>
                        <View style={styles.chipRow}>
                          {customers.map((c) => {
                            const active = c.id === selectedCustomerId;
                            return (
                              <Pressable
                                key={c.id}
                                onPress={() =>
                                  setSelectedCustomerId(active ? null : c.id)
                                }
                                style={[
                                  styles.smallChip,
                                  {
                                    backgroundColor: active
                                      ? theme.primarySoft
                                      : theme.surfaceSubtle,
                                    borderColor: active
                                      ? theme.primary
                                      : theme.border,
                                  },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.smallChipText,
                                    {
                                      color: active
                                        ? theme.onPrimary
                                        : theme.textSecondary,
                                    },
                                  ]}
                                >
                                  {c.name}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                      </>
                    )}

                    <View style={styles.checkoutFooter}>
                      <Text
                        style={[
                          styles.totalAmount,
                          { color: theme.textPrimary },
                        ]}
                      >
                        Total:{' '}
                        {selectedAccount
                          ? formatCurrencyAmount(
                              cartTotalInAccount,
                              selectedAccount.currency
                            )
                          : '$ 0.00'}
                      </Text>
                      <View style={styles.checkoutButtons}>
                        <Pressable
                          onPress={() => handleCheckout(false)}
                          style={[
                            styles.primaryBtn,
                            { backgroundColor: theme.primary, flex: 1 },
                          ]}
                        >
                          <Text
                            style={[
                              styles.primaryBtnText,
                              { color: theme.onPrimary },
                            ]}
                          >
                            Cobrar ahora
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={() => handleCheckout(true)}
                          style={[
                            styles.secondaryBtn,
                            {
                              backgroundColor: theme.surfaceSubtle,
                              borderColor: theme.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.secondaryBtnText,
                              { color: theme.textPrimary },
                            ]}
                          >
                            A crédito
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        )}

        {/* CATALOG TAB */}
        {subTab === 'catalog' && (
          <View style={styles.sectionPad}>
            <Pressable
              onPress={() => router.push('/modal-business-item')}
              style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.primaryBtnText, { color: theme.onPrimary }]}>
                + Nuevo producto o servicio
              </Text>
            </Pressable>

            {items.map((item) => (
              <View
                key={item.id}
                style={[styles.listRow, { borderBottomColor: theme.divider }]}
              >
                <View style={styles.rowMeta}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                    {item.item_type === 'service'
                      ? 'Servicio'
                      : `Stock: ${item.stock_qty} · Costo: ${formatCurrencyAmount(item.cost_price, item.currency)}`}
                  </Text>
                </View>
                <View style={styles.rowRight}>
                  <Text
                    style={[styles.rowPrice, { color: theme.textPrimary }]}
                  >
                    {formatCurrencyAmount(item.sale_price, item.currency)}
                  </Text>
                  {item.item_type === 'product' && (
                    <Pressable
                      onPress={() => void adjustStock(item.id, 1)}
                      style={[
                        styles.restockPill,
                        { backgroundColor: theme.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.restockText,
                          { color: theme.onPrimary },
                        ]}
                      >
                        +1 stock
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* CUSTOMERS TAB */}
        {subTab === 'customers' && (
          <View style={styles.sectionPad}>
            <View style={styles.inlineForm}>
              <TextInput
                value={custName}
                onChangeText={setCustName}
                placeholder="Nombre del cliente"
                placeholderTextColor={theme.textTertiary}
                style={[
                  styles.inlineInput,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    color: theme.textPrimary,
                  },
                ]}
              />
              <TextInput
                value={custPhone}
                onChangeText={setCustPhone}
                placeholder="Teléfono (opcional)"
                placeholderTextColor={theme.textTertiary}
                keyboardType="phone-pad"
                style={[
                  styles.inlineInput,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    color: theme.textPrimary,
                  },
                ]}
              />
              <Pressable
                onPress={async () => {
                  try {
                    await createCustomer({ name: custName, phone: custPhone });
                    setCustName('');
                    setCustPhone('');
                    void Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success
                    );
                  } catch (e) {
                    Alert.alert(
                      'Error',
                      e instanceof Error ? e.message : 'Error'
                    );
                  }
                }}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                <Text
                  style={[styles.primaryBtnText, { color: theme.onPrimary }]}
                >
                  Agregar cliente
                </Text>
              </Pressable>
            </View>

            {customers.map((c) => (
              <View
                key={c.id}
                style={[styles.listRow, { borderBottomColor: theme.divider }]}
              >
                <View style={styles.rowMeta}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                    {c.name}
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                    {c.phone || 'Sin teléfono'}
                  </Text>
                </View>
                <View style={styles.rowRight}>
                  <Text
                    style={[
                      styles.rowPrice,
                      {
                        color:
                          c.balance_due > 0
                            ? theme.tradingDown
                            : theme.tradingUp,
                      },
                    ]}
                  >
                    {c.balance_due > 0
                      ? `Debe ${formatCurrencyAmount(c.balance_due, 'USD', { showCode: false })}`
                      : 'Solvente'}
                  </Text>
                  {c.balance_due > 0 && (
                    <Pressable
                      onPress={() =>
                        handleQuickCustomerPayment(c.id, c.name, c.balance_due)
                      }
                      style={[
                        styles.restockPill,
                        { backgroundColor: theme.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.restockText,
                          { color: theme.onPrimary },
                        ]}
                      >
                        Registrar abono
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* SUPPLIERS TAB */}
        {subTab === 'suppliers' && (
          <View style={styles.sectionPad}>
            <View style={styles.inlineForm}>
              <TextInput
                value={supName}
                onChangeText={setSupName}
                placeholder="Nombre del proveedor"
                placeholderTextColor={theme.textTertiary}
                style={[
                  styles.inlineInput,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    color: theme.textPrimary,
                  },
                ]}
              />
              <TextInput
                value={supCategory}
                onChangeText={setSupCategory}
                placeholder="Rubro (ej. Gorras, Telas, Empaques)"
                placeholderTextColor={theme.textTertiary}
                style={[
                  styles.inlineInput,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    color: theme.textPrimary,
                  },
                ]}
              />
              <TextInput
                value={supPhone}
                onChangeText={setSupPhone}
                placeholder="Teléfono / WhatsApp"
                placeholderTextColor={theme.textTertiary}
                keyboardType="phone-pad"
                style={[
                  styles.inlineInput,
                  {
                    backgroundColor: theme.surfaceSubtle,
                    color: theme.textPrimary,
                  },
                ]}
              />
              <Pressable
                onPress={async () => {
                  try {
                    await createSupplier({
                      name: supName,
                      category: supCategory,
                      phone: supPhone,
                    });
                    setSupName('');
                    setSupCategory('');
                    setSupPhone('');
                    void Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success
                    );
                  } catch (e) {
                    Alert.alert(
                      'Error',
                      e instanceof Error ? e.message : 'Error'
                    );
                  }
                }}
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
              >
                <Text
                  style={[styles.primaryBtnText, { color: theme.onPrimary }]}
                >
                  Agregar proveedor
                </Text>
              </Pressable>
            </View>

            {suppliers.map((s) => (
              <View
                key={s.id}
                style={[styles.listRow, { borderBottomColor: theme.divider }]}
              >
                <View style={styles.rowMeta}>
                  <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>
                    {s.name}
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                    {[s.category, s.phone].filter(Boolean).join(' · ') ||
                      'Proveedor local'}
                  </Text>
                </View>
                <Pressable
                  onPress={() => void deleteSupplier(s.id)}
                  hitSlop={Ergonomics.hitSlop}
                >
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color={theme.textTertiary}
                  />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <SuccessCheckOverlay
        visible={saleSuccess}
        title="¡Venta registrada!"
        subtitle="Inventario y saldo actualizados"
        onAnimationEnd={() => setSaleSuccess(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  kpiBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PastelSpacing.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  kpiItem: { flex: 1, gap: 2 },
  kpiLabel: { fontFamily: FontFamily.medium, fontSize: 11 },
  kpiValue: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  kpiSep: { width: 1, height: 26, marginHorizontal: 10 },
  subTabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingHorizontal: PastelSpacing.sm,
  },
  subTabBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    position: 'relative',
  },
  subTabText: { fontSize: 13 },
  subTabLine: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    width: 28,
    borderRadius: PastelRadii.pill,
  },
  scrollContent: { paddingBottom: 40 },
  sectionPad: { padding: PastelSpacing.lg, gap: 12 },
  miniLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  emptyBox: { alignItems: 'center', paddingVertical: 32, gap: 10 },
  emptyTitle: { fontFamily: FontFamily.bold, fontSize: 16 },
  emptySub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  posGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  posTile: {
    width: '48%',
    borderRadius: PastelRadii.card,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  posTileName: { fontFamily: FontFamily.semiBold, fontSize: 14 },
  posTilePrice: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  posTileMeta: { fontFamily: FontFamily.regular, fontSize: 11 },
  cartBox: {
    marginTop: 8,
    borderRadius: PastelRadii.card,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cartTitle: { fontFamily: FontFamily.bold, fontSize: 15 },
  cartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  cartItemName: { fontFamily: FontFamily.medium, fontSize: 13, flex: 1 },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyVal: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  smallChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: PastelRadii.badge,
    borderWidth: 1,
  },
  smallChipText: { fontFamily: FontFamily.medium, fontSize: 12 },
  checkoutFooter: { gap: 10, marginTop: 4 },
  totalAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
  checkoutButtons: { flexDirection: 'row', gap: 8 },
  primaryBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: PastelRadii.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { fontFamily: FontFamily.semiBold, fontSize: 14 },
  secondaryBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: PastelRadii.button,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { fontFamily: FontFamily.semiBold, fontSize: 13 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  rowMeta: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: FontFamily.semiBold, fontSize: 14 },
  rowSub: { fontFamily: FontFamily.regular, fontSize: 12 },
  rowRight: { alignItems: 'flex-end', gap: 4 },
  rowPrice: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  restockPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: PastelRadii.badge,
  },
  restockText: { fontFamily: FontFamily.semiBold, fontSize: 11 },
  inlineForm: { gap: 8, marginBottom: 8 },
  inlineInput: {
    minHeight: 44,
    borderRadius: PastelRadii.input,
    paddingHorizontal: 12,
    fontFamily: FontFamily.regular,
    fontSize: 14,
  },
});
