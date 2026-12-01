import React, { useMemo, useState } from 'react';

export type Currency = 'VES' | 'USD' | 'USDT';

export interface RecurringPayment {
  id: string;
  title: string;
  kind: 'subscription' | 'fixed_bill';
  amount: number;
  currency: Currency;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'yearly';
  dueDay: number;
  active: boolean;
}

export interface CategoryBudget {
  id: string;
  category: string;
  limitUsd: number;
  spentUsd: number;
}

export interface DebtItem {
  id: string;
  person: string;
  direction: 'i_owe' | 'owed_to_me';
  remainingUsd: number;
  note: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetUsd: number;
  savedUsd: number;
}

interface Props {
  wallets: { id: string; name: string; currency: Currency }[];
  activeRate: number;
  recurring: RecurringPayment[];
  budgets: CategoryBudget[];
  debts: DebtItem[];
  goals: SavingsGoal[];
  onAddRecurring: (item: RecurringPayment) => void;
  onPayRecurring: (item: RecurringPayment) => void;
  onDeleteRecurring: (id: string) => void;
  onAddBudget: (item: CategoryBudget) => void;
  onUpdateBudget: (item: CategoryBudget) => void;
  onDeleteBudget: (id: string) => void;
  onAddDebt: (item: DebtItem) => void;
  onSettleDebt: (item: DebtItem, walletId: string) => void;
  onDeleteDebt: (id: string) => void;
  onAddGoal: (item: SavingsGoal) => void;
  onContributeGoal: (id: string, amountUsd: number) => void;
  onDeleteGoal: (id: string) => void;
}

type PlanSubTab = 'recurring' | 'budgets' | 'debts' | 'goals';

interface BrandMatch {
  slug: string;
  color: string;
  bg: string;
}

const SUBSCRIPTION_BRANDS: Record<string, BrandMatch> = {
  netflix: { slug: 'netflix', color: 'E50914', bg: '#FDECEC' },
  spotify: { slug: 'spotify', color: '1DB954', bg: '#EAF9EE' },
  disney: { slug: 'disneyplus', color: '113CCF', bg: '#EEF2FF' },
  hbo: { slug: 'max', color: '002BE7', bg: '#EEF2FF' },
  max: { slug: 'max', color: '002BE7', bg: '#EEF2FF' },
  youtube: { slug: 'youtube', color: 'FF0000', bg: '#FDECEC' },
  prime: { slug: 'primevideo', color: '00A8E1', bg: '#E6F7FC' },
  amazon: { slug: 'amazon', color: 'FF9900', bg: '#FFF7E6' },
  icloud: { slug: 'icloud', color: '3693F3', bg: '#EFF7FF' },
  apple: { slug: 'apple', color: '181A20', bg: '#F5F7FA' },
  chatgpt: { slug: 'openai', color: '10A37F', bg: '#E6F7F1' },
  canva: { slug: 'canva', color: '00C4CC', bg: '#E6FAFB' },
  playstation: { slug: 'playstation', color: '003791', bg: '#EEF2FF' },
  xbox: { slug: 'xbox', color: '107C10', bg: '#EAF9EE' },
};

const QUICK_PRESETS = [
  { title: 'Netflix', amount: '7.99', kind: 'subscription' as const },
  { title: 'Disney+', amount: '5.99', kind: 'subscription' as const },
  { title: 'HBO Max', amount: '5.99', kind: 'subscription' as const },
  { title: 'Spotify', amount: '5.99', kind: 'subscription' as const },
  { title: 'YouTube', amount: '6.99', kind: 'subscription' as const },
  { title: 'Internet', amount: '30', kind: 'fixed_bill' as const },
  { title: 'Alquiler', amount: '200', kind: 'fixed_bill' as const },
];

function matchBrand(title: string): BrandMatch | null {
  const lower = title.toLowerCase();
  for (const [key, brand] of Object.entries(SUBSCRIPTION_BRANDS)) {
    if (lower.includes(key)) return brand;
  }
  return null;
}

