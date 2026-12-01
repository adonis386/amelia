import type { SQLiteDatabase } from 'expo-sqlite';

export const CURRENT_SCHEMA_VERSION = 2;

export interface Migration {
  version: number;
  name: string;
  up: string;
}

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'initial_amelia_schema',
    up: `
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('bank_ves', 'cash_usd', 'usdt_crypto', 'foreign_usd')),
        currency TEXT NOT NULL CHECK (currency IN ('VES', 'USD', 'USDT')),
        current_balance REAL NOT NULL DEFAULT 0,
        icon TEXT NOT NULL,
        color TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
        icon TEXT NOT NULL,
        color TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY NOT NULL,
        account_id TEXT NOT NULL,
        category_id TEXT NULL,
        amount REAL NOT NULL CHECK (amount >= 0),
        currency TEXT NOT NULL CHECK (currency IN ('VES', 'USD', 'USDT')),
        exchange_rate REAL NOT NULL DEFAULT 1.0 CHECK (exchange_rate > 0),
        amount_in_base_currency REAL NOT NULL,
        date TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        type TEXT NOT NULL CHECK (type IN ('expense', 'income', 'transfer')),
        target_account_id TEXT NULL,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
        FOREIGN KEY (target_account_id) REFERENCES accounts(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS financial_goals (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        target_amount REAL NOT NULL CHECK (target_amount > 0),
        current_amount REAL NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
        currency TEXT NOT NULL CHECK (currency IN ('VES', 'USD', 'USDT')),
        deadline TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
        color TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS exchange_rates (
        id TEXT PRIMARY KEY NOT NULL,
        bcv_rate REAL NOT NULL CHECK (bcv_rate > 0),
        custom_rate REAL NOT NULL CHECK (custom_rate > 0),
        last_updated TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_accounts_currency ON accounts(currency);
      CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type);
      CREATE INDEX IF NOT EXISTS idx_categories_type ON categories(type);
      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
      CREATE INDEX IF NOT EXISTS idx_transactions_account_id ON transactions(account_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_category_id ON transactions(category_id);
      CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
      CREATE INDEX IF NOT EXISTS idx_goals_status_deadline ON financial_goals(status, deadline);
    `,
  },
  {
    version: 2,
    name: 'business_pos_module',
    up: `
      CREATE TABLE IF NOT EXISTS suppliers (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS business_items (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        item_type TEXT NOT NULL CHECK (item_type IN ('product', 'service')),
        sku TEXT NOT NULL DEFAULT '',
        cost_price REAL NOT NULL DEFAULT 0 CHECK (cost_price >= 0),
        sale_price REAL NOT NULL CHECK (sale_price >= 0),
        currency TEXT NOT NULL CHECK (currency IN ('VES', 'USD', 'USDT')),
        stock_qty INTEGER NOT NULL DEFAULT 0,
        supplier_id TEXT NULL,
        active INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        balance_due REAL NOT NULL DEFAULT 0 CHECK (balance_due >= 0)
      );

      CREATE TABLE IF NOT EXISTS sales (
        id TEXT PRIMARY KEY NOT NULL,
        customer_id TEXT NULL,
        account_id TEXT NOT NULL,
        total_amount REAL NOT NULL CHECK (total_amount >= 0),
        paid_amount REAL NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
        currency TEXT NOT NULL CHECK (currency IN ('VES', 'USD', 'USDT')),
        exchange_rate REAL NOT NULL DEFAULT 1.0 CHECK (exchange_rate > 0),
        amount_in_base_currency REAL NOT NULL,
        payment_status TEXT NOT NULL CHECK (payment_status IN ('paid', 'partial', 'pending')),
        date TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS sale_items (
        id TEXT PRIMARY KEY NOT NULL,
        sale_id TEXT NOT NULL,
        item_id TEXT NULL,
        item_name TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        unit_price REAL NOT NULL CHECK (unit_price >= 0),
        unit_cost REAL NOT NULL DEFAULT 0 CHECK (unit_cost >= 0),
        subtotal REAL NOT NULL CHECK (subtotal >= 0),
        FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
        FOREIGN KEY (item_id) REFERENCES business_items(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS customer_payments (
        id TEXT PRIMARY KEY NOT NULL,
        customer_id TEXT NOT NULL,
        sale_id TEXT NULL,
        account_id TEXT NOT NULL,
        amount REAL NOT NULL CHECK (amount > 0),
        currency TEXT NOT NULL CHECK (currency IN ('VES', 'USD', 'USDT')),
        exchange_rate REAL NOT NULL DEFAULT 1.0 CHECK (exchange_rate > 0),
        date TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
        FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE SET NULL,
        FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_business_items_type ON business_items(item_type, active);
      CREATE INDEX IF NOT EXISTS idx_business_items_supplier ON business_items(supplier_id);
      CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date DESC);
      CREATE INDEX IF NOT EXISTS idx_sales_customer ON sales(customer_id);
      CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items(sale_id);
      CREATE INDEX IF NOT EXISTS idx_customer_payments_customer ON customer_payments(customer_id, date DESC);
    `,
  },
];

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;'
  );
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion >= CURRENT_SCHEMA_VERSION) {
    return;
  }

  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(migration.up);
        await db.execAsync(`PRAGMA user_version = ${migration.version};`);
      });
    }
  }
}
