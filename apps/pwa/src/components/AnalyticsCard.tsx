import React from 'react';

interface Props {
  monthlyIncomeUsd: number;
  monthlyExpenseUsd: number;
  usdTotal: number;
  vesInUsd: number;
  usdtTotal: number;
}

function fmtUsd(v: number): string {
  return `$ ${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(v)}`;
}

export const AnalyticsCard: React.FC<Props> = ({
  monthlyIncomeUsd,
  monthlyExpenseUsd,
  usdTotal,
  vesInUsd,
  usdtTotal,
}) => {
  const totalFlow = Math.max(monthlyIncomeUsd + monthlyExpenseUsd, 1);
  const incomePct = Math.round((monthlyIncomeUsd / totalFlow) * 100);
  const expensePct = monthlyIncomeUsd + monthlyExpenseUsd > 0 ? 100 - incomePct : 0;

  const r = 28;
  const circ = 2 * Math.PI * r;
  const incomeDash = (incomePct / 100) * circ;

  const wealthTotal = Math.max(usdTotal + vesInUsd + usdtTotal, 1);
  const dist = [
    { label: 'USD', val: usdTotal, pct: Math.round((usdTotal / wealthTotal) * 100), color: '#60A5FA' },
    { label: 'VES', val: vesInUsd, pct: Math.round((vesInUsd / wealthTotal) * 100), color: '#A8D8FF' },
    { label: 'USDT', val: usdtTotal, pct: Math.round((usdtTotal / wealthTotal) * 100), color: '#0ECB81' },
  ];

  return (
    <div
      style={{
        margin: '14px 16px 0',
        padding: 14,
        borderRadius: 10,
        border: '1px solid var(--border)',
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 700 }}>Resumen visual del mes</div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <svg width={72} height={72} viewBox="0 0 72 72" style={{ flexShrink: 0 }}>
          <circle
            cx={36}
            cy={36}
            r={r}
            fill="none"
            stroke="#EAECEF"
            strokeWidth={8}
          />
          {monthlyIncomeUsd + monthlyExpenseUsd > 0 && (
            <>
              <circle
                cx={36}
                cy={36}
                r={r}
                fill="none"
                stroke="#F6465D"
                strokeWidth={8}
                strokeDasharray={`${circ} ${circ}`}
                transform="rotate(-90 36 36)"
              />
              <circle
                cx={36}
                cy={36}
                r={r}
                fill="none"
                stroke="#0ECB81"
                strokeWidth={8}
                strokeDasharray={`${incomeDash} ${circ}`}
                strokeLinecap="round"
                transform="rotate(-90 36 36)"
              />
            </>
          )}
          <text
            x={36}
            y={40}
            textAnchor="middle"
            fontSize={12}
            fontWeight={700}
            fill="#181A20"
          >
            {incomePct}%
          </text>
        </svg>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ color: 'var(--muted)' }}>● Ingresos ({incomePct}%)</span>
            <strong className="tabular" style={{ color: 'var(--up)' }}>
              +{fmtUsd(monthlyIncomeUsd)}
            </strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ color: 'var(--muted)' }}>● Gastos ({expensePct}%)</span>
            <strong className="tabular" style={{ color: 'var(--down)' }}>
              -{fmtUsd(monthlyExpenseUsd)}
            </strong>
          </div>
        </div>
      </div>

      {/* Multi-currency wealth distribution bar */}
      <div>
        <div
          style={{
            display: 'flex',
            height: 7,
            borderRadius: 99,
            overflow: 'hidden',
            background: 'var(--border)',
          }}
        >
          {dist.map((d) =>
            d.pct > 0 ? (
              <div
                key={d.label}
                style={{ width: `${d.pct}%`, background: d.color }}
              />
            ) : null
          )}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 6,
            fontSize: 11,
            color: 'var(--muted)',
          }}
        >
          {dist.map((d) => (
            <span key={d.label} className="tabular">
              <strong style={{ color: 'var(--ink)' }}>{d.label}</strong> {d.pct}%
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
