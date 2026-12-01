import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  deleteAccountRecord,
  fetchAllAccounts,
  fetchAllCategories,
  fetchAllGoals,
  fetchAllTransactions,
  fetchExchangeRates,
  initializeDatabase,
  insertAccountRecord,
  upsertExchangeRates,
} from '../db/database';
import { DEFAULT_EXCHANGE_RATE_ID } from '../db/seed';
import { fetchBcvRates } from '../services/bcvScraper';
import type {
  Account,
  BaseCurrency,
  Category,
  CreateAccountInput,
  ExchangeRateRecord,
  ExchangeRateSource,
  FinancialGoal,
  ThemePreference,
  Transaction,
  WalletGroupSummary,
} from '../types/amelia';
import { convertCurrency, generateLocalId, roundMoney } from '../utils/currency';

interface BalanceMetrics {
  activeRateValue: number;
  totalNetWorth: number;
  totalNetWorthUSD: number;
  totalNetWorthVES: number;
  walletBreakdown: WalletGroupSummary[];
}

export interface AmeliaState extends BalanceMetrics {
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;

  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  goals: FinancialGoal[];
  exchangeRates: ExchangeRateRecord;

  activeRateSource: ExchangeRateSource;
  baseCurrency: BaseCurrency;
  themePreference: ThemePreference;

  bootstrap: () => Promise<void>;
  refreshAll: () => Promise<void>;
  setBaseCurrency: (currency: BaseCurrency) => void;
  toggleBaseCurrency: () => void;
  setActiveRateSource: (source: ExchangeRateSource) => void;
  toggleRateSource: () => void;
  updateExchangeRates: (bcvRate: number, customRate: number) => Promise<void>;
  createAccount: (input: CreateAccountInput) => Promise<Account>;
  removeAccount: (accountId: string) => Promise<void>;
  setThemePreference: (pref: ThemePreference) => void;
  clearError: () => void;
}

const WALLET_GROUP_META: Record<'VES' | 'USD' | 'USDT', string> = {
  VES: 'Bolívares',
  USD: 'Efectivo y USD',
  USDT: 'Cripto USDT',
};

const DEFAULT_ACCOUNT_VISUALS: Record<
  CreateAccountInput['type'],
  { icon: string; color: string }
> = {
  bank_ves: { icon: 'business-outline', color: 'butter' },
  cash_usd: { icon: 'cash-outline', color: 'sky' },
  usdt_crypto: { icon: 'logo-bitcoin', color: 'mint' },
  foreign_usd: { icon: 'card-outline', color: 'sky' },
};

export function computeBalanceMetrics(
  accounts: Account[],
  exchangeRates: ExchangeRateRecord,
  activeRateSource: ExchangeRateSource,
  baseCurrency: BaseCurrency
): BalanceMetrics {
  const rawRate =
    activeRateSource === 'bcv'
      ? exchangeRates.bcv_rate
      : exchangeRates.custom_rate;
  const activeRateValue = rawRate > 0 ? rawRate : 1;

  let totalNetWorthUSD = 0;
  let totalNetWorthVES = 0;

  const groups: Record<'VES' | 'USD' | 'USDT', WalletGroupSummary> = {
    VES: {
      key: 'VES',
      label: WALLET_GROUP_META.VES,
      nativeTotal: 0,
      convertedTotal: 0,
      accountCount: 0,
    },
    USD: {
      key: 'USD',
      label: WALLET_GROUP_META.USD,
      nativeTotal: 0,
      convertedTotal: 0,
      accountCount: 0,
    },
    USDT: {
      key: 'USDT',
      label: WALLET_GROUP_META.USDT,
      nativeTotal: 0,
      convertedTotal: 0,
      accountCount: 0,
    },
  };

  for (const account of accounts) {
    const balance = Number.isFinite(account.current_balance)
      ? account.current_balance
      : 0;
    const inUsd = convertCurrency(balance, account.currency, 'USD', activeRateValue);
    const inVes = convertCurrency(balance, account.currency, 'VES', activeRateValue);
    const inBase = baseCurrency === 'USD' ? inUsd : inVes;

    totalNetWorthUSD += inUsd;
    totalNetWorthVES += inVes;

    const bucket = groups[account.currency];
    bucket.nativeTotal = roundMoney(bucket.nativeTotal + balance);
    bucket.convertedTotal = roundMoney(bucket.convertedTotal + inBase);
    bucket.accountCount += 1;
  }

  totalNetWorthUSD = roundMoney(totalNetWorthUSD);
  totalNetWorthVES = roundMoney(totalNetWorthVES);

  return {
    activeRateValue,
    totalNetWorth: baseCurrency === 'USD' ? totalNetWorthUSD : totalNetWorthVES,
    totalNetWorthUSD,
    totalNetWorthVES,
    walletBreakdown: [groups.USD, groups.USDT, groups.VES],
  };
}

