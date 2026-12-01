import React, { useMemo, useState } from 'react';
import type { Currency } from './PersonalFinancePlan';

export interface PosWallet {
  id: string;
  name: string;
  currency: Currency;
  balance: number;
}

export interface PosProduct {
  id: string;
  name: string;
  priceUsd: number;
  stock: number;
  type: 'product' | 'service';
}

export interface PosCustomer {
  id: string;
  name: string;
  phone: string;
  balanceDueUsd: number;
}

export interface PosSupplier {
  id: string;
  name: string;
  category: string;
  phone: string;
}

interface Props {
  wallets: PosWallet[];
  activeRate: number;
  items: PosProduct[];
  customers: PosCustomer[];
  suppliers: PosSupplier[];
  todaySalesUsd: number;
  onAddProduct: (item: PosProduct) => void;
  onDeleteProduct: (id: string) => void;
  onCheckout: (params: {
    cart: Record<string, number>;
    totalUsd: number;
    walletId: string;
    customerId: string | null;
    isCredit: boolean;
  }) => void;
  onAddCustomer: (c: PosCustomer) => void;
  onSettleCustomer: (c: PosCustomer, walletId: string) => void;
  onAddSupplier: (s: PosSupplier) => void;
  onDeleteSupplier: (id: string) => void;
}

type PosSubTab = 'pos' | 'customers' | 'suppliers';

function fmt(amount: number, currency: Currency): string {
  if (currency === 'VES') {
    return `Bs. ${new Intl.NumberFormat('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)}`;
  }
  const num = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return currency === 'USDT' ? `${num} USDT` : `$ ${num}`;
}

