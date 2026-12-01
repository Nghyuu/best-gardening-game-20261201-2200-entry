# 🌱 Sprout & Season

[![best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Nghyuu/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Nghyuu/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete gardening game for the make.fun "best gardening game" bounty.
Plant seeds, keep the soil moist, harvest ripe crops and earn coins through
four seasons of a 28-day year. Vanilla JavaScript on Canvas 2D — no assets,
no network requests, no build step.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). You start with 30 coins and 12 empty beds.

- **Plant:** pick a seed in the Seed Shop (left), then click an empty bed.
- **Water:** click a planted bed, or press `W` and click — moist soil grows
  crops faster, dry soil almost stops them. Moisture decays each night.
- **Harvest:** ripe crops glow gold — click them (or press `H`) to collect
  coins and fill your harvest basket.
- **Next day:** press `N` or the Next Day button. Crops grow overnight,
  moisture decays, and every 7 days the season changes. Winter slows
  everything down; summer is the fastest season.
- **Win the year:** after 28 days the season ends and your harvest is scored.

## Crops

| Crop | Cost | Pays | Grows in | Notes |
| --- | --- | --- | --- | --- |
| Radish | 3c | 9c | 2 days | Fast and cheap |
| Carrot | 5c | 15c | 3 days | Steady earner |
| Tomato | 9c | 28c | 4 days | Thirsty — water often |
| Sunflower | 11c | 34c | 5 days | Tall and golden |
| Pumpkin | 14c | 52c | 6 days | Slowest, richest |

The real choice: plant cheap radishes now for quick coins, or save up for
pumpkins that pay best — if you can keep them watered through the season.

## Controls

- Mouse: click a bed to plant / water / harvest (by context), click a seed
  to select it, click Next Day to end the day.
- `1`–`5`: select a seed · `W`: watering can · `H`: harvest mode ·
  `P`: plant mode · `N`: next day · `R`: restart · `M`: mute.

## Screenshots

The four screenshots in `screenshots/` are real renders of the game taken
in headless Chrome at 1280×720, using the deterministic states
`?shot=start|play|harvest|end&seed=1`:

1. `1-play.png` — the garden mid-game (cover): crops at several stages,
   watering can in hand, seed shop, harvest basket and season calendar.
2. `2-harvest.png` — ripe crops ready to pick, full basket.
3. `3-start.png` — the title screen over a fresh garden.
4. `4-end.png` — the season summary after 28 days.

## Structure

- `game/index.html` — page shell, canvas + module loader
- `game/src/main.js` — bootstrap, game loop, state machine
- `game/src/crops.js` — crop definitions, seasons, growth stages
- `game/src/garden.js` — bed grid, moisture, plant/water/harvest, day advance
- `game/src/render.js` — all canvas drawing: beds, crops, can, HUD, calendar
- `game/src/input.js` — mouse + keyboard handling
- `game/src/audio.js` — WebAudio synth sound effects (no audio files)
- `game/src/ui.js` — HUD helpers + deterministic `?shot=` screenshot states
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to
  `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` via `vendor/makefun-game.ts`

## Sounds

All sound effects are synthesised with WebAudio (plant blip, water noise,
harvest chime, day jingle). Press `M` or the speaker button to mute.
