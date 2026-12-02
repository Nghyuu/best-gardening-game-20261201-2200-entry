// Wild Meadow — world state: plots, moisture, inventory, days, weeds, pollinators.
// One job: the rules of the meadow. Rendering never lives here.

import {
  FLOWERS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, PLOT_COUNT,
  TUNING, seasonOfDay, dayInSeason,
} from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newWorld(seed = 20261202) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) {
    plots.push({
      flower: null, // flower id or null
      age: 0, // growth-days accumulated
      moisture: 0.4 + rng() * 0.2,
      richness: 0.5 + rng() * 0.3,
      weed: false,
    });
  }
  return {
    rng,
    day: 1,
    plots,
    seeds: { ...TUNING.startSeeds },
    harvest: { cornflower: 0, poppy: 0, foxglove: 0, lupine: 0 },
    tool: 'water',
    selectedSeed: 0,
    rainToday: false,
    rainTomorrow: rng() < TUNING.rainChance,
    pollinators: [],
    bloomsToday: 0,
    summary: null, // dusk summary shown after End Day
    won: false,
    message: 'Welcome to Wild Meadow! Water a plot, then sow a seed.',
    muted: false,
  };
}

export function flowerById(id) {
  return FLOWERS.find((f) => f.id === id);
}

export function stageOf(plot) {
  if (!plot.flower) return 0;
  const f = flowerById(plot.flower);
  const p = plot.age / f.days;
  if (p < 0.18) return 1; // seed in soil
  if (p < 0.45) return 2; // sprout
  if (p < 0.75) return 3; // growing stem
  if (p < 1) return 4; // bud
  return 5; // bloom
}

export function isBloom(plot) {
  return plot.flower !== null && stageOf(plot) === 5;
}

export function neighbours(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  const out = [];
  for (let dc = -1; dc <= 1; dc++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (dc === 0 && dr === 0) continue;
      const c = col + dc;
      const r = row + dr;
      if (c >= 0 && c < 4 && r >= 0 && r < 3) out.push(r * 4 + c);
    }
  }
  return out;
}

export function hasBloomNeighbour(world, i) {
  return neighbours(i).some((n) => isBloom(world.plots[n]));
}

export function seasonIndex(world) {
  return seasonOfDay(world.day);
}

export function seasonName(world) {
  return SEASONS[seasonIndex(world)].name;
}

// --- player actions (each answers at once) ---

export function sow(world, i) {
  const plot = world.plots[i];
  if (plot.flower) return { ok: false, why: 'That plot is already planted.' };
  const f = FLOWERS[world.selectedSeed];
  if (world.seeds[f.id] <= 0) return { ok: false, why: `No ${f.name} seeds left — harvest a bloom to earn more.` };
  world.seeds[f.id] -= 1;
  plot.flower = f.id;
  plot.age = 0;
  world.message = `Sowed ${f.name}. ${seasonIndex(world) === f.season ? 'It loves this season — fast growth!' : 'It will grow slower outside its season.'}`;
  return { ok: true, sound: 'sow' };
}

export function water(world, i) {
  const plot = world.plots[i];
  plot.moisture = Math.min(1, plot.moisture + TUNING.waterGain);
  world.message = plot.flower
    ? `Watered the ${flowerById(plot.flower).name}. Soil is damp.`
    : 'Watered the bare soil. Ready for seed.';
  return { ok: true, sound: 'water' };
}

export function harvest(world, i) {
  const plot = world.plots[i];
  if (!isBloom(plot)) return { ok: false, why: 'Nothing ripe to harvest here yet.' };
  const f = flowerById(plot.flower);
  world.harvest[f.id] += 1;
  world.seeds[f.id] += TUNING.harvestSeedReturn;
  plot.richness = Math.min(1, plot.richness + TUNING.richnessGain);
  plot.flower = null;
  plot.age = 0;
  world.bloomsToday += 1;
  world.message = `Harvested a ${f.name} bloom! +1 bloom, +1 seed.`;
  return { ok: true, sound: 'harvest' };
}

export function pullWeed(world, i) {
  const plot = world.plots[i];
  if (!plot.weed) return { ok: false, why: 'No weed in this plot.' };
  plot.weed = false;
  world.message = 'Weed pulled. The plot can breathe again.';
  return { ok: true, sound: 'weed' };
}

