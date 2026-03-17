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
  completedSessions: number;
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string; // ISO date "YYYY-MM-DD"
  unlockedAchievements: string[]; // achievement IDs
  perfectHarvests: number; // sessions completed without pausing
  nightOwlHarvests: number; // harvests between midnight–5am
  earlyBirdHarvests: number; // harvests between 5am–7am
  farmBackground: string; // active background ID
  ownedBackgrounds: string[]; // purchased background IDs
  ownedDecorations: string[]; // purchased decoration IDs
  activeDecorations: string[]; // currently visible decoration IDs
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
  completedSessions: 0,
  currentStreak: 0,
  bestStreak: 0,
  lastActiveDate: '',
  unlockedAchievements: [],
  perfectHarvests: 0,
  farmBackground: 'default',
  ownedBackgrounds: ['default'],
  ownedDecorations: [],
  activeDecorations: [],
  nightOwlHarvests: 0,
  earlyBirdHarvests: 0,
};

/** Load persisted state from localStorage, falling back to defaults. */
export function loadState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    const merged = { ...DEFAULT_STATE, ...parsed };
    // Sanitize numeric fields that could be NaN/null from old or corrupted state
    if (!Number.isFinite(merged.totalGold)) merged.totalGold = 0;
    if (!Number.isFinite(merged.currentStreak)) merged.currentStreak = 0;
    if (!Number.isFinite(merged.completedSessions)) merged.completedSessions = 0;
    return merged;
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

/** Download current state as a JSON backup file. */
export function exportState(): void {
  if (typeof window === 'undefined') return;
  const state = loadState();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `turnip-market-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/** Parse and validate a JSON string into PersistedState. Returns null if invalid. */
export function importStateFromJson(json: string): PersistedState | null {
  try {
    const parsed = JSON.parse(json);
    if (typeof parsed !== 'object' || parsed === null) return null;
    const merged = { ...DEFAULT_STATE, ...parsed };
    if (!Number.isFinite(merged.totalGold)) merged.totalGold = 0;
    if (!Number.isFinite(merged.currentStreak)) merged.currentStreak = 0;
    if (!Number.isFinite(merged.completedSessions)) merged.completedSessions = 0;
    if (!Array.isArray(merged.dailyHarvest)) merged.dailyHarvest = [];
    if (!Array.isArray(merged.unlockedAchievements)) merged.unlockedAchievements = [];
    if (!Array.isArray(merged.ownedBackgrounds)) merged.ownedBackgrounds = ['default'];
    if (!Array.isArray(merged.ownedDecorations)) merged.ownedDecorations = [];
    if (!Array.isArray(merged.activeDecorations)) merged.activeDecorations = [];
    return merged;
  } catch {
    return null;
  }
}

/** Get or create today's harvest entry. */
export function getTodayHarvest(state: PersistedState): DailyHarvestEntry {
  const today = getTodayKey();
  const existing = state.dailyHarvest.find((h) => h.date === today);
  return existing || { date: today, count: 0, goldEarned: 0 };
}

/** Record a harvest for today. Updates streak on first harvest of each day. */
export function recordHarvest(
  state: PersistedState,
  goldEarned: number,
  wasNoPause?: boolean,
  harvestHour?: number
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

  // Streak: only update on first harvest of the day
  let newStreak = state.currentStreak;
  let newLastActiveDate = state.lastActiveDate;
  if (state.lastActiveDate !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = yesterday.toISOString().split('T')[0];
    const safeStreak = Number.isFinite(state.currentStreak) ? state.currentStreak : 0;
    newStreak = state.lastActiveDate === yesterdayKey ? safeStreak + 1 : 1;
    newLastActiveDate = today;
  }

  const newBestStreak = Math.max(state.bestStreak ?? 0, newStreak);

  return {
    ...state,
    totalGold: state.totalGold + goldEarned,
    totalHarvests: state.totalHarvests + 1,
    dailyHarvest: filteredHarvest,
    currentStreak: newStreak,
    bestStreak: newBestStreak,
    lastActiveDate: newLastActiveDate,
    perfectHarvests: (state.perfectHarvests ?? 0) + (wasNoPause ? 1 : 0),
    nightOwlHarvests: (state.nightOwlHarvests ?? 0) + (harvestHour !== undefined && harvestHour < 5 ? 1 : 0),
    earlyBirdHarvests: (state.earlyBirdHarvests ?? 0) + (harvestHour !== undefined && harvestHour >= 5 && harvestHour < 7 ? 1 : 0),
  };
}
