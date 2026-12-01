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

const INITIAL_WALLETS: Wallet[] = [
  { id: 'bdv', name: 'BDV (Banco de Venezuela)', currency: 'VES', balance: 14874.45 },
  { id: 'ves2', name: 'Banco Bolívares (Principal)', currency: 'VES', balance: 339051.32 },
  { id: 'cash', name: 'Efectivo USD', currency: 'USD', balance: 475 },
  { id: 'usdt', name: 'Billetera USDT', currency: 'USDT', balance: 0 },
];

const INITIAL_ITEMS: PosItem[] = [
  { id: 'p1', name: 'Gorra Clásica', priceUsd: 15, stock: 12, type: 'product' },
  { id: 'p2', name: 'Servicio Express', priceUsd: 25, stock: 0, type: 'service' },
];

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
  type: 'income' | 'expense';
  category: string;
  amount: number;
  currency: Currency;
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
  const [recentTxs, setRecentTxs] = useState<RecentTx[]>([]);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpense, setMonthlyExpense] = useState(0);

  // POS Cart
  const [cart, setCart] = useState<Record<string, number>>({});
  const [todaySalesUsd, setTodaySalesUsd] = useState(0);
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');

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
  const [syncingBcv, setSyncingBcv] = useState(false);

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
  const [transferFromId, setTransferFromId] = useState('');
  const [transferToId, setTransferToId] = useState('');
  const [transferAmount, setTransferAmount] = useState('');

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (Array.isArray(saved.wallets)) setWallets(saved.wallets);
      if (Array.isArray(saved.items)) setItems(saved.items);
      if (Array.isArray(saved.recurring)) setRecurring(saved.recurring);
      if (Array.isArray(saved.budgets)) setBudgets(saved.budgets);
      if (Array.isArray(saved.debts)) setDebts(saved.debts);
      if (Array.isArray(saved.goals)) setGoals(saved.goals);
      if (Array.isArray(saved.recentTxs)) setRecentTxs(saved.recentTxs);
      if (typeof saved.bcvRate === 'number') setBcvRate(saved.bcvRate);
      if (typeof saved.customRate === 'number') setCustomRate(saved.customRate);
      if (typeof saved.geminiKey === 'string' && saved.geminiKey)
        setGeminiKey(saved.geminiKey);
      if (typeof saved.supabaseUrl === 'string' && saved.supabaseUrl)
        setSupabaseUrl(saved.supabaseUrl);
      if (typeof saved.supabaseKey === 'string' && saved.supabaseKey)
        setSupabaseKey(saved.supabaseKey);
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          wallets,
          items,
          recurring,
          budgets,
          debts,
          goals,
          recentTxs,
          bcvRate,
          customRate,
          geminiKey,
          supabaseUrl,
          supabaseKey,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    wallets,
    items,
    recurring,
    budgets,
    debts,
    goals,
    recentTxs,
    bcvRate,
    customRate,
    geminiKey,
    supabaseUrl,
    supabaseKey,
  ]);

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
        if (cloud.wallets.length > 0) {
          setWallets(cloud.wallets);
          setTxWalletId(cloud.wallets[0]!.id);
          setTransferFromId(cloud.wallets[0]!.id);
          setTransferToId(cloud.wallets[1]?.id ?? cloud.wallets[0]!.id);
        }
        if (cloud.goals.length > 0) setGoals(cloud.goals);
        if (cloud.recurring.length > 0) setRecurring(cloud.recurring);
        if (cloud.budgets.length > 0) setBudgets(cloud.budgets);
        if (cloud.debts.length > 0) setDebts(cloud.debts);
        if (cloud.posItems.length > 0) setItems(cloud.posItems);
        if (cloud.recentTxs.length > 0) setRecentTxs(cloud.recentTxs);
        if (cloud.aiMessages.length > 0) setMessages(cloud.aiMessages);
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
    const nextBalance = Math.round((target.balance + delta) * 100) / 100;
    setWallets((prev) =>
      prev.map((w) =>
        w.id === target.id ? { ...w, balance: nextBalance } : w
      )
    );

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

    if (supabaseClient && authUser) {
      void syncWalletBalance(supabaseClient, target.id, nextBalance);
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

  const cartTotalUsd = useMemo(() => {
    return Object.entries(cart).reduce((sum, [id, qty]) => {
      const it = items.find((i) => i.id === id);
      return sum + (it ? it.priceUsd * qty : 0);
    }, 0);
  }, [cart, items]);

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
  };

  const handlePosCheckout = () => {
    if (cartTotalUsd <= 0) return;
    const usdWallet =
      wallets.find((w) => w.currency === 'USD') ?? wallets[0];
    if (usdWallet) {
      const nextBal = Math.round((usdWallet.balance + cartTotalUsd) * 100) / 100;
      setWallets((prev) =>
        prev.map((w) => (w.id === usdWallet.id ? { ...w, balance: nextBal } : w))
      );
      if (supabaseClient && authUser) {
        void syncWalletBalance(supabaseClient, usdWallet.id, nextBal);
        void recordSupabaseTransaction(supabaseClient, authUser.id, {
          accountId: usdWallet.id,
          amount: cartTotalUsd,
          currency: usdWallet.currency,
          exchangeRate: 1,
          amountInBaseUsd: cartTotalUsd,
          type: 'income',
          note: 'Venta POS Amelia',
        });
      }
    }
    setItems((prev) =>
      prev.map((it) =>
        it.type === 'product' && cart[it.id]
          ? { ...it, stock: Math.max(0, it.stock - (cart[it.id] ?? 0)) }
          : it
      )
    );
    setTodaySalesUsd((v) => v + cartTotalUsd);
    setMonthlyIncome((v) => v + cartTotalUsd);
    setCart({});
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
        <>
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
              <button className="btn-primary" onClick={() => setTab('pos')}>
                POS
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

          {wallets.map((w) => {
            const equivUsd =
              w.currency === 'VES' ? w.balance / Math.max(activeRate, 1) : w.balance;
            return (
              <div key={w.id} className="wallet-row">
                <div>
                  <div className="wallet-name">{w.name}</div>
                  <div className="wallet-sub">{w.currency}</div>
                </div>
                <div className="wallet-bal tabular">
                  <div>{fmt(w.balance, w.currency)}</div>
                  {w.currency !== 'USD' && (
                    <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 400 }}>
                      ≈ {fmt(equivUsd, 'USD')}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="card-pad">
            <div style={{ fontSize: 13, fontWeight: 700 }}>
              Registrar ingreso o gasto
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
                + Ingreso / Ganancia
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

            {/* Category selector chips (Sueldo, Ganancia de servicio, etc.) */}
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
              placeholder="Nota opcional (ej. Quincena, Cliente diseño)"
              value={txNote}
              onChange={(e) => setTxNote(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input tabular"
                placeholder="Monto"
                inputMode="decimal"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
              />
              <button className="btn-primary" onClick={handleQuickTx}>
                Guardar
              </button>
            </div>

            {recentTxs.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--muted)',
                    marginBottom: 6,
                  }}
                >
                  ÚLTIMOS MOVIMIENTOS
                </div>
                {recentTxs.map((tx) => (
                  <div
                    key={tx.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: '1px solid var(--border)',
                      fontSize: 13,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{tx.category}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        {tx.walletName}
                        {tx.note ? ` · ${tx.note}` : ''} · {tx.date}
                      </div>
                    </div>
                    <div
                      className="tabular"
                      style={{
                        fontWeight: 700,
                        color: tx.type === 'income' ? 'var(--up)' : 'var(--down)',
                      }}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {fmt(tx.amount, tx.currency)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'plan' && (
        <PersonalFinancePlan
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
          }}
          onDeleteDebt={(id) => {
            setDebts((prev) => prev.filter((d) => d.id !== id));
            if (supabaseClient && authUser) {
              void deleteSupabaseDebt(supabaseClient, id);
            }
          }}
          onSettleDebt={(d) => {
            const delta = d.direction === 'owed_to_me' ? d.remainingUsd : -d.remainingUsd;
            const target = wallets.find((w) => w.currency === 'USD') ?? wallets[0];
            if (target) {
              const nextBal = Math.round((target.balance + delta) * 100) / 100;
              setWallets((prev) =>
                prev.map((w) => (w.id === target.id ? { ...w, balance: nextBal } : w))
              );
              if (supabaseClient && authUser) {
                void syncWalletBalance(supabaseClient, target.id, nextBal);
              }
            }
            setDebts((prev) => prev.filter((x) => x.id !== d.id));
            if (supabaseClient && authUser) {
              void deleteSupabaseDebt(supabaseClient, d.id);
            }
          }}
          onAddGoal={(item) => {
            setGoals((prev) => [item, ...prev]);
            if (supabaseClient && authUser) {
              void insertSupabaseGoal(supabaseClient, authUser.id, item);
            }
          }}
          onContributeGoal={(id, amt) => {
            setGoals((prev) =>
              prev.map((g) => {
                if (g.id !== id) return g;
                const nextSaved = g.savedUsd + amt;
                if (supabaseClient && authUser) {
                  void updateSupabaseGoal(supabaseClient, id, nextSaved);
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
          }}
        />
      )}

      {tab === 'pos' && (
        <div className="card-pad">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: 700 }}>Punto de Venta (POS)</span>
            <span className="tabular" style={{ color: 'var(--up)', fontWeight: 700 }}>
              Hoy: {fmt(todaySalesUsd, 'USD')}
            </span>
          </div>

          <div className="pos-grid">
            {items.map((it) => {
              const qty = cart[it.id] ?? 0;
              return (
                <button
                  key={it.id}
                  className={`pos-tile ${qty > 0 ? 'selected' : ''}`}
                  onClick={() =>
                    setCart((prev) => ({ ...prev, [it.id]: (prev[it.id] ?? 0) + 1 }))
                  }
                >
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{it.name}</div>
                  <div className="tabular" style={{ fontWeight: 700, marginTop: 4 }}>
                    {fmt(it.priceUsd, 'USD')}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                    {it.type === 'service' ? 'Servicio' : `Stock: ${it.stock}`}
                    {qty > 0 ? ` · x${qty}` : ''}
                  </div>
                </button>
              );
            })}
          </div>

          {cartTotalUsd > 0 && (
            <div
              style={{
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Total venta</div>
                <div className="tabular" style={{ fontSize: 18, fontWeight: 700 }}>
                  {fmt(cartTotalUsd, 'USD')}
                </div>
              </div>
              <button className="btn-primary" onClick={handlePosCheckout}>
                Cobrar ahora
              </button>
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 700 }}>Agregar producto rápido</div>
            <input
              className="input"
              placeholder="Ej. Gorra Azul"
              value={newProdName}
              onChange={(e) => setNewProdName(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input tabular"
                placeholder="Precio USD"
                inputMode="decimal"
                value={newProdPrice}
                onChange={(e) => setNewProdPrice(e.target.value)}
              />
              <button
                className="btn-primary"
                onClick={() => {
                  const p = Number(newProdPrice.replace(',', '.'));
                  if (!newProdName.trim() || !p) return;
                  const newItem = {
                    id: `p_${Date.now()}`,
                    name: newProdName.trim(),
                    priceUsd: p,
                    stock: 10,
                    type: 'product' as const,
                  };
                  setItems((prev) => [...prev, newItem]);
                  if (supabaseClient && authUser) {
                    void insertSupabasePosItem(supabaseClient, authUser.id, newItem);
                  }
                  setNewProdName('');
                  setNewProdPrice('');
                }}
              >
                Añadir
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'ai' && (
        <div className="chat-box">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: 10,
              borderRadius: 8,
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary)',
            }}
          >
            <img
              src={isHealthy ? '/bebe_feliz.png' : '/bebe_triste.png'}
              alt="Amelia IA"
              style={{ width: 36, height: 36, objectFit: 'contain' }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>
                Amelia IA · Coach Financiero
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                {geminiKey
                  ? 'Gemini 4 Hydrogen conectado · Analiza tus saldos reales'
                  : 'Agrega tu API Key de Gemini en Ajustes'}
              </div>
            </div>
            <button
              className="btn-secondary"
              style={{ padding: '4px 8px', fontSize: 11 }}
              onClick={() => {
                setMessages([
                  {
                    role: 'assistant',
                    text: '¡Chat reiniciado! ¿En qué te ayudo con tus finanzas?',
                  },
                ]);
                if (supabaseClient && authUser) {
                  void clearSupabaseAiMessages(supabaseClient, authUser.id);
                }
              }}
            >
              Limpiar
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {[
              '¿Cómo están mis finanzas hoy?',
              '¿Cuánto puedo ahorrar este mes?',
              'Analiza mis bolívares vs USD',
              'Consejos para mi negocio POS',
            ].map((prompt) => (
              <button
                key={prompt}
                className="btn-secondary"
                disabled={aiLoading}
                onClick={() => void handleSendAi(prompt)}
                style={{ fontSize: 11, padding: '6px 10px' }}
              >
                {prompt}
              </button>
            ))}
          </div>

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
          <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
            <button
              className={isListening ? 'btn-primary' : 'btn-secondary'}
              disabled={aiLoading}
              onClick={handleVoiceCommand}
              title="Hablar con Amelia IA"
              style={{ minWidth: 44, padding: '0 12px', fontSize: 16 }}
            >
              {isListening ? '⏹' : '🎤'}
            </button>
            <input
              className="input"
              placeholder={
                isListening
                  ? 'Escuchando tu comando de voz...'
                  : 'Ej: Gasté $12 en comida...'
              }
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSendAi()}
            />
            <button
              className="btn-primary"
              disabled={aiLoading}
              onClick={() => void handleSendAi()}
            >
              {aiLoading ? '...' : 'Enviar'}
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
            Google Gemini API Key
          </div>
          <input
            className="input"
            type="password"
            placeholder="AIza..."
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
          />

          <div style={{ fontWeight: 700, fontSize: 15, marginTop: 8 }}>
            Supabase (Opcional · Base de datos en la nube)
          </div>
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
          <div style={{ fontSize: 12, color: supabaseClient ? 'var(--up)' : 'var(--muted)' }}>
            Estado Supabase: {supabaseClient ? 'Configurado ✓' : 'Modo local (offline)'}
          </div>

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
