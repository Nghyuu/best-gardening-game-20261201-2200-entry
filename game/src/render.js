// render.js — every pixel of Sprout & Season is drawn here on one canvas:
// the garden beds, crops at each growth stage, the watering can, the HUD,
// the seed shop, the harvest inventory and the season calendar.

import { CROPS, SEASONS, seasonForDay, stageFor, TOTAL_DAYS } from './crops.js';
import { COLS, ROWS, bedCrop, bedIsRipe, bedStage } from './garden.js';

export const W = 1280;
export const H = 720;

// Layout
export const TOP_H = 66;
export const SHOP_W = 252;
export const BED_AREA = { x: SHOP_W + 14, y: TOP_H + 12, w: W - SHOP_W - 28, h: 520 };
export const BED_GAP = 16;
export const BOTTOM_H = 64;

export function bedRect(col, row) {
  const bw = (BED_AREA.w - BED_GAP * (COLS - 1)) / COLS;
  const bh = (BED_AREA.h - BED_GAP * (ROWS - 1)) / ROWS;
  return {
    x: BED_AREA.x + col * (bw + BED_GAP),
    y: BED_AREA.y + row * (bh + BED_GAP),
    w: bw,
    h: bh,
  };
}

export function bedAt(px, py) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const b = bedRect(c, r);
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        return r * COLS + c;
      }
    }
  }
  return -1;
}

// --- small drawing helpers -------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.32, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlower(ctx, x, y, r, petal, center) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = center;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
}

// --- crops -----------------------------------------------------------------