const BrandAvatar: React.FC<{ title: string }> = ({ title }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const brand = matchBrand(title);

  if (brand && !imgFailed) {
    return (
      <div
        style={{
          width: 38,
          height: 38,
          borderRadius: 8,
          background: brand.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <img
          src={`https://cdn.simpleicons.org/${brand.slug}/${brand.color}`}
          alt={title}
          width={20}
          height={20}
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  const initials = title.trim().slice(0, 2).toUpperCase() || 'PF';
  return (
    <div
      style={{
        width: 38,
        height: 38,
        borderRadius: 8,
        background: 'var(--primary-soft)',
        color: 'var(--on-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: 13,
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
};

const FREQ_LABEL: Record<RecurringPayment['frequency'], string> = {
  weekly: 'Semanal',
  biweekly: 'Quincenal',
  monthly: 'Mensual',
  yearly: 'Anual',
};

const FREQ_MONTHLY_FACTOR: Record<RecurringPayment['frequency'], number> = {
  weekly: 4.33,
  biweekly: 2,
  monthly: 1,
  yearly: 1 / 12,
};

function fmtUsd(v: number): string {
  return `$ ${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(v)}`;
}

export const PersonalFinancePlan: React.FC<Props> = ({
  wallets,
  activeRate,
  recurring,
  budgets,
  debts,
  goals,
  onAddRecurring,
  onPayRecurring,
  onDeleteRecurring,
  onAddBudget,
  onUpdateBudget,
  onDeleteBudget,
  onAddDebt,
  onSettleDebt,
  onDeleteDebt,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}) => {
  const [subTab, setSubTab] = useState<PlanSubTab>('recurring');
  const [showForm, setShowForm] = useState(false);

  const [recTitle, setRecTitle] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recKind, setRecKind] = useState<'subscription' | 'fixed_bill'>('subscription');
  const [recFreq, setRecFreq] = useState<RecurringPayment['frequency']>('monthly');
  const [recDay, setRecDay] = useState('15');

  const [budCat, setBudCat] = useState('');
  const [budLimit, setBudLimit] = useState('');
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [editBudLimit, setEditBudLimit] = useState('');
  const [editBudSpent, setEditBudSpent] = useState('');

  const [debtPerson, setDebtPerson] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDir, setDebtDir] = useState<'i_owe' | 'owed_to_me'>('owed_to_me');
  const [settlingDebtId, setSettlingDebtId] = useState<string | null>(null);
  const [settleWalletId, setSettleWalletId] = useState(wallets[0]?.id ?? '');

  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');

  const monthlyCommitmentsUsd = useMemo(() => {
    return recurring
      .filter((r) => r.active)
      .reduce((sum, r) => {
        const usd =
          r.currency === 'VES' ? r.amount / Math.max(activeRate, 1) : r.amount;
        return sum + usd * FREQ_MONTHLY_FACTOR[r.frequency];
      }, 0);
  }, [recurring, activeRate]);

  return (
    <div className="card-pad">
      {/* Clean Sub-tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 6,
          background: 'var(--surface-subtle)',
          padding: 4,
          borderRadius: 8,
          border: '1px solid var(--border)',
        }}
      >
        {(
          [
            { key: 'recurring', label: 'Fijos' },
            { key: 'budgets', label: 'Presup.' },
            { key: 'debts', label: 'Deudas' },
            { key: 'goals', label: 'Metas' },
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

      {/* 1. SUBSCRIPTIONS & FIXED BILLS */}
      {subTab === 'recurring' && (
        <>
          <div
            style={{
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary)',
              borderRadius: 10,
              padding: 14,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 12, color: 'var(--on-primary)', fontWeight: 600 }}>
                Suscripciones y pagos fijos
              </div>
              <div className="tabular" style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>
                {fmtUsd(monthlyCommitmentsUsd)}{' '}
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)' }}>
                  / mes
                </span>
              </div>
            </div>
            <button
              className="btn-primary"
              onClick={() => setShowForm((v) => !v)}
            >
              {showForm ? 'Cerrar' : '+ Nuevo'}
            </button>
          </div>

          {/* 1-Tap Popular Subscription Presets */}
          <div>
            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 6, fontWeight: 600 }}>
              AGREGAR RÁPIDO
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {QUICK_PRESETS.map((p) => (
                <button
                  key={p.title}
                  className="btn-secondary"
                  style={{ fontSize: 12, padding: '6px 10px' }}
                  onClick={() => {
                    setRecTitle(p.title);
                    setRecAmount(p.amount);
                    setRecKind(p.kind);
                    setShowForm(true);
                  }}
                >
                  + {p.title}
                </button>
              ))}
            </div>
          </div>

          {showForm && (
            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className={recKind === 'subscription' ? 'btn-primary' : 'btn-secondary'}
                  style={{ flex: 1 }}
                  onClick={() => setRecKind('subscription')}
                >
                  Suscripción
                </button>
                <button
                  className={recKind === 'fixed_bill' ? 'btn-primary' : 'btn-secondary'}
                  style={{ flex: 1 }}
                  onClick={() => setRecKind('fixed_bill')}
                >
                  Pago fijo
                </button>
              </div>
              <input
                className="input"
                placeholder="Nombre (ej. Netflix, Disney+, Internet)"
                value={recTitle}
                onChange={(e) => setRecTitle(e.target.value)}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 72px', gap: 6 }}>
                <input
                  className="input tabular"
                  placeholder="Monto $"
                  inputMode="decimal"
                  value={recAmount}
                  onChange={(e) => setRecAmount(e.target.value)}
                />
                <select
                  className="input"
                  value={recFreq}
                  onChange={(e) =>
                    setRecFreq(e.target.value as RecurringPayment['frequency'])
                  }
                >
                  <option value="monthly">Mensual</option>
                  <option value="biweekly">Quincenal</option>
                  <option value="weekly">Semanal</option>
                  <option value="yearly">Anual</option>
                </select>
                <input
                  className="input tabular"
                  placeholder="Día"
                  inputMode="numeric"
                  value={recDay}
                  onChange={(e) => setRecDay(e.target.value)}
                />
              </div>
              <button
                className="btn-primary"
                onClick={() => {
                  const amt = Number(recAmount.replace(',', '.'));
                  if (!recTitle.trim() || !amt) return;
                  onAddRecurring({
                    id: `rec_${Date.now()}`,
                    title: recTitle.trim(),
                    kind: recKind,
                    amount: amt,
                    currency: 'USD',
                    frequency: recFreq,
                    dueDay: Math.max(1, Math.min(31, Number(recDay) || 1)),
                    active: true,
                  });
                  setRecTitle('');
                  setRecAmount('');
                  setShowForm(false);
                }}
              >
                Guardar compromiso
              </button>
            </div>
          )}

          {recurring.map((r) => (
            <div
              key={r.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                <BrandAvatar title={r.title} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{r.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                    {FREQ_LABEL[r.frequency]} · Cobra el día {r.dueDay}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="tabular" style={{ fontWeight: 700, fontSize: 13 }}>
                  {fmtUsd(r.amount)}
                </span>
                <button
                  className="btn-primary"
                  style={{ padding: '6px 10px', fontSize: 11 }}
                  onClick={() => onPayRecurring(r)}
                >
                  Pagar
                </button>
                <button
                  className="btn-secondary"
                  style={{ padding: '6px 8px', fontSize: 11 }}
                  onClick={() => onDeleteRecurring(r.id)}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      {/* 2. BUDGETS */}
      {subTab === 'budgets' && (
        <>
          <div
            style={{
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary)',
              borderRadius: 10,
              padding: 12,
              fontSize: 12,
              color: 'var(--on-primary)',
              lineHeight: 1.5,
            }}
          >
            <strong>¿Cómo funciona?</strong> Ponte un tope mensual por categoría
            (ej. <em>Comida \$200</em>). Cada vez que registres un gasto en esa
            categoría, Amelia descuenta automáticamente y te avisa cuánto te queda.
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              { cat: 'Comida', lim: '200' },
              { cat: 'Transporte', lim: '60' },
              { cat: 'Servicios', lim: '80' },
              { cat: 'Compras', lim: '100' },
            ].map((p) => (
              <button
                key={p.cat}
                className="btn-secondary"
                style={{ fontSize: 11, padding: '5px 9px' }}
                onClick={() => {
                  setBudCat(p.cat);
                  setBudLimit(p.lim);
                }}
              >
                + {p.cat} (${p.lim})
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="input"
              placeholder="Categoría (ej. Comida)"
              value={budCat}
              onChange={(e) => setBudCat(e.target.value)}
            />
            <input
              className="input tabular"
              style={{ width: 110 }}
              placeholder="Tope $"
              inputMode="decimal"
              value={budLimit}
              onChange={(e) => setBudLimit(e.target.value)}
            />
            <button
              className="btn-primary"
              onClick={() => {
                const lim = Number(budLimit.replace(',', '.'));
                if (!budCat.trim() || !lim) return;
                onAddBudget({
                  id: `bud_${Date.now()}`,
                  category: budCat.trim(),
                  limitUsd: lim,
                  spentUsd: 0,
                });
                setBudCat('');
                setBudLimit('');
              }}
            >
              Crear
            </button>
          </div>

          {budgets.map((b) => {
            const pct = Math.min(100, Math.round((b.spentUsd / b.limitUsd) * 100));
            const remaining = Math.max(0, b.limitUsd - b.spentUsd);
            const over = b.spentUsd > b.limitUsd;
            const danger = pct >= 90 || over;
            return (
              <div
                key={b.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 14 }}>{b.category}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      className="tabular"
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: danger ? 'var(--down)' : 'var(--up)',
                      }}
                    >
                      {over
                        ? `Excedido por ${fmtUsd(b.spentUsd - b.limitUsd)}`
                        : `Te quedan ${fmtUsd(remaining)}`}
                    </span>
                    <button
                      className="btn-secondary"
                      style={{ padding: '4px 8px', fontSize: 11 }}
                      onClick={() => {
                        if (editingBudgetId === b.id) {
                          setEditingBudgetId(null);
                        } else {
                          setEditingBudgetId(b.id);
                          setEditBudLimit(String(b.limitUsd));
                          setEditBudSpent(String(b.spentUsd));
                        }
                      }}
                    >
                      ✎
                    </button>
                    <button
                      className="btn-secondary"
                      style={{ padding: '4px 8px', fontSize: 11 }}
                      onClick={() => onDeleteBudget(b.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
                {editingBudgetId === b.id && (
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    <input
                      className="input tabular"
                      style={{ minHeight: 36, fontSize: 12 }}
                      placeholder="Tope $"
                      inputMode="decimal"
                      value={editBudLimit}
                      onChange={(e) => setEditBudLimit(e.target.value)}
                    />
                    <input
                      className="input tabular"
                      style={{ minHeight: 36, fontSize: 12 }}
                      placeholder="Gastado $"
                      inputMode="decimal"
                      value={editBudSpent}
                      onChange={(e) => setEditBudSpent(e.target.value)}
                    />
                    <button
                      className="btn-primary"
                      style={{ padding: '6px 10px', fontSize: 11 }}
                      onClick={() => {
                        const lim = Number(editBudLimit.replace(',', '.'));
                        const sp = Number(editBudSpent.replace(',', '.')) || 0;
                        if (!Number.isFinite(lim) || lim <= 0) return;
                        onUpdateBudget({
                          ...b,
                          limitUsd: lim,
                          spentUsd: Math.max(0, sp),
                        });
                        setEditingBudgetId(null);
                      }}
                    >
                      Guardar
                    </button>
                  </div>
                )}
                <div className="tabular" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
                  Gastado {fmtUsd(b.spentUsd)} de {fmtUsd(b.limitUsd)} ({pct}%)
                </div>
                <div
                  style={{
                    height: 7,
                    background: 'var(--border)',
                    borderRadius: 99,
                    marginTop: 8,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(4, pct)}%`,
                      height: '100%',
                      background: danger ? 'var(--down)' : 'var(--primary)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* 3. DEBTS & LOANS */}
      {subTab === 'debts' && (
        <>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            Lleva el control claro de lo que te deben y lo que debes pagar.
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={debtDir === 'owed_to_me' ? 'btn-primary' : 'btn-secondary'}
              style={{ flex: 1 }}
              onClick={() => setDebtDir('owed_to_me')}
            >
              Me deben
            </button>
            <button
              className={debtDir === 'i_owe' ? 'btn-primary' : 'btn-secondary'}
              style={{ flex: 1 }}
              onClick={() => setDebtDir('i_owe')}
            >
              Debo
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="input"
              placeholder="Persona o entidad"
              value={debtPerson}
              onChange={(e) => setDebtPerson(e.target.value)}
            />
            <input
              className="input tabular"
              style={{ width: 110 }}
              placeholder="USD"
              inputMode="decimal"
              value={debtAmount}
              onChange={(e) => setDebtAmount(e.target.value)}
            />
            <button
              className="btn-primary"
              onClick={() => {
                const amt = Number(debtAmount.replace(',', '.'));
                if (!debtPerson.trim() || !amt) return;
                onAddDebt({
                  id: `debt_${Date.now()}`,
                  person: debtPerson.trim(),
                  direction: debtDir,
                  remainingUsd: amt,
                  note: '',
                });
                setDebtPerson('');
                setDebtAmount('');
              }}
            >
              +
            </button>
          </div>

          {debts.map((d) => (
            <div
              key={d.id}
              style={{
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{d.person}</div>
                  <div
                    style={{
                      fontSize: 11,
                      color:
                        d.direction === 'owed_to_me'
                          ? 'var(--up)'
                          : 'var(--down)',
                    }}
                  >
                    {d.direction === 'owed_to_me' ? 'Por cobrar' : 'Por pagar'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className="tabular"
                    style={{ fontWeight: 700, fontSize: 14 }}
                  >
                    {fmtUsd(d.remainingUsd)}
                  </span>
                  <button
                    className="btn-primary"
                    style={{ padding: '6px 10px', fontSize: 11 }}
                    onClick={() => {
                      setSettlingDebtId(settlingDebtId === d.id ? null : d.id);
                      if (!settleWalletId && wallets[0]) {
                        setSettleWalletId(wallets[0].id);
                      }
                    }}
                  >
                    Liquidar
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ padding: '6px 8px', fontSize: 11 }}
                    onClick={() => onDeleteDebt(d.id)}
                  >
                    ×
                  </button>
                </div>
              </div>

              {settlingDebtId === d.id && (
                <div
                  style={{
                    marginTop: 10,
                    padding: 10,
                    borderRadius: 8,
                    background: 'var(--primary-soft)',
                    border: '1px solid var(--primary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'var(--on-primary)',
                    }}
                  >
                    {d.direction === 'owed_to_me'
                      ? '¿En qué billetera recibiste el pago?'
                      : '¿Desde qué billetera pagaste?'}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {wallets.map((w) => {
                      const active =
                        (settleWalletId || wallets[0]?.id) === w.id;
                      return (
                        <button
                          key={w.id}
                          className="btn-secondary"
                          style={{
                            fontSize: 11,
                            padding: '5px 9px',
                            background: active ? '#ffffff' : 'transparent',
                            borderColor: active
                              ? 'var(--primary)'
                              : 'var(--border)',
                            color: active
                              ? 'var(--on-primary)'
                              : 'var(--muted)',
                          }}
                          onClick={() => setSettleWalletId(w.id)}
                        >
                          {w.name} ({w.currency})
                        </button>
                      );
                    })}
                  </div>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      const chosen = settleWalletId || wallets[0]?.id || '';
                      if (!chosen) return;
                      onSettleDebt(d, chosen);
                      setSettlingDebtId(null);
                    }}
                  >
                    Confirmar liquidación
                  </button>
                </div>
              )}
            </div>
          ))}
        </>
      )}

      {/* 4. SAVINGS GOALS */}
      {subTab === 'goals' && (
        <>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            Separa tus objetivos de ahorro y suma aportes con un toque.
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="input"
              placeholder="Nueva meta (ej. Viaje, Laptop)"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
            />
            <input
              className="input tabular"
              style={{ width: 110 }}
              placeholder="Meta $"
              inputMode="decimal"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
            />
            <button
              className="btn-primary"
              onClick={() => {
                const t = Number(goalTarget.replace(',', '.'));
                if (!goalTitle.trim() || !t) return;
                onAddGoal({
                  id: `goal_${Date.now()}`,
                  title: goalTitle.trim(),
                  targetUsd: t,
                  savedUsd: 0,
                });
                setGoalTitle('');
                setGoalTarget('');
              }}
            >
              +
            </button>
          </div>

          {goals.map((g) => {
            const pct = Math.min(100, Math.round((g.savedUsd / g.targetUsd) * 100));
            return (
              <div
                key={g.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{g.title}</div>
                    <div className="tabular" style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {fmtUsd(g.savedUsd)} de {fmtUsd(g.targetUsd)} ({pct}%)
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <button
                      className="btn-primary"
                      style={{ padding: '6px 10px', fontSize: 11 }}
                      onClick={() => onContributeGoal(g.id, 10)}
                    >
                      + $10
                    </button>
                    <button
                      className="btn-secondary"
                      style={{ padding: '6px 8px', fontSize: 11 }}
                      onClick={() => onDeleteGoal(g.id)}
                    >
                      ×
                    </button>
                  </div>
                </div>
                <div
                  style={{
                    height: 6,
                    background: 'var(--border)',
                    borderRadius: 99,
                    marginTop: 8,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.max(4, pct)}%`,
                      height: '100%',
                      background: 'var(--primary)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
};
