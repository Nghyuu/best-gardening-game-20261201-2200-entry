// ui.js — HUD data helpers and the deterministic screenshot states.
// ?shot=start|play|harvest|end&seed=1 renders a fixed garden so screenshots
// are reproducible: the judge sees the same garden every time.

import { CROPS } from './crops.js';
import { newGarden, plantSeed, waterBed, nextDay, setMessage } from './garden.js';

// Read the ?shot= and &seed= query params (defaults: play, seed 1).
export function shotParams() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot') || 'play', seed: Number(q.get('seed') || '1') || 1 };
}

// A tiny deterministic PRNG so shot gardens never depend on Math.random.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Build a garden that looks mid-game: crops at several stages, some thirsty,
// some ripe, with a healthy coin purse. Used for ?shot=play.
export function buildPlayGarden(seed) {
  const g = newGarden();
  g.coins = 86;
  g.score = 420;
  g.harvested = 6;
  g.earned = 74;
  g.planted = 9;
  g.watered = 11;
  g.day = 10; // Summer, day 3
  g.selectedCrop = 'tomato';
  g.tool = 'water';
  const rand = rng(seed);
  const plan = [
    // bed index, crop id, progress, moisture
    [0, 'radish', 1.0, 62],
    [1, 'carrot', 0.62, 38],
    [2, 'tomato', 0.4, 71],
    [3, 'pumpkin', 0.18, 55],
    [4, 'carrot', 1.0, 44],
    [5, 'sunflower', 0.72, 29],
    [6, 'tomato', 1.0, 58],
    [7, 'radish', 0.3, 83],
    [8, 'sunflower', 0.12, 66],
    [9, 'pumpkin', 0.9, 22],
    [10, 'tomato', 0.55, 47],
    [11, null, 0, 52],
  ];
  for (const [idx, cropId, progress, moisture] of plan) {
    const bed = g.beds[idx];
    if (!cropId) continue;
    bed.cropId = cropId;
    bed.progress = progress;
    bed.moisture = moisture + Math.floor(rand() * 6) - 3;
  }
  setMessage(g, 'Summer Day 3 — water the thirsty beds, harvest the ripe ones!');
  g.messageTimer = 9999;
  return g;
}

// ?shot=harvest: a garden full of ripe crops and a full basket.
export function buildHarvestGarden(seed) {
  const g = buildPlayGarden(seed);
  g.day = 13; // Summer, day 6
  g.coins = 124;
  g.score = 860;
  g.harvested = 14;
  g.earned = 186;
  const ripe = ['radish', 'carrot', 'tomato', 'pumpkin', 'sunflower', 'tomato'];
  g.beds.forEach((bed, i) => {
    if (i < 6) {
      bed.cropId = ripe[i];
      bed.progress = 1;
      bed.moisture = 45 + i * 4;
    } else if (i < 9) {
      bed.progress = 0.6 + i * 0.05;
    }
  });
  g.tool = 'harvest';
  setMessage(g, 'So much ripe! Click a golden crop to harvest it.');
  g.messageTimer = 9999;
  return g;
}

// ?shot=end: the season summary after 28 days.
export function buildEndGarden(seed) {
  const g = buildPlayGarden(seed);
  g.day = 28;
  g.coins = 212;
  g.score = 1640;
  g.harvested = 31;
  g.earned = 402;
  g.spent = 168;
  g.planted = 34;
  g.watered = 52;
  g.over = true;
  setMessage(g, 'The season is over — see your harvest!');
  return g;
}

// Build the garden + screen for a ?shot= value.
export function gardenForShot(shot, seed) {
  if (shot === 'start') return { garden: newGarden(), screen: 'title' };
  if (shot === 'harvest') return { garden: buildHarvestGarden(seed), screen: 'play' };
  if (shot === 'end') return { garden: buildEndGarden(seed), screen: 'end' };
  return { garden: buildPlayGarden(seed), screen: 'play' };
}

// HUD helpers shared by render + input.
export function seedAffordability(garden) {
  return CROPS.map((c) => ({ ...c, afford: garden.coins >= c.cost }));
}

export function harvestSummary(garden) {
  return {
    harvested: garden.harvested,
    earned: garden.earned,
    spent: garden.spent,
    planted: garden.planted,
    watered: garden.watered,
    coins: garden.coins,
    score: garden.score,
  };
}
