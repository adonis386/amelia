import { useCallback, useMemo } from 'react';
import { getDatabase } from '../db/database';
import { useAmeliaStore } from '../store/useAmeliaStore';
import type {
  CreateTransactionInput,
  Transaction,
  UpdateTransactionInput,
} from '../types/amelia';
import {
  calculateTransactionConversion,
  convertCurrency,
  generateLocalId,
  roundMoney,
} from '../utils/currency';

export function useTransactions() {
  const transactions = useAmeliaStore((s) => s.transactions);
  const accounts = useAmeliaStore((s) => s.accounts);
  const categories = useAmeliaStore((s) => s.categories);
  const baseCurrency = useAmeliaStore((s) => s.baseCurrency);
  const activeRateValue = useAmeliaStore((s) => s.activeRateValue);
  const refreshAll = useAmeliaStore((s) => s.refreshAll);

  const accountById = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts]
  );

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  /**
   * Creates a transaction and atomically updates affected account balance(s)
   * inside a single SQLite transaction, automatically assigning currency from
   * the origin account and persisting the base-currency conversion snapshot.
   */
  const createTransaction = useCallback(
    async (input: CreateTransactionInput): Promise<Transaction> => {
      const originAccount = accountById.get(input.account_id);
      if (!originAccount) {
        throw new Error('La cuenta de origen seleccionada no existe.');
      }

      const normalizedAmount = roundMoney(Math.abs(input.amount));
      if (normalizedAmount <= 0) {
        throw new Error('El monto del movimiento debe ser mayor que cero.');
      }

      if (input.type === 'transfer') {
        if (!input.target_account_id) {
          throw new Error('Selecciona una cuenta destino para la transferencia.');
        }
        if (input.target_account_id === input.account_id) {
          throw new Error('La cuenta origen y destino deben ser diferentes.');
        }
        if (!accountById.has(input.target_account_id)) {
          throw new Error('La cuenta destino seleccionada no existe.');
        }
      }

      const effectiveRate =
        input.custom_exchange_rate && input.custom_exchange_rate > 0
          ? input.custom_exchange_rate
          : activeRateValue;

      const { exchangeRate, amountInBaseCurrency } =
        calculateTransactionConversion(
          normalizedAmount,
          originAccount.currency,
          baseCurrency,
          effectiveRate
        );

      const newTx: Transaction = {
        id: generateLocalId('tx'),
        account_id: originAccount.id,
        category_id: input.type === 'transfer' ? null : (input.category_id ?? null),
        amount: normalizedAmount,
        currency: originAccount.currency,
        exchange_rate: exchangeRate,
        amount_in_base_currency: amountInBaseCurrency,
        date: input.date ?? new Date().toISOString(),
        note: (input.note ?? '').trim(),
        type: input.type,
        target_account_id:
          input.type === 'transfer' ? (input.target_account_id ?? null) : null,
      };

      const db = await getDatabase();

      await db.withTransactionAsync(async () => {
        const insertStmt = await db.prepareAsync(
          `INSERT INTO transactions (
            id, account_id, category_id, amount, currency, exchange_rate,
            amount_in_base_currency, date, note, type, target_account_id
          ) VALUES (
            $id, $account_id, $category_id, $amount, $currency, $exchange_rate,
            $amount_in_base_currency, $date, $note, $type, $target_account_id
          );`
        );

        try {
          await insertStmt.executeAsync({
            $id: newTx.id,
            $account_id: newTx.account_id,
            $category_id: newTx.category_id,
            $amount: newTx.amount,
            $currency: newTx.currency,
            $exchange_rate: newTx.exchange_rate,
            $amount_in_base_currency: newTx.amount_in_base_currency,
            $date: newTx.date,
            $note: newTx.note,
            $type: newTx.type,
            $target_account_id: newTx.target_account_id,
          });
        } finally {
          await insertStmt.finalizeAsync();
        }

        // Atomic balance adjustment
        if (newTx.type === 'income') {
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
            [newTx.amount, newTx.account_id]
          );
        } else if (newTx.type === 'expense') {
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance - ?, 2) WHERE id = ?;',
            [newTx.amount, newTx.account_id]
          );
        } else if (newTx.type === 'transfer' && newTx.target_account_id) {
          const targetAccount = accountById.get(newTx.target_account_id);
          const creditAmount = targetAccount
            ? convertCurrency(
                newTx.amount,
                originAccount.currency,
                targetAccount.currency,
                effectiveRate
              )
            : newTx.amount;

          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance - ?, 2) WHERE id = ?;',
            [newTx.amount, newTx.account_id]
          );
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
            [creditAmount, newTx.target_account_id]
          );
        }
      });

      await refreshAll();
      return newTx;
    },
    [accountById, activeRateValue, baseCurrency, refreshAll]
  );

  /**
   * Updates an existing transaction and reconciles the account balance delta atomically.
   */
  const updateTransaction = useCallback(
    async (
      id: string,
      patch: UpdateTransactionInput
    ): Promise<Transaction | null> => {
      const db = await getDatabase();
      const existing = await db.getFirstAsync<Transaction>(
        'SELECT * FROM transactions WHERE id = ?;',
        [id]
      );

      if (!existing) return null;

      const nextAmount =
        patch.amount !== undefined
          ? roundMoney(Math.abs(patch.amount))
          : existing.amount;

      if (nextAmount <= 0) {
        throw new Error('El monto del movimiento debe ser mayor que cero.');
      }

      const rateUsed =
        existing.exchange_rate > 0 ? existing.exchange_rate : activeRateValue;
      const { amountInBaseCurrency } = calculateTransactionConversion(
        nextAmount,
        existing.currency,
        baseCurrency,
        rateUsed
      );

      const updated: Transaction = {
        ...existing,
        amount: nextAmount,
        amount_in_base_currency: amountInBaseCurrency,
        category_id:
          patch.category_id !== undefined
            ? patch.category_id
            : existing.category_id,
        note: patch.note !== undefined ? patch.note.trim() : existing.note,
        date: patch.date ?? existing.date,
      };

      const amountDelta = roundMoney(nextAmount - existing.amount);

      await db.withTransactionAsync(async () => {
        const stmt = await db.prepareAsync(
          `UPDATE transactions
           SET amount = $amount,
               amount_in_base_currency = $amount_in_base_currency,
               category_id = $category_id,
               note = $note,
               date = $date
           WHERE id = $id;`
        );
        try {
          await stmt.executeAsync({
            $id: updated.id,
            $amount: updated.amount,
            $amount_in_base_currency: updated.amount_in_base_currency,
            $category_id: updated.category_id,
            $note: updated.note,
            $date: updated.date,
          });
        } finally {
          await stmt.finalizeAsync();
        }

        if (amountDelta !== 0) {
          if (existing.type === 'income') {
            await db.runAsync(
              'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
              [amountDelta, existing.account_id]
            );
          } else if (existing.type === 'expense') {
            await db.runAsync(
              'UPDATE accounts SET current_balance = ROUND(current_balance - ?, 2) WHERE id = ?;',
              [amountDelta, existing.account_id]
            );
          } else if (existing.type === 'transfer' && existing.target_account_id) {
            const targetAccount = accountById.get(existing.target_account_id);
            const targetDelta = targetAccount
              ? convertCurrency(
                  amountDelta,
                  existing.currency,
                  targetAccount.currency,
                  rateUsed
                )
              : amountDelta;

            await db.runAsync(
              'UPDATE accounts SET current_balance = ROUND(current_balance - ?, 2) WHERE id = ?;',
              [amountDelta, existing.account_id]
            );
            await db.runAsync(
              'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
              [targetDelta, existing.target_account_id]
            );
          }
        }
      });

      await refreshAll();
      return updated;
    },
    [accountById, activeRateValue, baseCurrency, refreshAll]
  );

  /**
   * Deletes a transaction and restores affected account balances atomically.
   */
  const deleteTransaction = useCallback(
    async (id: string): Promise<void> => {
      const db = await getDatabase();
      const existing = await db.getFirstAsync<Transaction>(
        'SELECT * FROM transactions WHERE id = ?;',
        [id]
      );

      if (!existing) return;

      await db.withTransactionAsync(async () => {
        if (existing.type === 'income') {
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance - ?, 2) WHERE id = ?;',
            [existing.amount, existing.account_id]
          );
        } else if (existing.type === 'expense') {
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
            [existing.amount, existing.account_id]
          );
        } else if (existing.type === 'transfer' && existing.target_account_id) {
          const targetAccount = accountById.get(existing.target_account_id);
          const rateUsed =
            existing.exchange_rate > 0 ? existing.exchange_rate : activeRateValue;
          const creditedAmount = targetAccount
            ? convertCurrency(
                existing.amount,
                existing.currency,
                targetAccount.currency,
                rateUsed
              )
            : existing.amount;

          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance + ?, 2) WHERE id = ?;',
            [existing.amount, existing.account_id]
          );
          await db.runAsync(
            'UPDATE accounts SET current_balance = ROUND(current_balance - ?, 2) WHERE id = ?;',
            [creditedAmount, existing.target_account_id]
          );
        }

        await db.runAsync('DELETE FROM transactions WHERE id = ?;', [id]);
      });

      await refreshAll();
    },
    [accountById, activeRateValue, refreshAll]
  );

  /**
   * Current-month income & expense totals normalized to the active base currency.
   */
  const monthlyTotals = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    let income = 0;
    let expense = 0;

    for (const tx of transactions) {
      const txDate = new Date(tx.date);
      if (txDate.getFullYear() !== year || txDate.getMonth() !== month) {
        continue;
      }

      const converted = convertCurrency(
        tx.amount,
        tx.currency,
        baseCurrency,
        activeRateValue
      );

      if (tx.type === 'income') income += converted;
      if (tx.type === 'expense') expense += converted;
    }

    return {
      income: roundMoney(income),
      expense: roundMoney(expense),
      netFlow: roundMoney(income - expense),
    };
  }, [transactions, baseCurrency, activeRateValue]);

  return {
    transactions,
    accountById,
    categoryById,
    monthlyTotals,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
