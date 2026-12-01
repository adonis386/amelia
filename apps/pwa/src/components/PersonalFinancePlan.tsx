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
  activeRate: number;
  recurring: RecurringPayment[];
  budgets: CategoryBudget[];
  debts: DebtItem[];
  goals: SavingsGoal[];
  onAddRecurring: (item: RecurringPayment) => void;
  onPayRecurring: (item: RecurringPayment) => void;
  onDeleteRecurring: (id: string) => void;
  onAddBudget: (item: CategoryBudget) => void;
  onAddDebt: (item: DebtItem) => void;
  onSettleDebt: (item: DebtItem) => void;
  onAddGoal: (item: SavingsGoal) => void;
  onContributeGoal: (id: string, amountUsd: number) => void;
}

type PlanSubTab = 'recurring' | 'budgets' | 'debts' | 'goals';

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
  activeRate,
  recurring,
  budgets,
  debts,
  goals,
  onAddRecurring,
  onPayRecurring,
  onDeleteRecurring,
  onAddBudget,
  onAddDebt,
  onSettleDebt,
  onAddGoal,
  onContributeGoal,
}) => {
  const [subTab, setSubTab] = useState<PlanSubTab>('recurring');

  // Forms
  const [recTitle, setRecTitle] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recKind, setRecKind] = useState<'subscription' | 'fixed_bill'>('fixed_bill');
  const [recFreq, setRecFreq] = useState<RecurringPayment['frequency']>('monthly');
  const [recDay, setRecDay] = useState('15');

  const [budCat, setBudCat] = useState('');
  const [budLimit, setBudLimit] = useState('');

  const [debtPerson, setDebtPerson] = useState('');
  const [debtAmount, setDebtAmount] = useState('');
  const [debtDir, setDebtDir] = useState<'i_owe' | 'owed_to_me'>('owed_to_me');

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
      {/* Sub-tabs */}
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
              borderRadius: 8,
              padding: 12,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                Compromisos fijos / mes
              </div>
              <div className="tabular" style={{ fontSize: 20, fontWeight: 700 }}>
                {fmtUsd(monthlyCommitmentsUsd)}
              </div>
            </div>
            <div style={{ fontSize: 12, color: 'var(--on-primary)', fontWeight: 600 }}>
              {recurring.length} activos
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className={recKind === 'fixed_bill' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1 }}
                onClick={() => setRecKind('fixed_bill')}
              >
                Pago fijo
              </button>
              <button
                className={recKind === 'subscription' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1 }}
                onClick={() => setRecKind('subscription')}
              >
                Suscripción
              </button>
            </div>
            <input
              className="input"
              placeholder="Ej. Internet, Alquiler, Netflix, Spotify"
              value={recTitle}
              onChange={(e) => setRecTitle(e.target.value)}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 72px', gap: 6 }}>
              <input
                className="input tabular"
                placeholder="Monto USD"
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
              }}
            >
              + Agregar compromiso fijo
            </button>
          </div>

          {recurring.map((r) => (
            <div
              key={r.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{r.title}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                  {r.kind === 'subscription' ? 'Suscripción' : 'Pago fijo'} ·{' '}
                  {FREQ_LABEL[r.frequency]} · Día {r.dueDay}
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
              placeholder="Límite $"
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
              +
            </button>
          </div>

          {budgets.map((b) => {
            const pct = Math.min(100, Math.round((b.spentUsd / b.limitUsd) * 100));
            const danger = pct >= 90;
            return (
              <div
                key={b.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  padding: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <strong>{b.category}</strong>
                  <span className="tabular" style={{ color: danger ? 'var(--down)' : 'var(--muted)' }}>
                    {fmtUsd(b.spentUsd)} / {fmtUsd(b.limitUsd)} ({pct}%)
                  </span>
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
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{d.person}</div>
                <div
                  style={{
                    fontSize: 11,
                    color: d.direction === 'owed_to_me' ? 'var(--up)' : 'var(--down)',
                  }}
                >
                  {d.direction === 'owed_to_me' ? 'Por cobrar' : 'Por pagar'}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="tabular" style={{ fontWeight: 700, fontSize: 14 }}>
                  {fmtUsd(d.remainingUsd)}
                </span>
                <button
                  className="btn-primary"
                  style={{ padding: '6px 10px', fontSize: 11 }}
                  onClick={() => onSettleDebt(d)}
                >
                  Liquidar
                </button>
              </div>
            </div>
          ))}
        </>
      )}

      {/* 4. SAVINGS GOALS */}
      {subTab === 'goals' && (
        <>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="input"
              placeholder="Nueva meta (ej. Fondo emergencia)"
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
                  borderRadius: 8,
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
                  <button
                    className="btn-primary"
                    style={{ padding: '6px 10px', fontSize: 11 }}
                    onClick={() => onContributeGoal(g.id, 10)}
                  >
                    + $10
                  </button>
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
