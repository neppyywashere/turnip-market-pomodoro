/**
 * LocalStorage persistence layer for Turnip Market.
 * Saves and loads user progress (gold, harvests, settings).
 */

const STORAGE_KEY = 'turnip-market-state';

export interface DailyHarvestEntry {
  date: string; // ISO date string (YYYY-MM-DD)
  count: number;
  goldEarned: number;
}

export interface PersistedState {
  totalGold: number;
  totalHarvests: number;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  dailyHarvest: DailyHarvestEntry[];
  soundEnabled: boolean;
  bgmEnabled: boolean;
  seasonOverride: string | null;
}

export const DEFAULT_STATE: PersistedState = {
  totalGold: 0,
  totalHarvests: 0,
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  dailyHarvest: [],
  soundEnabled: true,
  bgmEnabled: false,
  seasonOverride: null,
};

/** Load persisted state from localStorage, falling back to defaults. */
export function loadState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STATE;
  }
}

/** Save state to localStorage. */
export function saveState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable — silently fail
  }
}

/** Get today's date as ISO string (YYYY-MM-DD). */
export function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

/** Get or create today's harvest entry. */
export function getTodayHarvest(state: PersistedState): DailyHarvestEntry {
  const today = getTodayKey();
  const existing = state.dailyHarvest.find((h) => h.date === today);
  return existing || { date: today, count: 0, goldEarned: 0 };
}

/** Record a harvest for today. */
export function recordHarvest(
  state: PersistedState,
  goldEarned: number
): PersistedState {
  const today = getTodayKey();
  const existingIndex = state.dailyHarvest.findIndex((h) => h.date === today);
  const dailyHarvest = [...state.dailyHarvest];

  if (existingIndex >= 0) {
    dailyHarvest[existingIndex] = {
      ...dailyHarvest[existingIndex],
      count: dailyHarvest[existingIndex].count + 1,
      goldEarned: dailyHarvest[existingIndex].goldEarned + goldEarned,
    };
  } else {
    dailyHarvest.push({ date: today, count: 1, goldEarned });
  }

  // Keep only last 30 days
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);
  const filteredHarvest = dailyHarvest.filter(
    (h) => new Date(h.date) >= cutoff
  );

  return {
    ...state,
    totalGold: state.totalGold + goldEarned,
    totalHarvests: state.totalHarvests + 1,
    dailyHarvest: filteredHarvest,
  };
}
