import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { sendNemoChatRequest } from '@/services/ai';
import {
  clearAppState,
  loadAppState,
  saveAppState,
} from '@/services/storage';
import { formatINR } from '@/utils';
import {
  CATEGORY_META,
  INITIAL_BUDGETS,
  INITIAL_CONVERSATIONS,
  INITIAL_SAVINGS_GOALS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
} from './sampleData';
import {
  BudgetCategory,
  ChatConversation,
  ChatMessage,
  ExpenseCategory,
  SavingsGoal,
  Transaction,
  UserProfile,
} from './types';

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  monthlySavingsAllocated: number;
  availableBalance: number;
  unallocatedAmount: number;
  overallBudgetLimit: number;
  budgetRemaining: number;
  savingsRate: number;
  healthScore: number;
  spendingByCategory: Array<{
    category: ExpenseCategory;
    spent: number;
    limit: number;
    percentOfBudget: number;
    percentOfSpend: number;
    color: string;
    softColor: string;
    icon: BudgetCategory['icon'];
  }>;
}

interface AppStateContextValue {
  // Persistence status
  isHydrated: boolean;
  storageError: string | null;
  dismissStorageError: () => void;
  resetPrototypeData: () => Promise<void>;

  // Flow state (frontend prototype)
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: UserProfile;
  login: (email: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  completeOnboarding: (updates: Partial<UserProfile>) => void;
  updateUser: (updates: Partial<UserProfile>) => void;

  // Finance data
  transactions: Transaction[];
  budgets: BudgetCategory[];
  goals: SavingsGoal[];
  summary: FinancialSummary;
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Omit<Transaction, 'id'>>) => void;
  deleteTransaction: (id: string) => void;
  upsertBudget: (budget: { category: ExpenseCategory; limit: number }) => void;
  addSavingsContribution: (goalId: string, amount: number) => void;
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateGoal: (id: string, updates: Partial<Omit<SavingsGoal, 'id'>>) => void;
  deleteGoal: (id: string) => void;

  // Chat state (mock responses until Phase 6)
  conversations: ChatConversation[];
  activeConversationId: string;
  selectConversation: (id: string) => void;
  startNewConversation: () => void;
  deleteConversation: (id: string) => void;
  sendMessage: (text: string) => void;
  confirmBudgetAction: (messageId: string) => void;
  cancelBudgetAction: (messageId: string) => void;
  isNemoTyping: boolean;
  liveGreetingMessage: Pick<ChatMessage, 'text' | 'nemoState' | 'sourceNote'>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function nowTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

function computeSummary(
  transactions: Transaction[],
  budgets: BudgetCategory[],
  goals: SavingsGoal[]
): FinancialSummary {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);
  const monthlySavingsAllocated = goals.reduce((acc, g) => acc + g.monthlyContribution, 0);
  const availableBalance = Math.max(0, totalIncome - totalExpenses);
  const unallocatedAmount = totalIncome - totalExpenses - monthlySavingsAllocated;
  const overallBudgetLimit = budgets.reduce((acc, b) => acc + b.limit, 0);
  const budgetRemaining = overallBudgetLimit - totalExpenses;
  const savingsRate = totalIncome > 0 ? (monthlySavingsAllocated / totalIncome) * 100 : 0;

  const savingsScore = Math.min(40, Math.round((savingsRate / 25) * 40));
  const budgetAdherence =
    overallBudgetLimit > 0
      ? Math.max(
          0,
          Math.min(
            35,
            Math.round(
              ((overallBudgetLimit - Math.max(0, totalExpenses - overallBudgetLimit)) /
                overallBudgetLimit) *
                35
            )
          )
        )
      : 20;
  const bufferScore =
    unallocatedAmount >= 0
      ? Math.min(25, Math.round(15 + (unallocatedAmount / Math.max(1, totalIncome)) * 50))
      : 5;
  const healthScore = Math.max(25, Math.min(98, savingsScore + budgetAdherence + bufferScore));

  const spendingByCategory = budgets
    .map((b) => {
      const spent = transactions
        .filter((t) => t.type === 'expense' && t.category === b.category)
        .reduce((acc, t) => acc + t.amount, 0);
      return {
        category: b.category,
        spent,
        limit: b.limit,
        percentOfBudget: b.limit > 0 ? (spent / b.limit) * 100 : 0,
        percentOfSpend: totalExpenses > 0 ? (spent / totalExpenses) * 100 : 0,
        color: b.color,
        softColor: b.softColor,
        icon: b.icon,
      };
    })
    .sort((a, b) => b.spent - a.spent);