export const BusinessPosPanel: React.FC<Props> = ({
  wallets,
  activeRate,
  items,
  customers,
  suppliers,
  todaySalesUsd,
  onAddProduct,
  onDeleteProduct,
  onCheckout,
  onAddCustomer,
  onSettleCustomer,
  onAddSupplier,
  onDeleteSupplier,
}) => {
  const [subTab, setSubTab] = useState<PosSubTab>('pos');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedWalletId, setSelectedWalletId] = useState(wallets[0]?.id ?? '');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null
  );

  // Forms
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodType, setProdType] = useState<'product' | 'service'>('product');

  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');

  const [supName, setSupName] = useState('');
  const [supCat, setSupCat] = useState('');
  const [supPhone, setSupPhone] = useState('');

  const activeWallet = useMemo(
    () => wallets.find((w) => w.id === selectedWalletId) ?? wallets[0],
    [wallets, selectedWalletId]
  );

  const cartTotalUsd = useMemo(() => {
    return Object.entries(cart).reduce((sum, [id, qty]) => {
      const it = items.find((i) => i.id === id);
      return sum + (it ? it.priceUsd * qty : 0);
    }, 0);
  }, [cart, items]);

  const totalInWalletCurrency = useMemo(() => {
    if (!activeWallet) return cartTotalUsd;
    return activeWallet.currency === 'VES'
      ? Math.round(cartTotalUsd * activeRate * 100) / 100
      : Math.round(cartTotalUsd * 100) / 100;
  }, [cartTotalUsd, activeWallet, activeRate]);

  return (
    <div className="card-pad">
      {/* Sub-tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 6,
          background: 'var(--surface-subtle)',
          padding: 4,
          borderRadius: 8,
          border: '1px solid var(--border)',
        }}
      >
        {(
          [
            { key: 'pos', label: 'POS' },
            { key: 'customers', label: 'Clientes' },
            { key: 'suppliers', label: 'Proveedores' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            className="btn-secondary"
            style={{
              background: subTab === t.key ? '#ffffff' : 'transparent',
              borderColor: subTab === t.key ? 'var(--primary)' : 'transparent',
              padding: '7px 4px',
              fontSize: 12,
            }}
            onClick={() => setSubTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. POS TAB */}
      {subTab === 'pos' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 14 }}>Punto de Venta</span>
            <span className="tabular" style={{ color: 'var(--up)', fontWeight: 700, fontSize: 13 }}>
              Hoy: {fmt(todaySalesUsd, 'USD')}
            </span>
          </div>

          <div className="pos-grid">
            {items.map((it) => {
              const qty = cart[it.id] ?? 0;
              return (
                <div
                  key={it.id}
                  className={`pos-tile ${qty > 0 ? 'selected' : ''}`}
                  style={{ position: 'relative' }}
                  onClick={() =>
                    setCart((prev) => ({ ...prev, [it.id]: (prev[it.id] ?? 0) + 1 }))
                  }
                >
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 6,
                      padding: '2px 6px',
                      fontSize: 10,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteProduct(it.id);
                    }}
                  >
                    ×
                  </button>
                  <div style={{ fontWeight: 600, fontSize: 13, paddingRight: 20 }}>
                    {it.name}
                  </div>
                  <div className="tabular" style={{ fontWeight: 700, marginTop: 4 }}>
                    {fmt(it.priceUsd, 'USD')}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                    {it.type === 'service' ? 'Servicio' : `Stock: ${it.stock}`}
                    {qty > 0 ? ` · x${qty}` : ''}
                  </div>
                </div>
              );
            })}
          </div>

          {cartTotalUsd > 0 && activeWallet && (
            <div
              style={{
                border: '1px solid var(--primary)',
                background: 'var(--primary-soft)',
                borderRadius: 10,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                    Total a cobrar en {activeWallet.name}
                  </div>
                  <div className="tabular" style={{ fontSize: 20, fontWeight: 700 }}>
                    {fmt(totalInWalletCurrency, activeWallet.currency)}
                  </div>
                  {activeWallet.currency === 'VES' && (
                    <div className="tabular" style={{ fontSize: 11, color: 'var(--muted)' }}>
                      ≈ {fmt(cartTotalUsd, 'USD')} · Tasa Bs. {activeRate.toFixed(2)}
                    </div>
                  )}
                </div>
                <button
                  className="btn-secondary"
                  style={{ fontSize: 11, padding: '5px 8px' }}
                  onClick={() => setCart({})}
                >
                  Vaciar
                </button>
              </div>

              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 4 }}>
                  ¿EN QUÉ BILLETERA COBRAS?
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {wallets.map((w) => {
                    const active = w.id === activeWallet.id;
                    return (
                      <button
                        key={w.id}
                        className="btn-secondary"
                        style={{
                          fontSize: 11,
                          padding: '5px 9px',
                          background: active ? '#ffffff' : 'transparent',
                          borderColor: active ? 'var(--primary)' : 'var(--border)',
                          color: active ? 'var(--on-primary)' : 'var(--muted)',
                        }}
                        onClick={() => setSelectedWalletId(w.id)}
                      >
                        {w.name} ({w.currency})
                      </button>
                    );
                  })}
                </div>
              </div>

              {customers.length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 4 }}>
                    CLIENTE (OPCIONAL / PARA FIADO)
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {customers.map((c) => {
                      const active = c.id === selectedCustomerId;
                      return (
                        <button
                          key={c.id}
                          className="btn-secondary"
                          style={{
                            fontSize: 11,
                            padding: '5px 9px',
                            background: active ? '#ffffff' : 'transparent',
                            borderColor: active ? 'var(--primary)' : 'var(--border)',
                          }}
                          onClick={() =>
                            setSelectedCustomerId(active ? null : c.id)
                          }
                        >
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    onCheckout({
                      cart,
                      totalUsd: cartTotalUsd,
                      walletId: activeWallet.id,
                      customerId: selectedCustomerId,
                      isCredit: false,
                    });
                    setCart({});
                  }}
                >
                  Cobrar ahora
                </button>
                {selectedCustomerId && (
                  <button
                    className="btn-secondary"
                    onClick={() => {
                      onCheckout({
                        cart,
                        totalUsd: cartTotalUsd,
                        walletId: activeWallet.id,
                        customerId: selectedCustomerId,
                        isCredit: true,
                      });
                      setCart({});
                    }}
                  >
                    A crédito
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Add Product / Service */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>
              Agregar producto o servicio
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className={prodType === 'product' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1 }}
                onClick={() => setProdType('product')}
              >
                Producto
              </button>
              <button
                className={prodType === 'service' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1 }}
                onClick={() => setProdType('service')}
              >
                Servicio
              </button>
            </div>
            <input
              className="input"
              placeholder="Ej. Gorra Negra, Diseño de Logo"
              value={prodName}
              onChange={(e) => setProdName(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input tabular"
                placeholder="Precio USD"
                inputMode="decimal"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
              />
              <button
                className="btn-primary"
                onClick={() => {
                  const p = Number(prodPrice.replace(',', '.'));
                  if (!prodName.trim() || !p) return;
                  onAddProduct({
                    id: `p_${Date.now()}`,
                    name: prodName.trim(),
                    priceUsd: p,
                    stock: prodType === 'product' ? 10 : 0,
                    type: prodType,
                  });
                  setProdName('');
                  setProdPrice('');
                }}
              >
                Añadir
              </button>
            </div>
          </div>
        </>
      )}

      {/* 2. CUSTOMERS TAB */}
      {subTab === 'customers' && (
        <>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="input"
              placeholder="Nombre del cliente"
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
            />
            <input
              className="input"
              style={{ width: 120 }}
              placeholder="Teléfono"
              value={custPhone}
              onChange={(e) => setCustPhone(e.target.value)}
            />
            <button
              className="btn-primary"
              onClick={() => {
                if (!custName.trim()) return;
                onAddCustomer({
                  id: `cust_${Date.now()}`,
                  name: custName.trim(),
                  phone: custPhone.trim(),
                  balanceDueUsd: 0,
                });
                setCustName('');
                setCustPhone('');
              }}
            >
              +
            </button>
          </div>

          {customers.map((c) => (
            <div
              key={c.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{c.name}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  {c.phone || 'Sin teléfono'}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  className="tabular"
                  style={{
                    fontWeight: 700,
                    fontSize: 13,
                    color: c.balanceDueUsd > 0 ? 'var(--down)' : 'var(--up)',
                  }}
                >
                  {c.balanceDueUsd > 0
                    ? `Debe ${fmt(c.balanceDueUsd, 'USD')}`
                    : 'Solvente'}
                </span>
                {c.balanceDueUsd > 0 && activeWallet && (
                  <button
                    className="btn-primary"
                    style={{ padding: '6px 10px', fontSize: 11 }}
                    onClick={() => onSettleCustomer(c, activeWallet.id)}
                  >
                    Cobrar
                  </button>
                )}
              </div>
            </div>
          ))}
        </>
      )}

      {/* 3. SUPPLIERS TAB */}
      {subTab === 'suppliers' && (
        <>
          <input
            className="input"
            placeholder="Nombre del proveedor"
            value={supName}
            onChange={(e) => setSupName(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="input"
              placeholder="Rubro (ej. Gorras, Telas)"
              value={supCat}
              onChange={(e) => setSupCat(e.target.value)}
            />
            <input
              className="input"
              placeholder="Teléfono"
              value={supPhone}
              onChange={(e) => setSupPhone(e.target.value)}
            />
            <button
              className="btn-primary"
              onClick={() => {
                if (!supName.trim()) return;
                onAddSupplier({
                  id: `sup_${Date.now()}`,
                  name: supName.trim(),
                  category: supCat.trim(),
                  phone: supPhone.trim(),
                });
                setSupName('');
                setSupCat('');
                setSupPhone('');
              }}
            >
              +
            </button>
          </div>

          {suppliers.map((s) => (
            <div
              key={s.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  {[s.category, s.phone].filter(Boolean).join(' · ') ||
                    'Proveedor'}
                </div>
              </div>
              <button
                className="btn-secondary"
                style={{ padding: '4px 8px', fontSize: 11 }}
                onClick={() => onDeleteSupplier(s.id)}
              >
                ×
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
};
