import React, { useEffect, useMemo, useState } from 'react';
import {
  askAmeliaGemini,
  type AmeliaAiAction,
  type ChatMessage,
} from '../../../packages/ai/geminiAssistant';
import { createClient, type User } from '@supabase/supabase-js';
import { AnalyticsCard } from './components/AnalyticsCard';
import { AuthScreen } from './components/AuthScreen';
import {
  BusinessPosPanel,
  type PosCustomer,
  type PosSupplier,
} from './components/BusinessPosPanel';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import {
  PersonalFinancePlan,
  type CategoryBudget,
  type DebtItem,
  type RecurringPayment,
  type SavingsGoal,
} from './components/PersonalFinancePlan';
import {
  clearSupabaseAiMessages,
  createSupabaseWallet,
  deleteSupabaseBudget,
  deleteSupabaseDebt,
  deleteSupabaseGoal,
  deleteSupabaseRecurring,
  deleteSupabaseTransaction,
  deleteSupabaseWallet,
  hydrateOrSeedFromSupabase,
  insertSupabaseAiMessage,
  insertSupabaseBudget,
  insertSupabaseDebt,
  insertSupabaseGoal,
  insertSupabasePosItem,
  insertSupabaseRecurring,
  recordSupabaseTransaction,
  syncSupabaseRates,
  syncWalletBalance,
  updateSupabaseBudget,
  updateSupabaseGoal,
  updateSupabaseWallet,
} from './services/supabaseSync';

type Tab = 'home' | 'plan' | 'pos' | 'ai' | 'settings';
type Currency = 'VES' | 'USD' | 'USDT';

interface Wallet {
  id: string;
  name: string;
  currency: Currency;
  balance: number;
}

interface PosItem {
  id: string;
  name: string;
  priceUsd: number;
  stock: number;
  type: 'product' | 'service';
}

const STORAGE_KEY = 'amelia_pwa_state_v1';

const INITIAL_WALLETS: Wallet[] = [];

const INITIAL_ITEMS: PosItem[] = [];

const INCOME_CATEGORIES = [
  'Sueldo',
  'Ganancia de servicio',
  'Ventas / Negocio',
  'Freelance',
  'Extra / Remesa',
] as const;

const EXPENSE_CATEGORIES = [
  'Comida',
  'Transporte',
  'Servicios',
  'Salud',
  'Compras',
  'Otro',
] as const;

interface RecentTx {
  id: string;
  accountId?: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  currency: Currency;
  amountInBaseUsd?: number;
  walletName: string;
  note: string;
  date: string;
}

