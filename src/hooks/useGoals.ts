import { useCallback, useMemo } from 'react';
import { getDatabase } from '../db/database';
import { useAmeliaStore } from '../store/useAmeliaStore';
import type {
  CreateGoalInput,
  FinancialGoal,
  GoalContributionPlan,
  GoalStatus,
  UpdateGoalInput,
} from '../types/amelia';
import {
  calculateGoalPlan,
  convertCurrency,
  generateLocalId,
  roundMoney,
} from '../utils/currency';
import { cancelGoalNudges, scheduleGoalNudge } from '../utils/notifications';

export interface EnrichedGoal {
  goal: FinancialGoal;
  plan: GoalContributionPlan;
  targetInBaseCurrency: number;
  currentInBaseCurrency: number;
}

export function useGoals() {
  const goals = useAmeliaStore((s) => s.goals);
  const accounts = useAmeliaStore((s) => s.accounts);
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const activeRateValue = useAmeliaStore((s) => s.activeRateValue);
  const refreshAll = useAmeliaStore((s) => s.refreshAll);

  const enrichedGoals: EnrichedGoal[] = useMemo(() => {
    return goals.map((goal) => ({
      goal,
      plan: calculateGoalPlan(goal),
      targetInBaseCurrency: convertCurrency(
        goal.target_amount,
        goal.currency,
        baseCurrency,
        activeRateValue
      ),
      currentInBaseCurrency: convertCurrency(
        goal.current_amount,
        goal.currency,
        baseCurrency,
        activeRateValue
      ),
    }));
  }, [goals, baseCurrency, activeRateValue]);

  const totalSavedInBase = useMemo(() => {
    return roundMoney(
      enrichedGoals.reduce((acc, item) => acc + item.currentInBaseCurrency, 0)
    );
  }, [enrichedGoals]);

  const createGoal = useCallback(
    async (input: CreateGoalInput): Promise<FinancialGoal> => {
      const targetAmount = roundMoney(Math.abs(input.target_amount));
      const currentAmount = roundMoney(Math.max(input.current_amount ?? 0, 0));

      if (!input.title.trim()) {
        throw new Error('Ingresa un nombre para tu meta financiera.');
      }
      if (targetAmount <= 0) {
        throw new Error('El monto objetivo debe ser mayor que cero.');
      }

      const status: GoalStatus =
        currentAmount >= targetAmount ? 'completed' : 'active';

      const newGoal: FinancialGoal = {
        id: generateLocalId('goal'),
        title: input.title.trim(),
        target_amount: targetAmount,
        current_amount: currentAmount,
        currency: input.currency,
        deadline: input.deadline,
        status,
        color: input.color ?? 'lilac',
      };

      const db = await getDatabase();
      const stmt = await db.prepareAsync(
        `INSERT INTO financial_goals (
          id, title, target_amount, current_amount, currency, deadline, status, color
        ) VALUES (
          $id, $title, $target_amount, $current_amount, $currency, $deadline, $status, $color
        );`
      );

      try {
        await stmt.executeAsync({
          $id: newGoal.id,
          $title: newGoal.title,
          $target_amount: newGoal.target_amount,
          $current_amount: newGoal.current_amount,
          $currency: newGoal.currency,
          $deadline: newGoal.deadline,
          $status: newGoal.status,
          $color: newGoal.color,
        });
      } finally {
        await stmt.finalizeAsync();
      }

      if (input.enableNudge !== false && newGoal.status === 'active') {
        await scheduleGoalNudge(newGoal);
      }

      await refreshAll();
      return newGoal;
    },
    [refreshAll]
  );

  const updateGoal = useCallback(
    async (
      goalId: string,
      patch: UpdateGoalInput
    ): Promise<FinancialGoal | null> => {
      const db = await getDatabase();
      const existing = await db.getFirstAsync<FinancialGoal>(
        'SELECT * FROM financial_goals WHERE id = ?;',
        [goalId]
      );

      if (!existing) return null;

      const targetAmount =
        patch.target_amount !== undefined
          ? roundMoney(Math.abs(patch.target_amount))
          : existing.target_amount;
      const currentAmount =
        patch.current_amount !== undefined
          ? roundMoney(Math.max(patch.current_amount, 0))
          : existing.current_amount;

      if (targetAmount <= 0) {
        throw new Error('El monto objetivo debe ser mayor que cero.');
      }

      const nextStatus: GoalStatus =
        patch.status ??
        (currentAmount >= targetAmount ? 'completed' : existing.status);

      const updated: FinancialGoal = {
        ...existing,
        title: patch.title !== undefined ? patch.title.trim() : existing.title,
        target_amount: targetAmount,
        current_amount: currentAmount,
        currency: patch.currency ?? existing.currency,
        deadline: patch.deadline ?? existing.deadline,
        status: nextStatus,
        color: patch.color ?? existing.color,
      };

      const stmt = await db.prepareAsync(
        `UPDATE financial_goals
         SET title = $title,
             target_amount = $target_amount,
             current_amount = $current_amount,
             currency = $currency,
             deadline = $deadline,
             status = $status,
             color = $color
         WHERE id = $id;`
      );
      try {
        await stmt.executeAsync({
          $id: updated.id,
          $title: updated.title,
          $target_amount: updated.target_amount,
          $current_amount: updated.current_amount,
          $currency: updated.currency,
          $deadline: updated.deadline,
          $status: updated.status,
          $color: updated.color,
        });
      } finally {
        await stmt.finalizeAsync();
      }

      if (updated.status === 'completed' || updated.status === 'paused') {
        await cancelGoalNudges(updated.id);
      } else {
        await scheduleGoalNudge(updated);
      }

      await refreshAll();
      return updated;
    },
    [refreshAll]
  );

  /**
   * Adds a savings contribution to a goal. If `sourceAccountId` is provided,
   * automatically converts the contribution from the account currency into
   * the goal currency using the active exchange rate and debits the account atomically.
   */
  const contributeToGoal = useCallback(
    async (
      goalId: string,
      amountInSourceCurrency: number,
      sourceAccountId?: string
    ): Promise<FinancialGoal | null> => {
      const normalized = roundMoney(Math.abs(amountInSourceCurrency));
      if (normalized <= 0) {
        throw new Error('El aporte debe ser mayor que cero.');
      }

      const db = await getDatabase();
      const existing = await db.getFirstAsync<FinancialGoal>(
        'SELECT * FROM financial_goals WHERE id = ?;',
        [goalId]
      );

      if (!existing) return null;

      const sourceAccount = sourceAccountId
        ? accounts.find((a) => a.id === sourceAccountId)
        : undefined;

      const amountAddedToGoal = sourceAccount
        ? convertCurrency(
            normalized,
            sourceAccount.currency,
            existing.currency,
            activeRateValue
          )
        : normalized;

      const nextCurrent = roundMoney(existing.current_amount + amountAddedToGoal);
      const nextStatus: GoalStatus =
        nextCurrent >= existing.target_amount ? 'completed' : 'active';

      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `UPDATE financial_goals
           SET current_amount = ?, status = ?
           WHERE id = ?;`,
          [nextCurrent, nextStatus, goalId]
        );

        if (sourceAccount) {
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance - ?, 2) WHERE id = ?;',
            [normalized, sourceAccount.id]
          );
        }
      });

      const updated: FinancialGoal = {
        ...existing,
        current_amount: nextCurrent,
        status: nextStatus,
      };

      if (nextStatus === 'completed') {
        await cancelGoalNudges(goalId);
      } else {
        await scheduleGoalNudge(updated);
      }

      await refreshAll();
      return updated;
    },
    [accounts, activeRateValue, refreshAll]
  );

  const deleteGoal = useCallback(
    async (goalId: string): Promise<void> => {
      const db = await getDatabase();
      await db.runAsync('DELETE FROM financial_goals WHERE id = ?;', [goalId]);
      await cancelGoalNudges(goalId);
      await refreshAll();
    },
    [refreshAll]
  );

  return {
    goals,
    enrichedGoals,
    totalSavedInBase,
    createGoal,
    updateGoal,
    contributeToGoal,
    deleteGoal,
  };
}
