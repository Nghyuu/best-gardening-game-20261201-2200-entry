# Wild Meadow — a wildflower gardening game

[![bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Nghyuu/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Nghyuu/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Restore a wildflower meadow, one plot at a time. Sow native wildflowers on a
12-plot meadow, water them, pull the invasive weeds that spread to neighbouring
plots, and welcome the bees and butterflies that visit your blooms and boost
growth nearby. Rain and soil richness carry between days, and a four-season
calendar (Spring, Summer, Autumn, Winter — seven days each) favours a different
flower every season, so every sowing is a real choice between what grows now
and what the season rewards. Reach 100% meadow health to restore the meadow.

## How to play

- **Sow** — pick a seed from the seed pouch (keys 1–4), click a plot.
  Cornflower blooms in 2 days, poppy in 3, foxglove in 5, lupine in 7.
- **Water** — take the watering can (W), click a plot. Damp soil grows faster;
  rain waters everything for free.
- **Harvest** — take the basket (H), click a ripe bloom. A harvest earns a
  bloom for the basket and a seed of the same flower back.
- **Pull weeds** — take the puller (P), click a weed. Weeds choke growth and
  spread to neighbours overnight.
- **End Day** — Space, or the End Day button. Each dusk brings a summary:
  blooms opened, pollinators hosted, weeds, and meadow health.

## Details

- Canvas 2D, vanilla JavaScript, zero assets and zero network requests.
  Every sound (sow rustle, water trickle, bloom chime, bee hum) is
  synthesised live with WebAudio.
- Open `game/index.html` in desktop Chrome and play. Screenshot poses are
  available as `?shot=cover|sow|bloom|dusk`.

## Files

- `game/index.html` — the page that loads the game.
- `game/src/config.js` — flowers, seasons, tuning, screen layout.
- `game/src/world.js` — plots, moisture, inventory, days, weeds, pollinators.
- `game/src/input.js` — mouse and keyboard.
- `game/src/render.js` — all canvas drawing.
- `game/src/main.js` — game loop and wiring.
- `game/src/audio.js` — WebAudio synth sound effects.
- `game/src/shots.js` — screenshot pose presets.
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with the vendored make.fun library.
