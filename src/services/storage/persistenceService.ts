import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  BudgetCategory,
  ChatConversation,
  SavingsGoal,
  Transaction,
  UserProfile,
} from '@/features/finance/types';

/**
 * Versioned local storage schema for Nemo AI prototype data.
 * All AsyncStorage interaction is centralized here rather than in UI screens.
 */
const STORAGE_KEY = '@nemo_ai/app_state';
const STORAGE_VERSION = 1;

export interface PersistedAppData {
  version: number;
  updatedAt: string;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: UserProfile;
  transactions: Transaction[];
  budgets: BudgetCategory[];
  goals: SavingsGoal[];
  conversations: ChatConversation[];
  activeConversationId: string;
}

export type PersistenceResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function isValidPersistedPayload(value: unknown): value is PersistedAppData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<PersistedAppData>;
  return (
    candidate.version === STORAGE_VERSION &&
    typeof candidate.isAuthenticated === 'boolean' &&
    typeof candidate.hasCompletedOnboarding === 'boolean' &&
    candidate.user !== null &&
    typeof candidate.user === 'object' &&
    Array.isArray(candidate.transactions) &&
    Array.isArray(candidate.budgets) &&
    Array.isArray(candidate.goals) &&
    Array.isArray(candidate.conversations) &&
    typeof candidate.activeConversationId === 'string'
  );
}

/**
 * Load persisted Nemo AI state from AsyncStorage.
 * Returns `data: null` if no saved state exists yet.
 */
export async function loadAppState(): Promise<PersistenceResult<PersistedAppData | null>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ok: true, data: null };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidPersistedPayload(parsed)) {
      return {
        ok: false,
        error: 'Saved local data had an unexpected format. Starting with default sample data.',
      };
    }

    return { ok: true, data: parsed };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to read local storage.';
    return { ok: false, error: message };
  }
}

/**
 * Persist the full application state snapshot to AsyncStorage.
 */
export async function saveAppState(
  payload: Omit<PersistedAppData, 'version' | 'updatedAt'>
): Promise<PersistenceResult<void>> {
  try {
    const record: PersistedAppData = {
      ...payload,
      version: STORAGE_VERSION,
      updatedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to save data locally.';
    return { ok: false, error: message };
  }
}

/**
 * Remove all persisted Nemo AI data (used by Reset Prototype Data).
 */
export async function clearAppState(): Promise<PersistenceResult<void>> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return { ok: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to clear local storage.';
    return { ok: false, error: message };
  }
}
