// crops.js — crop definitions and growth rules for Verdant Spire.
// Every crop is an original design for this tower greenhouse game.

export const STAGE_NAMES = ["Seed", "Sprout", "Leafy", "Flowering", "Ripe"];

// Growth points needed to reach ripe (100). Days to ripen assume watered daily.
export const CROPS = {
  beans: {
    key: "beans", name: "Runner Beans", kind: "vine",
    seedPrice: 4, sellPrice: 9, daysToRipe: 4,
    seasons: ["spring", "summer"], color: "#3fae4a", fruitColor: "#7ed957",
    leaf: "#2f9e3e", desc: "Climbs the trellis fast; loves warm days.",
  },
  peas: {
    key: "peas", name: "Sweet Peas", kind: "vine",
    seedPrice: 3, sellPrice: 7, daysToRipe: 3,
    seasons: ["spring", "autumn"], color: "#57c465", fruitColor: "#b8e986",
    leaf: "#43b04f", desc: "Quick and cheerful; bees adore its flowers.",
  },
  tomato: {
    key: "tomato", name: "Tower Tomato", kind: "vine",
    seedPrice: 6, sellPrice: 14, daysToRipe: 6,
    seasons: ["summer"], color: "#e4572e", fruitColor: "#ff5a3c",
    leaf: "#2e8b57", desc: "Slow, heavy, worth the wait. Summer only.",
  },
  grapes: {
    key: "grapes", name: "Spire Grapes", kind: "vine",
    seedPrice: 8, sellPrice: 18, daysToRipe: 7,
    seasons: ["summer", "autumn"], color: "#7b5ea7", fruitColor: "#9b7ed9",
    leaf: "#4c7a3f", desc: "The tower's prize crop. Ripens over a week.",
  },
  carrot: {
    key: "carrot", name: "Carrots", kind: "root",
    seedPrice: 3, sellPrice: 8, daysToRipe: 4,
    seasons: ["spring", "autumn", "winter"], color: "#f08a24", fruitColor: "#ff9f43",
    leaf: "#3e9e4d", desc: "Ground-bed staple; hardy in the cold.",
  },
  radish: {
    key: "radish", name: "Radishes", kind: "root",
    seedPrice: 2, sellPrice: 5, daysToRipe: 2,
    seasons: ["spring", "summer", "autumn", "winter"], color: "#e84a7f", fruitColor: "#ff6b9d",
    leaf: "#4caf50", desc: "Fastest coin in the tower. Two days, done.",
  },
};

export const CROP_ORDER = ["beans", "peas", "tomato", "grapes", "carrot", "radish"];

// Stage index (0..4) from growth points 0..100.
export function stageOf(growth) {
  if (growth >= 100) return 4;
  if (growth >= 75) return 3;
  if (growth >= 45) return 2;
  if (growth >= 15) return 1;
  return 0;
}

// Daily growth points for one crop, given the day's conditions.
export function dailyGrowth(crop, season, watered, fertilised, pollinated) {
  const def = CROPS[crop.key];
  let rate = 100 / def.daysToRipe;
  if (!def.seasons.includes(season)) rate *= 0.65; // out of season: slow
  else rate *= 1.25; // in season: bonus
  if (!watered) rate *= 0.45; // thirsty plants crawl
  if (fertilised) rate *= 1.5;
  if (pollinated) rate *= 1.2;
  return rate;
}

// Coins a harvested crop is worth (bees add one extra fruit).
export function harvestValue(crop) {
  const def = CROPS[crop.key];
  let value = def.sellPrice;
  if (crop.pollinated) value += Math.ceil(def.sellPrice * 0.5);
  return value;
}

export function newCrop(key) {
  return {
    key, growth: 0, stage: 0, watered: false, fertilised: false,
    pollinated: false, ripeDays: 0, aphids: 0, bees: 0,
  };
}
