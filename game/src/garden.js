// garden.js — the tower itself: terraces, ground beds, plots, water and compost.

import { CROPS, newCrop, dailyGrowth, stageOf, harvestValue } from "./crops.js";

export const TERRACES = 4;
export const PLOTS_PER_TERRACE = 4;
export const GROUND_BEDS = 4;

// Plot geometry is computed once, in canvas pixels, so render and input agree.
export function buildPlots() {
  const plots = [];
  // Four stacked wooden terraces; climbing crops grow upward on trellises.
  for (let t = 0; t < TERRACES; t++) {
    for (let i = 0; i < PLOTS_PER_TERRACE; i++) {
      plots.push({
        id: `T${t + 1}-${i + 1}`,
        kind: "vine",
        terrace: t,
        x: 236 + i * 196,
        y: 96 + t * 108,
        w: 178,
        h: 88,
        crop: null,
        moisture: 60,
        weed: false,
      });
    }
  }
  // Ground beds at the foot of the tower, for root crops.
  for (let i = 0; i < GROUND_BEDS; i++) {
    plots.push({
      id: `G${i + 1}`,
      kind: "bed",
      terrace: -1,
      x: 236 + i * 196,
      y: 540,
      w: 178,
      h: 92,
      crop: null,
      moisture: 60,
      weed: false,
    });
  }
  return plots;
}

export function createGarden() {
  return {
    plots: buildPlots(),
    coins: 24,
    seeds: { beans: 3, peas: 3, tomato: 2, grapes: 1, carrot: 4, radish: 4 },
    basket: { beans: 0, peas: 0, tomato: 0, grapes: 0, carrot: 0, radish: 0 },
    tank: 80,          // water tank, 0..100
    tankMax: 100,
    compost: 1,
    ladybugs: 1,
    day: 1,
    seasonIndex: 0,    // 0 spring, 1 summer, 2 autumn, 3 winter
    dayInSeason: 1,
    selectedSeed: "beans",
    tool: "seed",       // seed | water | harvest | compost | ladybug
    score: 0,
  };
}

export function seasonOf(garden) {
  return ["spring", "summer", "autumn", "winter"][garden.seasonIndex];
}

export function seasonName(garden) {
  return ["Spring", "Summer", "Autumn", "Winter"][garden.seasonIndex];
}

// Plant a seed in a plot. Returns a message for the log, or null on failure.
export function plantSeed(garden, plot, seedKey) {
  const def = CROPS[seedKey];
  if (plot.crop) return "That plot is already planted.";
  if (plot.weed) return "Clear the weeds first — click the weed to compost it.";
  if (def.kind === "vine" && plot.kind !== "vine") return "Climbers need a terrace trellis.";
  if (def.kind === "root" && plot.kind !== "bed") return "Root crops need a ground bed.";
  if ((garden.seeds[seedKey] || 0) <= 0) return `No ${def.name} seeds left — buy more at Market Day.`;
  garden.seeds[seedKey]--;
  plot.crop = newCrop(seedKey);
  plot.moisture = Math.max(plot.moisture, 40);
  return `Planted ${def.name} in ${plot.id}.`;
}

// Water a plot from the tank. Returns message or null.
export function waterPlot(garden, plot) {
  if (garden.tank < 5) return "The tank is empty! Wait for rain or Market Day.";
  if (plot.moisture >= 95) return "That soil is soaked already.";
  garden.tank -= 5;
  plot.moisture = Math.min(100, plot.moisture + 45);
  if (plot.crop) plot.crop.watered = true;
  return null;
}

// Harvest a ripe crop into the basket.
export function harvestPlot(garden, plot) {
  if (!plot.crop) return "Nothing to harvest here.";
  if (plot.crop.stage < 4) return `${CROPS[plot.crop.key].name} is not ripe yet.`;
  const crop = plot.crop;
  const value = harvestValue(crop);
  garden.basket[crop.key] = (garden.basket[crop.key] || 0) + 1;
  garden.score += value;
  plot.crop = null;
  return `Harvested ${CROPS[crop.key].name} (+${value}c at market).`;
}

