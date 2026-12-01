import type {
  BaseCurrency,
  CurrencyCode,
  FinancialGoal,
  GoalContributionPlan,
} from '../types/amelia';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Normalizes any currency ('VES', 'USD', 'USDT') into the target currency
 * using the active VES-per-1-USD exchange rate.
 * USDT is treated at 1:1 parity with USD for consolidated wealth tracking.
 */
export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode | BaseCurrency,
  vesPerUsdRate: number
): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return roundMoney(amount);

  const safeRate = vesPerUsdRate > 0 ? vesPerUsdRate : 1;

  const isFromUsdEquivalent = from === 'USD' || from === 'USDT';
  const isToUsdEquivalent = to === 'USD' || to === 'USDT';

  if (isFromUsdEquivalent && isToUsdEquivalent) {
    return roundMoney(amount);
  }

  if (from === 'VES' && isToUsdEquivalent) {
    return roundMoney(amount / safeRate);
  }

  if (isFromUsdEquivalent && to === 'VES') {
    return roundMoney(amount * safeRate);
  }

  return roundMoney(amount);
}

/**
 * Computes the exchange rate snapshot and base-currency equivalent for a transaction.
 */
export function calculateTransactionConversion(
  amount: number,
  currency: CurrencyCode,
  baseCurrency: BaseCurrency,
  vesPerUsdRate: number
): { exchangeRate: number; amountInBaseCurrency: number } {
  const safeRate = vesPerUsdRate > 0 ? vesPerUsdRate : 1;
  const amountInBaseCurrency = convertCurrency(
    amount,
    currency,
    baseCurrency,
    safeRate
  );

  // Always persist the active VES/USD rate when VES is involved, otherwise 1.0
  const exchangeRate =
    currency === 'VES' || baseCurrency === 'VES' ? roundMoney(safeRate) : 1.0;

  return {
    exchangeRate,
    amountInBaseCurrency,
  };
}

export function formatCurrencyAmount(
  amount: number,
  currency: CurrencyCode | BaseCurrency,
  options?: { compact?: boolean; showCode?: boolean }
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const compact = options?.compact ?? false;
  const showCode = options?.showCode ?? true;

  if (currency === 'VES') {
    const formatted = new Intl.NumberFormat('es-VE', {
      minimumFractionDigits: compact ? 0 : 2,
      maximumFractionDigits: 2,
      notation: compact && Math.abs(safeAmount) >= 10000 ? 'compact' : 'standard',
    }).format(safeAmount);
    return showCode ? `Bs. ${formatted}` : formatted;
  }

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: compact ? 0 : 2,
    maximumFractionDigits: 2,
    notation: compact && Math.abs(safeAmount) >= 10000 ? 'compact' : 'standard',
  }).format(safeAmount);

  if (currency === 'USDT') {
    return showCode ? `${formatted} USDT` : formatted;
  }

  return showCode ? `$ ${formatted} USD` : `$ ${formatted}`;
}

export function formatRateDisplay(rate: number): string {
  const safeRate = Number.isFinite(rate) && rate > 0 ? rate : 0;
  const formatted = new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeRate);
  return `Bs. ${formatted}`;
}

/**
 * Computes savings goal progress and dynamic weekly / monthly contributions required.
 */
export function calculateGoalPlan(
  goal: Pick<FinancialGoal, 'target_amount' | 'current_amount' | 'deadline' | 'status'>,
  referenceDate: Date = new Date()
): GoalContributionPlan {
  const target = Math.max(goal.target_amount, 0);
  const current = Math.max(goal.current_amount, 0);
  const remainingAmount = roundMoney(Math.max(target - current, 0));

  const progressPercent =
    target > 0 ? Math.min(100, Math.round((current / target) * 1000) / 10) : 0;

  const isCompleted = goal.status === 'completed' || (target > 0 && remainingAmount === 0);

  const deadlineDate = new Date(goal.deadline);
  const diffMs = deadlineDate.getTime() - referenceDate.getTime();
  const rawDays = Math.ceil(diffMs / MS_PER_DAY);
  const isOverdue = !isCompleted && rawDays < 0;
  const daysRemaining = Math.max(rawDays, 0);

  if (isCompleted || remainingAmount === 0) {
    return {
      progressPercent: 100,
      remainingAmount: 0,
      daysRemaining,
      requiredWeekly: 0,
      requiredMonthly: 0,
      isOverdue: false,
      isCompleted: true,
    };
  }

  const effectiveWeeks = Math.max(daysRemaining / 7, 1);
  const effectiveMonths = Math.max(daysRemaining / 30.4375, 1);

  return {
    progressPercent,
    remainingAmount,
    daysRemaining,
    requiredWeekly: roundMoney(remainingAmount / effectiveWeeks),
    requiredMonthly: roundMoney(remainingAmount / effectiveMonths),
    isOverdue,
    isCompleted: false,
  };
}

export function generateLocalId(prefix: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${ts}_${rand}`;
}
