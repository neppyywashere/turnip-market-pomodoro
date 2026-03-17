import type { PersistedState } from './storage';

export type AchievementTier = 'bronze' | 'silver' | 'gold';

export interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  tier: AchievementTier;
  check: (p: PersistedState) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_harvest',
    title: 'First Harvest',
    desc: 'Complete your very first harvest',
    icon: '🌱',
    tier: 'bronze',
    check: (p) => p.totalHarvests >= 1,
  },
  {
    id: 'busy_farmer',
    title: 'Busy Farmer',
    desc: 'Complete 10 total harvests',
    icon: '🌾',
    tier: 'bronze',
    check: (p) => p.totalHarvests >= 10,
  },
  {
    id: 'veteran',
    title: 'Veteran Farmer',
    desc: 'Complete 50 total harvests',
    icon: '🏆',
    tier: 'silver',
    check: (p) => p.totalHarvests >= 50,
  },
  {
    id: 'century',
    title: 'Century Club',
    desc: '100 total harvests',
    icon: '💫',
    tier: 'gold',
    check: (p) => p.totalHarvests >= 100,
  },
  {
    id: 'on_a_roll',
    title: 'On a Roll',
    desc: 'Maintain a 3-day streak',
    icon: '🔥',
    tier: 'bronze',
    check: (p) => p.bestStreak >= 3,
  },
  {
    id: 'week_warrior',
    title: 'Week Warrior',
    desc: 'Maintain a 7-day streak',
    icon: '⚡',
    tier: 'silver',
    check: (p) => p.bestStreak >= 7,
  },
  {
    id: 'gold_hoarder',
    title: 'Gold Hoarder',
    desc: 'Earn 1,000 total gold',
    icon: '💰',
    tier: 'bronze',
    check: (p) => p.totalGold >= 1000,
  },
  {
    id: 'merchant',
    title: 'Merchant',
    desc: 'Earn 5,000 total gold',
    icon: '💎',
    tier: 'silver',
    check: (p) => p.totalGold >= 5000,
  },
  {
    id: 'merchant_king',
    title: 'Merchant King',
    desc: 'Earn 10,000 total gold',
    icon: '👑',
    tier: 'gold',
    check: (p) => p.totalGold >= 10000,
  },
  {
    id: 'long_haul',
    title: 'Long Haul',
    desc: 'Complete a full 4-session cycle',
    icon: '🌙',
    tier: 'bronze',
    check: (p) => p.completedSessions >= 4,
  },
  {
    id: 'perfectionist',
    title: 'Perfectionist',
    desc: 'Complete a session without ever pausing',
    icon: '⭐',
    tier: 'bronze',
    check: (p) => (p.perfectHarvests ?? 0) >= 1,
  },
  {
    id: 'productive_day',
    title: 'Productive Day',
    desc: 'Complete 5 harvests in a single day',
    icon: '📅',
    tier: 'silver',
    check: (p) => p.dailyHarvest.some((d) => d.count >= 5),
  },
  {
    id: 'night_owl',
    title: 'Night Owl',
    desc: 'Complete a harvest between midnight and 5 AM',
    icon: '🦉',
    tier: 'silver',
    check: (p) => (p.nightOwlHarvests ?? 0) >= 1,
  },
  {
    id: 'early_bird',
    title: 'Early Bird',
    desc: 'Complete a harvest between 5 AM and 7 AM',
    icon: '🐦',
    tier: 'silver',
    check: (p) => (p.earlyBirdHarvests ?? 0) >= 1,
  },
];

/** Returns IDs of achievements newly unlocked based on new state. */
export function checkNewAchievements(
  currentUnlocked: string[],
  newPersisted: PersistedState
): string[] {
  return ACHIEVEMENTS
    .filter((a) => !currentUnlocked.includes(a.id) && a.check(newPersisted))
    .map((a) => a.id);
}

export function getAchievement(id: string): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

export const TIER_COLORS: Record<AchievementTier, { bg: string; border: string; text: string; badge: string }> = {
  bronze: {
    bg: 'bg-amber-900/30',
    border: 'border-amber-700/60',
    text: 'text-amber-300',
    badge: 'bg-amber-700/50 text-amber-300',
  },
  silver: {
    bg: 'bg-slate-800/50',
    border: 'border-slate-500/60',
    text: 'text-slate-300',
    badge: 'bg-slate-600/50 text-slate-300',
  },
  gold: {
    bg: 'bg-yellow-900/30',
    border: 'border-yellow-500/60',
    text: 'text-yellow-300',
    badge: 'bg-yellow-700/50 text-yellow-300',
  },
};