function fmt(amount: number, currency: Currency): string {
  if (currency === 'VES') {
    return `Bs. ${new Intl.NumberFormat('es-VE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)}`;
  }
  const num = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return currency === 'USDT' ? `${num} USDT` : `$ ${num}`;
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [wallets, setWallets] = useState<Wallet[]>(INITIAL_WALLETS);
  const [items, setItems] = useState<PosItem[]>(INITIAL_ITEMS);
  const [bcvRate, setBcvRate] = useState(52.0);
  const [eurRate, setEurRate] = useState<number | null>(null);
  const [customRate, setCustomRate] = useState(58.0);
  const [rateSource, setRateSource] = useState<'bcv' | 'custom'>('bcv');
  const [baseCurrency, setBaseCurrency] = useState<'USD' | 'VES'>('USD');
  const [hideBalance, setHideBalance] = useState(false);

  // Quick Tx
  const [txAmount, setTxAmount] = useState('');
  const [txWalletId, setTxWalletId] = useState('cash');
  const [txType, setTxType] = useState<'expense' | 'income'>('income');
  const [txCategory, setTxCategory] = useState<string>('Sueldo');
  const [txNote, setTxNote] = useState('');
  const [txAlreadyInBalance, setTxAlreadyInBalance] = useState(false);
  const [showTxSheet, setShowTxSheet] = useState(false);
  const [recentTxs, setRecentTxs] = useState<RecentTx[]>([]);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpense, setMonthlyExpense] = useState(0);

  // POS state (Customers & Suppliers)
  const [todaySalesUsd, setTodaySalesUsd] = useState(0);
  const [posCustomers, setPosCustomers] = useState<PosCustomer[]>([]);
  const [posSuppliers, setPosSuppliers] = useState<PosSupplier[]>([]);

  // Personal Finance Pro (Subscriptions, Fixed Bills, Budgets, Debts, Goals)
  const [recurring, setRecurring] = useState<RecurringPayment[]>([
    {
      id: 'rec_net',
      title: 'Internet Fibra',
      kind: 'fixed_bill',
      amount: 30,
      currency: 'USD',
      frequency: 'monthly',
      dueDay: 5,
      active: true,
    },
    {
      id: 'rec_sub',
      title: 'Netflix',
      kind: 'subscription',
      amount: 7.99,
      currency: 'USD',
      frequency: 'monthly',
      dueDay: 15,
      active: true,
    },
  ]);
  const [budgets, setBudgets] = useState<CategoryBudget[]>([
    { id: 'b1', category: 'Alimentación', limitUsd: 200, spentUsd: 45 },
    { id: 'b2', category: 'Transporte', limitUsd: 60, spentUsd: 15 },
  ]);
  const [debts, setDebts] = useState<DebtItem[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([
    { id: 'g1', title: 'Fondo de Emergencia', targetUsd: 1000, savedUsd: 475 },
  ]);

  // Gemini AI + Supabase settings
  const [geminiKey, setGeminiKey] = useState(
    (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ?? ''
  );
  const [supabaseUrl, setSupabaseUrl] = useState(
    (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''
  );
  const [supabaseKey, setSupabaseKey] = useState(
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ?? ''
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: '¡Hola! Soy Amelia IA con Google Gemini. Pregúntame sobre tu patrimonio, tasa BCV, ahorro o ventas de tu negocio.',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [aiMode, setAiMode] = useState<'chat' | 'task'>('chat');
  const [showAiPrompts, setShowAiPrompts] = useState(false);
  const [celebration, setCelebration] = useState<{
    title: string;
    subtitle?: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [syncingBcv, setSyncingBcv] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  // Supabase Auth & Cloud Sync state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [skipAuthLocal, setSkipAuthLocal] = useState(false);

  // Wallet manager & transfer UI state
  const [walletAction, setWalletAction] = useState<'none' | 'add' | 'transfer'>('none');
  const [newWalletName, setNewWalletName] = useState('');
  const [newWalletCurrency, setNewWalletCurrency] = useState<Currency>('USD');
  const [newWalletBalance, setNewWalletBalance] = useState('');
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [editWalletName, setEditWalletName] = useState('');
  const [editWalletBalance, setEditWalletBalance] = useState('');
  const [transferFromId, setTransferFromId] = useState('');
  const [transferToId, setTransferToId] = useState('');
  const [transferAmount, setTransferAmount] = useState('');

  // Cloud-only state: no localStorage financial data bleed between users
  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Auto-sync live BCV USD & EUR rates on startup
  useEffect(() => {
    void handleSyncBcv();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeRate = rateSource === 'bcv' ? bcvRate : customRate;

  const totalUsd = useMemo(() => {
    return wallets.reduce((sum, w) => {
      if (w.currency === 'VES') return sum + w.balance / Math.max(activeRate, 1);
      return sum + w.balance;
    }, 0);
  }, [wallets, activeRate]);

  const totalVes = totalUsd * activeRate;
  const isHealthy = totalUsd >= 0 && monthlyExpense <= monthlyIncome + totalUsd * 0.1;

  const supabaseClient = useMemo(
    () =>
      supabaseUrl && supabaseKey
        ? createClient(supabaseUrl, supabaseKey)
        : null,
    [supabaseUrl, supabaseKey]
  );

  // Listen to Supabase Auth session & auto-hydrate/seed cloud balances
  useEffect(() => {
    if (!supabaseClient) {
      setAuthUser(null);
      setCloudSynced(false);
      return;
    }

    let mounted = true;

    const loadCloud = async (user: User) => {
      try {
        const cloud = await hydrateOrSeedFromSupabase(supabaseClient, user.id);
        if (!mounted) return;
        setWallets(cloud.wallets);
        if (cloud.wallets.length > 0) {
          setTxWalletId(cloud.wallets[0]!.id);
          setTransferFromId(cloud.wallets[0]!.id);
          setTransferToId(cloud.wallets[1]?.id ?? cloud.wallets[0]!.id);
        }
        setGoals(cloud.goals);
        setRecurring(cloud.recurring);
        setBudgets(cloud.budgets);
        setDebts(cloud.debts);
        setItems(cloud.posItems);
        setRecentTxs(cloud.recentTxs);
        if (cloud.aiMessages.length > 0) setMessages(cloud.aiMessages);
        setMonthlyIncome(cloud.monthlyIncomeUsd);
        setMonthlyExpense(cloud.monthlyExpenseUsd);
        setCloudSynced(true);
        setAuthMsg('Sincronizado con Supabase ✓');
      } catch (err) {
        if (!mounted) return;
        setAuthMsg(
          err instanceof Error ? err.message : 'Error sincronizando con Supabase.'
        );
      }
    };

    void supabaseClient.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      if (!mounted) return;
      setAuthUser(user);
      setAuthChecked(true);
      if (user) void loadCloud(user);
    });

    const { data: sub } = supabaseClient.auth.onAuthStateChange(
      (_event, session) => {
        const user = session?.user ?? null;
        if (!mounted) return;
        setAuthUser(user);
        if (user) {
          void loadCloud(user);
        } else {
          setCloudSynced(false);
        }
      }
    );

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [supabaseClient]);

  const handleSupabaseAuth = async (mode: 'login' | 'signup') => {
    if (!supabaseClient) {
      setAuthMsg('Configura primero VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.');
      return;
    }
    if (!authEmail.trim() || authPassword.length < 6) {
      setAuthMsg('Ingresa un correo válido y contraseña (mín. 6 caracteres).');
      return;
    }
    setAuthBusy(true);
    setAuthMsg(null);
    try {
      const res =
        mode === 'login'
          ? await supabaseClient.auth.signInWithPassword({
              email: authEmail.trim(),
              password: authPassword,
            })
          : await supabaseClient.auth.signUp({
              email: authEmail.trim(),
              password: authPassword,
            });

      if (res.error) {
        setAuthMsg(res.error.message);
      } else if (mode === 'signup' && !res.data.session) {
        setAuthMsg('Cuenta creada. Revisa tu correo para confirmar o inicia sesión.');
      } else {
        setAuthPassword('');
        setAuthMsg('Sesión iniciada ✓');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSyncBcv = async () => {
    setSyncingBcv(true);
    try {
      const [usdRes, eurRes] = await Promise.all([
        fetch('https://ve.dolarapi.com/v1/dolares/oficial'),
        fetch('https://ve.dolarapi.com/v1/euros/oficial').catch(() => null),
      ]);
      const usdData = (await usdRes.json()) as { promedio?: number };
      if (usdData.promedio && usdData.promedio > 0) {
        const nextUsd = Math.round(usdData.promedio * 100) / 100;
        setBcvRate(nextUsd);
        if (supabaseClient && authUser) {
          void syncSupabaseRates(
            supabaseClient,
            authUser.id,
            nextUsd,
            eurRate,
            customRate
          );
        }
      }
      if (eurRes && eurRes.ok) {
        const eurData = (await eurRes.json()) as { promedio?: number };
        if (eurData.promedio && eurData.promedio > 0) {
          setEurRate(Math.round(eurData.promedio * 100) / 100);
        }
      }
    } finally {
      setSyncingBcv(false);
    }
  };

  const activeTxWalletId = useMemo(
    () =>
      wallets.some((w) => w.id === txWalletId)
        ? txWalletId
        : (wallets[0]?.id ?? ''),
    [wallets, txWalletId]
  );

  const handleQuickTx = () => {
    const val = Number(txAmount.replace(',', '.'));
    if (!Number.isFinite(val) || val <= 0) return;

    const target = wallets.find((w) => w.id === activeTxWalletId);
    if (!target) return;

    const delta = txType === 'income' ? val : -val;
    const shouldAdjustWallet = !(txType === 'income' && txAlreadyInBalance);
    const nextBalance = shouldAdjustWallet
      ? Math.round((target.balance + delta) * 100) / 100
      : target.balance;

    if (shouldAdjustWallet) {
      setWallets((prev) =>
        prev.map((w) =>
          w.id === target.id ? { ...w, balance: nextBalance } : w
        )
      );
    }

    const inUsd =
      target.currency === 'VES' ? val / Math.max(activeRate, 1) : val;
    if (txType === 'income') {
      setMonthlyIncome((v) => v + inUsd);
    } else {
      setMonthlyExpense((v) => v + inUsd);
      const catLower = txCategory.toLowerCase();
      setBudgets((prev) =>
        prev.map((b) =>
          b.category.toLowerCase().includes(catLower) ||
          catLower.includes(b.category.toLowerCase())
            ? { ...b, spentUsd: Math.round((b.spentUsd + inUsd) * 100) / 100 }
            : b
        )
      );
    }

    const labelNote = txNote.trim()
      ? `${txCategory} · ${txNote.trim()}`
      : txCategory;

    setRecentTxs((prev) => [
      {
        id: `tx_${Date.now()}`,
        type: txType,
        category: txCategory,
        amount: val,
        currency: target.currency,
        walletName: target.name,
        note: txNote.trim(),
        date: new Date().toLocaleTimeString('es-VE', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
      ...prev.slice(0, 9),
    ]);

    setTxAmount('');
    setTxNote('');
    setShowTxSheet(false);
    showToast(
      `✓ ${txType === 'income' ? 'Ingreso' : 'Gasto'} guardado en ${target.name}`
    );

    if (supabaseClient && authUser) {
      if (shouldAdjustWallet) {
        void syncWalletBalance(supabaseClient, target.id, nextBalance);
      }
      void recordSupabaseTransaction(supabaseClient, authUser.id, {
        accountId: target.id,
        amount: val,
        currency: target.currency,
        exchangeRate: target.currency === 'VES' ? activeRate : 1,
        amountInBaseUsd: inUsd,
        type: txType,
        note: labelNote,
      });
    }
  };

  const currencyTotals = useMemo(() => {
    let usd = 0;
    let vesInUsd = 0;
    let usdt = 0;
    for (const w of wallets) {
      if (w.currency === 'USD') usd += w.balance;
      else if (w.currency === 'USDT') usdt += w.balance;
      else vesInUsd += w.balance / Math.max(activeRate, 1);
    }
    return { usd, vesInUsd, usdt };
  }, [wallets, activeRate]);

  const handleAddWallet = async () => {
    const name = newWalletName.trim();
    const bal = Number(newWalletBalance.replace(',', '.')) || 0;
    if (!name) return;

    if (supabaseClient && authUser) {
      const created = await createSupabaseWallet(supabaseClient, authUser.id, {
        name,
        currency: newWalletCurrency,
        balance: bal,
      });
      if (created) {
        setWallets((prev) => [...prev, created]);
      }
    } else {
      setWallets((prev) => [
        ...prev,
        {
          id: `w_${Date.now()}`,
          name,
          currency: newWalletCurrency,
          balance: Math.round(bal * 100) / 100,
        },
      ]);
    }
    setNewWalletName('');
    setNewWalletBalance('');
    setWalletAction('none');
    showToast(`✓ Billetera "${name}" creada`);
  };

  const handleDeleteWallet = (wallet: Wallet) => {
    setWallets((prev) => prev.filter((w) => w.id !== wallet.id));
    if (supabaseClient && authUser) {
      void deleteSupabaseWallet(supabaseClient, wallet.id);
    }
    showToast(`✓ Billetera "${wallet.name}" eliminada`);
  };

  const handleDeleteTx = (tx: RecentTx) => {
    setRecentTxs((prev) => prev.filter((t) => t.id !== tx.id));
    const target =
      (tx.accountId ? wallets.find((w) => w.id === tx.accountId) : undefined) ??
      wallets.find((w) => w.name === tx.walletName);
    if (target) {
      const reverseDelta = tx.type === 'income' ? -tx.amount : tx.amount;
      const nextBal = Math.round((target.balance + reverseDelta) * 100) / 100;
      setWallets((prev) =>
        prev.map((w) => (w.id === target.id ? { ...w, balance: nextBal } : w))
      );
      if (supabaseClient && authUser) {
        void syncWalletBalance(supabaseClient, target.id, nextBal);
      }
    }
    const baseUsd =
      tx.amountInBaseUsd ??
      (tx.currency === 'VES' ? tx.amount / Math.max(activeRate, 1) : tx.amount);
    if (tx.type === 'income') {
      setMonthlyIncome((v) => Math.max(0, Math.round((v - baseUsd) * 100) / 100));
    } else {
      setMonthlyExpense((v) => Math.max(0, Math.round((v - baseUsd) * 100) / 100));
    }
    if (supabaseClient && authUser) {
      void deleteSupabaseTransaction(supabaseClient, tx.id);
    }
    showToast('✓ Movimiento eliminado y saldo revertido');
  };

  const handleTransfer = () => {
    const amt = Number(transferAmount.replace(',', '.'));
    const from = wallets.find((w) => w.id === transferFromId) ?? wallets[0];
    const to = wallets.find((w) => w.id === transferToId);
    if (!from || !to || from.id === to.id || !Number.isFinite(amt) || amt <= 0)
      return;

    const amtInUsd =
      from.currency === 'VES' ? amt / Math.max(activeRate, 1) : amt;
    const creditInTo =
      to.currency === 'VES' ? amtInUsd * activeRate : amtInUsd;

    const nextFrom = Math.round((from.balance - amt) * 100) / 100;
    const nextTo = Math.round((to.balance + creditInTo) * 100) / 100;

    setWallets((prev) =>
      prev.map((w) => {
        if (w.id === from.id) return { ...w, balance: nextFrom };
        if (w.id === to.id) return { ...w, balance: nextTo };
        return w;
      })
    );

    if (supabaseClient && authUser) {
      void syncWalletBalance(supabaseClient, from.id, nextFrom);
      void syncWalletBalance(supabaseClient, to.id, nextTo);
      void recordSupabaseTransaction(supabaseClient, authUser.id, {
        accountId: from.id,
        targetAccountId: to.id,
        amount: amt,
        currency: from.currency,
        exchangeRate: from.currency === 'VES' || to.currency === 'VES' ? activeRate : 1,
        amountInBaseUsd: amtInUsd,
        type: 'transfer',
        note: `Transferencia a ${to.name}`,
      });
    }

    setTransferAmount('');
    setWalletAction('none');
    showToast(`✓ Transferido a ${to.name}`);
  };

  const handlePosCheckout = (params: {
    cart: Record<string, number>;
    totalUsd: number;
    walletId: string;
    customerId: string | null;
    isCredit: boolean;
  }) => {
    const { cart: saleCart, totalUsd: saleTotalUsd, walletId, customerId, isCredit } = params;
    if (saleTotalUsd <= 0) return;

    const targetWallet = wallets.find((w) => w.id === walletId) ?? wallets[0];

    if (!isCredit && targetWallet) {
      const creditAmount =
        targetWallet.currency === 'VES'
          ? Math.round(saleTotalUsd * activeRate * 100) / 100
          : Math.round(saleTotalUsd * 100) / 100;
      const nextBal = Math.round((targetWallet.balance + creditAmount) * 100) / 100;
      setWallets((prev) =>
        prev.map((w) => (w.id === targetWallet.id ? { ...w, balance: nextBal } : w))
      );
      if (supabaseClient && authUser) {
        void syncWalletBalance(supabaseClient, targetWallet.id, nextBal);
        void recordSupabaseTransaction(supabaseClient, authUser.id, {
          accountId: targetWallet.id,
          amount: creditAmount,
          currency: targetWallet.currency,
          exchangeRate: targetWallet.currency === 'VES' ? activeRate : 1,
          amountInBaseUsd: saleTotalUsd,
          type: 'income',
          note: 'Venta POS Amelia',
        });
      }
      setMonthlyIncome((v) => v + saleTotalUsd);
    } else if (isCredit && customerId) {
      setPosCustomers((prev) =>
        prev.map((c) =>
          c.id === customerId
            ? { ...c, balanceDueUsd: Math.round((c.balanceDueUsd + saleTotalUsd) * 100) / 100 }
            : c
        )
      );
    }

    setItems((prev) =>
      prev.map((it) =>
        it.type === 'product' && saleCart[it.id]
          ? { ...it, stock: Math.max(0, it.stock - (saleCart[it.id] ?? 0)) }
          : it
      )
    );
    setTodaySalesUsd((v) => v + saleTotalUsd);
    setCelebration({
      title: isCredit ? '¡Venta a crédito registrada!' : '¡Venta cobrada!',
      subtitle: `${fmt(saleTotalUsd, 'USD')} sumados a tu negocio`,
    });
  };

  const executeAgentAction = (
    action: AmeliaAiAction,
    rawUserText = ''
  ): string => {
    if (action.type === 'add_transaction' && action.amount > 0) {
      const searchText = [
        action.walletName ?? '',
        action.note ?? '',
        rawUserText,
      ]
        .join(' ')
        .toLowerCase();

      // 1. Exact or substring match against any wallet name (checks walletName, note, and raw user text)
      const matchedByName = wallets.find((w) => {
        const wLower = w.name.toLowerCase();
        const firstToken = wLower.split(/[\s(]+/)[0] ?? wLower;
        return (
          (action.walletName &&
            wLower.includes(action.walletName.trim().toLowerCase())) ||
          (firstToken.length >= 3 && searchText.includes(firstToken))
        );
      });

      const target =
        matchedByName ??
        wallets.find((w) => w.currency === action.currency) ??
        wallets[0];
      if (!target) return '';

      const delta = action.txType === 'income' ? action.amount : -action.amount;
      const nextBal = Math.round((target.balance + delta) * 100) / 100;
      setWallets((prev) =>
        prev.map((w) => (w.id === target.id ? { ...w, balance: nextBal } : w))
      );

      const inUsd =
        target.currency === 'VES'
          ? action.amount / Math.max(activeRate, 1)
          : action.amount;
      if (action.txType === 'income') setMonthlyIncome((v) => v + inUsd);
      else setMonthlyExpense((v) => v + inUsd);

      setRecentTxs((prev) => [
        {
          id: `tx_${Date.now()}`,
          type: action.txType,
          category: action.category || 'Agente IA',
          amount: action.amount,
          currency: target.currency,
          walletName: target.name,
          note: action.note || 'Vía Amelia IA',
          date: new Date().toLocaleTimeString('es-VE', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
        ...prev.slice(0, 9),
      ]);

      if (supabaseClient && authUser) {
        void syncWalletBalance(supabaseClient, target.id, nextBal);
        void recordSupabaseTransaction(supabaseClient, authUser.id, {
          accountId: target.id,
          amount: action.amount,
          currency: target.currency,
          exchangeRate: target.currency === 'VES' ? activeRate : 1,
          amountInBaseUsd: inUsd,
          type: action.txType,
          note: `${action.category} · ${action.note || 'Amelia IA'}`,
        });
      }

      return `\n\n✓ ${action.txType === 'income' ? 'Ingreso' : 'Gasto'} de ${fmt(action.amount, target.currency)} guardado en ${target.name}.`;
    }

    if (action.type === 'create_goal' && action.targetUsd > 0) {
      const newGoal: SavingsGoal = {
        id: `goal_${Date.now()}`,
        title: action.title,
        targetUsd: action.targetUsd,
        savedUsd: 0,
      };
      setGoals((prev) => [newGoal, ...prev]);
      if (supabaseClient && authUser) {
        void insertSupabaseGoal(supabaseClient, authUser.id, newGoal);
      }
      return `\n\n✓ Meta "${action.title}" ($${action.targetUsd}) creada en Plan.`;
    }

    if (action.type === 'add_recurring' && action.amount > 0) {
      const newRec: RecurringPayment = {
        id: `rec_${Date.now()}`,
        title: action.title,
        kind: action.kind,
        amount: action.amount,
        currency: 'USD',
        frequency: 'monthly',
        dueDay: Math.max(1, Math.min(31, action.dueDay || 15)),
        active: true,
      };
      setRecurring((prev) => [newRec, ...prev]);
      if (supabaseClient && authUser) {
        void insertSupabaseRecurring(supabaseClient, authUser.id, newRec);
      }
      return `\n\n✓ Compromiso "${action.title}" ($${action.amount}/mes) agregado a Plan.`;
    }

    return '';
  };

  const handleVoiceCommand = () => {
    type SpeechRecCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      start: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const SpeechRec = w.SpeechRecognition ?? w.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Tu navegador no soporta dictado por voz directo. Puedes usar el micrófono del teclado de tu iPhone/Android.',
        },
      ]);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = 'es-VE';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (transcript) {
        void handleSendAi(transcript);
      }
    };
    recognition.start();
  };

  const handleSendAi = async (overrideText?: string) => {
    const text = (overrideText ?? chatInput).trim();
    if (!text || aiLoading) return;
    if (!overrideText) setChatInput('');
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    if (supabaseClient && authUser) {
      void insertSupabaseAiMessage(supabaseClient, authUser.id, 'user', text);
    }
    setAiLoading(true);
    try {
      const result = await askAmeliaGemini(
        geminiKey,
        text,
        {
          totalNetWorthUSD: totalUsd,
          bcvRate,
          customRate,
          wallets: wallets.map((w) => ({
            name: w.name,
            currency: w.currency,
            balance: w.balance,
          })),
          monthlyIncomeUSD: monthlyIncome,
          monthlyExpenseUSD: monthlyExpense,
          activeGoalsCount: goals.length,
          todaySalesUSD: todaySalesUsd,
        },
        messages
      );
      const confirmation = result.action
        ? executeAgentAction(result.action, text)
        : '';
      const fullReply = `${result.reply}${confirmation}`;
      setMessages([...nextHistory, { role: 'assistant', text: fullReply }]);
      if (supabaseClient && authUser) {
        void insertSupabaseAiMessage(
          supabaseClient,
          authUser.id,
          'assistant',
          fullReply
        );
      }
    } catch (err) {
      setMessages([
        ...nextHistory,
        {
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'No se pudo conectar con Gemini API.',
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  if (supabaseClient && authChecked && !authUser && !skipAuthLocal) {
    return (
      <AuthScreen
        supabase={supabaseClient}
        onContinueLocal={() => setSkipAuthLocal(true)}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="brand">Amelia</span>
          <button
            className="btn-secondary"
            style={{
              padding: '3px 8px',
              fontSize: 11,
              color: cloudSynced ? 'var(--up)' : 'var(--muted)',
            }}
            onClick={() => setTab('settings')}
          >
            {cloudSynced ? 'Nube ✓' : 'Local'}
          </button>
        </div>
        <button className="btn-secondary" onClick={handleSyncBcv} disabled={syncingBcv}>
          {syncingBcv ? 'BCV...' : `BCV Bs. ${bcvRate.toFixed(2)}`}
        </button>
      </header>

      {tab === 'home' && (
        <div key="tab-home" className="tab-view">
          <section className="hero">
            <div className="hero-row">
              <div>
                <div className="eyebrow">
                  <span>Valor total ({baseCurrency})</span>
                  <button
                    className="btn-secondary"
                    style={{ padding: '2px 6px', fontSize: 11 }}
                    onClick={() => setHideBalance((v) => !v)}
                  >
                    {hideBalance ? 'Mostrar' : 'Ocultar'}
                  </button>
                  <button
                    className="btn-secondary"
                    style={{ padding: '2px 6px', fontSize: 11 }}
                    onClick={() =>
                      setBaseCurrency((c) => (c === 'USD' ? 'VES' : 'USD'))
                    }
                  >
                    {baseCurrency} ▾
                  </button>
                </div>
                <div className="balance-lg tabular">
                  {hideBalance
                    ? '••••••'
                    : baseCurrency === 'USD'
                      ? fmt(totalUsd, 'USD')
                      : fmt(totalVes, 'VES')}
                </div>
                <div className="sub-balance tabular">
                  {hideBalance
                    ? '≈ ••••••'
                    : baseCurrency === 'USD'
                      ? `≈ ${fmt(totalVes, 'VES')}`
                      : `≈ ${fmt(totalUsd, 'USD')}`}
                  {eurRate ? ` · EUR BCV Bs. ${eurRate.toFixed(2)}` : ''}
                </div>
              </div>
              <button className="btn-primary" onClick={() => setShowTxSheet(true)}>
                + Registrar
              </button>
            </div>

            <div className="ticker-bar">
              <button
                className={`ticker-btn ${rateSource === 'bcv' ? 'active' : ''}`}
                onClick={() => setRateSource('bcv')}
              >
                <div className="ticker-label">
                  <span>BCV / USD</span>
                  {rateSource === 'bcv' && <span className="dot-up" />}
                </div>
                <div className="ticker-val tabular">Bs. {bcvRate.toFixed(2)}</div>
              </button>
              <button
                className={`ticker-btn ${rateSource === 'custom' ? 'active' : ''}`}
                onClick={() => setRateSource('custom')}
              >
                <div className="ticker-label">
                  <span>PERS / USD</span>
                  {rateSource === 'custom' && <span className="dot-up" />}
                </div>
                <div className="ticker-val tabular">Bs. {customRate.toFixed(2)}</div>
              </button>
            </div>
          </section>

          <div className={`mood-banner ${isHealthy ? '' : 'sad'}`}>
            <img
              src={isHealthy ? '/bebe_feliz.png' : '/bebe_triste.png'}
              alt="Amelia"
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: 13 }}>
                {isHealthy ? '¡Tus finanzas van bien!' : 'Amelia está preocupada'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {isHealthy
                  ? 'Balance positivo y bajo control en todas tus billeteras.'
                  : 'Tus gastos recientes superan tus ingresos.'}
              </div>
            </div>
          </div>

          <AnalyticsCard
            monthlyIncomeUsd={monthlyIncome}
            monthlyExpenseUsd={monthlyExpense}
            usdTotal={currencyTotals.usd}
            vesInUsd={currencyTotals.vesInUsd}
            usdtTotal={currencyTotals.usdt}
          />

          <div className="section-head">
            <div>
              <div className="section-title">Billeteras</div>
              <div className="underline-bar" />
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                className="btn-secondary"
                style={{ padding: '4px 8px', fontSize: 11 }}
                onClick={() =>
                  setWalletAction((v) => (v === 'add' ? 'none' : 'add'))
                }
              >
                + Billetera
              </button>
              <button
                className="btn-secondary"
                style={{ padding: '4px 8px', fontSize: 11 }}
                onClick={() =>
                  setWalletAction((v) =>
                    v === 'transfer' ? 'none' : 'transfer'
                  )
                }
              >
                ⇄ Transferir
              </button>
            </div>
          </div>

          {walletAction === 'add' && (
            <div className="card-pad" style={{ paddingTop: 4 }}>
              <input
                className="input"
                placeholder="Nombre (ej. Banesco, Zelle, Binance)"
                value={newWalletName}
                onChange={(e) => setNewWalletName(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 6 }}>
                <select
                  className="input"
                  style={{ width: 100 }}
                  value={newWalletCurrency}
                  onChange={(e) =>
                    setNewWalletCurrency(e.target.value as Currency)
                  }
                >
                  <option value="USD">USD</option>
                  <option value="VES">VES</option>
                  <option value="USDT">USDT</option>
                </select>
                <input
                  className="input tabular"
                  placeholder="Saldo inicial"
                  inputMode="decimal"
                  value={newWalletBalance}
                  onChange={(e) => setNewWalletBalance(e.target.value)}
                />
                <button
                  className="btn-primary"
                  onClick={() => void handleAddWallet()}
                >
                  Crear
                </button>
              </div>
            </div>
          )}

          {walletAction === 'transfer' && wallets.length >= 2 && (
            <div className="card-pad" style={{ paddingTop: 4 }}>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                Convierte automáticamente entre monedas a tasa Bs.{' '}
                {activeRate.toFixed(2)}/USD
              </div>
              <select
                className="input"
                value={transferFromId || wallets[0]!.id}
                onChange={(e) => setTransferFromId(e.target.value)}
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    Desde: {w.name} ({w.currency})
                  </option>
                ))}
              </select>
              <select
                className="input"
                value={transferToId || wallets[1]!.id}
                onChange={(e) => setTransferToId(e.target.value)}
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    Hacia: {w.name} ({w.currency})
                  </option>
                ))}
              </select>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="input tabular"
                  placeholder="Monto origen"
                  inputMode="decimal"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                />
                <button className="btn-primary" onClick={handleTransfer}>
                  Transferir
                </button>
              </div>
            </div>
          )}

          {wallets.length === 0 ? (
            <div className="card-pad" style={{ paddingTop: 4 }}>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                Aún no tienes bancos ni billeteras. Toca <strong>+ Billetera</strong> para registrar tus propias cuentas.
              </div>
            </div>
          ) : (
            wallets.map((w) => {
              const equivUsd =
                w.currency === 'VES' ? w.balance / Math.max(activeRate, 1) : w.balance;
              return (
                <div key={w.id}>
                  <div className="wallet-row">
                    <div>
                      <div className="wallet-name">{w.name}</div>
                      <div className="wallet-sub">{w.currency}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div className="wallet-bal tabular" style={{ marginRight: 4 }}>
                        <div>{fmt(w.balance, w.currency)}</div>
                        {w.currency !== 'USD' && (
                          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 400 }}>
                            ≈ {fmt(equivUsd, 'USD')}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '4px 7px', fontSize: 11 }}
                        title="Editar billetera"
                        onClick={() => {
                          if (editingWalletId === w.id) {
                            setEditingWalletId(null);
                          } else {
                            setEditingWalletId(w.id);
                            setEditWalletName(w.name);
                            setEditWalletBalance(String(w.balance));
                          }
                        }}
                      >
                        ✎
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '4px 7px', fontSize: 11 }}
                        title="Eliminar billetera"
                        onClick={() => handleDeleteWallet(w)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  {editingWalletId === w.id && (
                    <div className="card-pad" style={{ paddingTop: 6, paddingBottom: 10 }}>
                      <input
                        className="input"
                        placeholder="Nombre del banco"
                        value={editWalletName}
                        onChange={(e) => setEditWalletName(e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <input
                          className="input tabular"
                          placeholder="Saldo exacto"
                          inputMode="decimal"
                          value={editWalletBalance}
                          onChange={(e) => setEditWalletBalance(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => {
                            const nextName = editWalletName.trim() || w.name;
                            const nextBal = Number(
                              editWalletBalance.replace(',', '.')
                            );
                            if (!Number.isFinite(nextBal)) return;
                            const rounded = Math.round(nextBal * 100) / 100;
                            setWallets((prev) =>
                              prev.map((x) =>
                                x.id === w.id
                                  ? { ...x, name: nextName, balance: rounded }
                                  : x
                              )
                            );
                            if (supabaseClient && authUser) {
                              void updateSupabaseWallet(
                                supabaseClient,
                                w.id,
                                nextName,
                                rounded
                              );
                            }
                            setEditingWalletId(null);
                            showToast(`✓ ${nextName} actualizado`);
                          }}
                        >
                          Guardar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}

          <div className="card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>
                Últimos movimientos
              </div>
              <button
                className="btn-primary"
                style={{ padding: '6px 12px', fontSize: 12 }}
                onClick={() => setShowTxSheet(true)}
              >
                + Movimiento
              </button>
            </div>

            {recentTxs.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--muted)', padding: '8px 0' }}>
                Aún no hay movimientos registrados. Toca <strong>+ Movimiento</strong> para agregar un ingreso o gasto.
              </div>
            ) : (
              <div>
                {recentTxs.map((tx) => (
                  <div
                    key={tx.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 0',
                      borderBottom: '1px solid var(--border)',
                      fontSize: 13,
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{tx.category}</div>
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--muted)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {tx.walletName}
                        {tx.note ? ` · ${tx.note}` : ''} · {tx.date}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <div
                        className="tabular"
                        style={{
                          fontWeight: 700,
                          whiteSpace: 'nowrap',
                          color: tx.type === 'income' ? 'var(--up)' : 'var(--down)',
                        }}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {fmt(tx.amount, tx.currency)}
                      </div>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: '4px 7px', fontSize: 11 }}
                        title="Eliminar movimiento"
                        onClick={() => handleDeleteTx(tx)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'plan' && (
        <div key="tab-plan" className="tab-view">
        <PersonalFinancePlan
          wallets={wallets}
          activeRate={activeRate}
          recurring={recurring}
          budgets={budgets}
          debts={debts}
          goals={goals}
          onAddRecurring={(item) => {
            setRecurring((prev) => [item, ...prev]);
            if (supabaseClient && authUser) {
              void insertSupabaseRecurring(supabaseClient, authUser.id, item);
            }
            showToast(`✓ "${item.title}" agregado a Fijos`);
          }}
          onPayRecurring={(item) => {
            const target = wallets.find((w) => w.currency === 'USD') ?? wallets[0];
            if (target) {
              const nextBal = Math.round((target.balance - item.amount) * 100) / 100;
              setWallets((prev) =>
                prev.map((w) => (w.id === target.id ? { ...w, balance: nextBal } : w))
              );
              if (supabaseClient && authUser) {
                void syncWalletBalance(supabaseClient, target.id, nextBal);
                void recordSupabaseTransaction(supabaseClient, authUser.id, {
                  accountId: target.id,
                  amount: item.amount,
                  currency: target.currency,
                  exchangeRate: 1,
                  amountInBaseUsd: item.amount,
                  type: 'expense',
                  note: `Pago fijo · ${item.title}`,
                });
              }
            }
            setMonthlyExpense((v) => v + item.amount);
          }}
          onDeleteRecurring={(id) => {
            setRecurring((prev) => prev.filter((r) => r.id !== id));
            if (supabaseClient && authUser) {
              void deleteSupabaseRecurring(supabaseClient, id);
            }
          }}
          onAddBudget={(item) => {
            setBudgets((prev) => [item, ...prev]);
            if (supabaseClient && authUser) {
              void insertSupabaseBudget(supabaseClient, authUser.id, item);
            }
          }}
          onUpdateBudget={(item) => {
            setBudgets((prev) =>
              prev.map((b) => (b.id === item.id ? item : b))
            );
            if (supabaseClient && authUser) {
              void updateSupabaseBudget(supabaseClient, item);
            }
          }}
          onDeleteBudget={(id) => {
            setBudgets((prev) => prev.filter((b) => b.id !== id));
            if (supabaseClient && authUser) {
              void deleteSupabaseBudget(supabaseClient, id);
            }
          }}
          onAddDebt={(item) => {
            setDebts((prev) => [item, ...prev]);
            if (supabaseClient && authUser) {
              void insertSupabaseDebt(supabaseClient, authUser.id, item);
            }
            showToast(`✓ Deuda con ${item.person} registrada`);
          }}
          onDeleteDebt={(id) => {
            setDebts((prev) => prev.filter((d) => d.id !== id));
            if (supabaseClient && authUser) {
              void deleteSupabaseDebt(supabaseClient, id);
            }
          }}
          onSettleDebt={(d, walletId) => {
            const target = wallets.find((w) => w.id === walletId) ?? wallets[0];
            if (target) {
              const amountInWallet =
                target.currency === 'VES'
                  ? Math.round(d.remainingUsd * activeRate * 100) / 100
                  : d.remainingUsd;
              const delta =
                d.direction === 'owed_to_me' ? amountInWallet : -amountInWallet;
              const nextBal = Math.round((target.balance + delta) * 100) / 100;
              setWallets((prev) =>
                prev.map((w) => (w.id === target.id ? { ...w, balance: nextBal } : w))
              );
              if (d.direction === 'owed_to_me') {
                setMonthlyIncome((v) => v + d.remainingUsd);
              } else {
                setMonthlyExpense((v) => v + d.remainingUsd);
              }
              if (supabaseClient && authUser) {
                void syncWalletBalance(supabaseClient, target.id, nextBal);
                void recordSupabaseTransaction(supabaseClient, authUser.id, {
                  accountId: target.id,
                  amount: amountInWallet,
                  currency: target.currency,
                  exchangeRate: target.currency === 'VES' ? activeRate : 1,
                  amountInBaseUsd: d.remainingUsd,
                  type: d.direction === 'owed_to_me' ? 'income' : 'expense',
                  note: `${d.direction === 'owed_to_me' ? 'Cobro deuda' : 'Pago deuda'} · ${d.person}`,
                });
              }
            }
            setDebts((prev) => prev.filter((x) => x.id !== d.id));
            if (supabaseClient && authUser) {
              void deleteSupabaseDebt(supabaseClient, d.id);
            }
            setCelebration({
              title:
                d.direction === 'owed_to_me'
                  ? '¡Cobro recibido!'
                  : '¡Deuda liquidada!',
              subtitle: `${d.person} · ${fmt(d.remainingUsd, 'USD')}${target ? ` en ${target.name}` : ''}`,
            });
          }}
          onAddGoal={(item) => {
            setGoals((prev) => [item, ...prev]);
            if (supabaseClient && authUser) {
              void insertSupabaseGoal(supabaseClient, authUser.id, item);
            }
            setCelebration({
              title: '¡Nueva meta creada!',
              subtitle: `${item.title} · Meta ${fmt(item.targetUsd, 'USD')}`,
            });
          }}
          onContributeGoal={(id, amt) => {
            setGoals((prev) =>
              prev.map((g) => {
                if (g.id !== id) return g;
                const nextSaved = g.savedUsd + amt;
                if (supabaseClient && authUser) {
                  void updateSupabaseGoal(supabaseClient, id, nextSaved);
                }
                if (nextSaved >= g.targetUsd && g.savedUsd < g.targetUsd) {
                  setCelebration({
                    title: '¡Meta alcanzada!',
                    subtitle: `Completaste "${g.title}"`,
                  });
                }
                return { ...g, savedUsd: nextSaved };
              })
            );
          }}
          onDeleteGoal={(id) => {
            setGoals((prev) => prev.filter((g) => g.id !== id));
            if (supabaseClient && authUser) {
              void deleteSupabaseGoal(supabaseClient, id);
            }
            showToast('✓ Meta eliminada');
          }}
        />
        </div>
      )}

      {tab === 'pos' && (
        <div key="tab-pos" className="tab-view">
        <BusinessPosPanel
          wallets={wallets}
          activeRate={activeRate}
          items={items}
          customers={posCustomers}
          suppliers={posSuppliers}
          todaySalesUsd={todaySalesUsd}
          onAddProduct={(newItem) => {
            setItems((prev) => [...prev, newItem]);
            if (supabaseClient && authUser) {
              void insertSupabasePosItem(supabaseClient, authUser.id, newItem);
            }
          }}
          onDeleteProduct={(id) =>
            setItems((prev) => prev.filter((i) => i.id !== id))
          }
          onCheckout={handlePosCheckout}
          onAddCustomer={(c) => setPosCustomers((prev) => [c, ...prev])}
          onSettleCustomer={(c, walletId) => {
            const target = wallets.find((w) => w.id === walletId) ?? wallets[0];
            if (target) {
              const creditAmt =
                target.currency === 'VES'
                  ? Math.round(c.balanceDueUsd * activeRate * 100) / 100
                  : c.balanceDueUsd;
              const nextBal = Math.round((target.balance + creditAmt) * 100) / 100;
              setWallets((prev) =>
                prev.map((w) => (w.id === target.id ? { ...w, balance: nextBal } : w))
              );
              if (supabaseClient && authUser) {
                void syncWalletBalance(supabaseClient, target.id, nextBal);
                void recordSupabaseTransaction(supabaseClient, authUser.id, {
                  accountId: target.id,
                  amount: creditAmt,
                  currency: target.currency,
                  exchangeRate: target.currency === 'VES' ? activeRate : 1,
                  amountInBaseUsd: c.balanceDueUsd,
                  type: 'income',
                  note: `Abono cliente · ${c.name}`,
                });
              }
            }
            setPosCustomers((prev) =>
              prev.map((x) => (x.id === c.id ? { ...x, balanceDueUsd: 0 } : x))
            );
          }}
          onAddSupplier={(s) => setPosSuppliers((prev) => [s, ...prev])}
          onDeleteSupplier={(id) =>
            setPosSuppliers((prev) => prev.filter((s) => s.id !== id))
          }
        />
        </div>
      )}

      {tab === 'ai' && (
        <div key="tab-ai" className="chat-box tab-view">
          {/* Minimal top bar for AI tab */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 4,
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>
              Amelia <span style={{ color: 'var(--ink)' }}>Hydrogen ▾</span>
            </span>
            <button
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: 11, borderRadius: 999 }}
              onClick={() => {
                setMessages([]);
                if (supabaseClient && authUser) {
                  void clearSupabaseAiMessages(supabaseClient, authUser.id);
                }
              }}
            >
              Nuevo chat
            </button>
          </div>

          {/* Centered Gemini-style Hero when chat has <= 1 welcome message */}
          {messages.length <= 1 ? (
            <div className="gemini-hero">
              <img
                src={isHealthy ? '/bebe_feliz.png' : '/bebe_triste.png'}
                alt="Amelia"
                style={{ width: 64, height: 64, objectFit: 'contain' }}
              />
              <h2 className="gemini-hero-title">
                ¡Es tu turno
                {authUser?.email
                  ? `, ${authUser.email.split('@')[0]!.replace(/[^a-zA-Z]/g, '').slice(0, 12)}`
                  : ''}
                !
              </h2>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {aiMode === 'task'
                  ? 'Modo Tarea: dicta gastos, ingresos, metas o suscripciones'
                  : 'Pregúntame sobre tus saldos, BCV o cómo ahorrar mejor'}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
              {messages.map((m, i) => (
                <div key={i} className={`bubble ${m.role}`}>
                  {m.text}
                </div>
              ))}
              {aiLoading && (
                <div className="bubble assistant typing-bubble">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 4 }}>
                    Amelia está escribiendo...
                  </span>
                </div>
              )}
            </div>
          )}

          {showAiPrompts && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
              {(aiMode === 'task'
                ? [
                    'Gasté $12 en comida en Efectivo USD',
                    'Recibí $200 de sueldo en Efectivo USD',
                    'Crea una meta de $500 para un teléfono',
                    'Agrega Disney+ de $6 el día 10',
                  ]
                : [
                    '¿Cómo están mis finanzas hoy?',
                    '¿Cuánto puedo ahorrar este mes?',
                    'Analiza mis bolívares vs USD',
                  ]
              ).map((prompt) => (
                <button
                  key={prompt}
                  className="btn-secondary"
                  disabled={aiLoading}
                  onClick={() => {
                    setShowAiPrompts(false);
                    void handleSendAi(prompt);
                  }}
                  style={{ fontSize: 11, padding: '6px 10px', borderRadius: 999 }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Floating Mode Pill: Chat | Tarea */}
          <div className="gemini-mode-pill">
            <button
              type="button"
              className={`gemini-mode-btn ${aiMode === 'chat' ? 'active' : ''}`}
              onClick={() => setAiMode('chat')}
            >
              Chat
            </button>
            <button
              type="button"
              className={`gemini-mode-btn ${aiMode === 'task' ? 'active' : ''}`}
              onClick={() => setAiMode('task')}
            >
              Tarea
            </button>
          </div>

          {/* Floating Gemini Pill Composer */}
          <div className={`gemini-composer ${isListening ? 'composer-listening' : ''}`}>
            <button
              type="button"
              className="gemini-icon-btn"
              onClick={() => setShowAiPrompts((v) => !v)}
              title="Sugerencias rápidas"
            >
              +
            </button>
            <input
              className="gemini-composer-input"
              placeholder={
                isListening
                  ? 'Escuchando...'
                  : aiMode === 'task'
                    ? 'Ej: Gasté 15$ en comida...'
                    : 'Pregúntale a Amelia...'
              }
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSendAi()}
            />
            <button
              type="button"
              className={`gemini-icon-btn ${isListening ? 'mic-listening' : ''}`}
              disabled={aiLoading}
              onClick={handleVoiceCommand}
              title="Comando de voz"
            >
              {isListening ? '⏹' : '🎤'}
            </button>
            <button
              type="button"
              className="gemini-send-btn"
              disabled={aiLoading}
              onClick={() =>
                chatInput.trim() ? void handleSendAi() : handleVoiceCommand()
              }
              title={chatInput.trim() ? 'Enviar' : 'Hablar'}
            >
              {aiLoading ? '…' : chatInput.trim() ? '↑' : 'ılı'}
            </button>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="card-pad">
          <div style={{ fontWeight: 700, fontSize: 15 }}>
            Cuenta en la Nube (Supabase)
          </div>
          {authUser ? (
            <div
              style={{
                border: '1px solid var(--primary)',
                background: 'var(--primary-soft)',
                borderRadius: 8,
                padding: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>
                  {authUser.email}
                </div>
                <div style={{ fontSize: 11, color: 'var(--up)' }}>
                  {cloudSynced
                    ? 'Saldos sincronizados con Supabase ✓'
                    : 'Conectando...'}
                </div>
              </div>
              <button
                className="btn-secondary"
                onClick={() => void supabaseClient?.auth.signOut()}
              >
                Salir
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input
                className="input"
                type="email"
                placeholder="Tu correo (ej. adonis@gmail.com)"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
              />
              <input
                className="input"
                type="password"
                placeholder="Contraseña (mín. 6 caracteres)"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={authBusy}
                  onClick={() => void handleSupabaseAuth('login')}
                >
                  Iniciar sesión
                </button>
                <button
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  disabled={authBusy}
                  onClick={() => void handleSupabaseAuth('signup')}
                >
                  Crear cuenta
                </button>
              </div>
              {authMsg && (
                <div style={{ fontSize: 12, color: 'var(--on-primary)' }}>
                  {authMsg}
                </div>
              )}
            </div>
          )}

          <div style={{ fontWeight: 700, fontSize: 15, marginTop: 8 }}>
            Amelia IA (Google Gemini)
          </div>
          {import.meta.env.VITE_GEMINI_API_KEY ? (
            <div style={{ fontSize: 12, color: 'var(--up)', fontWeight: 600 }}>
              Conectado y disponible para tu cuenta ✓
            </div>
          ) : (
            <input
              className="input"
              type="password"
              placeholder="AIza..."
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
            />
          )}

          <div style={{ fontWeight: 700, fontSize: 15, marginTop: 8 }}>
            Base de datos en la nube
          </div>
          {import.meta.env.VITE_SUPABASE_URL &&
          import.meta.env.VITE_SUPABASE_ANON_KEY ? (
            <div style={{ fontSize: 12, color: 'var(--up)', fontWeight: 600 }}>
              Supabase activo ✓
            </div>
          ) : (
            <>
              <input
                className="input"
                placeholder="https://tu-proyecto.supabase.co"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
              />
              <input
                className="input"
                type="password"
                placeholder="Supabase Anon Key"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
              />
            </>
          )}

          <div
            style={{
              background: 'var(--primary-soft)',
              borderRadius: 8,
              padding: 12,
              fontSize: 12,
              color: 'var(--on-primary)',
              marginTop: 8,
            }}
          >
            <strong>Instalar en iPhone (iOS):</strong> Abre esta web en Safari →
            toca el botón <strong>Compartir</strong> →{' '}
            <strong>Agregar a pantalla de inicio</strong>.
          </div>
        </div>
      )}

      {showTxSheet && (
        <div
          className="sheet-backdrop"
          onClick={() => setShowTxSheet(false)}
        >
          <div
            className="sheet-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 16 }}>Nuevo movimiento</strong>
              <button
                className="btn-secondary"
                style={{ padding: '4px 10px', fontSize: 12 }}
                onClick={() => setShowTxSheet(false)}
              >
                Cerrar
              </button>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className={txType === 'income' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1 }}
                onClick={() => {
                  setTxType('income');
                  setTxCategory('Sueldo');
                }}
              >
                + Ingreso
              </button>
              <button
                className={txType === 'expense' ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1 }}
                onClick={() => {
                  setTxType('expense');
                  setTxCategory('Comida');
                }}
              >
                - Gasto
              </button>
            </div>

            <input
              className="input tabular"
              style={{ fontSize: 22, fontWeight: 700, textAlign: 'center' }}
              placeholder="0.00"
              inputMode="decimal"
              autoFocus
              value={txAmount}
              onChange={(e) => setTxAmount(e.target.value)}
            />

            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
              CATEGORÍA
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(
                (cat) => (
                  <button
                    key={cat}
                    className="btn-secondary"
                    style={{
                      fontSize: 11,
                      padding: '6px 10px',
                      background:
                        txCategory === cat
                          ? 'var(--primary-soft)'
                          : 'var(--surface-subtle)',
                      borderColor:
                        txCategory === cat ? 'var(--primary)' : 'var(--border)',
                      color:
                        txCategory === cat ? 'var(--on-primary)' : 'var(--muted)',
                    }}
                    onClick={() => setTxCategory(cat)}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)' }}>
              BILLETERA ({wallets.find((w) => w.id === activeTxWalletId)?.name ?? ''})
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {wallets.map((w) => {
                const selected = w.id === activeTxWalletId;
                return (
                  <button
                    key={w.id}
                    type="button"
                    className="btn-secondary"
                    style={{
                      fontSize: 11,
                      padding: '6px 10px',
                      background: selected
                        ? 'var(--primary-soft)'
                        : 'var(--surface-subtle)',
                      borderColor: selected ? 'var(--primary)' : 'var(--border)',
                      color: selected ? 'var(--on-primary)' : 'var(--muted)',
                    }}
                    onClick={() => setTxWalletId(w.id)}
                  >
                    {w.name} ({w.currency})
                  </button>
                );
              })}
            </div>

            <input
              className="input"
              placeholder="Nota opcional"
              value={txNote}
              onChange={(e) => setTxNote(e.target.value)}
            />

            {txType === 'income' && (
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  color: 'var(--muted)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={txAlreadyInBalance}
                  onChange={(e) => setTxAlreadyInBalance(e.target.checked)}
                />
                <span>Ya está en mi saldo (solo sumar a ingresos del mes)</span>
              </label>
            )}

            <button
              className="btn-primary"
              style={{ minHeight: 44, fontSize: 15 }}
              onClick={handleQuickTx}
            >
              Guardar movimiento
            </button>
          </div>
        </div>
      )}

      {toast && <div className="amelia-toast">{toast}</div>}

      <CelebrationOverlay
        visible={celebration !== null}
        title={celebration?.title ?? ''}
        subtitle={celebration?.subtitle}
        onClose={() => setCelebration(null)}
      />

      <nav className="tabbar">
        {(
          [
            { key: 'home', label: 'Inicio' },
            { key: 'plan', label: 'Plan' },
            { key: 'pos', label: 'Negocio' },
            { key: 'ai', label: 'Amelia IA' },
            { key: 'settings', label: 'Ajustes' },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            className={`tab-btn ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