// Pull a weed: it becomes compost.
export function clearWeed(garden, plot) {
  if (!plot.weed) return null;
  plot.weed = false;
  garden.compost += 1;
  return "Weed pulled — +1 compost.";
}

// Spread compost on a plot to fertilise its crop.
export function spreadCompost(garden, plot) {
  if (garden.compost <= 0) return "No compost yet — pull weeds to make some.";
  if (!plot.crop) return "Compost feeds a growing crop — plant something first.";
  if (plot.crop.fertilised) return "This plot is already fertilised.";
  garden.compost--;
  plot.crop.fertilised = true;
  return "Compost spread — this crop will grow 50% faster.";
}

// Release a ladybug onto a plot; it eats every aphid there.
export function releaseLadybug(garden, plot) {
  if (garden.ladybugs <= 0) return "No ladybugs left — buy some at Market Day.";
  garden.ladybugs--;
  let eaten = 0;
  if (plot.crop) { eaten = plot.crop.aphids; plot.crop.aphids = 0; }
  return eaten > 0 ? `Ladybug released — it ate ${eaten} aphid${eaten > 1 ? "s" : ""}!`
                   : "Ladybug released — it patrols the tower for aphids.";
}

// Squish one aphid by clicking it.
export function squishAphid(garden, plot) {
  if (!plot.crop || plot.crop.aphids <= 0) return null;
  plot.crop.aphids--;
  return "Squished an aphid!";
}

// One full day passes: growth, drying, rain, weeds, spoilage.
export function advanceDay(garden, weather) {
  const season = seasonOf(garden);
  const report = { grew: 0, ripened: 0, spoiled: 0, rained: false, storm: false };
  const rain = weather.today === "rain" || weather.today === "storm";
  if (weather.today === "rain") {
    garden.tank = Math.min(garden.tankMax, garden.tank + 30);
    report.rained = true;
  }
  if (weather.today === "storm") {
    garden.tank = Math.min(garden.tankMax, garden.tank + 20);
    report.storm = true;
  }
  for (const plot of garden.plots) {
    if (rain) plot.moisture = Math.min(100, plot.moisture + 40);
    else plot.moisture = Math.max(0, plot.moisture - 25);
    const c = plot.crop;
    if (!c) {
      // Empty plots can sprout weeds.
      if (!plot.weed && Math.random() < 0.12) plot.weed = true;
      continue;
    }
    const watered = rain || c.watered || plot.moisture >= 30;
    const before = c.stage;
    c.growth = Math.min(100, c.growth + dailyGrowth(c, season, watered, c.fertilised, c.pollinated));
    c.stage = stageOf(c.growth);
    if (c.stage > before) report.grew++;
    if (c.stage === 4 && before < 4) report.ripened++;
    // Storms batter unprotected flowering vines.
    if (weather.today === "storm" && plot.kind === "vine" && c.stage >= 3 && Math.random() < 0.35) {
      c.growth = Math.max(45, c.growth - 25);
      c.stage = stageOf(c.growth);
      report.spoiled++;
    }
    // Ripe crops left too long spoil into compost.
    if (c.stage === 4) {
      c.ripeDays++;
      if (c.ripeDays >= 3) {
        plot.crop = null;
        garden.compost += 1;
        report.spoiled++;
      }
    }
    // Aphids slow growth and multiply.
    if (c.aphids > 0) {
      c.growth = Math.max(0, c.growth - c.aphids * 3);
      c.stage = stageOf(c.growth);
      if (Math.random() < 0.3) c.aphids = Math.min(5, c.aphids + 1);
    }
    c.watered = false;
  }
  // Calendar advances: 7 days per season.
  garden.day++;
  garden.dayInSeason++;
  if (garden.dayInSeason > 7) {
    garden.dayInSeason = 1;
    garden.seasonIndex = (garden.seasonIndex + 1) % 4;
  }
  return report;
}

export function isMarketDay(garden) {
  return garden.day % 7 === 0;
}

export function basketTotal(garden) {
  return Object.values(garden.basket).reduce((a, b) => a + b, 0);
}
