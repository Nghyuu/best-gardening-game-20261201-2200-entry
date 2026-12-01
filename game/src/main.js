// main.js — bootstrap + game loop + state machine for Sprout & Season.
// Loads the garden model, the renderer and the input, then runs the loop.
// URL params (?shot=start|play|harvest|end&seed=1) render fixed states for
// screenshots; with no params the game starts on its title screen.

import { newGarden } from './garden.js';
import { draw, W, H } from './render.js';
import { attachInput } from './input.js';
import { gardenForShot, shotParams } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = shotParams();
const hasShot = new URLSearchParams(window.location.search).has('shot');
const start = hasShot ? gardenForShot(params.shot, params.seed) : { garden: newGarden(), screen: 'title' };

// The one shared state object: garden model, screen, mouse and timing.
const state = {
  garden: start.garden,
  screen: start.screen,
  mouse: null,
  hoverBed: -1,
  showCan: false,
  muted: false,
  t: 0,
};

// In screenshot states the watering can should be visible in hand: park the
// mouse over a planted bed so render.js draws the can with droplets.
if (hasShot && params.shot === 'play') {
  state.mouse = { x: 700, y: 400 };
  state.hoverBed = 5;
}
if (hasShot && params.shot === 'harvest') {
  // park over the empty bed so the ripe crops stay fully visible
  state.mouse = { x: 1150, y: 560 };
  state.hoverBed = 11;
}

attachInput(canvas, state);

let last = performance.now();
function frame(now) {
  const dt = now - last;
  last = now;
  state.t += dt;
  ctx.clearRect(0, 0, W, H);
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Expose the state for debugging / automated play-tests.
window.__sprout = state;
