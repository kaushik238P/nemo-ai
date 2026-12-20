import { Ionicons } from '@expo/vector-icons';
import { DataSourceTag } from '@/types';

export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'Housing'
  | 'Food & Dining'
  | 'Transport'
  | 'Utilities'
  | 'Shopping'
  | 'Health'
  | 'Entertainment'
  | 'Subscriptions';

export type IncomeCategory = 'Salary' | 'Freelance' | 'Dividends' | 'Bonus' | 'Other';

export type TransactionCategory = ExpenseCategory | IncomeCategory;

export interface Transaction {
  id: string;
  title: string;
  merchant: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string; // ISO YYYY-MM-DD
  note?: string;
  source: DataSourceTag;
}

export interface BudgetCategory {
  id: string;
  category: ExpenseCategory;
  limit: number;
  color: string;
  softColor: string;
  icon: keyof typeof Ionicons.glyphMap;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
  color: string;
  softColor: string;
  icon: keyof typeof Ionicons.glyphMap;
  monthlyContribution: number;
}

export type ActionStatus = 'pending' | 'confirmed' | 'cancelled';

export interface BudgetActionProposal {
  actionId: string;
  type: 'update_budget';
  category: ExpenseCategory;
  currentLimit: number;
  newLimit: number;
  reason?: string;
  status: ActionStatus;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'nemo';
  text: string;
  timestamp: string;
  nemoState?: 'idle' | 'thinking' | 'speaking' | 'happy' | 'concerned' | 'celebrating';
  sourceNote?: string;
  proposedAction?: BudgetActionProposal;
}

export interface ChatConversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface UserProfile {
  name: string;
  email: string;
  ageRange: string;
  employmentStatus: string;
  monthlyIncome: number;
  incomeSource: string;
  monthlyExpensesEstimate: number;
  currentSavings: number;
  existingDebts: number;
  goals: string[];
  challenges: string[];
  onboardingMode: 'manual' | 'voice';
  notificationsEnabled: boolean;
  budgetAlertsEnabled: boolean;
  weeklySummaryEnabled: boolean;
  biometricLockEnabled: boolean;
  hideBalances: boolean;
}

export interface MonthlyTrendPoint {
  month: string;
  income: number;
  expenses: number;
  savings: number;
  tag: DataSourceTag;
}
