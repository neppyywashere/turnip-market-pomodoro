export interface FarmBackground {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  description: string;
  accentColor: string;
}

export interface FarmDecoration {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  description: string;
  accentColor: string;
}

export const FARM_BACKGROUNDS: FarmBackground[] = [
  {
    id: 'default',
    name: 'Green Field',
    emoji: '🌿',
    cost: 0,
    description: 'The classic turnip farm',
    accentColor: '#4CAF50',
  },
  {
    id: 'beach',
    name: 'Beach Farm',
    emoji: '🏖️',
    cost: 300,
    description: 'Farm by the sandy shore',
    accentColor: '#FFB830',
  },
  {
    id: 'mountain',
    name: 'Mountain Farm',
    emoji: '🏔️',
    cost: 600,
    description: 'Crisp highland air',
    accentColor: '#78909C',
  },
  {
    id: 'space',
    name: 'Space Farm',
    emoji: '🌌',
    cost: 1500,
    description: 'Zero-gravity turnips!',
    accentColor: '#9C27B0',
  },
];

export const FARM_DECORATIONS: FarmDecoration[] = [
  {
    id: 'flowers',
    name: 'Flower Bed',
    emoji: '🌸',
    cost: 100,
    description: 'Pretty flowers around the plot',
    accentColor: '#E91E63',
  },
  {
    id: 'scarecrow',
    name: 'Scarecrow',
    emoji: '🪆',
    cost: 200,
    description: 'Keeps the crows at bay',
    accentColor: '#FF9800',
  },
  {
    id: 'pond',
    name: 'Pond',
    emoji: '💧',
    cost: 300,
    description: 'A refreshing water source',
    accentColor: '#2196F3',
  },
];
