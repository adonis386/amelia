import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import {
  DATABASE_NAME,
  fetchAllAccounts,
  fetchAllCategories,
  fetchAllGoals,
  fetchAllTransactions,
  fetchExchangeRates,
  getDatabase,
} from './database';
import { CURRENT_SCHEMA_VERSION } from './migrations';
import type { AmeliaBackupPayload } from '../types/amelia';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates a full local JSON backup of all tables and shares it locally.
 * Zero telemetry, zero cloud servers.
 */
export async function exportLocalBackupJson(): Promise<string> {
  const [accounts, categories, transactions, financial_goals, exchangeRate] =
    await Promise.all([
      fetchAllAccounts(),
      fetchAllCategories(),
      fetchAllTransactions(100_000),
      fetchAllGoals(),
      fetchExchangeRates(),
    ]);

  const payload: AmeliaBackupPayload = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    app: 'Amelia',
    data: {
      accounts,
      categories,
      transactions,
      financial_goals,
      exchange_rates: [exchangeRate],
    },
  };

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const exportFile = new File(Paths.cache, `amelia-backup-${timestamp}.json`);
  await exportFile.write(JSON.stringify(payload, null, 2));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(exportFile.uri, {
      mimeType: 'application/json',
      dialogTitle: 'Guardar respaldo local de Amelia (.json)',
    });
  }

  return exportFile.uri;
}

/**
 * Exports all transactions to a local RFC-4180 CSV file.
 */
export async function exportTransactionsToCsv(): Promise<string> {
  const [transactions, accounts, categories] = await Promise.all([
    fetchAllTransactions(100_000),
    fetchAllAccounts(),
    fetchAllCategories(),
  ]);

  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const headers = [
    'ID',
    'Fecha',
    'Tipo',
    'Cuenta',
    'Cuenta Destino',
    'Categoría',
    'Monto',
    'Moneda',
    'Tasa Aplicada',
    'Equivalente Base',
    'Nota',
  ];

  const rows = transactions.map((tx) =>
    [
      tx.id,
      tx.date,
      tx.type,
      accountMap.get(tx.account_id) ?? tx.account_id,
      tx.target_account_id
        ? (accountMap.get(tx.target_account_id) ?? tx.target_account_id)
        : '',
      tx.category_id ? (categoryMap.get(tx.category_id) ?? tx.category_id) : '',
      tx.amount.toFixed(2),
      tx.currency,
      tx.exchange_rate.toFixed(2),
      tx.amount_in_base_currency.toFixed(2),
      tx.note,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = [headers.join(','), ...rows].join('\n');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const csvFile = new File(Paths.cache, `amelia-movimientos-${timestamp}.csv`);
  await csvFile.write(csvContent);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(csvFile.uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Exportar movimientos de Amelia (.csv)',
    });
  }

  return csvFile.uri;
}

/**
 * Copies the raw SQLite file (`amelia.db`) for physical local backup.
 */
export async function exportRawSqliteFile(): Promise<string> {
  const sourceFile = new File(Paths.document, 'SQLite', DATABASE_NAME);
  if (!sourceFile.exists) {
    throw new Error('El archivo de base de datos SQLite aún no existe en disco.');
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const destFile = new File(Paths.cache, `amelia-${timestamp}.sqlite`);
  await sourceFile.copy(destFile);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(destFile.uri, {
      mimeType: 'application/x-sqlite3',
      dialogTitle: 'Exportar base de datos SQLite de Amelia',
    });
  }

  return destFile.uri;
}

/**
 * Restores a previously exported JSON backup atomically inside a SQLite transaction.
 */
