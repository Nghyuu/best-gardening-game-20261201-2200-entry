// ui.js — UI state: toasts, overlays, particles, floating text, and the
// screenshot debug hook that pre-seeds a lively scene from a URL param.

import { CROPS } from "./crops.js";

export function createUiState() {
  return {
    seedRows: [],
    toolRows: [],
    sellButton: null,
    endDayButton: null,
  };
}

// ?shot=cover|planting|market|season pre-seeds a scene for screenshots.
// Harmless in normal play: without the param the game starts fresh.
export function applyShotHook(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (!shot) return;
  const { garden, weather, market } = state;
  const plots = garden.plots;
  const stageMap = { seed: 5, sprout: 20, leafy: 55, flower: 80, ripe: 100 };
  function setCrop(plot, key, growth, opts = {}) {
    plot.crop = {
      key, growth, stage: growth >= 100 ? 4 : growth >= 75 ? 3 : growth >= 45 ? 2 : growth >= 15 ? 1 : 0,
      watered: true, fertilised: !!opts.fert, pollinated: !!opts.bee,
      ripeDays: 0, aphids: opts.aphids || 0, bees: opts.bee ? 1 : 0,
    };
    plot.moisture = 80;
  }
  const vineKeys = ["beans", "peas", "tomato", "grapes"];
  const rootKeys = ["carrot", "radish"];
  if (shot === "cover") {
    garden.day = 5; garden.dayInSeason = 5; garden.seasonIndex = 1;
    garden.coins = 47; garden.tank = 72; garden.compost = 3;
    garden.seeds = { beans: 2, peas: 4, tomato: 1, grapes: 2, carrot: 3, radish: 5 };
    garden.basket = { beans: 2, peas: 1, tomato: 0, grapes: 0, carrot: 3, radish: 2 };
    garden.tool = "water";
    const stages = [100, 80, 55, 20, 80, 100, 55, 5, 100, 55, 80, 20, 100, 80, 55, 20];
    plots.forEach((p, i) => {
      if (p.kind === "vine") setCrop(p, vineKeys[i % 4], stages[i], { fert: i % 3 === 0, bee: i % 5 === 0, aphids: i === 6 ? 2 : 0 });
      else setCrop(p, rootKeys[i % 2], stages[i]);
    });
    weather.today = "sun";
    weather.forecast = ["rain", "sun", "storm"];
    state.mouse = { x: 560, y: 205 }; // can hovers over a terrace plot
    state.message = { text: "Watering can in hand — click a plot to water.", t: 0 };
  } else if (shot === "planting") {
    garden.day = 2; garden.dayInSeason = 2; garden.seasonIndex = 0;
    garden.coins = 31; garden.tank = 88;
    garden.tool = "water";
    garden.selectedSeed = "tomato";
    const stages = [100, 55, 20, 5, 80, 55, 20, 5, 55, 20, 5, 80, 20, 5, 55, 20];
    plots.forEach((p, i) => {
      if (p.kind === "vine") setCrop(p, vineKeys[i % 4], stages[i]);
      else setCrop(p, rootKeys[i % 2], stages[i]);
    });
    plots[2].weed = true;
    weather.today = "rain";
    weather.forecast = ["sun", "sun", "rain"];
    // A splash of water droplets over the terrace plot; long-lived so
    // they are still falling when the screenshot is taken.
    for (let i = 0; i < 16; i++) {
      state.particles.push({
        x: 430 + Math.random() * 60, y: 150 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 10, vy: 8 + Math.random() * 12,
        t: 0, life: 30, size: 3, color: "#4db2ff",
      });
    }
    state.mouse = { x: 470, y: 160 }; // can hovers over the plot being watered
  } else if (shot === "market") {
    garden.day = 7; garden.dayInSeason = 7; garden.seasonIndex = 0;
    garden.coins = 58; garden.tank = 45;
    garden.basket = { beans: 4, peas: 3, tomato: 2, grapes: 1, carrot: 5, radish: 6 };
    garden.seeds = { beans: 1, peas: 2, tomato: 0, grapes: 0, carrot: 2, radish: 3 };
    const stages = [100, 100, 80, 55, 100, 80, 55, 20, 100, 80, 55, 20, 100, 80, 55, 20];
    plots.forEach((p, i) => {
      if (p.kind === "vine") setCrop(p, vineKeys[i % 4], stages[i]);
      else setCrop(p, rootKeys[i % 2], stages[i]);
    });
    weather.today = "sun";
    weather.forecast = ["sun", "rain", "sun"];
    state.overlay = { type: "market" };
  } else if (shot === "season") {
    garden.day = 8; garden.dayInSeason = 1; garden.seasonIndex = 1;
    garden.coins = 64; garden.tank = 90;
    garden.basket = { beans: 1, peas: 0, tomato: 1, grapes: 0, carrot: 2, radish: 0 };
    const stages = [80, 55, 20, 5, 55, 20, 5, 80, 20, 5, 55, 20, 80, 55, 20, 5];
    plots.forEach((p, i) => {
      if (p.kind === "vine") setCrop(p, vineKeys[i % 4], stages[i], { bee: i === 3 });
      else setCrop(p, rootKeys[i % 2], stages[i]);
    });
    weather.today = "sun";
    weather.forecast = ["sun", "sun", "rain"];
    state.overlay = {
      type: "day",
      report: { grew: 7, ripened: 3, spoiled: 0, rained: true, storm: false },
    };
  }
}
