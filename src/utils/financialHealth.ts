import type { FinancialGoal } from '../types/amelia';

export type AmeliaMood = 'happy' | 'sad';

export interface FinancialHealthInput {
  totalNetWorthUSD: number;
  monthlyIncome: number;
  monthlyExpense: number;
  goals: FinancialGoal[];
  hasTransactions: boolean;
}

export interface FinancialHealthStatus {
  mood: AmeliaMood;
  score: number; // 0 - 100
  badge: string;
  headline: string;
  reason: string;
}

/**
 * Evaluates the user's local financial health across net worth, monthly cashflow,
 * savings rate, and goal deadlines to determine Amelia's emotional state.
 */
export function evaluateFinancialHealth(
  input: FinancialHealthInput,
  referenceDate: Date = new Date()
): FinancialHealthStatus {
  const {
    totalNetWorthUSD,
    monthlyIncome,
    monthlyExpense,
    goals,
    hasTransactions,
  } = input;

  const overdueGoals = goals.filter(
    (g) =>
      g.status === 'active' &&
      g.current_amount < g.target_amount &&
      new Date(g.deadline).getTime() < referenceDate.getTime()
  );

  // Fresh start (no transactions yet and non-negative balance)
  if (!hasTransactions && totalNetWorthUSD >= 0 && overdueGoals.length === 0) {
    return {
      mood: 'happy',
      score: 85,
      badge: 'Listo',
      headline: 'Amelia está feliz de empezar',
      reason: 'Registra tu primer ingreso o meta para monitorear tu salud financiera.',
    };
  }

  let score = 75;
  const riskReasons: string[] = [];

  // 1. Negative net worth is a critical alert
  if (totalNetWorthUSD < 0) {
    score -= 45;
    riskReasons.push('Tu patrimonio neto está en negativo');
  } else if (totalNetWorthUSD > 0) {
    score += 10;
  }

  // 2. Monthly cashflow balance (expenses vs income)
  if (monthlyExpense > 0 && monthlyIncome === 0) {
    score -= 30;
    riskReasons.push('Tienes gastos este mes sin ingresos registrados');
  } else if (monthlyExpense > monthlyIncome) {
    const deficitRatio = (monthlyExpense - monthlyIncome) / Math.max(monthlyIncome, 1);
    score -= deficitRatio > 0.25 ? 35 : 25;
    riskReasons.push('Tus gastos del mes superan tus ingresos');
  } else if (monthlyIncome > 0) {
    const savingsRate = (monthlyIncome - monthlyExpense) / monthlyIncome;
    if (savingsRate >= 0.2) {
      score += 15;
    } else if (savingsRate >= 0.05) {
      score += 5;
    }
  }

  // 3. Overdue active goals
  if (overdueGoals.length > 0) {
    score -= Math.min(25, overdueGoals.length * 15);
    riskReasons.push(
      overdueGoals.length === 1
        ? 'Tienes 1 meta vencida por completar'
        : `Tienes ${overdueGoals.length} metas vencidas`
    );
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const isHealthy = clampedScore >= 55 && totalNetWorthUSD >= 0;

  if (!isHealthy) {
    return {
      mood: 'sad',
      score: clampedScore,
      badge: 'Atención',
      headline: 'Amelia está preocupada',
      reason:
        riskReasons[0] ?? 'Revisa tus gastos recientes para recuperar el equilibrio.',
    };
  }

  const savingsPct =
    monthlyIncome > 0
      ? Math.max(
          0,
          Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
        )
      : null;

  return {
    mood: 'happy',
    score: clampedScore,
    badge: 'Saludable',
    headline: '¡Tus finanzas van muy bien!',
    reason:
      savingsPct !== null && savingsPct > 0
        ? `Mantienes un balance positivo con ${savingsPct}% de ahorro este mes.`
        : 'Tu patrimonio y flujo mensual están bajo control.',
  };
}