const INITIAL_RATES: ExchangeRateRecord = {
  id: DEFAULT_EXCHANGE_RATE_ID,
  bcv_rate: 52.0,
  custom_rate: 58.0,
  last_updated: new Date().toISOString(),
};

const INITIAL_METRICS = computeBalanceMetrics([], INITIAL_RATES, 'bcv', 'USD');

export const useAmeliaStore = create<AmeliaState>()(
  subscribeWithSelector((set, get) => ({
    isHydrated: false,
    isLoading: false,
    error: null,

    accounts: [],
    categories: [],
    transactions: [],
    goals: [],
    exchangeRates: INITIAL_RATES,

    activeRateSource: 'bcv',
    baseCurrency: 'USD',
    themePreference: 'system',

    ...INITIAL_METRICS,

    bootstrap: async () => {
      if (get().isHydrated || get().isLoading) return;
      set({ isLoading: true, error: null });
      try {
        await initializeDatabase();
        await get().refreshAll();
        set({ isHydrated: true, isLoading: false });

        // Silent non-blocking BCV sync when online (keeps app 100% offline-first)
        void fetchBcvRates()
          .then(async (rates) => {
            const currentCustom = get().exchangeRates.custom_rate;
            await get().updateExchangeRates(rates.usd, currentCustom);
          })
          .catch(() => {
            // Offline or unreachable: keep local SQLite rate silently
          });
      } catch (err) {
        set({
          isLoading: false,
          error:
            err instanceof Error
              ? err.message
              : 'Error al inicializar la base de datos local.',
        });
      }
    },

    refreshAll: async () => {
      try {
        const [accounts, categories, transactions, goals, exchangeRates] =
          await Promise.all([
            fetchAllAccounts(),
            fetchAllCategories(),
            fetchAllTransactions(),
            fetchAllGoals(),
            fetchExchangeRates(),
          ]);

        const { activeRateSource, baseCurrency } = get();
        const metrics = computeBalanceMetrics(
          accounts,
          exchangeRates,
          activeRateSource,
          baseCurrency
        );

        set({
          accounts,
          categories,
          transactions,
          goals,
          exchangeRates,
          ...metrics,
          error: null,
        });
      } catch (err) {
        set({
          error:
            err instanceof Error
              ? err.message
              : 'No se pudieron sincronizar los datos locales.',
        });
      }
    },

    setBaseCurrency: (currency) => {
      const { accounts, exchangeRates, activeRateSource } = get();
      const metrics = computeBalanceMetrics(
        accounts,
        exchangeRates,
        activeRateSource,
        currency
      );
      set({ baseCurrency: currency, ...metrics });
    },

    toggleBaseCurrency: () => {
      const next: BaseCurrency = get().baseCurrency === 'USD' ? 'VES' : 'USD';
      get().setBaseCurrency(next);
    },

    setActiveRateSource: (source) => {
      const { accounts, exchangeRates, baseCurrency } = get();
      const metrics = computeBalanceMetrics(
        accounts,
        exchangeRates,
        source,
        baseCurrency
      );
      set({ activeRateSource: source, ...metrics });
    },

    toggleRateSource: () => {
      const next: ExchangeRateSource =
        get().activeRateSource === 'bcv' ? 'custom' : 'bcv';
      get().setActiveRateSource(next);
    },

    updateExchangeRates: async (bcvRate, customRate) => {
      if (bcvRate <= 0 || customRate <= 0) {
        throw new Error('Las tasas de cambio deben ser mayores que cero.');
      }

      const updated = await upsertExchangeRates(
        roundMoney(bcvRate),
        roundMoney(customRate)
      );
      const { accounts, activeRateSource, baseCurrency } = get();
      const metrics = computeBalanceMetrics(
        accounts,
        updated,
        activeRateSource,
        baseCurrency
      );
      set({ exchangeRates: updated, ...metrics });
    },

    createAccount: async (input) => {
      const visuals = DEFAULT_ACCOUNT_VISUALS[input.type];
      const account: Account = {
        id: generateLocalId('acc'),
        name: input.name.trim(),
        type: input.type,
        currency: input.currency,
        current_balance: roundMoney(input.current_balance ?? 0),
        icon: input.icon ?? visuals.icon,
        color: input.color ?? visuals.color,
      };

      await insertAccountRecord(account);
      await get().refreshAll();
      return account;
    },

    removeAccount: async (accountId) => {
      await deleteAccountRecord(accountId);
      await get().refreshAll();
    },

    setThemePreference: (themePreference) => set({ themePreference }),

    clearError: () => set({ error: null }),
  }))
);
