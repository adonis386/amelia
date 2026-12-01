import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  Currency,
  RecurringPayment,
  SavingsGoal,
} from '../components/PersonalFinancePlan';

export interface SyncedWallet {
  id: string;
  name: string;
  currency: Currency;
  balance: number;
  type?: 'bank_ves' | 'cash_usd' | 'usdt_crypto' | 'foreign_usd';
}

const DEFAULT_SEED_ACCOUNTS = [
  {
    name: 'BDV (Banco de Venezuela)',
    type: 'bank_ves',
    currency: 'VES',
    current_balance: 14874.45,
    icon: 'business-outline',
    color: 'butter',
  },
  {
    name: 'Banco Bolívares (Principal)',
    type: 'bank_ves',
    currency: 'VES',
    current_balance: 339051.32,
    icon: 'wallet-outline',
    color: 'butter',
  },
  {
    name: 'Efectivo USD',
    type: 'cash_usd',
    currency: 'USD',
    current_balance: 475,
    icon: 'cash-outline',
    color: 'sky',
  },
  {
    name: 'Billetera USDT',
    type: 'usdt_crypto',
    currency: 'USDT',
    current_balance: 0,
    icon: 'logo-bitcoin',
    color: 'mint',
  },
] as const;

/**
 * Loads the authenticated user's wallets, goals, and recurring bills from Supabase.
 * On first login (no accounts yet), automatically seeds the initial balances.
 */
export async function hydrateOrSeedFromSupabase(
  supabase: SupabaseClient,
  userId: string
): Promise<{
  wallets: SyncedWallet[];
  goals: SavingsGoal[];
  recurring: RecurringPayment[];
}> {
  let { data: accRows, error: accErr } = await supabase
    .from('accounts')
    .select('id, name, type, currency, current_balance')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (accErr) throw accErr;

  if (!accRows || accRows.length === 0) {
    const seedPayload = DEFAULT_SEED_ACCOUNTS.map((a) => ({
      ...a,
      user_id: userId,
    }));
    const { data: inserted, error: seedErr } = await supabase
      .from('accounts')
      .insert(seedPayload)
      .select('id, name, type, currency, current_balance');
    if (seedErr) throw seedErr;
    accRows = inserted ?? [];
  }

  const wallets: SyncedWallet[] = accRows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    currency: r.currency as Currency,
    balance: Number(r.current_balance) || 0,
    type: r.type as SyncedWallet['type'],
  }));

  // Optional: load goals & recurring payments if tables exist
  const [goalsRes, recRes] = await Promise.all([
    supabase
      .from('financial_goals')
      .select('id, title, target_amount, current_amount')
      .eq('user_id', userId),
    supabase
      .from('recurring_payments')
      .select('id, title, kind, amount, currency, frequency, due_day, active')
      .eq('user_id', userId),
  ]);

  const goals: SavingsGoal[] = (goalsRes.data ?? []).map((g) => ({
    id: String(g.id),
    title: String(g.title),
    targetUsd: Number(g.target_amount) || 0,
    savedUsd: Number(g.current_amount) || 0,
  }));

  const recurring: RecurringPayment[] = (recRes.data ?? []).map((r) => ({
    id: String(r.id),
    title: String(r.title),
    kind: r.kind as RecurringPayment['kind'],
    amount: Number(r.amount) || 0,
    currency: r.currency as Currency,
    frequency: r.frequency as RecurringPayment['frequency'],
    dueDay: Number(r.due_day) || 1,
    active: Boolean(r.active),
  }));

  return { wallets, goals, recurring };
}

export async function syncWalletBalance(
  supabase: SupabaseClient,
  accountId: string,
  newBalance: number
): Promise<void> {
  await supabase
    .from('accounts')
    .update({ current_balance: Math.round(newBalance * 100) / 100 })
    .eq('id', accountId);
}

export async function recordSupabaseTransaction(
  supabase: SupabaseClient,
  userId: string,
  params: {
    accountId: string;
    amount: number;
    currency: Currency;
    exchangeRate: number;
    amountInBaseUsd: number;
    type: 'income' | 'expense';
    note: string;
  }
): Promise<void> {
  await supabase.from('transactions').insert({
    user_id: userId,
    account_id: params.accountId,
    amount: params.amount,
    currency: params.currency,
    exchange_rate: params.exchangeRate,
    amount_in_base_currency: Math.round(params.amountInBaseUsd * 100) / 100,
    type: params.type,
    note: params.note,
  });
}

export async function syncSupabaseRates(
  supabase: SupabaseClient,
  userId: string,
  bcvRate: number,
  eurRate: number | null,
  customRate: number
): Promise<void> {
  await supabase.from('exchange_rates').upsert(
    {
      user_id: userId,
      bcv_rate: bcvRate,
      bcv_eur_rate: eurRate,
      custom_rate: customRate,
      last_updated: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );
}
