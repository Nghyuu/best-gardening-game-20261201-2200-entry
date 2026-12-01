// crops.js — every crop the garden can grow: its cost, schedule, payout and
// the art data render.js uses to draw it at each growth stage.
// Stages: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ripe. progress runs 0..1;
// stage thresholds are shared so the garden logic stays in garden.js.

export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ripe'];
export const STAGE_COUNT = 5;

// stageFor: progress fraction -> stage index (0..4)
export function stageFor(progress) {
  if (progress <= 0) return 0;
  if (progress < 0.25) return 1;
  if (progress < 0.55) return 2;
  if (progress < 0.85) return 3;
  return 4;
}

export const CROPS = [
  {
    id: 'radish',
    name: 'Radish',
    key: '1',
    cost: 3,
    value: 9,
    growDays: 2,
    waterNeed: 35, // moisture below this slows growth
    color: '#e33e5f', // root colour
    leaf: '#3f9e4d',
    fruit: '#ff5a76',
    desc: 'Fast & cheap. Ready in 2 days.',
  },
  {
    id: 'carrot',
    name: 'Carrot',
    key: '2',
    cost: 5,
    value: 15,
    growDays: 3,
    waterNeed: 40,
    color: '#ff8c2e',
    leaf: '#2f8f3a',
    fruit: '#ff9d45',
    desc: 'Steady earner. Ready in 3 days.',
  },
  {
    id: 'tomato',
    name: 'Tomato',
    key: '3',
    cost: 9,
    value: 28,
    growDays: 4,
    waterNeed: 50,
    color: '#d92626',
    leaf: '#2e7d32',
    fruit: '#e53935',
    desc: 'Juicy and thirsty. Ready in 4 days.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    key: '4',
    cost: 11,
    value: 34,
    growDays: 5,
    waterNeed: 45,
    color: '#f7c948',
    leaf: '#3d8b40',
    fruit: '#ffcf3d',
    desc: 'Tall & golden. Ready in 5 days.',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin',
    key: '5',
    cost: 14,
    value: 52,
    growDays: 6,
    waterNeed: 55,
    color: '#ff7b1c',
    leaf: '#2c7a2e',
    fruit: '#ff8a2a',
    desc: 'Slowest, richest. Ready in 6 days.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function cropByKey(key) {
  return CROPS.find((c) => c.key === key) || null;
}

// SEASONS: 7 days each, 28 days a year. Growth multiplier + palette per season.
export const SEASONS = [
  { name: 'Spring', days: 7, growth: 1.1, sky: '#aee3f5', grass: '#79c95a', accent: '#ff8fb3' },
  { name: 'Summer', days: 7, growth: 1.25, sky: '#8fd4ff', grass: '#5fb84a', accent: '#ffd23d' },
  { name: 'Autumn', days: 7, growth: 0.9, sky: '#f5c98a', grass: '#a8a04a', accent: '#ff7b1c' },
  { name: 'Winter', days: 7, growth: 0.55, sky: '#dfe9f2', grass: '#8fae7a', accent: '#7fb8ff' },
];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;

export function seasonForDay(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { season: SEASONS[idx], index: idx, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}