  return {
    totalIncome,
    totalExpenses,
    monthlySavingsAllocated,
    availableBalance,
    unallocatedAmount,
    overallBudgetLimit,
    budgetRemaining,
    savingsRate,
    healthScore,
    spendingByCategory,
  };
}

function buildDynamicGreeting(
  userName: string,
  summary: FinancialSummary
): Pick<ChatMessage, 'text' | 'nemoState' | 'sourceNote'> {
  const firstName = userName.split(' ')[0] || 'there';
  const overBudget = summary.spendingByCategory.filter((c) => c.spent > c.limit);
  const bufferPhrase =
    summary.unallocatedAmount >= 0
      ? `${formatINR(summary.unallocatedAmount)} unallocated`
      : `${formatINR(Math.abs(summary.unallocatedAmount))} over your income + savings plan`;

  const alertSuffix =
    overBudget.length > 0
      ? ` Heads up: ${overBudget[0].category} is ${formatINR(
          overBudget[0].spent - overBudget[0].limit
        )} over budget.`
      : ' All category budgets are currently within their limits!';

  return {
    text: `Hi ${firstName}! Based on your current data, you've logged ${formatINR(
      summary.totalIncome
    )} in income and ${formatINR(summary.totalExpenses)} in expenses — with ${formatINR(
      summary.monthlySavingsAllocated
    )} allocated to savings and ${bufferPhrase}.${alertSuffix}`,
    nemoState: overBudget.length > 0 ? 'concerned' : 'happy',
    sourceNote: 'Synced live with your local app data',
  };
}

