// Wild Meadow — tuning, flowers, seasons and screen layout.
// One job: every number the rest of the game reads, in one place.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const FLOWERS = [
  {
    id: 'cornflower',
    name: 'Cornflower',
    days: 2,
    petal: '#5b8def',
    centre: '#2c4f9e',
    stem: '#3e7d32',
    season: 0, // Spring
    blurb: 'Quick and cheerful',
  },
  {
    id: 'poppy',
    name: 'Poppy',
    days: 3,
    petal: '#e0392b',
    centre: '#2b1a12',
    stem: '#4a7c2f',
    season: 1, // Summer
    blurb: 'Bright summer red',
  },
  {
    id: 'foxglove',
    name: 'Foxglove',
    days: 5,
    petal: '#9b59d0',
    centre: '#5e2f86',
    stem: '#3f7031',
    season: 2, // Autumn
    blurb: 'Tall purple bells',
  },
  {
    id: 'lupine',
    name: 'Lupine',
    days: 7,
    petal: '#f0b429',
    centre: '#a86f00',
    stem: '#3d6b2e',
    season: 3, // Winter
    blurb: 'Hardy golden spike',
  },
];

export const SEASONS = [
  { name: 'Spring', sky: ['#bfe8ff', '#e8f7d9'], fav: 0, tint: '#7fbf5a' },
  { name: 'Summer', sky: ['#a8dcff', '#fdf3c0'], fav: 1, tint: '#e8b93c' },
  { name: 'Autumn', sky: ['#ffd9a8', '#f7e3c8'], fav: 2, tint: '#d07f2e' },
  { name: 'Winter', sky: ['#cfe4f7', '#eef4fb'], fav: 3, tint: '#7fa8c9' },
];

export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON;
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

export const TUNING = {
  startSeeds: { cornflower: 8, poppy: 6, foxglove: 5, lupine: 4 },
  waterGain: 0.75, // moisture added by one watering
  rainGain: 0.55, // moisture added by a rainy day
  moistureDecay: 0.35, // moisture lost each night
  dryGrowth: 0.45, // growth multiplier when a plot is dry
  seasonGrowth: 1.5, // growth multiplier in the flower's own season
  offSeasonGrowth: 0.8, // growth multiplier outside its season
  pollinatorGrowth: 1.3, // growth multiplier beside a bloom
  weedGrowth: 0.5, // growth multiplier while a weed shares the plot
  weedSpawnChance: 0.16, // per empty plot, per night
  weedSpreadChance: 0.35, // per weedy plot, per night, to one neighbour
  rainChance: 0.30, // chance tomorrow is rainy
  harvestSeedReturn: 1, // seeds of the same flower a harvest returns
  richnessGain: 0.08, // soil richness gained when a bloom is harvested
  weedHealthPenalty: 22, // health points lost per weedy plot
};

// Screen layout (canvas pixels, 1280 x 720).
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  calendar: { x: 16, y: 10, w: 560, h: 44 },
  healthBar: { x: 600, y: 14, w: 240, h: 36 },
  dayLabel: { x: 860, y: 8, w: 404, h: 48 },
  seedPanel: { x: 16, y: 76, w: 190, h: 300 },
  harvestPanel: { x: 1074, y: 76, w: 190, h: 300 },
  meadow: { x: 222, y: 76, w: 836, h: 480 },
  plotGap: 18,
  toolBar: { x: 222, y: 572, w: 836, h: 72 },
  endDay: { x: 1074, y: 572, w: 190, h: 72 },
  hintBar: { x: 16, y: 656, w: 1248, h: 48 },
};

export function plotRect(col, row) {
  const m = LAYOUT.meadow;
  const pw = (m.w - LAYOUT.plotGap * (PLOT_COLS - 1)) / PLOT_COLS;
  const ph = (m.h - LAYOUT.plotGap * (PLOT_ROWS - 1)) / PLOT_ROWS;
  return {
    x: m.x + col * (pw + LAYOUT.plotGap),
    y: m.y + row * (ph + LAYOUT.plotGap),
    w: pw,
    h: ph,
  };
}

export function plotIndex(col, row) {
  return row * PLOT_COLS + col;
}

export function seasonOfDay(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