export async function restoreFromBackupJsonContent(rawJson: string): Promise<void> {
  const parsed = JSON.parse(rawJson) as Partial<AmeliaBackupPayload>;

  if (
    parsed.app !== 'Amelia' ||
    !parsed.data ||
    !Array.isArray(parsed.data.accounts) ||
    !Array.isArray(parsed.data.categories) ||
    !Array.isArray(parsed.data.transactions) ||
    !Array.isArray(parsed.data.financial_goals) ||
    !Array.isArray(parsed.data.exchange_rates)
  ) {
    throw new Error('El archivo seleccionado no es un respaldo válido de Amelia.');
  }

  const db = await getDatabase();
  const { accounts, categories, transactions, financial_goals, exchange_rates } =
    parsed.data;

  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM transactions;
      DELETE FROM financial_goals;
      DELETE FROM accounts;
      DELETE FROM categories;
      DELETE FROM exchange_rates;
    `);

    const accStmt = await db.prepareAsync(
      `INSERT INTO accounts (id, name, type, currency, current_balance, icon, color)
       VALUES ($id, $name, $type, $currency, $current_balance, $icon, $color);`
    );
    try {
      for (const a of accounts) {
        await accStmt.executeAsync({
          $id: a.id,
          $name: a.name,
          $type: a.type,
          $currency: a.currency,
          $current_balance: a.current_balance,
          $icon: a.icon,
          $color: a.color,
        });
      }
    } finally {
      await accStmt.finalizeAsync();
    }

    const catStmt = await db.prepareAsync(
      `INSERT INTO categories (id, name, type, icon, color)
       VALUES ($id, $name, $type, $icon, $color);`
    );
    try {
      for (const c of categories) {
        await catStmt.executeAsync({
          $id: c.id,
          $name: c.name,
          $type: c.type,
          $icon: c.icon,
          $color: c.color,
        });
      }
    } finally {
      await catStmt.finalizeAsync();
    }

    const txStmt = await db.prepareAsync(
      `INSERT INTO transactions (
        id, account_id, category_id, amount, currency, exchange_rate,
        amount_in_base_currency, date, note, type, target_account_id
      ) VALUES (
        $id, $account_id, $category_id, $amount, $currency, $exchange_rate,
        $amount_in_base_currency, $date, $note, $type, $target_account_id
      );`
    );
    try {
      for (const t of transactions) {
        await txStmt.executeAsync({
          $id: t.id,
          $account_id: t.account_id,
          $category_id: t.category_id,
          $amount: t.amount,
          $currency: t.currency,
          $exchange_rate: t.exchange_rate,
          $amount_in_base_currency: t.amount_in_base_currency,
          $date: t.date,
          $note: t.note ?? '',
          $type: t.type,
          $target_account_id: t.target_account_id,
        });
      }
    } finally {
      await txStmt.finalizeAsync();
    }

    const goalStmt = await db.prepareAsync(
      `INSERT INTO financial_goals (
        id, title, target_amount, current_amount, currency, deadline, status, color
      ) VALUES (
        $id, $title, $target_amount, $current_amount, $currency, $deadline, $status, $color
      );`
    );
    try {
      for (const g of financial_goals) {
        await goalStmt.executeAsync({
          $id: g.id,
          $title: g.title,
          $target_amount: g.target_amount,
          $current_amount: g.current_amount,
          $currency: g.currency,
          $deadline: g.deadline,
          $status: g.status,
          $color: g.color,
        });
      }
    } finally {
      await goalStmt.finalizeAsync();
    }

    const rateStmt = await db.prepareAsync(
      `INSERT INTO exchange_rates (id, bcv_rate, custom_rate, last_updated)
       VALUES ($id, $bcv_rate, $custom_rate, $last_updated);`
    );
    try {
      for (const r of exchange_rates) {
        await rateStmt.executeAsync({
          $id: r.id,
          $bcv_rate: r.bcv_rate,
          $custom_rate: r.custom_rate,
          $last_updated: r.last_updated,
        });
      }
    } finally {
      await rateStmt.finalizeAsync();
    }
  });
}

/**
 * Prompts the user to pick a local `.json` backup file and restores it.
 */
export async function pickAndRestoreBackupJson(): Promise<boolean> {
  const result = await DocumentPicker.getDocumentAsync({
    type: 'application/json',
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]?.uri) {
    return false;
  }

  const pickedFile = new File(result.assets[0].uri);
  const content = await pickedFile.text();
  await restoreFromBackupJsonContent(content);
  return true;
}