function drawCrop(ctx, crop, stage, cx, baseY, scale, t) {
  const s = scale;
  const sway = Math.sin(t / 500 + cx) * 2;
  if (stage === 0) {
    // seeds: three little dots in the soil
    ctx.fillStyle = '#5a3d24';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY - 4 * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    // sprout: two tiny leaves
    leaf(ctx, cx - 5 * s, baseY - 6 * s, 12 * s, -0.5, crop.leaf);
    leaf(ctx, cx + 5 * s, baseY - 6 * s, 12 * s, 0.5, crop.leaf);
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 10 * s);
    ctx.stroke();
    return;
  }
  const topY = baseY - 34 * s;
  // stem
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 3.5 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - 18 * s, cx + sway, topY);
  ctx.stroke();
  // leaves
  leaf(ctx, cx - 8 * s, baseY - 16 * s, 20 * s, -0.7, crop.leaf);
  leaf(ctx, cx + 9 * s, baseY - 22 * s, 22 * s, 0.7, crop.leaf);
  if (stage === 2) {
    leaf(ctx, cx - 4 * s, topY + 8 * s, 16 * s, -0.3, crop.leaf);
    return;
  }
  // mature: fuller foliage + buds
  leaf(ctx, cx + sway - 12 * s, topY + 12 * s, 18 * s, -1.0, crop.leaf);
  leaf(ctx, cx + sway + 12 * s, topY + 10 * s, 18 * s, 1.0, crop.leaf);
  if (stage === 3) {
    ctx.fillStyle = crop.fruit;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(cx + sway, topY - 2 * s, 6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    return;
  }
  // ripe: show the harvest itself
  if (crop.id === 'sunflower') {
    drawFlower(ctx, cx + sway, topY - 6 * s, 16 * s, crop.fruit, '#7a4a12');
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 12 * s, 22 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a00';
    ctx.lineWidth = 1.5 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, baseY - 12 * s, 5 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (crop.id === 'radish' || crop.id === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx - 8 * s, baseY - 6 * s, 7 * s, 0, Math.PI * 2);
    ctx.arc(cx + 8 * s, baseY - 6 * s, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(cx, baseY - 10 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // tomato: a cluster of round fruit
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy, r] of [[-10, -2, 8], [9, -4, 8], [0, -12, 9], [-2, 4, 7]]) {
      ctx.beginPath();
      ctx.arc(cx + sway + dx * s, topY + dy * s + 6 * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7ed957';
    ctx.beginPath();
    ctx.arc(cx + sway, topY - 6 * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- watering can ----------------------------------------------------------

export function drawWateringCan(ctx, x, y, pouring, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pouring ? -0.25 : 0.08);
  // body
  ctx.fillStyle = '#3f8fbf';
  roundRect(ctx, -26, -16, 44, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#2f6f9e';
  roundRect(ctx, -26, 8, 44, 10, 5);
  ctx.fill();
  // spout
  ctx.strokeStyle = '#3f8fbf';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(38, -22);
  ctx.stroke();
  // rose head
  ctx.fillStyle = '#2f6f9e';
  ctx.beginPath();
  ctx.arc(40, -24, 7, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#2f6f9e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-26, 2, 14, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
  if (pouring) {
    // falling droplets
    ctx.fillStyle = 'rgba(120, 200, 255, 0.85)';
    for (let i = 0; i < 7; i++) {
      const dy = ((t / 9 + i * 13) % 46);
      const dx = 40 + Math.sin((t / 300 + i) * 2) * 4 - dy * 0.25;
      ctx.beginPath();
      ctx.arc(x + dx, y - 18 + dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// --- HUD panels ------------------------------------------------------------

function drawTopBar(ctx, garden, muted) {
  const { season, dayInSeason } = seasonForDay(garden.day);
  ctx.fillStyle = 'rgba(20, 40, 22, 0.92)';
  ctx.fillRect(0, 0, W, TOP_H);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌱 Sprout & Season', 18, TOP_H / 2 + 1);
  // coins + score
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#ffd23d';
  ctx.fillText(`🪙 ${garden.coins} coins`, 330, TOP_H / 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Score ${garden.score}`, 520, TOP_H / 2);
  ctx.fillStyle = '#c8f7c5';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Harvested ${garden.harvested}  •  Earned ${garden.earned}c`, 680, TOP_H / 2);
  // season calendar chip
  const calX = 1010;
  ctx.fillStyle = season.accent;
  roundRect(ctx, calX, 10, 190, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#1c2b1c';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${season.name}  Day ${dayInSeason}/${SEASONS[0].days}`, calX + 95, 26);
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Year day ${garden.day} / ${TOTAL_DAYS}`, calX + 95, 45);
  ctx.textAlign = 'left';
  // mute button
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, 1216, 12, 48, 42, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(muted ? '🔇' : '🔊', 1240, TOP_H / 2 + 1);
  ctx.textAlign = 'left';
}

function drawCalendarStrip(ctx, garden) {
  const y = TOP_H + 12 + BED_AREA.h + 10;
  ctx.fillStyle = 'rgba(20, 40, 22, 0.85)';
  roundRect(ctx, SHOP_W + 14, y, W - SHOP_W - 28, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Season calendar:', SHOP_W + 30, y + 22);
  let x = SHOP_W + 190;
  SEASONS.forEach((s, si) => {
    const w = 200;
    ctx.fillStyle = si === seasonForDay(garden.day).index ? s.accent : 'rgba(255,255,255,0.18)';
    roundRect(ctx, x, y + 8, w, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#1c2b1c';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.name, x + w / 2, y + 22);
    x += w + 12;
    ctx.textAlign = 'left';
  });
  ctx.textBaseline = 'alphabetic';
}

function drawShop(ctx, garden) {
  const x = 12;
  const y = TOP_H + 12;
  const w = SHOP_W - 12;
  ctx.fillStyle = 'rgba(20, 40, 22, 0.88)';
  roundRect(ctx, x, y, w, 540, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('🌾 Seed Shop', x + 14, y + 28);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#c8f7c5';
  ctx.fillText('Click a seed, then a bed.', x + 14, y + 50);
  let cy = y + 66;
  CROPS.forEach((crop) => {
    const selected = garden.selectedCrop === crop.id;
    const afford = garden.coins >= crop.cost;
    ctx.fillStyle = selected ? 'rgba(255, 210, 61, 0.28)' : 'rgba(255,255,255,0.07)';
    roundRect(ctx, x + 8, cy, w - 16, 64, 9);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd23d';
      ctx.lineWidth = 2;
      roundRect(ctx, x + 8, cy, w - 16, 64, 9);
      ctx.stroke();
    }
    // mini plant icon
    drawCrop(ctx, crop, 4, x + 34, cy + 52, 0.55, 0);
    ctx.fillStyle = afford ? '#ffffff' : '#ff9d9d';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`${crop.key}. ${crop.name}`, x + 62, cy + 22);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(`${crop.cost}c  →  ${crop.value}c   •   ${crop.growDays}d`, x + 62, cy + 42);
    ctx.fillStyle = '#c8f7c5';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(crop.desc, x + 14, cy + 58, w - 28);
    cy += 72;
  });
  // harvest inventory
  const iy = y + 66 + CROPS.length * 72 + 6;
  ctx.fillStyle = 'rgba(255, 210, 61, 0.14)';
  roundRect(ctx, x + 8, iy, w - 16, 100, 9);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🧺 Harvest Basket', x + 20, iy + 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Crops picked: ${garden.harvested}`, x + 20, iy + 50);
  ctx.fillText(`Coins earned: ${garden.earned}c`, x + 20, iy + 72);
  ctx.fillText(`Seeds planted: ${garden.planted}`, x + 20, iy + 94);
}

function drawBeds(ctx, garden, t, hoverBed) {
  const { season } = seasonForDay(garden.day);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c;
      const bed = garden.beds[idx];
      const b = bedRect(c, r);
      const hovered = hoverBed === idx;
      // soil
      ctx.fillStyle = hovered ? '#8a5a33' : '#6b4423';
      roundRect(ctx, b.x, b.y, b.w, b.h, 12);
      ctx.fill();
      ctx.fillStyle = '#7d5230';
      roundRect(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 9);
      ctx.fill();
      // furrows
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(b.x + 10, b.y + (b.h / 3) * i);
        ctx.lineTo(b.x + b.w - 10, b.y + (b.h / 3) * i);
        ctx.stroke();
      }
      // moisture bar
      const mw = b.w - 24;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, b.x + 12, b.y + b.h - 20, mw, 9, 4);
      ctx.fill();
      ctx.fillStyle = bed.moisture > 50 ? '#4db2ff' : bed.moisture > 20 ? '#8fc7ff' : '#d08a4e';
      roundRect(ctx, b.x + 12, b.y + b.h - 20, (mw * bed.moisture) / 100, 9, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`💧 ${Math.round(bed.moisture)}%`, b.x + b.w - 12, b.y + b.h - 24);
      ctx.textAlign = 'left';
      // crop
      if (bed.cropId) {
        const crop = bedCrop(bed);
        const stage = bedStage(bed);
        drawCrop(ctx, crop, stage, b.x + b.w / 2, b.y + b.h - 34, 1.05, t);
        // stage label + ripe glow
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        if (bedIsRipe(bed)) {
          ctx.fillStyle = '#ffd23d';
          ctx.fillText(`✦ ${crop.name} RIPE — click to harvest! ✦`, b.x + b.w / 2, b.y + 20);
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.fillText(`${crop.name} · ${['Seed', 'Sprout', 'Growing', 'Mature', 'Almost ripe'][stage]}`, b.x + b.w / 2, b.y + 20);
        }
        ctx.textAlign = 'left';
        if (bed.moisture < 20) {
          ctx.fillStyle = '#ffb347';
          ctx.font = 'bold 12px Georgia, serif';
          ctx.fillText('⚠ dry soil!', b.x + 12, b.y + 36);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.font = 'italic 14px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty bed', b.x + b.w / 2, b.y + b.h / 2 - 6);
        ctx.font = '12px Georgia, serif';
        ctx.fillText('click to plant', b.x + b.w / 2, b.y + b.h / 2 + 14);
        ctx.textAlign = 'left';
      }
      if (hovered) {
        ctx.strokeStyle = '#ffd23d';
        ctx.lineWidth = 3;
        roundRect(ctx, b.x, b.y, b.w, b.h, 12);
        ctx.stroke();
      }
    }
  }
}

function drawBottomBar(ctx, garden) {
  const y = H - BOTTOM_H;
  ctx.fillStyle = 'rgba(20, 40, 22, 0.92)';
  ctx.fillRect(0, y, W, BOTTOM_H);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const msg = garden.messageTimer > 0 ? garden.message : 'Tip: water every day — dry soil slows growth.';
  ctx.fillText(`💬 ${msg}`, 18, y + 18);
  ctx.fillStyle = '#c8f7c5';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Keys: 1–5 seeds • W water • H harvest • N next day • R restart • M mute', 18, y + 44);
  // Next Day button
  ctx.fillStyle = '#ffd23d';
  roundRect(ctx, W - 220, y + 10, 200, 44, 10);
  ctx.fill();
  ctx.fillStyle = '#1c2b1c';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  const label = garden.over ? 'Season over!' : '☀ Next Day (N)';
  ctx.fillText(label, W - 120, y + 33);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// --- screens ----------------------------------------------------------------

function drawTitle(ctx, garden, t) {
  drawPlay(ctx, garden, t, -1, null, true);
  ctx.fillStyle = 'rgba(10, 30, 12, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('🌱 Sprout & Season 🌱', W / 2, 170);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px Georgia, serif';
  ctx.fillText('Grow a garden through four seasons — plant, water, harvest, earn!', W / 2, 225);
  ctx.fillStyle = '#c8f7c5';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Radishes in 2 days, pumpkins in 6 — spend coins wisely, keep the soil moist,', W / 2, 300);
  ctx.fillText('and harvest before the 28-day year ends. Winter slows everything down!', W / 2, 330);
  ctx.fillStyle = '#ffd23d';
  roundRect(ctx, W / 2 - 190, 380, 380, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#1c2b1c';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('▶  Click or press Enter to play', W / 2, 419);
  ctx.fillStyle = '#ffffff';
  ctx.font = '17px Georgia, serif';
  ctx.fillText('Mouse: click a bed to plant / water / harvest      Keys: 1–5 seeds, W water, H harvest, N next day, R restart', W / 2, 490);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, garden, t) {
  drawPlay(ctx, garden, t, -1, null, true);
  ctx.fillStyle = 'rgba(10, 30, 12, 0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('🌻 The Season Is Over! 🌻', W / 2, 150);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Final score: ${garden.score}`, W / 2, 220);
  const rows = [
    `Crops harvested: ${garden.harvested}`,
    `Coins earned: ${garden.earned}c   •   Coins spent on seeds: ${garden.spent}c`,
    `Seeds planted: ${garden.planted}   •   Times watered: ${garden.watered}`,
    `Coins left in pocket: ${garden.coins}c`,
  ];
  ctx.font = '22px Georgia, serif';
  rows.forEach((row, i) => ctx.fillText(row, W / 2, 280 + i * 40));
  const verdict =
    garden.score >= 1500 ? 'A legendary gardener! The village feasts all winter.'
    : garden.score >= 900 ? 'A fine harvest — the pantry is full!'
    : garden.score >= 400 ? 'A modest garden, but the soil is richer now.'
    : 'A tough year… the seeds will sprout again next spring.';
  ctx.fillStyle = '#c8f7c5';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(verdict, W / 2, 470);
  ctx.fillStyle = '#ffd23d';
  roundRect(ctx, W / 2 - 170, 520, 340, 56, 12);
  ctx.fill();
  ctx.fillStyle = '#1c2b1c';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('↻  Press R to play again', W / 2, 555);
  ctx.textAlign = 'left';
}

// --- main draw ---------------------------------------------------------------

export function drawPlay(ctx, garden, t, hoverBed, mouse, dimmed) {
  const { season } = seasonForDay(garden.day);
  // sky + grass background
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, TOP_H, W, H - TOP_H);
  // decorative flowers on the grass edge
  for (let i = 0; i < 14; i++) {
    const fx = 300 + ((i * 67) % 940);
    const fy = TOP_H + 8 + (i % 2) * 4;
    drawFlower(ctx, fx, fy, 4, i % 2 ? '#ff8fb3' : '#ffffff', '#ffd23d');
  }
  drawShop(ctx, garden);
  drawBeds(ctx, garden, t, hoverBed);
  drawCalendarStrip(ctx, garden);
  drawBottomBar(ctx, garden);
  drawTopBar(ctx, garden, false);
  // watering can follows the mouse when watering
  if (mouse && garden.tool === 'water') {
    drawWateringCan(ctx, mouse.x, mouse.y - 10, true, t);
  } else if (mouse && hoverBed >= 0 && garden.beds[hoverBed] && garden.beds[hoverBed].cropId) {
    drawWateringCan(ctx, mouse.x, mouse.y - 10, false, t);
  }
  if (garden.messageTimer > 0) garden.messageTimer -= 1;
}

export function draw(ctx, state) {
  const { garden, screen, t, hoverBed, mouse, muted } = state;
  if (screen === 'title') {
    drawTitle(ctx, garden, t);
  } else if (screen === 'end') {
    drawEnd(ctx, garden, t);
  } else {
    drawPlay(ctx, garden, t, hoverBed, mouse, false);
    // top bar redraw with real mute state
    drawTopBar(ctx, garden, muted);
  }
}
