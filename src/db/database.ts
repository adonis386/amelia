import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';
import { DEFAULT_EXCHANGE_RATE_ID, seedDefaultData } from './seed';
import type {
  Account,
  Category,
  ExchangeRateRecord,
  FinancialGoal,
  Transaction,
} from '../types/amelia';

export const DATABASE_NAME = 'amelia.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Initializes the local offline-first SQLite database with WAL mode,
 * foreign keys, versioned migrations, and default seed data.
 */
export async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await runMigrations(db);
      await seedDefaultData(db);
      dbInstance = db;
      return db;
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }

  return initPromise;
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  return initializeDatabase();
}

export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
    initPromise = null;
  }
}

// ---------------------------------------------------------------------------
// Read Queries (Prepared / Parameterized)
// ---------------------------------------------------------------------------

export async function fetchAllAccounts(): Promise<Account[]> {
  const db = await getDatabase();
  return db.getAllAsync<Account>(
    'SELECT id, name, type, currency, current_balance, icon, color FROM accounts ORDER BY currency ASC, name ASC;'
  );
}

export async function fetchAllCategories(): Promise<Category[]> {
  const db = await getDatabase();
  return db.getAllAsync<Category>(
    'SELECT id, name, type, icon, color FROM categories ORDER BY type ASC, name ASC;'
  );
}

export async function fetchAllTransactions(limit = 200): Promise<Transaction[]> {
  const db = await getDatabase();
  return db.getAllAsync<Transaction>(
    `SELECT id, account_id, category_id, amount, currency, exchange_rate,
            amount_in_base_currency, date, note, type, target_account_id
     FROM transactions
     ORDER BY date DESC
     LIMIT ?;`,
    [limit]
  );
}

export async function fetchAllGoals(): Promise<FinancialGoal[]> {
  const db = await getDatabase();
  return db.getAllAsync<FinancialGoal>(
    `SELECT id, title, target_amount, current_amount, currency, deadline, status, color
     FROM financial_goals
     ORDER BY
       CASE status WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END,
       deadline ASC;`
  );
}

export async function fetchExchangeRates(): Promise<ExchangeRateRecord> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<ExchangeRateRecord>(
    'SELECT id, bcv_rate, custom_rate, last_updated FROM exchange_rates WHERE id = ?;',
    [DEFAULT_EXCHANGE_RATE_ID]
  );

  if (row) return row;

  const fallback: ExchangeRateRecord = {
    id: DEFAULT_EXCHANGE_RATE_ID,
    bcv_rate: 52.0,
    custom_rate: 58.0,
    last_updated: new Date().toISOString(),
  };

  await upsertExchangeRates(fallback.bcv_rate, fallback.custom_rate);
  return fallback;
}

export async function upsertExchangeRates(
  bcvRate: number,
  customRate: number
): Promise<ExchangeRateRecord> {
  const db = await getDatabase();
  const lastUpdated = new Date().toISOString();

  const stmt = await db.prepareAsync(
    `INSERT INTO exchange_rates (id, bcv_rate, custom_rate, last_updated)
     VALUES ($id, $bcv_rate, $custom_rate, $last_updated)
     ON CONFLICT(id) DO UPDATE SET
       bcv_rate = excluded.bcv_rate,
       custom_rate = excluded.custom_rate,
       last_updated = excluded.last_updated;`
  );

  try {
    await stmt.executeAsync({
      $id: DEFAULT_EXCHANGE_RATE_ID,
      $bcv_rate: bcvRate,
      $custom_rate: customRate,
      $last_updated: lastUpdated,
    });
  } finally {
    await stmt.finalizeAsync();
  }

  return {
    id: DEFAULT_EXCHANGE_RATE_ID,
    bcv_rate: bcvRate,
    custom_rate: customRate,
    last_updated: lastUpdated,
  };
}

export async function insertAccountRecord(account: Account): Promise<void> {
  const db = await getDatabase();
  const stmt = await db.prepareAsync(
    `INSERT INTO accounts (id, name, type, currency, current_balance, icon, color)
     VALUES ($id, $name, $type, $currency, $current_balance, $icon, $color);`
  );
  try {
    await stmt.executeAsync({
      $id: account.id,
      $name: account.name,
      $type: account.type,
      $currency: account.currency,
      $current_balance: account.current_balance,
      $icon: account.icon,
      $color: account.color,
    });
  } finally {
    await stmt.finalizeAsync();
  }
}

export async function deleteAccountRecord(accountId: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM accounts WHERE id = ?;', [accountId]);
}