const VALID_EXPENSE_CATEGORIES: ReadonlySet<ExpenseCategory> = new Set([
  'Housing',
  'Food & Dining',
  'Transport',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Subscriptions',
]);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [budgets, setBudgets] = useState<BudgetCategory[]>(INITIAL_BUDGETS);
  const [goals, setGoals] = useState<SavingsGoal[]>(INITIAL_SAVINGS_GOALS);
  const [conversations, setConversations] = useState<ChatConversation[]>(INITIAL_CONVERSATIONS);
  const [activeConversationId, setActiveConversationId] = useState<string>(
    INITIAL_CONVERSATIONS[0].id
  );
  const [isNemoTyping, setIsNemoTyping] = useState(false);

  const skipNextSaveRef = useRef(true);
  const executedActionIdsRef = useRef<Set<string>>(new Set());
  const requestSeqRef = useRef(0);

  // Hydrate once on mount from centralized persistence service
  useEffect(() => {
    let active = true;
    (async () => {
      const result = await loadAppState();
      if (!active) return;

      if (!result.ok) {
        setStorageError(result.error);
      } else if (result.data) {
        const d = result.data;
        setIsAuthenticated(d.isAuthenticated);
        setHasCompletedOnboarding(d.hasCompletedOnboarding);
        setUser(d.user);
        setTransactions(d.transactions);
        setBudgets(d.budgets);
        setGoals(d.goals);
        if (d.conversations.length > 0) {
          setConversations(d.conversations);
          const hasActive = d.conversations.some((c) => c.id === d.activeConversationId);
          setActiveConversationId(
            hasActive ? d.activeConversationId : d.conversations[0].id
          );
        }
      }
      setIsHydrated(true);
    })();

    return () => {
      active = false;
    };
  }, []);

  // Auto-save persisted state whenever slices change (only after hydration)
  useEffect(() => {
    if (!isHydrated) return;
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    const timer = setTimeout(() => {
      void saveAppState({
        isAuthenticated,
        hasCompletedOnboarding,
        user,
        transactions,
        budgets,
        goals,
        conversations,
        activeConversationId,
      }).then((res) => {
        if (!res.ok) {
          setStorageError(res.error);
        }
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [
    isHydrated,
    isAuthenticated,
    hasCompletedOnboarding,
    user,
    transactions,
    budgets,
    goals,
    conversations,
    activeConversationId,
  ]);

  const summary = useMemo<FinancialSummary>(
    () => computeSummary(transactions, budgets, goals),
    [transactions, budgets, goals]
  );

  const liveGreetingMessage = useMemo(
    () => buildDynamicGreeting(user.name, summary),
    [user.name, summary]
  );

  const latestRef = useRef({ user, summary, goals, transactions, conversations });
  latestRef.current = { user, summary, goals, transactions, conversations };

  const dismissStorageError = () => setStorageError(null);

  const resetPrototypeData = async () => {
    const res = await clearAppState();
    if (!res.ok) {
      setStorageError(res.error);
      return;
    }
    setStorageError(null);
    setUser(INITIAL_USER_PROFILE);
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setGoals(INITIAL_SAVINGS_GOALS);
    setConversations(INITIAL_CONVERSATIONS);
    setActiveConversationId(INITIAL_CONVERSATIONS[0].id);
    setIsAuthenticated(false);
    setHasCompletedOnboarding(false);
  };

  const login = (email: string) => {
    setUser((prev) => ({ ...prev, email: email.trim() || prev.email }));
    setIsAuthenticated(true);
    setHasCompletedOnboarding(true);
  };

  const signup = (name: string, email: string) => {
    setUser((prev) => ({
      ...prev,
      name: name.trim() || prev.name,
      email: email.trim() || prev.email,
    }));
    setIsAuthenticated(true);
    setHasCompletedOnboarding(false);
  };

  // Preserve financial data on logout so signing back in restores everything.
  const logout = () => {
    setIsAuthenticated(false);
  };

  const completeOnboarding = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
    setHasCompletedOnboarding(true);
    setIsAuthenticated(true);
  };

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
  };

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    setTransactions((prev) => [{ ...tx, id: makeId('tx') }, ...prev]);
  };

  const updateTransaction = (id: string, updates: Partial<Omit<Transaction, 'id'>>) => {
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const upsertBudget = ({ category, limit }: { category: ExpenseCategory; limit: number }) => {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.category === category);
      if (exists) {
        return prev.map((b) => (b.category === category ? { ...b, limit } : b));
      }
      const meta = CATEGORY_META[category];
      return [
        ...prev,
        {
          id: makeId('b'),
          category,
          limit,
          color: meta.color,
          softColor: meta.softColor,
          icon: meta.icon,
        },
      ];
    });
  };

  const addSavingsContribution = (goalId: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, savedAmount: Math.min(g.targetAmount * 1.5, g.savedAmount + amount) }
          : g
      )
    );
  };

  const addGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    setGoals((prev) => [...prev, { ...goal, id: makeId('g') }]);
  };

  const updateGoal = (id: string, updates: Partial<Omit<SavingsGoal, 'id'>>) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const selectConversation = (id: string) => {
    setActiveConversationId(id);
  };

  const startNewConversation = () => {
    const newId = makeId('conv');
    const greeting = buildDynamicGreeting(user.name, summary);
    const newConv: ChatConversation = {
      id: newId,
      title: 'New Conversation',
      updatedAt: 'Just now',
      messages: [
        {
          id: makeId('m'),
          role: 'nemo',
          timestamp: nowTimeLabel(),
          ...greeting,
        },
      ],
    };
    setConversations((prev) => [newConv, ...prev]);
    setActiveConversationId(newId);
  };

  const deleteConversation = (id: string) => {
    const remaining = conversations.filter((c) => c.id !== id);
    if (remaining.length === 0) {
      const fallbackId = makeId('conv');
      const fallbackConv: ChatConversation = {
        id: fallbackId,
        title: 'New Conversation',
        updatedAt: 'Just now',
        messages: [
          {
            id: makeId('m'),
            role: 'nemo',
            timestamp: nowTimeLabel(),
            ...buildDynamicGreeting(user.name, summary),
          },
        ],
      };
      setConversations([fallbackConv]);
      setActiveConversationId(fallbackId);
      return;
    }
    setConversations(remaining);
    if (activeConversationId === id) {
      setActiveConversationId(remaining[0].id);
    }
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const convId = activeConversationId;
    const existingConv = conversations.find((c) => c.id === convId) ?? conversations[0];
    const priorHistory = existingConv ? existingConv.messages : [];
    const userMsg: ChatMessage = {
      id: makeId('m'),
      role: 'user',
      text: trimmed,
      timestamp: nowTimeLabel(),
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        const shouldRename = c.title === 'New Conversation';
        return {
          ...c,
          title: shouldRename ? trimmed.slice(0, 32) : c.title,
          updatedAt: 'Just now',
          messages: [...c.messages, userMsg],
        };
      })
    );

    const requestId = ++requestSeqRef.current;
    setIsNemoTyping(true);

    const snapshot = latestRef.current;
    void sendNemoChatRequest({
      message: trimmed,
      history: priorHistory,
      user: snapshot.user,
      summary: snapshot.summary,
      goals: snapshot.goals,
      transactions: snapshot.transactions,
    }).then((result) => {
      if (requestId !== requestSeqRef.current) {
        return;
      }
      const nemoMsg: ChatMessage = result.ok
        ? {
            id: makeId('m'),
            role: 'nemo',
            timestamp: nowTimeLabel(),
            text: result.data.text,
            nemoState: result.data.nemoState,
            sourceNote: result.data.sourceNote,
            proposedAction: result.data.proposedAction,
          }
        : {
            id: makeId('m'),
            role: 'nemo',
            timestamp: nowTimeLabel(),
            text: result.error,
            nemoState: 'concerned',
            sourceNote: 'Backend connection issue',
          };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? { ...c, updatedAt: 'Just now', messages: [...c.messages, nemoMsg] }
            : c
        )
      );
      setIsNemoTyping(false);
    });
  };

  const confirmBudgetAction = (messageId: string) => {
    const convId = activeConversationId;
    const conv = conversations.find((c) => c.id === convId);
    const targetMsg = conv?.messages.find((m) => m.id === messageId);
    const action = targetMsg?.proposedAction;
    if (!action || action.type !== 'update_budget' || action.status !== 'pending') {
      return;
    }
    if (executedActionIdsRef.current.has(action.actionId)) {
      return;
    }
    // Double-check category and amount before touching AppState
    if (
      !VALID_EXPENSE_CATEGORIES.has(action.category) ||
      !Number.isFinite(action.newLimit) ||
      action.newLimit < 1 ||
      action.newLimit > 10_000_000
    ) {
      return;
    }

    executedActionIdsRef.current.add(action.actionId);
    const previousLimit =
      summary.spendingByCategory.find((c) => c.category === action.category)?.limit ??
      action.currentLimit;

    // Update budget using existing AppStateContext action (persists via AsyncStorage)
    upsertBudget({ category: action.category, limit: action.newLimit });

    const confirmReply: ChatMessage = {
      id: makeId('m'),
      role: 'nemo',
      timestamp: nowTimeLabel(),
      text: `Done! Your ${action.category} budget has been updated from ${formatINR(
        previousLimit
      )} to ${formatINR(action.newLimit)}. Your Budgets tab and dashboard are updated and saved.`,
      nemoState: 'celebrating',
      sourceNote: 'Budget updated & saved locally',
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        return {
          ...c,
          updatedAt: 'Just now',
          messages: [
            ...c.messages.map((m) =>
              m.id === messageId && m.proposedAction
                ? {
                    ...m,
                    proposedAction: { ...m.proposedAction, status: 'confirmed' as const },
                  }
                : m
            ),
            confirmReply,
          ],
        };
      })
    );
  };

  const cancelBudgetAction = (messageId: string) => {
    const convId = activeConversationId;
    const conv = conversations.find((c) => c.id === convId);
    const targetMsg = conv?.messages.find((m) => m.id === messageId);
    const action = targetMsg?.proposedAction;
    if (!action || action.status !== 'pending') {
      return;
    }
    if (executedActionIdsRef.current.has(action.actionId)) {
      return;
    }
    executedActionIdsRef.current.add(action.actionId);

    const cancelReply: ChatMessage = {
      id: makeId('m'),
      role: 'nemo',
      timestamp: nowTimeLabel(),
      text: `No problem — I cancelled that change. Your ${action.category} budget remains ${formatINR(
        action.currentLimit
      )}.`,
      nemoState: 'happy',
      sourceNote: 'No changes made',
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c;
        return {
          ...c,
          updatedAt: 'Just now',
          messages: [
            ...c.messages.map((m) =>
              m.id === messageId && m.proposedAction
                ? {
                    ...m,
                    proposedAction: { ...m.proposedAction, status: 'cancelled' as const },
                  }
                : m
            ),
            cancelReply,
          ],
        };
      })
    );
  };

  const value: AppStateContextValue = {
    isHydrated,
    storageError,
    dismissStorageError,
    resetPrototypeData,
    isAuthenticated,
    hasCompletedOnboarding,
    user,
    login,
    signup,
    logout,
    completeOnboarding,
    updateUser,
    transactions,
    budgets,
    goals,
    summary,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    upsertBudget,
    addSavingsContribution,
    addGoal,
    updateGoal,
    deleteGoal,
    conversations,
    activeConversationId,
    selectConversation,
    startNewConversation,
    deleteConversation,
    sendMessage,
    confirmBudgetAction,
    cancelBudgetAction,
    isNemoTyping,
    liveGreetingMessage,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
