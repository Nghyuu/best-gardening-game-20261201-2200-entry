// Wild Meadow — main: the game loop, canvas wiring and shot poses.
// One job: start the world, run frames, and hand input to the right place.

import { CANVAS_W, CANVAS_H } from './config.js';
import { newWorld, bloomCount } from './world.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { unlockAudio, setBeeHum } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const world = newWorld(Number.isFinite(seedParam) ? seedParam : 20261202);

const mouse = { x: null, y: null };

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(e);
  mouse.x = p.x;
  mouse.y = p.y;
});
canvas.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});
canvas.addEventListener('mousedown', (e) => {
  unlockAudio();
  const p = canvasPoint(e);
  handleClick(world, p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  if (e.key === ' ') e.preventDefault();
  unlockAudio();
  handleKey(world, e.key);
});
window.addEventListener('pointerdown', unlockAudio, { once: true });

// Screenshot poses: ?shot=cover|sow|bloom|dusk sets the world up before the first frame.
const shot = params.get('shot');
if (shot) applyShot(world, shot);

// Expose the world for play-testing and for the screenshot driver.
window.__meadow = { world, applyShot };

let lastHum = false;
function frame(t) {
  const blooms = bloomCount(world);
  const hum = blooms > 0 && !world.muted;
  if (hum !== lastHum) {
    setBeeHum(hum);
    lastHum = hum;
  }
  render(ctx, world, t, mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
