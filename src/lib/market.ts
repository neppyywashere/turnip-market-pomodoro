/**
 * Dynamic market price system for turnips.
 * Generates a daily price seeded by the current date for consistency.
 */

/** Price range constants. */
const MIN_PRICE = 50;
const MAX_PRICE = 200;
const BASE_PRICE = 100;

/** Simple deterministic hash from a string (date key). */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/** Seeded pseudo-random number generator using a date string. */
function seededRandom(seed: string): number {
  const h = hashString(seed);
  // Use the hash to generate a 0–1 float
  const x = Math.sin(h) * 10000;
  return x - Math.floor(x);
}

export interface MarketPrice {
  price: number;
  trend: 'high' | 'normal' | 'low';
  label: string;
}

/**
 * Gets today's market price for turnips.
 * Price is deterministic per date so it stays the same all day.
 */
export function getDailyMarketPrice(dateKey?: string): MarketPrice {
  const key = dateKey || new Date().toISOString().split('T')[0];
  const rand = seededRandom(key);
  const price = Math.round(MIN_PRICE + rand * (MAX_PRICE - MIN_PRICE));

  let trend: MarketPrice['trend'];
  let label: string;

  if (price >= 150) {
    trend = 'high';
    label = 'Prices are HOT!';
  } else if (price <= 80) {
    trend = 'low';
    label = 'Prices are down...';
  } else {
    trend = 'normal';
    label = 'Normal market day';
  }

  return { price, trend, label };
}

export interface GoldBreakdown {
  base: number;
  noPauseBonus: boolean;
  streakDays: number;
  seasonBonus: boolean;
  total: number;
}

/**
 * Calculate gold earned from a single turnip harvest, with optional modifiers.
 * - No-pause bonus: +20% if focus completed without pausing
 * - Daily streak: +10% per consecutive day, capped at +50%
 * - Summer bonus: +15% during summer season
 */
export function calculateGoldEarned(
  marketPrice: number,
  modifiers?: { noPause: boolean; streak: number; season: string }
): GoldBreakdown {
  if (!modifiers) {
    return { base: marketPrice, noPauseBonus: false, streakDays: 0, seasonBonus: false, total: marketPrice };
  }
  const safeStreak = Number.isFinite(modifiers.streak) ? modifiers.streak : 0;
  const noPauseMultiplier  = modifiers.noPause ? 0.2 : 0;
  const streakMultiplier   = Math.min(safeStreak * 0.1, 0.5);
  const seasonMultiplier   = modifiers.season === 'summer' ? 0.15 : 0;
  const total = Math.round(marketPrice * (1 + noPauseMultiplier + streakMultiplier + seasonMultiplier));
  return {
    base: marketPrice,
    noPauseBonus: modifiers.noPause,
    streakDays: modifiers.streak,
    seasonBonus: modifiers.season === 'summer',
    total,
  };
}

/**
 * Get a forecast for the next few days (for the stats panel).
 */
export function getWeekForecast(): MarketPrice[] {
  const forecast: MarketPrice[] = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const key = date.toISOString().split('T')[0];
    forecast.push(getDailyMarketPrice(key));
  }

  return forecast;
}
