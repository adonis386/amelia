import type { SQLiteDatabase } from 'expo-sqlite';
import type { Account, Category } from '../types/amelia';

/**
 * Default categories using semantic pastel accent keys defined in `src/theme/theme.ts`.
 */
export const DEFAULT_CATEGORIES: readonly Category[] = [
  // Expenses
  {
    id: 'cat_exp_food',
    name: 'Alimentación',
    type: 'expense',
    icon: 'restaurant-outline',
    color: 'peach',
  },
  {
    id: 'cat_exp_groceries',
    name: 'Mercado',
    type: 'expense',
    icon: 'cart-outline',
    color: 'butter',
  },
  {
    id: 'cat_exp_transport',
    name: 'Transporte',
    type: 'expense',
    icon: 'car-outline',
    color: 'sky',
  },
  {
    id: 'cat_exp_utilities',
    name: 'Servicios',
    type: 'expense',
    icon: 'flash-outline',
    color: 'lilac',
  },
  {
    id: 'cat_exp_health',
    name: 'Salud',
    type: 'expense',
    icon: 'medkit-outline',
    color: 'rose',
  },
  {
    id: 'cat_exp_housing',
    name: 'Vivienda',
    type: 'expense',
    icon: 'home-outline',
    color: 'sky',
  },
  {
    id: 'cat_exp_leisure',
    name: 'Entretenimiento',
    type: 'expense',
    icon: 'sparkles-outline',
    color: 'peach',
  },
  {
    id: 'cat_exp_other',
    name: 'Otros gastos',
    type: 'expense',
    icon: 'ellipsis-horizontal-circle-outline',
    color: 'rose',
  },
  // Income
  {
    id: 'cat_inc_salary',
    name: 'Salario / Nómina',
    type: 'income',
    icon: 'briefcase-outline',
    color: 'mint',
  },
  {
    id: 'cat_inc_freelance',
    name: 'Freelance / Honorarios',
    type: 'income',
    icon: 'laptop-outline',
    color: 'sky',
  },
  {
    id: 'cat_inc_business',
    name: 'Ventas / Negocio',
    type: 'income',
    icon: 'storefront-outline',
    color: 'mint',
  },
  {
    id: 'cat_inc_remittance',
    name: 'Remesas / Apoyo',
    type: 'income',
    icon: 'paper-plane-outline',
    color: 'lilac',
  },
  {
    id: 'cat_inc_yield',
    name: 'Rendimientos / Ahorro',
    type: 'income',
    icon: 'trending-up-outline',
    color: 'mint',
  },
];

/**
 * Initial multi-currency wallets tailored for Venezuela & LatAm economies.
 * Seeded with zero balance only on first run when the accounts table is empty.
 */
export const DEFAULT_ACCOUNTS: readonly Account[] = [
  {
    id: 'acc_bdv_ves',
    name: 'BDV (Banco de Venezuela)',
    type: 'bank_ves',
    currency: 'VES',
    current_balance: 14874.45,
    icon: 'business-outline',
    color: 'butter',
  },
  {
    id: 'acc_bank_ves_2',
    name: 'Banco Bolívares (Principal)',
    type: 'bank_ves',
    currency: 'VES',
    current_balance: 339051.32,
    icon: 'wallet-outline',
    color: 'butter',
  },
  {
    id: 'acc_cash_usd',
    name: 'Efectivo USD',
    type: 'cash_usd',
    currency: 'USD',
    current_balance: 475,
    icon: 'cash-outline',
    color: 'sky',
  },
  {
    id: 'acc_usdt_crypto',
    name: 'Billetera USDT',
    type: 'usdt_crypto',
    currency: 'USDT',
    current_balance: 0,
    icon: 'logo-bitcoin',
    color: 'mint',
  },
];

export const DEFAULT_EXCHANGE_RATE_ID = 'default_ve_rates';

export async function seedDefaultData(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    // 1. Seed default categories idempotently via prepared statement
    const catStmt = await db.prepareAsync(
      `INSERT OR IGNORE INTO categories (id, name, type, icon, color)
       VALUES ($id, $name, $type, $icon, $color);`
    );
    try {
      for (const cat of DEFAULT_CATEGORIES) {
        await catStmt.executeAsync({
          $id: cat.id,
          $name: cat.name,
          $type: cat.type,
          $icon: cat.icon,
          $color: cat.color,
        });
      }
    } finally {
      await catStmt.finalizeAsync();
    }

    // 2. Seed initial exchange rate record if missing
    const existingRate = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM exchange_rates WHERE id = ?;',
      [DEFAULT_EXCHANGE_RATE_ID]
    );

    if (!existingRate) {
      const rateStmt = await db.prepareAsync(
        `INSERT INTO exchange_rates (id, bcv_rate, custom_rate, last_updated)
         VALUES ($id, $bcv_rate, $custom_rate, $last_updated);`
      );
      try {
        await rateStmt.executeAsync({
          $id: DEFAULT_EXCHANGE_RATE_ID,
          $bcv_rate: 52.0,
          $custom_rate: 58.0,
          $last_updated: new Date().toISOString(),
        });
      } finally {
        await rateStmt.finalizeAsync();
      }
    }

    // 3. Seed starter accounts only on a completely fresh database
    const accountCount = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM accounts;'
    );

    if ((accountCount?.count ?? 0) === 0) {
      const accStmt = await db.prepareAsync(
        `INSERT OR IGNORE INTO accounts (id, name, type, currency, current_balance, icon, color)
         VALUES ($id, $name, $type, $currency, $current_balance, $icon, $color);`
      );
      try {
        for (const acc of DEFAULT_ACCOUNTS) {
          await accStmt.executeAsync({
            $id: acc.id,
            $name: acc.name,
            $type: acc.type,
            $currency: acc.currency,
            $current_balance: acc.current_balance,
            $icon: acc.icon,
            $color: acc.color,
          });
        }
      } finally {
        await accStmt.finalizeAsync();
      }
    }
  });
}
