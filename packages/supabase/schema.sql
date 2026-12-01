-- ============================================================================
-- Amelia — Supabase PostgreSQL Schema (Personal Finance + Multimoneda + POS)
-- Execute this file in Supabase Dashboard → SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Accounts (Wallets: VES, USD, USDT)
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('bank_ves', 'cash_usd', 'usdt_crypto', 'foreign_usd')),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  current_balance numeric(14, 2) not null default 0,
  icon text not null default 'wallet-outline',
  color text not null default 'sky',
  created_at timestamptz not null default now()
);

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null check (type in ('expense', 'income')),
  icon text not null default 'pricetag-outline',
  color text not null default 'sky'
);

-- 3. Transactions
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete cascade,
  category_id uuid null references public.categories(id) on delete set null,
  amount numeric(14, 2) not null check (amount >= 0),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  exchange_rate numeric(14, 4) not null default 1.0 check (exchange_rate > 0),
  amount_in_base_currency numeric(14, 2) not null,
  date timestamptz not null default now(),
  note text not null default '',
  type text not null check (type in ('expense', 'income', 'transfer')),
  target_account_id uuid null references public.accounts(id) on delete set null
);

-- 4. Financial Goals
create table if not exists public.financial_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  target_amount numeric(14, 2) not null check (target_amount > 0),
  current_amount numeric(14, 2) not null default 0 check (current_amount >= 0),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  deadline timestamptz not null,
  status text not null default 'active' check (status in ('active', 'completed', 'paused')),
  color text not null default 'sky'
);

-- 5. Exchange Rates (BCV USD/EUR + Custom)
create table if not exists public.exchange_rates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bcv_rate numeric(14, 4) not null check (bcv_rate > 0),
  bcv_eur_rate numeric(14, 4) null,
  custom_rate numeric(14, 4) not null check (custom_rate > 0),
  last_updated timestamptz not null default now(),
  unique (user_id)
);

-- 6. Business / POS: Suppliers
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text not null default '',
  category text not null default '',
  notes text not null default ''
);

-- 7. Business / POS: Products & Services
create table if not exists public.business_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  item_type text not null check (item_type in ('product', 'service')),
  sku text not null default '',
  cost_price numeric(14, 2) not null default 0 check (cost_price >= 0),
  sale_price numeric(14, 2) not null check (sale_price >= 0),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  stock_qty integer not null default 0,
  supplier_id uuid null references public.suppliers(id) on delete set null,
  active boolean not null default true
);

-- 8. Business / POS: Customers
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text not null default '',
  notes text not null default '',
  balance_due numeric(14, 2) not null default 0 check (balance_due >= 0)
);

-- 9. Business / POS: Sales & Line Items
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid null references public.customers(id) on delete set null,
  account_id uuid not null references public.accounts(id) on delete cascade,
  total_amount numeric(14, 2) not null check (total_amount >= 0),
  paid_amount numeric(14, 2) not null default 0 check (paid_amount >= 0),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  exchange_rate numeric(14, 4) not null default 1.0 check (exchange_rate > 0),
  amount_in_base_currency numeric(14, 2) not null,
  payment_status text not null check (payment_status in ('paid', 'partial', 'pending')),
  date timestamptz not null default now(),
  note text not null default ''
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  item_id uuid null references public.business_items(id) on delete set null,
  item_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(14, 2) not null check (unit_price >= 0),
  unit_cost numeric(14, 2) not null default 0 check (unit_cost >= 0),
  subtotal numeric(14, 2) not null check (subtotal >= 0)
);

create table if not exists public.customer_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  sale_id uuid null references public.sales(id) on delete set null,
  account_id uuid not null references public.accounts(id) on delete cascade,
  amount numeric(14, 2) not null check (amount > 0),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  exchange_rate numeric(14, 4) not null default 1.0 check (exchange_rate > 0),
  date timestamptz not null default now(),
  note text not null default ''
);

-- ============================================================================
-- Row Level Security (RLS) — Each user only sees their own data
-- ============================================================================

alter table public.accounts enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.financial_goals enable row level security;
alter table public.exchange_rates enable row level security;
alter table public.suppliers enable row level security;
alter table public.business_items enable row level security;
alter table public.customers enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.customer_payments enable row level security;

create policy "accounts_owner" on public.accounts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "categories_owner" on public.categories for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transactions_owner" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goals_owner" on public.financial_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "rates_owner" on public.exchange_rates for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "suppliers_owner" on public.suppliers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "items_owner" on public.business_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "customers_owner" on public.customers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sales_owner" on public.sales for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "customer_payments_owner" on public.customer_payments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "sale_items_owner" on public.sale_items for all
  using (exists (select 1 from public.sales s where s.id = sale_items.sale_id and s.user_id = auth.uid()))
  with check (exists (select 1 from public.sales s where s.id = sale_items.sale_id and s.user_id = auth.uid()));

-- ============================================================================
-- 10. Personal Finance Pro: Subscriptions, Fixed Bills, Budgets & Debts
-- ============================================================================

create table if not exists public.recurring_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('subscription', 'fixed_bill')),
  amount numeric(14, 2) not null check (amount > 0),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  frequency text not null check (frequency in ('weekly', 'biweekly', 'monthly', 'yearly')),
  due_day integer not null check (due_day between 1 and 31),
  account_id uuid null references public.accounts(id) on delete set null,
  active boolean not null default true,
  last_paid_at timestamptz null
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_name text not null,
  monthly_limit_usd numeric(14, 2) not null check (monthly_limit_usd > 0),
  spent_usd numeric(14, 2) not null default 0 check (spent_usd >= 0)
);

create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  person_name text not null,
  direction text not null check (direction in ('i_owe', 'owed_to_me')),
  total_amount numeric(14, 2) not null check (total_amount > 0),
  remaining_amount numeric(14, 2) not null check (remaining_amount >= 0),
  currency text not null check (currency in ('VES', 'USD', 'USDT')),
  due_date timestamptz null,
  note text not null default ''
);

alter table public.recurring_payments enable row level security;
alter table public.budgets enable row level security;
alter table public.debts enable row level security;

create policy "recurring_owner" on public.recurring_payments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "budgets_owner" on public.budgets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "debts_owner" on public.debts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================================
-- 11. Amelia IA Chat History
-- ============================================================================

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.ai_messages enable row level security;
create policy "ai_messages_owner" on public.ai_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
