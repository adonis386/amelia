export type CurrencyCode = 'VES' | 'USD' | 'USDT';

export type BaseCurrency = 'USD' | 'VES';

export type ExchangeRateSource = 'bcv' | 'custom';

export type AccountType =
  | 'bank_ves'
  | 'cash_usd'
  | 'usdt_crypto'
  | 'foreign_usd';

export type CategoryType = 'expense' | 'income';

export type TransactionType = 'expense' | 'income' | 'transfer';

export type GoalStatus = 'active' | 'completed' | 'paused';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  currency: CurrencyCode;
  current_balance: number;
  icon: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  account_id: string;
  category_id: string | null;
  amount: number;
  currency: CurrencyCode;
  exchange_rate: number;
  amount_in_base_currency: number;
  date: string; // ISO8601
  note: string;
  type: TransactionType;
  target_account_id: string | null;
}

export interface FinancialGoal {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  currency: CurrencyCode;
  deadline: string; // ISO8601
  status: GoalStatus;
  color: string;
}

export interface ExchangeRateRecord {
  id: string;
  bcv_rate: number;
  custom_rate: number;
  last_updated: string; // ISO8601
}

export interface CreateAccountInput {
  name: string;
  type: AccountType;
  currency: CurrencyCode;
  current_balance?: number;
  icon?: string;
  color?: string;
}

export interface CreateTransactionInput {
  account_id: string;
  category_id?: string | null;
  amount: number;
  type: TransactionType;
  note?: string;
  date?: string;
  target_account_id?: string | null;
  /** Optional override rate (VES per 1 USD). Defaults to active store rate. */
  custom_exchange_rate?: number;
}

export interface UpdateTransactionInput {
  category_id?: string | null;
  amount?: number;
  note?: string;
  date?: string;
}

export interface CreateGoalInput {
  title: string;
  target_amount: number;
  current_amount?: number;
  currency: CurrencyCode;
  deadline: string;
  color?: string;
  enableNudge?: boolean;
}

export interface UpdateGoalInput {
  title?: string;
  target_amount?: number;
  current_amount?: number;
  currency?: CurrencyCode;
  deadline?: string;
  status?: GoalStatus;
  color?: string;
}

export interface GoalContributionPlan {
  progressPercent: number;
  remainingAmount: number;
  daysRemaining: number;
  requiredWeekly: number;
  requiredMonthly: number;
  isOverdue: boolean;
  isCompleted: boolean;
}

export interface WalletGroupSummary {
  key: 'VES' | 'USD' | 'USDT';
  label: string;
  nativeTotal: number;
  convertedTotal: number;
  accountCount: number;
}

export interface AmeliaBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  app: 'Amelia';
  data: {
    accounts: Account[];
    categories: Category[];
    transactions: Transaction[];
    financial_goals: FinancialGoal[];
    exchange_rates: ExchangeRateRecord[];
  };
}

// ---------------------------------------------------------------------------
// Business & POS Module (Emprendimiento)
// ---------------------------------------------------------------------------

export type BusinessItemType = 'product' | 'service';
export type SalePaymentStatus = 'paid' | 'partial' | 'pending';

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  category: string;
  notes: string;
}

export interface BusinessItem {
  id: string;
  name: string;
  item_type: BusinessItemType;
  sku: string;
  cost_price: number;
  sale_price: number;
  currency: CurrencyCode;
  stock_qty: number;
  supplier_id: string | null;
  active: number; // 1 = active, 0 = archived
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  notes: string;
  balance_due: number; // Accounts receivable (USD normalized)
}

export interface PosSale {
  id: string;
  customer_id: string | null;
  account_id: string;
  total_amount: number;
  paid_amount: number;
  currency: CurrencyCode;
  exchange_rate: number;
  amount_in_base_currency: number;
  payment_status: SalePaymentStatus;
  date: string;
  note: string;
}

export interface PosSaleItem {
  id: string;
  sale_id: string;
  item_id: string | null;
  item_name: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  subtotal: number;
}

export interface CustomerPayment {
  id: string;
  customer_id: string;
  sale_id: string | null;
  account_id: string;
  amount: number;
  currency: CurrencyCode;
  exchange_rate: number;
  date: string;
  note: string;
}

export interface PosCartLine {
  item: BusinessItem;
  quantity: number;
}

export interface CreateBusinessItemInput {
  name: string;
  item_type: BusinessItemType;
  sku?: string;
  cost_price: number;
  sale_price: number;
  currency: CurrencyCode;
  stock_qty?: number;
  supplier_id?: string | null;
}

export interface CreateSupplierInput {
  name: string;
  phone?: string;
  category?: string;
  notes?: string;
}

export interface CreateCustomerInput {
  name: string;
  phone?: string;
  notes?: string;
}

export interface CompletePosSaleInput {
  lines: PosCartLine[];
  account_id: string;
  customer_id?: string | null;
  paid_amount?: number; // Defaults to full total
  note?: string;
}