// --- meadow health: 100 means every plot blooming and weed-free ---

export function meadowHealth(world) {
  let total = 0;
  for (const plot of world.plots) {
    let score = 0;
    if (isBloom(plot)) score = 100;
    else if (plot.flower) score = 55 + 20 * (plot.age / flowerById(plot.flower).days);
    else if (plot.moisture > 0.4) score = 20;
    else score = 5;
    if (plot.weed) score = Math.max(0, score - TUNING.weedHealthPenalty);
    total += score;
  }
  return Math.round(total / PLOT_COUNT);
}

export function bloomCount(world) {
  return world.plots.filter(isBloom).length;
}

export function pollinatorCount(world) {
  return bloomCount(world) * 2 + (world.plots.some(isBloom) ? 1 : 0);
}

// --- the night: growth, rain, weeds, pollinators ---

export function endDay(world) {
  const healthBefore = meadowHealth(world);
  const bloomsBefore = bloomCount(world);
  const season = seasonIndex(world);

  for (let i = 0; i < PLOT_COUNT; i++) {
    const plot = world.plots[i];
    if (world.rainToday) plot.moisture = Math.min(1, plot.moisture + TUNING.rainGain);
    if (plot.flower) {
      const f = flowerById(plot.flower);
      let g = 1;
      g *= season === f.season ? TUNING.seasonGrowth : TUNING.offSeasonGrowth;
      if (plot.moisture < 0.3) g *= TUNING.dryGrowth;
      if (hasBloomNeighbour(world, i)) g *= TUNING.pollinatorGrowth;
      if (plot.weed) g *= TUNING.weedGrowth;
      g *= 0.8 + plot.richness * 0.4;
      plot.age = Math.min(f.days, plot.age + g);
    }
    plot.moisture = Math.max(0, plot.moisture - TUNING.moistureDecay);
  }

  // Weeds spawn on bare plots and spread from weedy ones.
  for (let i = 0; i < PLOT_COUNT; i++) {
    const plot = world.plots[i];
    if (!plot.flower && !plot.weed && world.rng() < TUNING.weedSpawnChance) plot.weed = true;
  }
  for (let i = 0; i < PLOT_COUNT; i++) {
    if (world.plots[i].weed) {
      const open = neighbours(i).filter((n) => !world.plots[n].weed);
      if (open.length && world.rng() < TUNING.weedSpreadChance) {
        world.plots[open[Math.floor(world.rng() * open.length)]].weed = true;
      }
    }
  }

  // Pollinators gather where blooms stand.
  const blooms = bloomCount(world);
  world.pollinators = [];
  for (let b = 0; b < blooms * 2; b++) {
    world.pollinators.push({
      kind: world.rng() < 0.55 ? 'bee' : 'butterfly',
      x: 260 + world.rng() * 760,
      y: 120 + world.rng() * 380,
      tx: 260 + world.rng() * 760,
      ty: 120 + world.rng() * 380,
      speed: 0.4 + world.rng() * 0.8,
      phase: world.rng() * Math.PI * 2,
    });
  }

  const newBlooms = bloomCount(world) - bloomsBefore;
  const healthAfter = meadowHealth(world);
  const lastDay = world.day >= TOTAL_DAYS;
  world.day = Math.min(TOTAL_DAYS, world.day + 1);
  world.rainToday = world.rainTomorrow;
  world.rainTomorrow = world.rng() < TUNING.rainChance;
  world.bloomsToday = 0;

  world.summary = {
    dayEnded: world.day - 1,
    season: SEASONS[season].name,
    dayInSeason: dayInSeason(world.day - 1),
    blooms: blooms,
    newBlooms,
    pollinators: world.pollinators.length,
    weeds: world.plots.filter((p) => p.weed).length,
    healthBefore,
    healthAfter,
    rain: world.rainToday,
    lastDay,
  };
  if (healthAfter >= 100) world.won = true;
  world.message = world.won
    ? 'The meadow is in full bloom — 100% health!'
    : `Dusk falls on day ${world.summary.dayEnded}. ${newBlooms > 0 ? `${newBlooms} new bloom${newBlooms > 1 ? 's' : ''} opened!` : 'No new blooms yet — keep watering.'}`;
  return world.summary;
}

export function closeSummary(world) {
  world.summary = null;
}
