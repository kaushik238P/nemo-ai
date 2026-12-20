import { Platform } from 'react-native';
import type {
  BudgetActionProposal,
  ChatMessage,
  ExpenseCategory,
  SavingsGoal,
  Transaction,
  UserProfile,
} from '@/features/finance/types';
import type { FinancialSummary } from '@/features/finance/AppStateContext';

const ALLOWED_EXPENSE_CATEGORIES: ReadonlySet<ExpenseCategory> = new Set([
  'Housing',
  'Food & Dining',
  'Transport',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Subscriptions',
]);

const MIN_BUDGET_LIMIT = 1;
const MAX_BUDGET_LIMIT = 10_000_000;
// Render Free tier cold starts can take ~30–60s after idle spin-down.
const REQUEST_TIMEOUT_MS = 65_000;

/**
 * Only the public server URL may appear in Expo config/env.
 * GEMINI_API_KEY lives exclusively in backend/.env.
 */
export function getNemoApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }
  return 'http://localhost:8000';
}

interface RawProposedAction {
  type?: unknown;
  category?: unknown;
  current_limit?: unknown;
  new_limit?: unknown;
  reason?: unknown;
}

interface RawChatResponse {
  reply?: unknown;
  nemo_state?: unknown;
  source_note?: unknown;
  proposed_action?: RawProposedAction | null;
}

export interface NemoChatApiReply {
  text: string;
  nemoState: NonNullable<ChatMessage['nemoState']>;
  sourceNote: string;
  proposedAction?: BudgetActionProposal;
}

export type NemoApiResult =
  | { ok: true; data: NemoChatApiReply }
  | { ok: false; error: string; status?: number };

const VALID_STATES = new Set<NonNullable<ChatMessage['nemoState']>>([
  'idle',
  'thinking',
  'speaking',
  'happy',
  'concerned',
  'celebrating',
]);

/**
 * Strict frontend validation of any structured budget action proposed by Gemini.
 * Never trusts unvalidated LLM output before displaying confirmation controls.
 */
export function validateBudgetAction(
  raw: RawProposedAction | null | undefined,
  summary: FinancialSummary
): BudgetActionProposal | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  if (raw.type !== 'update_budget') return undefined;
  if (typeof raw.category !== 'string') return undefined;

  const trimmedCat = raw.category.trim() as ExpenseCategory;
  if (!ALLOWED_EXPENSE_CATEGORIES.has(trimmedCat)) return undefined;

  const numericLimit = Number(raw.new_limit);
  if (!Number.isFinite(numericLimit)) return undefined;
  const roundedLimit = Math.round(numericLimit);
  if (roundedLimit < MIN_BUDGET_LIMIT || roundedLimit > MAX_BUDGET_LIMIT) return undefined;

  // Authoritative current limit comes directly from AppStateContext
  const existing = summary.spendingByCategory.find((c) => c.category === trimmedCat);
  const currentLimit = existing ? existing.limit : 0;

  return {
    actionId: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: 'update_budget',
    category: trimmedCat,
    currentLimit,
    newLimit: roundedLimit,
    reason: typeof raw.reason === 'string' ? raw.reason.trim().slice(0, 200) : undefined,
    status: 'pending',
  };
}

export interface SendNemoChatParams {
  message: string;
  history: ChatMessage[];
  user: UserProfile;
  summary: FinancialSummary;
  goals: SavingsGoal[];
  transactions: Transaction[];
}

export async function sendNemoChatRequest(
  params: SendNemoChatParams
): Promise<NemoApiResult> {
  const { message, history, user, summary, goals, transactions } = params;
  const url = `${getNemoApiBaseUrl()}/api/chat`;

  const payload = {
    message,
    history: history
      .filter((m) => m.text.trim().length > 0)
      .slice(-12)
      .map((m) => ({
        role: m.role,
        text: m.text.slice(0, 1500),
      })),
    financial_context: {
      user_name: user.name,
      currency: 'INR',
      summary: {
        monthly_income: summary.totalIncome,
        total_expenses: summary.totalExpenses,
        available_balance: summary.availableBalance,
        savings_allocated: summary.monthlySavingsAllocated,
        unallocated_amount: summary.unallocatedAmount,
        overall_budget_limit: summary.overallBudgetLimit,
        budget_remaining: summary.budgetRemaining,
        savings_rate_percent: Number(summary.savingsRate.toFixed(1)),
        health_score: summary.healthScore,
      },
      budgets: summary.spendingByCategory.map((c) => ({
        category: c.category,
        limit: c.limit,
        spent: c.spent,
        remaining: c.limit - c.spent,
      })),
      goals: goals.map((g) => ({
        title: g.title,
        target_amount: g.targetAmount,
        saved_amount: g.savedAmount,
        monthly_contribution: g.monthlyContribution,
        target_date: g.targetDate,
      })),
      recent_transactions: transactions.slice(0, 25).map((t) => ({
        title: t.title,
        merchant: t.merchant,
        amount: t.amount,
        type: t.type,
        category: t.category,
        date: t.date,
        source: t.source,
      })),
    },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!res.ok) {
      let detail = `Server returned status ${res.status}.`;
      try {
        const errJson = (await res.json()) as { detail?: unknown };
        if (typeof errJson.detail === 'string' && errJson.detail.trim()) {
          detail = errJson.detail.trim();
        }
      } catch {
        // Ignore JSON parse failure on non-JSON error body
      }
      if (res.status === 502 || res.status === 503 || res.status === 504) {
        return {
          ok: false,
          error:
            detail ||
            'Nemo AI server is waking up or temporarily unavailable. Please try again in a moment.',
          status: res.status,
        };
      }
      return { ok: false, error: detail, status: res.status };
    }

    const data = (await res.json()) as RawChatResponse;
    if (typeof data.reply !== 'string' || !data.reply.trim()) {
      return { ok: false, error: 'Received an empty reply from Nemo AI backend.' };
    }

    const rawState =
      typeof data.nemo_state === 'string'
        ? (data.nemo_state.trim().toLowerCase() as NonNullable<ChatMessage['nemoState']>)
        : 'speaking';

    return {
      ok: true,
      data: {
        text: data.reply.trim(),
        nemoState: VALID_STATES.has(rawState) ? rawState : 'speaking',
        sourceNote:
          typeof data.source_note === 'string' && data.source_note.trim()
            ? data.source_note.trim()
            : 'Powered by Gemini AI',
        proposedAction: validateBudgetAction(data.proposed_action, summary),
      },
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return {
        ok: false,
        error:
          'Nemo AI took longer than expected to respond (the server may still be waking up). Please try again in a few seconds.',
      };
    }
    const baseUrl = getNemoApiBaseUrl();
    const isLocal = baseUrl.includes('localhost') || baseUrl.includes('10.0.2.2');
    return {
      ok: false,
      error: isLocal
        ? `Couldn't reach the local Nemo AI backend at ${baseUrl}. Make sure FastAPI is running.`
        : `Couldn't reach Nemo AI right now (${baseUrl}). Check your internet connection or try again in a moment.`,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
