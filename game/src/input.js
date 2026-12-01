// input.js — mouse + keyboard handling for Sprout & Season.
// Converts canvas pixels to game coordinates and maps clicks/keys to actions.

import { CROPS } from './crops.js';
import { bedAt, BED_AREA, TOP_H, W, H } from './render.js';
import { clickBed, nextDay, restartGarden, setMessage } from './garden.js';
import { sfx, toggleMute, unlockAudio } from './audio.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function shopCropAt(px, py) {
  // seed shop rows: same geometry as render.js drawShop
  const y0 = TOP_H + 12 + 66;
  if (px < 20 || px > 244) return null;
  for (let i = 0; i < CROPS.length; i++) {
    const top = y0 + i * 70;
    if (py >= top && py <= top + 62) return CROPS[i];
  }
  return null;
}

function nextDayAt(px, py) {
  return px >= W - 220 && px <= W - 20 && py >= H - 64 + 10 && py <= H - 64 + 54;
}

function muteAt(px, py) {
  return px >= 1216 && px <= 1264 && py >= 12 && py <= 54;
}

export function attachInput(canvas, state) {
  const garden = () => state.garden;

  function handleClick(pos) {
    unlockAudio();
    if (state.screen === 'title') {
      state.screen = 'play';
      sfx.click();
      return;
    }
    if (state.screen === 'end') return;
    if (muteAt(pos.x, pos.y)) {
      state.muted = toggleMute();
      return;
    }
    if (nextDayAt(pos.x, pos.y)) {
      advanceDay(state);
      return;
    }
    const shopCrop = shopCropAt(pos.x, pos.y);
    if (shopCrop) {
      garden().selectedCrop = shopCrop.id;
      garden().tool = 'plant';
      setMessage(garden(), `${shopCrop.name} selected — click an empty bed to plant.`);
      sfx.click();
      return;
    }
    const bed = bedAt(pos.x, pos.y);
    if (bed >= 0) {
      const before = garden().coins;
      const ok = clickBed(garden(), bed);
      if (ok) {
        const b = garden().beds[bed];
        if (b.cropId && garden().coins < before) sfx.plant();
        else if (b.cropId) sfx.water();
        else sfx.harvest();
        if (garden().coins > before) sfx.coin();
      } else {
        sfx.error();
      }
    }
  }

  canvas.addEventListener('click', (event) => {
    handleClick(canvasPos(canvas, event));
  });

  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    state.mouse = pos;
    state.hoverBed = bedAt(pos.x, pos.y);
    if (pos.x >= BED_AREA.x && pos.x <= BED_AREA.x + BED_AREA.w) {
      state.showCan = true;
    }
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouse = null;
    state.hoverBed = -1;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    unlockAudio();
    const g = garden();
    const key = event.key.toLowerCase();
    if (state.screen === 'title') {
      if (key === 'enter' || key === ' ') {
        state.screen = 'play';
        sfx.click();
      }
      return;
    }
    if (key === 'r') {
      state.garden = restartGarden();
      state.screen = 'play';
      setMessage(state.garden, 'A fresh garden! Pick a seed and plant away.');
      sfx.click();
      return;
    }
    if (state.screen === 'end') return;
    if (key === 'm') {
      state.muted = toggleMute();
      return;
    }
    if (key >= '1' && key <= '5') {
      const crop = CROPS[Number(key) - 1];
      if (crop) {
        g.selectedCrop = crop.id;
        g.tool = 'plant';
        setMessage(g, `${crop.name} selected — click an empty bed to plant.`);
        sfx.click();
      }
      return;
    }
    if (key === 'w') {
      g.tool = 'water';
      setMessage(g, 'Watering can ready — click a planted bed to water it.');
      sfx.click();
      return;
    }
    if (key === 'h') {
      g.tool = 'harvest';
      setMessage(g, 'Harvest mode — click a ripe crop to pick it.');
      sfx.click();
      return;
    }
    if (key === 'p') {
      g.tool = 'plant';
      setMessage(g, 'Planting mode — click an empty bed.');
      sfx.click();
      return;
    }
    if (key === 'n') {
      advanceDay(state);
    }
  });
}

export function advanceDay(state) {
  const g = state.garden;
  const wasSeason = g.day;
  const ok = nextDay(g);
  if (!ok) return;
  if (g.over) {
    state.screen = 'end';
    sfx.season();
  } else if (Math.floor((g.day - 1) / 7) !== Math.floor((wasSeason - 1) / 7)) {
    sfx.season();
  } else {
    sfx.day();
  }
}
