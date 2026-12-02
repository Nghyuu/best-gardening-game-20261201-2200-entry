// Wild Meadow — input: mouse clicks and keyboard, translated into world actions.
// One job: find what the player pointed at and call the matching world function.

import { LAYOUT, FLOWERS, PLOT_COLS, PLOT_ROWS, plotRect, plotIndex } from './config.js';
import { sow, water, harvest, pullWeed, endDay, closeSummary } from './world.js';
import { TOOLS, toolRect, summaryButtonRect } from './render.js';
import { sfx } from './audio.js';

export function pointIn(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function plotAt(x, y) {
  for (let row = 0; row < PLOT_ROWS; row++) {
    for (let col = 0; col < PLOT_COLS; col++) {
      if (pointIn(plotRect(col, row), x, y)) return plotIndex(col, row);
    }
  }
  return -1;
}

function seedRowAt(world, x, y) {
  const p = LAYOUT.seedPanel;
  for (let i = 0; i < FLOWERS.length; i++) {
    const r = { x: p.x + 8, y: p.y + 20 + i * 62, w: p.w - 16, h: 54 };
    if (pointIn(r, x, y)) return i;
  }
  return -1;
}

function toolAt(x, y) {
  for (let i = 0; i < TOOLS.length; i++) {
    if (pointIn(toolRect(i), x, y)) return TOOLS[i].id;
  }
  return null;
}

function playSound(name) {
  if (name && sfx[name]) sfx[name]();
}

function applyPlotAction(world, i) {
  let res;
  if (world.tool === 'sow') res = sow(world, i);
  else if (world.tool === 'water') res = water(world, i);
  else if (world.tool === 'harvest') res = harvest(world, i);
  else res = pullWeed(world, i);
  if (res.ok) playSound(res.sound);
  else {
    world.message = res.why;
    playSound('error');
  }
}

export function handleClick(world, x, y) {
  // Dusk summary covers the screen: only its button answers.
  if (world.summary) {
    if (pointIn(summaryButtonRect(), x, y)) {
      closeSummary(world);
      playSound('click');
    }
    return;
  }
  // Seed panel picks a seed and switches to the sow tool.
  const seed = seedRowAt(world, x, y);
  if (seed >= 0) {
    world.selectedSeed = seed;
    world.tool = 'sow';
    world.message = `Sowing ${FLOWERS[seed].name} — ${FLOWERS[seed].days} days to bloom.`;
    playSound('click');
    return;
  }
  // Tool bar switches tools.
  const tool = toolAt(x, y);
  if (tool) {
    world.tool = tool;
    world.message = tool === 'sow'
      ? `Sowing ${FLOWERS[world.selectedSeed].name}. Click a plot.`
      : tool === 'water'
        ? 'Watering can in hand. Click a plot to water it.'
        : tool === 'harvest'
          ? 'Harvest basket ready. Click a bloom to pick it.'
          : 'Weed puller ready. Click a weed to pull it.';
    playSound('click');
    return;
  }
  // End Day button.
  if (pointIn(LAYOUT.endDay, x, y)) {
    endDay(world);
    playSound('dusk');
    if (world.won) playSound('win');
    return;
  }
  // A plot takes the current tool.
  const plot = plotAt(x, y);
  if (plot >= 0) {
    applyPlotAction(world, plot);
  }
}

export function handleKey(world, key) {
  const k = key.toLowerCase();
  if (world.summary) {
    if (k === ' ' || k === 'enter') {
      closeSummary(world);
      playSound('click');
    }
    return;
  }
  if (k >= '1' && k <= '4') {
    world.selectedSeed = Number(k) - 1;
    world.tool = 'sow';
    world.message = `Sowing ${FLOWERS[world.selectedSeed].name}. Click a plot.`;
    playSound('click');
    return;
  }
  if (k === 'w') { world.tool = 'water'; playSound('click'); return; }
  if (k === 'h') { world.tool = 'harvest'; playSound('click'); return; }
  if (k === 'p') { world.tool = 'weed'; playSound('click'); return; }
  if (k === ' ') {
    endDay(world);
    playSound('dusk');
    if (world.won) playSound('win');
    return;
  }
  if (k === 'm') {
    world.muted = !world.muted;
    world.message = world.muted ? 'Sound off.' : 'Sound on.';
    return;
  }
  if (k === 'r') {
    window.location.reload();
  }
}
