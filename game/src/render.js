// Wild Meadow — rendering: everything on screen is drawn here with canvas shapes.
// One job: turn the world state into a picture. No game logic, no input.

import {
  CANVAS_W, CANVAS_H, FLOWERS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS,
  PLOT_COLS, PLOT_ROWS, LAYOUT, plotRect, seasonOfDay, dayInSeason,
} from './config.js';
import { flowerById, stageOf, isBloom, meadowHealth, bloomCount } from './world.js';

const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

// --- sky, sun, clouds, grass ---

function drawSky(ctx, world, t) {
  const s = SEASONS[seasonOfDay(world.day)];
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, s.sky[0]);
  g.addColorStop(0.55, s.sky[1]);
  g.addColorStop(1, '#cfe8a8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // sun, clear of the side panels
  const sx = 1010;
  const sy = 100 + Math.sin(t * 0.0002) * 4;
  ctx.fillStyle = 'rgba(255, 214, 90, 0.35)';
  ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd65a';
  ctx.beginPath(); ctx.arc(sx, sy, 30, 0, Math.PI * 2); ctx.fill();
  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 0.012 * (i + 1) + i * 430) % 1400) - 80;
    const cy = 84 + i * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 38, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // grass field
  const gg = ctx.createLinearGradient(0, 70, 0, CANVAS_H);
  gg.addColorStop(0, '#8ecb6a');
  gg.addColorStop(1, '#5da244');
  ctx.fillStyle = gg;
  ctx.fillRect(0, 70, CANVAS_W, CANVAS_H - 70);
  // grass tufts
  ctx.strokeStyle = 'rgba(46, 110, 40, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const gx = (i * 137) % CANVAS_W;
    const gy = 380 + ((i * 53) % 300);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 3, gy - 9);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 7, gy - 10);
    ctx.stroke();
  }
}

// --- top bar: season calendar, health, day label ---

export function drawTopBar(ctx, world) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = 'rgba(38, 66, 32, 0.92)';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  // season calendar: 4 seasons x 7 day cells
  const cal = LAYOUT.calendar;
  const cellW = cal.w / TOTAL_DAYS;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const si = seasonOfDay(d);
    const x = cal.x + (d - 1) * cellW;
    const isToday = d === world.day;
    const isPast = d < world.day;
    ctx.fillStyle = isToday ? '#ffd65a' : SEASONS[si].tint;
    ctx.globalAlpha = isPast ? 0.45 : 1;
    rr(ctx, x + 1, cal.y + 16, cellW - 2, 22, 3);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (isToday) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      rr(ctx, x, cal.y + 15, cellW, 24, 3);
      ctx.stroke();
    }
  }
  SEASONS.forEach((s, si) => {
    const x = cal.x + si * DAYS_PER_SEASON * cellW + (DAYS_PER_SEASON * cellW) / 2;
    text(ctx, s.name.toUpperCase(), x, cal.y + 8, 10, '#e8f5d8', 'bold', 'center');
  });
  text(ctx, 'SEASON CALENDAR', cal.x, cal.y + 40, 9, '#b9d8a8', 'bold');
  // health bar
  const hb = LAYOUT.healthBar;
  const health = meadowHealth(world);
  text(ctx, 'MEADOW HEALTH', hb.x, hb.y + 6, 10, '#e8f5d8', 'bold');
  ctx.fillStyle = '#1d3318';
  rr(ctx, hb.x, hb.y + 14, hb.w, 16, 8);
  ctx.fill();
  const hg = ctx.createLinearGradient(hb.x, 0, hb.x + hb.w, 0);
  hg.addColorStop(0, '#7ed957');
  hg.addColorStop(1, '#2fae4e');
  ctx.fillStyle = hg;
  if (health > 0) {
    rr(ctx, hb.x, hb.y + 14, Math.max(16, (hb.w * health) / 100), 16, 8);
    ctx.fill();
  }
  text(ctx, `${health}%`, hb.x + hb.w / 2, hb.y + 22, 12, '#fff', 'bold', 'center');
  // day label + goal
  const dl = LAYOUT.dayLabel;
  text(ctx, `Day ${world.day} of ${TOTAL_DAYS} — ${SEASONS[seasonOfDay(world.day)].name} ${dayInSeason(world.day)}`, dl.x, dl.y + 14, 17, '#fff', 'bold');
  text(ctx, world.rainToday ? 'Rain today — free watering!' : 'Goal: reach 100% meadow health', dl.x, dl.y + 36, 12, world.rainToday ? '#9fd8ff' : '#ffd65a');
}

