// input.js — mouse clicks and keyboard shortcuts for the tower garden.

import { CROP_ORDER } from "./crops.js";
import {
  plantSeed, waterPlot, harvestPlot, clearWeed, spreadCompost,
  releaseLadybug, squishAphid,
} from "./garden.js";
import { sfx } from "./audio.js";
import { releaseLadybugVisual } from "./pests.js";
import { sellBasket } from "./market.js";

function inRect(x, y, r) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function burst(state, x, y, color, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 70;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 30,
      t: 0, life: 0.6 + Math.random() * 0.4,
      size: 2 + Math.random() * 3,
      color,
    });
  }
}

export function floatText(state, x, y, text, color = "#ffffff") {
  state.floats.push({ x, y, text, color, t: 0, life: 1.2 });
}

function plotAt(garden, x, y) {
  for (const plot of garden.plots) {
    if (x >= plot.x - 4 && x <= plot.x + plot.w + 4 && y >= plot.y && y <= plot.y + plot.h) {
      return plot;
    }
  }
  return null;
}

// One click on the canvas: panels first, then the tower plots.
export function handleClick(state, x, y) {
  const { garden, market, ui, audio } = state;
  if (state.overlay) { state.overlay = null; return; }

  // Seed pouch rows.
  for (const row of ui.seedRows || []) {
    if (inRect(x, y, row)) {
      garden.selectedSeed = row.key;
      garden.tool = "seed";
      state.message = { text: `${row.key} selected — click a plot to plant.`, t: 0 };
      return;
    }
  }
  // Tool rows.
  for (const row of ui.toolRows || []) {
    if (inRect(x, y, row)) {
      garden.tool = row.tool;
      state.message = { text: `Tool: ${row.tool}.`, t: 0 };
      return;
    }
  }
  // Sell-all button.
  if (inRect(x, y, ui.sellButton)) {
    const res = sellBasket(garden, market);
    if (res.sold > 0) {
      sfx.coin(audio);
      state.message = { text: `Sold ${res.sold} crops for ${res.earned}c!`, t: 0 };
      burst(state, x, y, "#ffd60a", 20);
    } else {
      sfx.error(audio);
      state.message = { text: "Basket is empty — harvest something first.", t: 0 };
    }
    return;
  }
  // End-day button.
  if (inRect(x, y, ui.endDayButton)) {
    state.endDay();
    return;
  }

  const plot = plotAt(garden, x, y);
  if (!plot) return;

  // Weeds always clear first, whatever the tool.
  if (plot.weed) {
    const msg = clearWeed(garden, plot);
    if (msg) {
      sfx.plant(audio);
      state.message = { text: msg, t: 0 };
      burst(state, plot.x + plot.w / 2, plot.y + plot.h / 2, "#6b8e23", 10);
    }
    return;
  }
  // Aphids: click the crop to squish one.
  if (plot.crop && plot.crop.aphids > 0 && garden.tool !== "water") {
    const msg = squishAphid(garden, plot);
    if (msg) {
      sfx.squish(audio);
      floatText(state, plot.x + plot.w / 2, plot.y + 10, "SQUISH!", "#ff6b6b");
      burst(state, x, y, "#1c1c1c", 8);
      return;
    }
  }

  const cx = plot.x + plot.w / 2;
  const cy = plot.y + plot.h / 2;
  let msg = null;
  if (garden.tool === "water") {
    msg = waterPlot(garden, plot);
    if (!msg) {
      sfx.water(audio);
      burst(state, cx, cy, "#4db2ff", 14);
      floatText(state, cx, plot.y + 6, "+water", "#a8d8ff");
    }
  } else if (garden.tool === "harvest") {
    msg = harvestPlot(garden, plot);
    if (!msg) {
      sfx.harvest(audio);
      burst(state, cx, cy, "#ffd60a", 16);
      floatText(state, cx, plot.y + 6, "Harvest!", "#ffd60a");
    }
  } else if (garden.tool === "compost") {
    msg = spreadCompost(garden, plot);
    if (!msg) { sfx.plant(audio); burst(state, cx, cy, "#8a5a2b", 12); }
  } else if (garden.tool === "ladybug") {
    msg = releaseLadybug(garden, plot);
    if (!msg) {
      sfx.plant(audio);
      releaseLadybugVisual(state.pests, plot);
      burst(state, cx, cy, "#d21f3c", 10);
    }
  } else {
    msg = plantSeed(garden, plot, garden.selectedSeed);
    if (!msg) {
      sfx.plant(audio);
      burst(state, cx, cy + 20, "#7ed957", 14);
      floatText(state, cx, plot.y + 6, "Planted!", "#7ed957");
    }
  }
  if (msg) {
    sfx.error(audio);
    state.message = { text: msg, t: 0 };
  }
}

// Keyboard shortcuts.
export function handleKey(state, key) {
  const { garden, market, audio } = state;
  if (key === " ") {
    if (state.overlay) state.overlay = null;
    else state.endDay();
    return;
  }
  if (key === "Escape") { state.overlay = null; return; }
  const idx = parseInt(key, 10);
  if (idx >= 1 && idx <= CROP_ORDER.length) {
    garden.selectedSeed = CROP_ORDER[idx - 1];
    garden.tool = "seed";
    state.message = { text: `${garden.selectedSeed} selected.`, t: 0 };
    return;
  }
  const k = key.toLowerCase();
  if (k === "w") { garden.tool = "water"; state.message = { text: "Watering can in hand.", t: 0 }; }
  else if (k === "h") { garden.tool = "harvest"; state.message = { text: "Harvest mode.", t: 0 }; }
  else if (k === "c") { garden.tool = "compost"; state.message = { text: "Compost in hand.", t: 0 }; }
  else if (k === "l") { garden.tool = "ladybug"; state.message = { text: "Ladybug in hand.", t: 0 }; }
}
