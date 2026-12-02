import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  CategoryBudget,
  Currency,
  DebtItem,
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

export interface SyncedRecentTx {
  id: string;
  accountId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  currency: Currency;
  amountInBaseUsd: number;
  walletName: string;
  note: string;
  date: string;
}

export interface SyncedPosItem {
  id: string;
  name: string;
  priceUsd: number;
  stock: number;
  type: 'product' | 'service';
}

const DEFAULT_SEED_ACCOUNTS = [
  {
    name: 'Banco Nacional (VES)',
    type: 'bank_ves',
    currency: 'VES',
    current_balance: 0,
    icon: 'business-outline',
    color: 'butter',
  },
  {
    name: 'Efectivo USD',
    type: 'cash_usd',
    currency: 'USD',
    current_balance: 0,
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

export async function hydrateOrSeedFromSupabase(
  supabase: SupabaseClient,
  userId: string
): Promise<{
  wallets: SyncedWallet[];
  goals: SavingsGoal[];
  recurring: RecurringPayment[];
  budgets: CategoryBudget[];
  debts: DebtItem[];
  posItems: SyncedPosItem[];
  recentTxs: SyncedRecentTx[];
  aiMessages: { role: 'user' | 'assistant'; text: string }[];
  monthlyIncomeUsd: number;
  monthlyExpenseUsd: number;
}> {
  const { data: accRows, error: accErr } = await supabase
    .from('accounts')
    .select('id, name, type, currency, current_balance')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (accErr) throw accErr;

  const wallets: SyncedWallet[] = (accRows ?? []).map((r) => ({
    id: String(r.id),
    name: String(r.name),
    currency: r.currency as Currency,
    balance: Number(r.current_balance) || 0,
    type: r.type as SyncedWallet['type'],
  }));

  const walletNameMap = new Map(wallets.map((w) => [w.id, w.name]));

  const [goalsRes, recRes, budRes, debtRes, itemRes, txRes, aiRes] = await Promise.all([
    supabase
      .from('financial_goals')
      .select('id, title, target_amount, current_amount')
      .eq('user_id', userId),
    supabase
      .from('recurring_payments')
      .select('id, title, kind, amount, currency, frequency, due_day, active')
      .eq('user_id', userId),
    supabase
      .from('budgets')
      .select('id, category_name, monthly_limit_usd, spent_usd')
      .eq('user_id', userId),
    supabase
      .from('debts')
      .select('id, person_name, direction, remaining_amount, note')
      .eq('user_id', userId),
    supabase
      .from('business_items')
      .select('id, name, item_type, sale_price, stock_qty')
      .eq('user_id', userId)
      .eq('active', true),
    supabase
      .from('transactions')
      .select('id, account_id, amount, currency, amount_in_base_currency, type, note, date')
      .eq('user_id', userId)
      .order('date', { ascending: false })
      .limit(100),
    supabase
      .from('ai_messages')
      .select('role, content')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(30),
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

  const budgets: CategoryBudget[] = (budRes.data ?? []).map((b) => ({
    id: String(b.id),
    category: String(b.category_name),
    limitUsd: Number(b.monthly_limit_usd) || 0,
    spentUsd: Number(b.spent_usd) || 0,
  }));

  const debts: DebtItem[] = (debtRes.data ?? []).map((d) => ({
    id: String(d.id),
    person: String(d.person_name),
    direction: d.direction as DebtItem['direction'],
    remainingUsd: Number(d.remaining_amount) || 0,
    note: String(d.note ?? ''),
  }));

  const posItems: SyncedPosItem[] = (itemRes.data ?? []).map((i) => ({
    id: String(i.id),
    name: String(i.name),
    priceUsd: Number(i.sale_price) || 0,
    stock: Number(i.stock_qty) || 0,
    type: i.item_type as SyncedPosItem['type'],
  }));

  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth();
  let monthlyIncomeUsd = 0;
  let monthlyExpenseUsd = 0;

  for (const t of txRes.data ?? []) {
    const d = new Date(String(t.date));
    if (d.getFullYear() === curYear && d.getMonth() === curMonth) {
      const baseAmt = Number(t.amount_in_base_currency) || 0;
      if (t.type === 'income') monthlyIncomeUsd += baseAmt;
      if (t.type === 'expense') monthlyExpenseUsd += baseAmt;
    }
  }

  const recentTxs: SyncedRecentTx[] = (txRes.data ?? [])
    .slice(0, 15)
    .filter((t) => t.type === 'income' || t.type === 'expense')
    .map((t) => {
      const rawNote = String(t.note ?? '');
      const [catPart, ...rest] = rawNote.split(' · ');
      return {
        id: String(t.id),
        accountId: String(t.account_id),
        type: t.type as 'income' | 'expense',
        category: catPart || (t.type === 'income' ? 'Ingreso' : 'Gasto'),
        amount: Number(t.amount) || 0,
        currency: t.currency as Currency,
        amountInBaseUsd: Number(t.amount_in_base_currency) || 0,
        walletName: walletNameMap.get(String(t.account_id)) ?? 'Billetera',
        note: rest.join(' · '),
        date: new Date(String(t.date)).toLocaleDateString('es-VE', {
          day: '2-digit',
          month: 'short',
        }),
      };
    });

  const aiMessages = (aiRes.data ?? []).map((m) => ({
    role: m.role as 'user' | 'assistant',
    text: String(m.content),
  }));

  return {
    wallets,
    goals,
    recurring,
    budgets,
    debts,
    posItems,
    recentTxs,
    aiMessages,
    monthlyIncomeUsd: Math.round(monthlyIncomeUsd * 100) / 100,
    monthlyExpenseUsd: Math.round(monthlyExpenseUsd * 100) / 100,
  };
}

export async function createSupabaseWallet(
  supabase: SupabaseClient,
  userId: string,
  wallet: { name: string; currency: Currency; balance: number }
): Promise<SyncedWallet | null> {
  const type =
    wallet.currency === 'VES'
      ? 'bank_ves'
      : wallet.currency === 'USDT'
        ? 'usdt_crypto'
        : 'cash_usd';

  const { data } = await supabase
    .from('accounts')
    .insert({
      user_id: userId,
      name: wallet.name,
      type,
      currency: wallet.currency,
      current_balance: Math.round(wallet.balance * 100) / 100,
    })
    .select('id, name, type, currency, current_balance')
    .single();

  if (!data) return null;
  return {
    id: String(data.id),
    name: String(data.name),
    currency: data.currency as Currency,
    balance: Number(data.current_balance) || 0,
    type: data.type as SyncedWallet['type'],
  };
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

export async function updateSupabaseWallet(
  supabase: SupabaseClient,
  accountId: string,
  name: string,
  balance: number
): Promise<void> {
  await supabase
    .from('accounts')
    .update({
      name: name.trim(),
      current_balance: Math.round(balance * 100) / 100,
    })
    .eq('id', accountId);
}

export async function deleteSupabaseWallet(
  supabase: SupabaseClient,
  accountId: string
): Promise<void> {
  await supabase.from('accounts').delete().eq('id', accountId);
}

export async function deleteSupabaseTransaction(
  supabase: SupabaseClient,
  txId: string
): Promise<void> {
  await supabase.from('transactions').delete().eq('id', txId);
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
    type: 'income' | 'expense' | 'transfer';
    note: string;
    targetAccountId?: string | null;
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
    target_account_id: params.targetAccountId ?? null,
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

export async function insertSupabaseRecurring(
  supabase: SupabaseClient,
  userId: string,
  r: RecurringPayment
): Promise<void> {
  await supabase.from('recurring_payments').insert({
    user_id: userId,
    title: r.title,
    kind: r.kind,
    amount: r.amount,
    currency: r.currency,
    frequency: r.frequency,
    due_day: r.dueDay,
    active: r.active,
  });
}

export async function deleteSupabaseRecurring(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  await supabase.from('recurring_payments').delete().eq('id', id);
}

export async function insertSupabaseBudget(
  supabase: SupabaseClient,
  userId: string,
  b: CategoryBudget
): Promise<void> {
  await supabase.from('budgets').insert({
    user_id: userId,
    category_name: b.category,
    monthly_limit_usd: b.limitUsd,
    spent_usd: b.spentUsd,
  });
}

export async function updateSupabaseBudget(
  supabase: SupabaseClient,
  b: CategoryBudget
): Promise<void> {
  await supabase
    .from('budgets')
    .update({
      category_name: b.category,
      monthly_limit_usd: b.limitUsd,
      spent_usd: b.spentUsd,
    })
    .eq('id', b.id);
}

export async function deleteSupabaseBudget(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  await supabase.from('budgets').delete().eq('id', id);
}

export async function insertSupabaseDebt(
  supabase: SupabaseClient,
  userId: string,
  d: DebtItem
): Promise<void> {
  await supabase.from('debts').insert({
    user_id: userId,
    person_name: d.person,
    direction: d.direction,
    total_amount: d.remainingUsd,
    remaining_amount: d.remainingUsd,
    currency: 'USD',
    note: d.note,
  });
}

export async function deleteSupabaseDebt(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  await supabase.from('debts').delete().eq('id', id);
}

export async function insertSupabaseGoal(
  supabase: SupabaseClient,
  userId: string,
  g: SavingsGoal
): Promise<void> {
  await supabase.from('financial_goals').insert({
    user_id: userId,
    title: g.title,
    target_amount: g.targetUsd,
    current_amount: g.savedUsd,
    currency: 'USD',
    deadline: new Date(Date.now() + 90 * 86400 * 1000).toISOString(),
    status: 'active',
  });
}

export async function updateSupabaseGoal(
  supabase: SupabaseClient,
  id: string,
  savedUsd: number
): Promise<void> {
  await supabase
    .from('financial_goals')
    .update({ current_amount: savedUsd })
    .eq('id', id);
}

export async function deleteSupabaseGoal(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  await supabase.from('financial_goals').delete().eq('id', id);
}

export async function insertSupabasePosItem(
  supabase: SupabaseClient,
  userId: string,
  item: SyncedPosItem
): Promise<void> {
  await supabase.from('business_items').insert({
    user_id: userId,
    name: item.name,
    item_type: item.type,
    sale_price: item.priceUsd,
    cost_price: 0,
    currency: 'USD',
    stock_qty: item.stock,
    active: true,
  });
}

export async function insertSupabaseAiMessage(
  supabase: SupabaseClient,
  userId: string,
  role: 'user' | 'assistant',
  content: string
): Promise<void> {
  await supabase.from('ai_messages').insert({
    user_id: userId,
    role,
    content,
  });
}

export async function clearSupabaseAiMessages(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  await supabase.from('ai_messages').delete().eq('user_id', userId);
}