// --- side panels: seeds and harvest ---

export function drawSeedPanel(ctx, world) {
  const p = LAYOUT.seedPanel;
  panel(ctx, p, 'SEED POUCH');
  FLOWERS.forEach((f, i) => {
    const y = p.y + 44 + i * 62;
    const sel = world.selectedSeed === i && world.tool === 'sow';
    if (sel) {
      ctx.fillStyle = 'rgba(255, 214, 90, 0.35)';
      rr(ctx, p.x + 8, y - 24, p.w - 16, 54, 8);
      ctx.fill();
    }
    drawMiniFlower(ctx, f, p.x + 30, y, 1);
    text(ctx, f.name, p.x + 56, y - 10, 14, '#fff');
    text(ctx, `${f.days} day${f.days > 1 ? 's' : ''} · ${SEASONS[f.season].name}`, p.x + 56, y + 8, 10, '#cfe8b8');
    text(ctx, `x${world.seeds[f.id]}`, p.x + p.w - 16, y, 16, world.seeds[f.id] > 0 ? '#ffd65a' : '#ff9a8a', 'bold', 'right');
    text(ctx, `[${i + 1}]`, p.x + p.w - 16, y + 18, 9, '#9dbf8a', 'bold', 'right');
  });
  text(ctx, 'Harvest a bloom to', p.x + 14, p.y + p.h - 26, 10, '#cfe8b8');
  text(ctx, 'earn its seed back.', p.x + 14, p.y + p.h - 12, 10, '#cfe8b8');
}

export function drawHarvestPanel(ctx, world) {
  const p = LAYOUT.harvestPanel;
  panel(ctx, p, 'HARVEST BASKET');
  let total = 0;
  FLOWERS.forEach((f, i) => {
    const y = p.y + 44 + i * 44;
    drawMiniFlower(ctx, f, p.x + 30, y, 1);
    text(ctx, f.name, p.x + 56, y, 13, '#fff');
    text(ctx, `x${world.harvest[f.id]}`, p.x + p.w - 16, y, 16, '#ffd65a', 'bold', 'right');
    total += world.harvest[f.id];
  });
  text(ctx, `Blooms picked: ${total}`, p.x + 14, p.y + 232, 12, '#e8f5d8', 'bold');
  const pol = world.pollinators.length;
  text(ctx, `Pollinators visiting: ${pol}`, p.x + 14, p.y + 254, 12, '#e8f5d8', 'bold');
  text(ctx, 'Blooms attract bees and', p.x + 14, p.y + 268, 10, '#cfe8b8');
  text(ctx, 'butterflies — they boost', p.x + 14, p.y + 282, 10, '#cfe8b8');
  text(ctx, 'growth on nearby plots.', p.x + 14, p.y + 296, 10, '#cfe8b8');
}

function panel(ctx, p, title) {
  ctx.fillStyle = 'rgba(38, 66, 32, 0.92)';
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1;
  rr(ctx, p.x, p.y, p.w, p.h, 12);
  ctx.stroke();
  text(ctx, title, p.x + 14, p.y + 16, 12, '#ffd65a', 'bold');
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(p.x + 12, p.y + 30, p.w - 24, 1);
}

// --- the meadow: plots and plants at every stage ---

export function drawMeadow(ctx, world, t) {
  const m = LAYOUT.meadow;
  ctx.fillStyle = 'rgba(38, 66, 32, 0.25)';
  rr(ctx, m.x - 10, m.y - 10, m.w + 20, m.h + 20, 16);
  ctx.fill();
  for (let row = 0; row < PLOT_ROWS; row++) {
    for (let col = 0; col < PLOT_COLS; col++) {
      drawPlot(ctx, world, row * PLOT_COLS + col, plotRect(col, row), t);
    }
  }
  drawPollinators(ctx, world, t);
  if (world.rainToday) drawRain(ctx, t);
}

