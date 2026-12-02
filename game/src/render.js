// render.js — draws the whole tower greenhouse on one canvas.
// Deep teal glass, warm wood terraces, bright crops: the tower is the hero.

import { CROPS, STAGE_NAMES, CROP_ORDER } from "./crops.js";
import { seasonName, isMarketDay } from "./garden.js";
import { WEATHER_ICON, WEATHER_LABEL, SEASON_COLORS } from "./weather.js";

const W = 1280;
const H = 720;

// ---- small drawing helpers ------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = "rgba(8,38,36,0.82)", stroke = "rgba(255,255,255,0.14)") {
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, align = "left", weight = "700") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

// ---- plants ---------------------------------------------------------------

// Draw one crop at its growth stage inside its plot.
function drawCrop(ctx, plot, crop) {
  const def = CROPS[crop.key];
  const cx = plot.x + plot.w / 2;
  const baseY = plot.y + plot.h - 12;
  const stage = crop.stage;
  if (stage === 0) {
    // A seed: two dots in the soil.
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath(); ctx.arc(cx - 6, baseY, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 6, baseY, 3, 0, Math.PI * 2); ctx.fill();
    return;
  }
  // Stem height grows with the stage; vines climb the trellis.
  const heights = [0, 22, 42, 60, 72];
  const hgt = heights[stage];
  const topY = baseY - hgt;
  ctx.strokeStyle = def.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  if (plot.kind === "vine") {
    ctx.bezierCurveTo(cx - 10, baseY - hgt * 0.4, cx + 10, baseY - hgt * 0.7, cx, topY);
  } else {
    ctx.lineTo(cx, topY);
  }
  ctx.stroke();
  // Leaves.
  const leafCount = stage + 1;
  ctx.fillStyle = def.leaf;
  for (let i = 0; i < leafCount; i++) {
    const ly = baseY - 10 - (i * (hgt - 8)) / Math.max(1, leafCount - 1);
    const side = i % 2 === 0 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(cx + side * 10, ly, 11, 6, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    // Flowers: white/yellow petals the bees visit.
    ctx.fillStyle = "#fff7c0";
    for (let i = 0; i < 3; i++) {
      const fx = cx + (i - 1) * 14;
      const fy = topY + 6 + (i % 2) * 8;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffb703";
      ctx.beginPath(); ctx.arc(fx, fy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff7c0";
    }
  }
  if (stage === 4) {
    // Ripe fruit, clustered along the stem.
    ctx.fillStyle = def.fruitColor;
    const fruits = plot.kind === "vine" ? 4 : 3;
    for (let i = 0; i < fruits; i++) {
      const fy = topY + 8 + i * ((baseY - topY - 14) / Math.max(1, fruits - 1));
      const fx = cx + (i % 2 === 0 ? -12 : 12);
      ctx.beginPath();
      if (crop.key === "carrot" || crop.key === "radish") {
        ctx.ellipse(cx + (i - 1) * 13, baseY - 5, 8, 11, 0, 0, Math.PI * 2);
      } else {
        ctx.arc(fx, fy, 8, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    // Ripe glow.
    ctx.strokeStyle = "rgba(255,240,120,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, topY + 4, 13, 0, Math.PI * 2); ctx.stroke();
  }
  // Aphids: little dark dots crawling on the leaves.
  if (crop.aphids > 0) {
    ctx.fillStyle = "#1c1c1c";
    for (let i = 0; i < crop.aphids; i++) {
      ctx.beginPath();
      ctx.arc(cx - 14 + i * 7, topY + 16 + (i % 2) * 6, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Bee-visited sparkle.
  if (crop.pollinated) {
    ctx.fillStyle = "#ffd60a";
    ctx.font = "14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✦", cx + 22, topY + 2);
  }
}

// ---- the tower ------------------------------------------------------------

function drawTower(ctx, garden) {
  // Greenhouse glass backdrop.
  const grad = ctx.createLinearGradient(0, 80, 0, 660);
  grad.addColorStop(0, "rgba(31,111,104,0.55)");
  grad.addColorStop(1, "rgba(16,64,58,0.75)");
  roundRect(ctx, 216, 80, 812, 566, 14);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(190,235,220,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Glass mullions.
  ctx.strokeStyle = "rgba(190,235,220,0.18)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(216 + i * 135, 80); ctx.lineTo(216 + i * 135, 646); ctx.stroke();
  }
  for (const plot of garden.plots) {
    // Wooden terrace shelf or soil bed.
    if (plot.kind === "vine") {
      ctx.fillStyle = "#7a4a26";
      roundRect(ctx, plot.x - 4, plot.y + plot.h - 14, plot.w + 8, 14, 5);
      ctx.fill();
      ctx.fillStyle = "#96603a";
      roundRect(ctx, plot.x - 4, plot.y + plot.h - 14, plot.w + 8, 5, 3);
      ctx.fill();
      // Trellis strings the vines climb.
      ctx.strokeStyle = "rgba(230,220,190,0.55)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const tx = plot.x + 22 + i * 44;
        ctx.beginPath(); ctx.moveTo(tx, plot.y + 4); ctx.lineTo(tx, plot.y + plot.h - 14); ctx.stroke();
      }
    } else {
      ctx.fillStyle = "#4a2f1a";
      roundRect(ctx, plot.x - 4, plot.y + plot.h - 16, plot.w + 8, 18, 6);
      ctx.fill();
      ctx.fillStyle = "#5d3d22";
      roundRect(ctx, plot.x - 4, plot.y + plot.h - 16, plot.w + 8, 6, 3);
      ctx.fill();
    }
    // Soil.
    ctx.fillStyle = "#3b2a18";
    roundRect(ctx, plot.x, plot.y + plot.h - 26, plot.w, 16, 6);
    ctx.fill();
    // Moisture tint: wet soil is darker.
    if (plot.moisture > 60) {
      ctx.fillStyle = "rgba(20,60,90,0.35)";
      roundRect(ctx, plot.x, plot.y + plot.h - 26, plot.w, 16, 6);
      ctx.fill();
    }
    // Plot label.
    text(ctx, plot.id, plot.x + 6, plot.y + 12, 10, "rgba(230,245,235,0.75)", "left", "700");
    // Crop or weed.
    if (plot.weed) {
      ctx.fillStyle = "#6b8e23";
      ctx.font = "22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🌿", plot.x + plot.w / 2, plot.y + plot.h - 30);
      text(ctx, "weed — click to compost", plot.x + plot.w / 2, plot.y + plot.h - 2, 9, "#cde8a0", "center", "600");
    }
    if (plot.crop) {
      drawCrop(ctx, plot, plot.crop);
      // Growth bar under the plot.
      const bw = 60;
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      roundRect(ctx, plot.x + plot.w / 2 - bw / 2, plot.y + plot.h - 6, bw, 5, 2);
      ctx.fill();
      ctx.fillStyle = plot.crop.stage === 4 ? "#ffd60a" : "#7ed957";
      roundRect(ctx, plot.x + plot.w / 2 - bw / 2, plot.y + plot.h - 6, bw * (plot.crop.growth / 100), 5, 2);
      ctx.fill();
      if (plot.crop.stage === 4) {
        text(ctx, "RIPE — harvest!", plot.x + plot.w / 2, plot.y + plot.h - 10, 10, "#ffe066", "center", "800");
      }
    }
  }
}

// ---- side panels ----------------------------------------------------------

function drawSeedPouch(ctx, garden, ui) {
  panel(ctx, 8, 80, 200, 566);
  text(ctx, "🎒 SEED POUCH", 108, 104, 14, "#ffe9a8", "center");
  let y = 128;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const key = CROP_ORDER[i];
    const def = CROPS[key];
    const sel = garden.selectedSeed === key && garden.tool === "seed";
    roundRect(ctx, 16, y, 184, 46, 8);
    ctx.fillStyle = sel ? "#2f7a5e" : "rgba(255,255,255,0.07)";
    ctx.fill();
    if (sel) { ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = def.fruitColor;
    ctx.beginPath(); ctx.arc(36, y + 23, 10, 0, Math.PI * 2); ctx.fill();
    text(ctx, def.name, 54, y + 19, 13, "#f2f7f2");
    text(ctx, `${def.seedPrice}c · ${def.daysToRipe}d · ${def.seasons.join("/")}`, 54, y + 36, 10, "#a8c8b8", "left", "500");
    text(ctx, `×${garden.seeds[key] || 0}`, 192, y + 27, 15, "#ffffff", "right");
    text(ctx, `${i + 1}`, 16, y + 14, 9, "#8fb8a5", "left", "700");
    y += 52;
  }
  // Tools.
  text(ctx, "🧰 TOOLS", 108, y + 16, 13, "#ffe9a8", "center");
  const tools = [
    ["water", "💧 Watering can (W)", garden.tank + " in tank"],
    ["harvest", "🧺 Harvest mode (H)", "click ripe crops"],
    ["compost", "🌱 Compost (" + garden.compost + ")", "fertilise a plot"],
    ["ladybug", "🐞 Ladybug (" + garden.ladybugs + ")", "eats aphids"],
  ];
  y += 24;
  for (const [tool, label, sub] of tools) {
    const sel = garden.tool === tool;
    roundRect(ctx, 16, y, 184, 34, 8);
    ctx.fillStyle = sel ? "#2f7a5e" : "rgba(255,255,255,0.07)";
    ctx.fill();
    if (sel) { ctx.strokeStyle = "#ffd60a"; ctx.lineWidth = 2; ctx.stroke(); }
    text(ctx, label, 24, y + 15, 12, "#f2f7f2");
    text(ctx, sub, 24, y + 29, 10, "#a8c8b8", "left", "500");
    y += 40;
  }
  ui.seedRows = CROP_ORDER.map((key, i) => ({ key, x: 16, y: 128 + i * 52, w: 184, h: 46 }));
  ui.toolRows = tools.map(([tool], i) => ({ tool, x: 16, y: 128 + CROP_ORDER.length * 52 + 24 + i * 40, w: 184, h: 34 }));
}

function drawRightPanel(ctx, garden, market, weather, ui) {
  panel(ctx, 1036, 80, 236, 566);
  text(ctx, "🧺 HARVEST BASKET", 1154, 104, 14, "#ffe9a8", "center");
  let y = 126;
  let any = false;
  for (const key of CROP_ORDER) {
    const n = garden.basket[key] || 0;
    if (n === 0) continue;
    any = true;
    const def = CROPS[key];
    ctx.fillStyle = def.fruitColor;
    ctx.beginPath(); ctx.arc(1056, y + 4, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${def.name} ×${n}`, 1070, y + 9, 12, "#f2f7f2");
    text(ctx, `${market.prices[key]}c ea`, 1256, y + 9, 12, "#ffd60a", "right");
    y += 22;
  }
  if (!any) text(ctx, "Empty — harvest ripe crops!", 1154, y + 8, 12, "#a8c8b8", "center", "500");
  y += 26;
  // Market.
  text(ctx, "🏪 MARKET DAY", 1154, y, 14, "#ffe9a8", "center");
  y += 20;
  if (isMarketDay(garden)) {
    text(ctx, "The stall is OPEN today!", 1154, y + 12, 13, "#7ed957", "center");
    y += 24;
    roundRect(ctx, 1048, y, 212, 34, 8);
    ctx.fillStyle = "#b8860b";
    ctx.fill();
    text(ctx, "SELL ALL  (" + market.lastEarned + "c last)", 1154, y + 22, 14, "#fff", "center", "800");
    ui.sellButton = { x: 1048, y, w: 212, h: 34 };
    y += 44;
  } else {
    text(ctx, `Next market: Day ${Math.ceil(garden.day / 7) * 7}`, 1154, y + 12, 12, "#a8c8b8", "center", "500");
    y += 24;
  }
  // Buy seeds at the stall.
  text(ctx, "Buy seeds:", 1048, y + 12, 11, "#cfe8d8", "left", "700");
  y += 18;
  for (const key of CROP_ORDER) {
    const def = CROPS[key];
    text(ctx, `${def.name}`, 1048, y + 12, 11, "#f2f7f2", "left", "500");
    text(ctx, `${market.seedPrices[key]}c`, 1256, y + 12, 11, "#ffd60a", "right");
    y += 17;
  }
  y += 8;
  // Weather forecast.
  text(ctx, "🌦 3-DAY FORECAST", 1154, y + 10, 13, "#ffe9a8", "center");
  y += 22;
  const days = [weather.today, ...weather.forecast];
  for (let i = 0; i < 3; i++) {
    const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : "Day +2";
    ctx.font = "20px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(WEATHER_ICON[days[i]], 1052, y + 18);
    text(ctx, `${label}: ${WEATHER_LABEL[days[i]]}`, 1084, y + 15, 12, "#f2f7f2");
    y += 28;
  }
  y += 6;
  // End day button.
  roundRect(ctx, 1048, y, 212, 40, 9);
  ctx.fillStyle = "#2f7a5e";
  ctx.fill();
  ctx.strokeStyle = "#7ed957"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "☀ END DAY  (Space)", 1154, y + 26, 15, "#ffffff", "center", "800");
  ui.endDayButton = { x: 1048, y, w: 212, h: 40 };
}

// ---- top bar + overlays ---------------------------------------------------

function drawTopBar(ctx, garden, weather) {
  panel(ctx, 8, 8, 1264, 60, "rgba(8,38,36,0.9)");
  text(ctx, "🌿 VERDANT SPIRE", 24, 46, 22, "#ffe9a8");
  text(ctx, `🪙 ${garden.coins} coins`, 300, 45, 18, "#ffd60a");
  text(ctx, `Day ${garden.day}`, 470, 45, 18, "#ffffff");
  // Season calendar strip: 4 seasons × 7 days.
  const seasons = ["Spring", "Summer", "Autumn", "Winter"];
  const sx = 580;
  text(ctx, seasonName(garden), sx, 28, 13, "#ffe9a8");
  for (let s = 0; s < 4; s++) {
    for (let d = 0; d < 7; d++) {
      const x = sx + s * 66 + d * 9;
      const y = 38;
      const done = s < garden.seasonIndex || (s === garden.seasonIndex && d < garden.dayInSeason);
      const cur = s === garden.seasonIndex && d === garden.dayInSeason - 1;
      ctx.fillStyle = cur ? "#ffd60a" : done ? SEASON_COLORS[["spring", "summer", "autumn", "winter"][s]].leaf : "rgba(255,255,255,0.18)";
      ctx.beginPath(); ctx.arc(x, y, cur ? 6 : 4, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, seasons[s].slice(0, 3), sx + s * 66 + 28, 58, 9, "#a8c8b8", "center", "600");
  }
  // Water tank.
  const tx = 900;
  text(ctx, "💧 Tank", tx, 28, 12, "#a8d8ff", "left", "700");
  roundRect(ctx, tx, 34, 130, 14, 7);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fill();
  ctx.fillStyle = "#4db2ff";
  roundRect(ctx, tx, 34, 130 * (garden.tank / garden.tankMax), 14, 7);
  ctx.fill();
  text(ctx, `${garden.tank}/${garden.tankMax}`, tx + 138, 46, 12, "#a8d8ff");
  // Weather today.
  text(ctx, `${WEATHER_ICON[weather.today]} ${WEATHER_LABEL[weather.today]}`, 1150, 45, 16, "#ffffff", "left", "700");
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloatingTexts(ctx, floats) {
  for (const f of floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
    text(ctx, f.text, f.x, f.y - f.t * 30, 15, f.color, "center", "800");
  }
  ctx.globalAlpha = 1;
}

export function render(ctx, state) {
  const { garden, market, weather, pests, particles, floats, ui, message, overlay } = state;
  const season = SEASON_COLORS[["spring", "summer", "autumn", "winter"][garden.seasonIndex]];
  // Sky.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, W, H);
  // Sun / clouds tint.
  if (weather.today === "rain") {
    ctx.fillStyle = "rgba(40,70,90,0.25)";
    ctx.fillRect(0, 0, W, H);
  } else if (weather.today === "storm") {
    ctx.fillStyle = "rgba(30,30,60,0.35)";
    ctx.fillRect(0, 0, W, H);
  }
  drawTopBar(ctx, garden, weather);
  drawSeedPouch(ctx, garden, ui);
  drawTower(ctx, garden);
  drawRightPanel(ctx, garden, market, weather, ui);
  // Bees and ladybugs.
  for (const bee of pests.bees) {
    ctx.fillStyle = "#ffd60a";
    ctx.beginPath(); ctx.arc(bee.x, bee.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c1c1c";
    ctx.fillRect(bee.x - 1, bee.y - 4, 2, 8);
  }
  for (const lb of pests.ladybugs) {
    ctx.fillStyle = "#d21f3c";
    ctx.beginPath(); ctx.arc(lb.x, lb.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c1c1c";
    ctx.beginPath(); ctx.arc(lb.x - 2, lb.y - 2, 1.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lb.x + 2, lb.y - 2, 1.2, 0, Math.PI * 2); ctx.fill();
  }
  drawParticles(ctx, particles);
  drawFloatingTexts(ctx, floats);
  // Watering can / basket cursor, drawn with shapes so it never depends
  // on an emoji font being installed.
  if (state.mouse) {
    const { x, y } = state.mouse;
    if (garden.tool === "water") {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "#3a7bd5";
      roundRect(ctx, -14, -10, 26, 18, 5);
      ctx.fill();
      ctx.strokeStyle = "#2b5ea7";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = "#3a7bd5";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(10, -4); ctx.lineTo(24, -14); ctx.stroke();
      ctx.fillStyle = "#7fb3e8";
      ctx.beginPath(); ctx.arc(26, -15, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#2b5ea7";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-14, -1, 8, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = "#7fd4ff";
      ctx.beginPath(); ctx.arc(29, -5, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(33, 1, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (garden.tool === "harvest") {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = "#8a5a2b";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -6, 12, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = "#b07a3e";
      ctx.beginPath();
      ctx.moveTo(-13, -6); ctx.lineTo(13, -6); ctx.lineTo(9, 10); ctx.lineTo(-9, 10);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#8a5a2b";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-13, -6); ctx.lineTo(13, -6); ctx.stroke();
      ctx.restore();
    }
  }
  // Message toast.
  if (message && message.t < 3) {
    ctx.globalAlpha = Math.min(1, 3 - message.t);
    panel(ctx, 340, 660, 600, 34, "rgba(8,38,36,0.92)");
    text(ctx, message.text, 640, 682, 14, "#ffffff", "center", "600");
    ctx.globalAlpha = 1;
  }
  // Hint bar.
  text(ctx, "1–6 seeds · W water · H harvest · C compost · L ladybug · Space end day · click a plot to act", 640, 712, 12, "rgba(255,255,255,0.85)", "center", "500");
  // Overlays.
  if (overlay) drawOverlay(ctx, overlay, garden, market);
}

function drawOverlay(ctx, overlay, garden, market) {
  ctx.fillStyle = "rgba(4,20,18,0.72)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 390, 170, 500, 380, "rgba(10,44,40,0.97)", "#7ed957");
  if (overlay.type === "day") {
    const r = overlay.report;
    text(ctx, `☀ Day ${garden.day - 1} complete`, 640, 220, 24, "#ffe9a8", "center");
    text(ctx, `🌱 ${r.grew} crops grew a stage`, 640, 268, 17, "#ffffff", "center", "500");
    text(ctx, `🌸 ${r.ripened} crops ripened`, 640, 298, 17, "#ffffff", "center", "500");
    if (r.rained) text(ctx, "☂ Rain refilled the tank (+30)", 640, 328, 17, "#a8d8ff", "center", "500");
    if (r.storm) text(ctx, "⛈ Storm! Some vines were battered", 640, 328, 17, "#ffb703", "center", "500");
    if (r.spoiled > 0) text(ctx, `🥀 ${r.spoiled} crops spoiled → compost`, 640, 358, 17, "#ffb703", "center", "500");
    text(ctx, `Now: Day ${garden.day} · ${seasonName(garden)} ${garden.dayInSeason}/7`, 640, 398, 16, "#7ed957", "center");
    text(ctx, "Press Space or click to keep gardening", 640, 500, 14, "#a8c8b8", "center", "500");
  } else if (overlay.type === "market") {
    text(ctx, "🏪 MARKET DAY", 640, 220, 26, "#ffe9a8", "center");
    text(ctx, "Prices move every market — sell high, buy seeds low.", 640, 252, 14, "#a8c8b8", "center", "500");
    let y = 290;
    for (const key of CROP_ORDER) {
      const def = CROPS[key];
      const n = garden.basket[key] || 0;
      text(ctx, `${def.name} — ${market.prices[key]}c each`, 470, y, 16, "#ffffff", "left", "500");
      text(ctx, n > 0 ? `you hold ${n}` : "—", 810, y, 16, "#ffd60a", "right", "600");
      y += 30;
    }
    text(ctx, `Coins: ${garden.coins}c`, 640, y + 16, 17, "#ffd60a", "center");
    text(ctx, "Click SELL ALL in the basket panel, or press Space to continue", 640, 500, 14, "#a8c8b8", "center", "500");
  }
}
