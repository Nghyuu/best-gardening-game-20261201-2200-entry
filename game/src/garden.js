// garden.js — the garden model: the bed grid, soil moisture, planting,
// watering, harvesting and the day/season advance. No drawing here.

import { CROPS, cropById, seasonForDay, stageFor, TOTAL_DAYS } from './crops.js';

export const COLS = 4;
export const ROWS = 3;
export const BED_COUNT = COLS * ROWS;

export const MOISTURE_MAX = 100;
export const MOISTURE_DECAY = 28; // lost each night
export const WATER_AMOUNT = 65; // added by one watering
export const START_COINS = 30;

export function newBed() {
  return { cropId: null, progress: 0, moisture: 55, wateredToday: false };
}

export function newGarden() {
  return {
    day: 1,
    coins: START_COINS,
    score: 0,
    harvested: 0, // total crops harvested
    earned: 0, // coins earned from harvests
    spent: 0,
    watered: 0,
    planted: 0,
    selectedCrop: CROPS[0].id,
    tool: 'plant', // 'plant' | 'water' | 'harvest'
    beds: Array.from({ length: BED_COUNT }, () => newBed()),
    message: 'Welcome! Pick a seed, then click a bed to plant.',
    messageTimer: 0,
    over: false,
  };
}

// --- queries ---------------------------------------------------------------

export function bedCrop(bed) {
  return bed.cropId ? cropById(bed.cropId) : null;
}

export function bedStage(bed) {
  if (!bed.cropId) return -1;
  return stageFor(bed.progress);
}

export function bedIsRipe(bed) {
  return bed.cropId !== null && bed.progress >= 1;
}

export function bedNeedsWater(bed) {
  return bed.cropId !== null && bed.moisture < 40;
}

export function seasonOf(garden) {
  return seasonForDay(garden.day);
}

// --- actions ---------------------------------------------------------------

export function setMessage(garden, text) {
  garden.message = text;
  garden.messageTimer = 240; // frames the toast stays
}

export function plantSeed(garden, bedIndex) {
  const bed = garden.beds[bedIndex];
  if (!bed || garden.over) return false;
  if (bed.cropId) return false;
  const crop = cropById(garden.selectedCrop);
  if (!crop) return false;
  if (garden.coins < crop.cost) {
    setMessage(garden, `Not enough coins for ${crop.name} seeds (${crop.cost}c)!`);
    return false;
  }
  garden.coins -= crop.cost;
  garden.spent += crop.cost;
  bed.cropId = crop.id;
  bed.progress = 0;
  bed.moisture = Math.max(bed.moisture, 45);
  bed.wateredToday = false;
  garden.planted += 1;
  setMessage(garden, `Planted ${crop.name} — water it to help it grow!`);
  return true;
}

export function waterBed(garden, bedIndex) {
  const bed = garden.beds[bedIndex];
  if (!bed || garden.over) return false;
  if (!bed.cropId) {
    setMessage(garden, 'Nothing planted here — plant a seed first.');
    return false;
  }
  if (bed.moisture >= MOISTURE_MAX) {
    setMessage(garden, 'This soil is already soaked.');
    return false;
  }
  bed.moisture = Math.min(MOISTURE_MAX, bed.moisture + WATER_AMOUNT);
  bed.wateredToday = true;
  garden.watered += 1;
  setMessage(garden, 'Watered! Moist soil grows crops faster.');
  return true;
}

export function harvestBed(garden, bedIndex) {
  const bed = garden.beds[bedIndex];
  if (!bed || garden.over) return false;
  if (!bed.cropId) return false;
  if (!bedIsRipe(bed)) {
    const crop = bedCrop(bed);
    setMessage(garden, `${crop.name} is ${['', 'a sprout', 'still growing', 'almost ripe'][bedStage(bed)]} — not ripe yet!`);
    return false;
  }
  const crop = bedCrop(bed);
  garden.coins += crop.value;
  garden.earned += crop.value;
  garden.score += crop.value * 10;
  garden.harvested += 1;
  bed.cropId = null;
  bed.progress = 0;
  bed.moisture = Math.max(bed.moisture, 30);
  bed.wateredToday = false;
  setMessage(garden, `Harvested ${crop.name} for +${crop.value} coins!`);
  return true;
}

// Click a bed with the current tool: plant / water / harvest by context.
export function clickBed(garden, bedIndex) {
  const bed = garden.beds[bedIndex];
  if (!bed) return false;
  if (garden.tool === 'water') return waterBed(garden, bedIndex);
  if (garden.tool === 'harvest') return harvestBed(garden, bedIndex);
  // plant tool: empty bed plants, planted bed waters, ripe bed harvests.
  if (!bed.cropId) return plantSeed(garden, bedIndex);
  if (bedIsRipe(bed)) return harvestBed(garden, bedIndex);
  return waterBed(garden, bedIndex);
}

// --- day advance -----------------------------------------------------------

export function nextDay(garden) {
  if (garden.over) return false;
  const { season } = seasonOf(garden);
  for (const bed of garden.beds) {
    // moisture decays overnight and carries between days
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_DECAY);
    bed.wateredToday = false;
    if (bed.cropId) {
      const crop = bedCrop(bed);
      // growth only when the soil is not bone dry; thirsty crops grow slower
      const moistureFactor = bed.moisture <= 0 ? 0.15 : bed.moisture < crop.waterNeed ? 0.55 : 1;
      bed.progress = Math.min(1, bed.progress + (season.growth * moistureFactor) / crop.growDays);
    }
  }
  garden.day += 1;
  if (garden.day > TOTAL_DAYS) {
    garden.day = TOTAL_DAYS;
    garden.over = true;
    garden.score += garden.harvested * 5; // harvest bonus
    setMessage(garden, 'The season is over — see your harvest!');
  } else {
    const now = seasonOf(garden);
    const changed = now.index !== seasonForDay(garden.day - 1).index;
    setMessage(
      garden,
      changed ? `A new season begins: ${now.season.name}!` : `Day ${garden.day} — crops grew overnight.`,
    );
  }
  return true;
}

export function restartGarden() {
  return newGarden();
}