function drawPlot(ctx, world, i, r, t) {
  const plot = world.plots[i];
  // soil bed: darker when damp
  const damp = plot.moisture;
  const soil = `rgb(${Math.round(96 + damp * 10)}, ${Math.round(62 + damp * 6)}, ${Math.round(38 + damp * 4)})`;
  ctx.fillStyle = soil;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#5d3f22';
  ctx.lineWidth = 3;
  rr(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  // soil furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let k = 1; k <= 3; k++) {
    const y = r.y + (r.h * k) / 4;
    ctx.beginPath(); ctx.moveTo(r.x + 10, y); ctx.lineTo(r.x + r.w - 10, y); ctx.stroke();
  }
  // moisture sheen
  if (damp > 0.55) {
    ctx.fillStyle = 'rgba(90, 160, 255, 0.18)';
    rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 9);
    ctx.fill();
  }
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 14;
  if (plot.flower) drawPlant(ctx, plot, cx, base, t);
  if (plot.weed) drawWeed(ctx, cx - r.w / 4, base, t);
  // bloom sparkle
  if (isBloom(plot)) {
    ctx.fillStyle = 'rgba(255, 240, 150, 0.9)';
    const sx = cx + Math.sin(t * 0.004 + i) * 14;
    const sy = base - 78 + Math.cos(t * 0.003 + i * 2) * 4;
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPlant(ctx, plot, cx, base, t) {
  const f = flowerById(plot.flower);
  const stage = stageOf(plot);
  const sway = Math.sin(t * 0.002 + cx * 0.05) * 2;
  if (stage === 1) {
    // seed: three dots in the soil
    ctx.fillStyle = '#e8d9a0';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.arc(cx + dx, base - 6, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const h = stage === 2 ? 26 : stage === 3 ? 48 : stage === 4 ? 62 : 78;
  // stem
  ctx.strokeStyle = f.stem;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - h / 2, cx + sway * 1.5, base - h);
  ctx.stroke();
  // leaves
  ctx.fillStyle = '#4e9b3a';
  leaf(ctx, cx - 8, base - h * 0.45, -0.7);
  leaf(ctx, cx + 8, base - h * 0.6, 0.7);
  if (stage === 2) return; // sprout: stem + leaves only
  if (stage === 3) {
    // growing: more leaves
    leaf(ctx, cx - 6, base - h * 0.75, -0.9);
    leaf(ctx, cx + 6, base - h * 0.8, 0.9);
    return;
  }
  const topX = cx + sway * 1.5;
  const topY = base - h;
  if (stage === 4) {
    // bud: closed coloured tip
    ctx.fillStyle = f.petal;
    ctx.beginPath(); ctx.ellipse(topX, topY, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f7031';
    ctx.beginPath(); ctx.ellipse(topX, topY + 10, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // bloom: one flower head per species
  drawBloomHead(ctx, f, topX, topY, t);
}

function leaf(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBloomHead(ctx, f, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  if (f.id === 'foxglove' || f.id === 'lupine') {
    // tall spike of little bells / dots
    for (let k = 0; k < 6; k++) {
      const by = -k * 9;
      const bx = Math.sin(k * 1.2) * 4;
      ctx.fillStyle = k % 2 ? f.petal : f.centre;
      ctx.beginPath(); ctx.arc(bx, by, 7 - k * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = f.petal;
    ctx.beginPath(); ctx.arc(0, -54, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    // open flower: petals around a centre
    const petals = f.id === 'poppy' ? 5 : 8;
    ctx.fillStyle = f.petal;
    for (let k = 0; k < petals; k++) {
      const a = (k / petals) * Math.PI * 2 + t * 0.0004;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 12, Math.sin(a) * 12, 10, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = f.centre;
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd65a';
    ctx.beginPath(); ctx.arc(-2, -2, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawWeed(ctx, x, base, t) {
  const sway = Math.sin(t * 0.003 + x) * 2;
  ctx.strokeStyle = '#7a9e3f';
  ctx.lineWidth = 3;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + dx, base);
    ctx.quadraticCurveTo(x + dx + sway, base - 16, x + dx + sway * 2, base - 30);
    ctx.stroke();
  }
  ctx.fillStyle = '#8fae4e';
  ctx.beginPath(); ctx.arc(x, base - 32, 5, 0, Math.PI * 2); ctx.fill();
}

function drawPollinators(ctx, world, t) {
  for (const p of world.pollinators) {
    const wob = Math.sin(t * 0.006 + p.phase) * 8;
    const x = p.x + wob;
    const y = p.y + Math.cos(t * 0.005 + p.phase) * 6;
    if (p.kind === 'bee') {
      ctx.fillStyle = '#f7c531';
      ctx.beginPath(); ctx.ellipse(x, y, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2a10';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 2, y - 4); ctx.lineTo(x - 2, y + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 2, y - 4); ctx.lineTo(x + 2, y + 4); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath(); ctx.ellipse(x - 2, y - 7, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    } else {
      const flap = Math.sin(t * 0.02 + p.phase) * 0.5;
      ctx.fillStyle = '#e58ac0';
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(flap * 0.4);
      ctx.beginPath(); ctx.ellipse(-6, -3, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, -3, 8, 5, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#5a3a4a';
      ctx.beginPath(); ctx.ellipse(x, y, 2, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(180, 220, 255, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 97 + t * 0.35) % CANVAS_W;
    const y = (i * 61 + t * 0.9) % CANVAS_H;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
  }
}

// --- mini flower for panels ---

function drawMiniFlower(ctx, f, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = f.petal;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 6, 4.5, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = f.centre;
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- tool bar, watering can, end day ---

export const TOOLS = [
  { id: 'sow', label: 'Sow seed', key: '1-4' },
  { id: 'water', label: 'Water', key: 'W' },
  { id: 'harvest', label: 'Harvest', key: 'H' },
  { id: 'weed', label: 'Pull weed', key: 'P' },
];

export function toolRect(i) {
  const bar = LAYOUT.toolBar;
  const w = 130;
  return { x: bar.x + 12 + i * (w + 12), y: bar.y + 10, w, h: 52 };
}

export function drawToolBar(ctx, world) {
  const bar = LAYOUT.toolBar;
  ctx.fillStyle = 'rgba(38, 66, 32, 0.92)';
  rr(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.fill();
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const active = world.tool === tool.id;
    ctx.fillStyle = active ? '#ffd65a' : 'rgba(255,255,255,0.12)';
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    if (tool.id === 'water') drawWateringCan(ctx, r.x + 26, r.y + 26, 0.9, active ? '#2c4a22' : '#fff');
    else if (tool.id === 'sow') drawMiniFlower(ctx, FLOWERS[world.selectedSeed], r.x + 26, r.y + 26, 1.1);
    else if (tool.id === 'harvest') drawBasket(ctx, r.x + 26, r.y + 26, active ? '#2c4a22' : '#fff');
    else drawWeedIcon(ctx, r.x + 26, r.y + 26, active ? '#2c4a22' : '#fff');
    text(ctx, tool.label, r.x + 52, r.y + 18, 13, active ? '#2c4a22' : '#fff');
    text(ctx, `[${tool.key}]`, r.x + 52, r.y + 38, 10, active ? '#5a6b3a' : '#b9d8a8');
  });
  // hint of what the selected seed is
  const f = FLOWERS[world.selectedSeed];
  text(ctx, `Sowing: ${f.name} (${f.days}d)`, bar.x + 600, bar.y + 36, 13, '#e8f5d8', 'bold');
}

export function drawWateringCan(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  // body
  ctx.beginPath();
  ctx.moveTo(-14, -8); ctx.lineTo(10, -8); ctx.lineTo(14, 12); ctx.lineTo(-10, 12); ctx.closePath();
  ctx.fill();
  // spout
  ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-24, -10); ctx.lineTo(-22, -14); ctx.lineTo(-8, -4); ctx.closePath(); ctx.fill();
  // rose head
  ctx.beginPath(); ctx.arc(-25, -12, 5, 0, Math.PI * 2); ctx.fill();
  // handle
  ctx.beginPath(); ctx.arc(2, -10, 10, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawBasket(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, -2); ctx.lineTo(10, 12); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -2, 10, Math.PI, 0); ctx.stroke();
}

function drawWeedIcon(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y + 10); ctx.lineTo(x + dx, y - 8); ctx.stroke();
  }
}

export function drawEndDay(ctx, world) {
  const b = LAYOUT.endDay;
  ctx.fillStyle = '#e8873a';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  text(ctx, 'END DAY', b.x + b.w / 2, b.y + 26, 20, '#fff', 'bold', 'center');
  text(ctx, '[Space]  dusk falls', b.x + b.w / 2, b.y + 50, 11, '#ffe8cc', 'bold', 'center');
}

export function drawHintBar(ctx, world) {
  const h = LAYOUT.hintBar;
  ctx.fillStyle = 'rgba(38, 66, 32, 0.85)';
  rr(ctx, h.x, h.y, h.w, h.h, 10);
  ctx.fill();
  text(ctx, world.message, h.x + 18, h.y + 24, 14, '#fff');
  const blooms = bloomCount(world);
  text(ctx, `${blooms} bloom${blooms === 1 ? '' : 's'} open  ·  click a plot to ${world.tool === 'sow' ? 'sow' : world.tool}`, h.x + h.w - 18, h.y + 24, 12, '#cfe8b8', 'bold', 'right');
}

// --- dusk summary + win overlays ---

export function drawSummary(ctx, world) {
  const s = world.summary;
  if (!s) return;
  ctx.fillStyle = 'rgba(20, 30, 18, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 560;
  const h = 420;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#e8873a';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, `DUSK — Day ${s.dayEnded} ends`, x + w / 2, y + 36, 24, '#5a3a1a', 'bold', 'center');
  text(ctx, `${s.season} ${s.dayInSeason} · ${s.rain ? 'Rain fell — soil is damp' : 'A dry, clear evening'}`, x + w / 2, y + 66, 13, '#8a6a3a', 'bold', 'center');
  const rows = [
    ['Blooms open in the meadow', `${s.blooms}`],
    ['New blooms today', `+${s.newBlooms}`],
    ['Pollinators hosted', `${s.pollinators}`],
    ['Weeds in the meadow', `${s.weeds}`],
    ['Meadow health', `${s.healthBefore}%  →  ${s.healthAfter}%`],
  ];
  rows.forEach(([label, val], i) => {
    const ry = y + 108 + i * 36;
    text(ctx, label, x + 40, ry, 15, '#5a3a1a');
    text(ctx, val, x + w - 40, ry, 15, '#2c6b1e', 'bold', 'right');
  });
  if (s.lastDay) {
    text(ctx, 'The last day has passed.', x + w / 2, y + 300, 14, '#8a6a3a', 'bold', 'center');
  } else {
    text(ctx, 'Tomorrow is a new day to sow and water.', x + w / 2, y + 300, 14, '#8a6a3a', 'bold', 'center');
  }
  ctx.fillStyle = '#2fae4e';
  rr(ctx, x + w / 2 - 130, y + h - 66, 260, 44, 10);
  ctx.fill();
  text(ctx, s.lastDay ? 'SEE THE MEADOW' : 'START DAY ' + (s.dayEnded + 1), x + w / 2, y + h - 44, 16, '#fff', 'bold', 'center');
}

export function summaryButtonRect() {
  const w = 560;
  const h = 420;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;
  return { x: x + w / 2 - 130, y: y + h - 66, w: 260, h: 44 };
}

export function drawWin(ctx, world) {
  if (!world.won || world.summary) return;
  ctx.fillStyle = 'rgba(20, 30, 18, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 620;
  const h = 180;
  const x = (CANVAS_W - w) / 2;
  const y = 120;
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd65a';
  ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, 'THE MEADOW IS RESTORED!', x + w / 2, y + 52, 28, '#2c6b1e', 'bold', 'center');
  text(ctx, '100% meadow health — every plot in bloom, not a weed in sight.', x + w / 2, y + 96, 14, '#5a3a1a', 'bold', 'center');
  text(ctx, 'Keep playing, or press R to start a fresh meadow.', x + w / 2, y + 126, 13, '#8a6a3a', 'bold', 'center');
}

// --- mouse cursor: the watering can in hand ---

export function drawCursor(ctx, world, mx, my) {
  if (mx == null) return;
  if (world.tool === 'water') {
    drawWateringCan(ctx, mx + 8, my - 6, 1.15, '#2c4a22');
    // falling drops
    ctx.fillStyle = 'rgba(120, 190, 255, 0.9)';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(mx - 14 + k * 5, my + 14 + k * 6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (world.tool === 'sow') {
    drawMiniFlower(ctx, FLOWERS[world.selectedSeed], mx, my - 10, 1.2);
  } else if (world.tool === 'harvest') {
    drawBasket(ctx, mx, my - 6, '#2c4a22');
  }
}

export function render(ctx, world, t, mouse) {
  drawSky(ctx, world, t);
  drawTopBar(ctx, world);
  drawSeedPanel(ctx, world);
  drawHarvestPanel(ctx, world);
  drawMeadow(ctx, world, t);
  drawToolBar(ctx, world);
  drawEndDay(ctx, world);
  drawHintBar(ctx, world);
  drawWin(ctx, world);
  drawSummary(ctx, world);
  if (!world.summary) drawCursor(ctx, world, mouse.x, mouse.y);
}
