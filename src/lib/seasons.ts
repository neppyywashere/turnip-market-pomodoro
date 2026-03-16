/**
 * Season system based on real-world months.
 * Provides themed colors and aesthetics per season.
 */

export type Season = 'spring' | 'summer' | 'fall' | 'winter';

export interface SeasonTheme {
  name: Season;
  label: string;
  emoji: string;
  bgGradient: string;
  accentColor: string;
  textColor: string;
  panelBg: string;
  panelBorder: string;
  groundColor: string;
  skyColors: [string, string];
}

const SEASON_THEMES: Record<Season, SeasonTheme> = {
  spring: {
    name: 'spring',
    label: 'Spring',
    emoji: '🌸',
    bgGradient: 'linear-gradient(180deg, #87CEEB 0%, #98FB98 60%, #8FBC8F 100%)',
    accentColor: '#FF69B4',
    textColor: '#2D5016',
    panelBg: 'rgba(255, 255, 240, 0.92)',
    panelBorder: '#8FBC8F',
    groundColor: '#7CB342',
    skyColors: ['#87CEEB', '#B0E0E6'],
  },
  summer: {
    name: 'summer',
    label: 'Summer',
    emoji: '☀️',
    bgGradient: 'linear-gradient(180deg, #4FC3F7 0%, #81C784 60%, #66BB6A 100%)',
    accentColor: '#FFD700',
    textColor: '#1B5E20',
    panelBg: 'rgba(255, 255, 224, 0.92)',
    panelBorder: '#FFD700',
    groundColor: '#558B2F',
    skyColors: ['#4FC3F7', '#29B6F6'],
  },
  fall: {
    name: 'fall',
    label: 'Fall',
    emoji: '🍂',
    bgGradient: 'linear-gradient(180deg, #FFB74D 0%, #A1887F 60%, #8D6E63 100%)',
    accentColor: '#FF7043',
    textColor: '#3E2723',
    panelBg: 'rgba(255, 243, 224, 0.92)',
    panelBorder: '#D7CCC8',
    groundColor: '#8D6E63',
    skyColors: ['#FFB74D', '#FF8A65'],
  },
  winter: {
    name: 'winter',
    label: 'Winter',
    emoji: '❄️',
    bgGradient: 'linear-gradient(180deg, #90CAF9 0%, #E3F2FD 60%, #F5F5F5 100%)',
    accentColor: '#42A5F5',
    textColor: '#1A237E',
    panelBg: 'rgba(227, 242, 253, 0.92)',
    panelBorder: '#90CAF9',
    groundColor: '#E0E0E0',
    skyColors: ['#90CAF9', '#BBDEFB'],
  },
};

/** Get the current season based on the real-world month. */
export function getCurrentSeason(): Season {
  const month = new Date().getMonth(); // 0-indexed
  if (month >= 2 && month <= 4) return 'spring'; // Mar–May
  if (month >= 5 && month <= 7) return 'summer'; // Jun–Aug
  if (month >= 8 && month <= 10) return 'fall';   // Sep–Nov
  return 'winter'; // Dec–Feb
}

/** Get the theme configuration for a season. */
export function getSeasonTheme(season: Season): SeasonTheme {
  return SEASON_THEMES[season];
}

/** Get all available seasons. */
export function getAllSeasons(): Season[] {
  return ['spring', 'summer', 'fall', 'winter'];
}
