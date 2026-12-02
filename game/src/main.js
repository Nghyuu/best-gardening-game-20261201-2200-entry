// main.js — boot and game loop for Verdant Spire.
// Wires the garden, weather, pests, market, input, audio and renderer
// together, and ends each day with a clean summary overlay.

import { createGarden, advanceDay, isMarketDay } from "./garden.js";
import { createWeather, advanceWeather } from "./weather.js";
import { createPests, spawnDailyPests, updateBees, updateLadybugs } from "./pests.js";
import { createMarket, rollPrices } from "./market.js";
import { createAudio, sfx } from "./audio.js";
import { render } from "./render.js";
import { handleClick, handleKey } from "./input.js";
import { createUiState, applyShotHook } from "./ui.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// ---- whole-game state -----------------------------------------------------
const state = {
  garden: createGarden(),
  weather: createWeather(),
  pests: createPests(),
  market: createMarket(),
  audio: createAudio(),
  ui: createUiState(),
  particles: [],
  floats: [],
  message: { text: "Welcome to Verdant Spire! Pick a seed, click a plot to plant.", t: 0 },
  overlay: null,
  mouse: { x: 640, y: 360 },
  endDay,
};

function endDay() {
  const { garden, weather, market, audio } = state;
  if (state.overlay && state.overlay.type === "day") return;
  const report = advanceDay(garden, weather);
  advanceWeather(weather);
  const aphids = spawnDailyPests(garden, weather);
  if (aphids > 0) {
    report.aphids = aphids;
  }
  if (isMarketDay(garden)) {
    rollPrices(market);
    sfx.market(audio);
    state.overlay = { type: "market" };
  } else {
    sfx.dayEnd(audio);
    state.overlay = { type: "day", report };
  }
  state.message = { text: "", t: 99 };
}

// ---- input wiring ---------------------------------------------------------
function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (canvas.width / rect.width),
    y: (evt.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener("mousemove", (evt) => {
  state.mouse = canvasPos(evt);
});

canvas.addEventListener("click", (evt) => {
  const pos = canvasPos(evt);
  handleClick(state, pos.x, pos.y);
});

window.addEventListener("keydown", (evt) => {
  if (evt.key === " " ) evt.preventDefault();
  handleKey(state, evt.key);
});

// ---- frame loop -----------------------------------------------------------
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  updateBees(state.pests, state.garden, dt);
  updateLadybugs(state.pests, state.garden, dt);

  for (const p of state.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
  }
  state.particles = state.particles.filter((p) => p.t < p.life);

  for (const f of state.floats) f.t += dt;
  state.floats = state.floats.filter((f) => f.t < f.life);

  if (state.message) state.message.t += dt;

  render(ctx, state);
  requestAnimationFrame(frame);
}

// Screenshot debug hook: ?shot=cover|planting|market|season pre-seeds a scene.
applyShotHook(state);

// Expose a tiny handle so automated play-tests can poke the game.
window.__verdant = {
  state,
  endDay,
  click: (x, y) => handleClick(state, x, y),
};

requestAnimationFrame(frame);
