# Verdant Spire — Best Gardening Game

A vertical tower greenhouse gardening game: climb the trellis terraces, grow beans, peas, tomatoes and grapes upward, tend root crops in the ground beds, keep the water tank full, compost the weeds, welcome the bees, squish the aphids, and sell the harvest on Market Day.

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Nghyuu/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Nghyuu/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

## How to play

- Pick a seed from the seed pouch (keys 1–6), click a plot to plant.
- Water with the watering can (W) — the can stays in hand while you water.
- Crops grow through five visible stages; harvest ripe crops (H) into the basket.
- Every 7th day is Market Day: sell the harvest at that day's prices for coins.
- Keep the rain barrel full, compost weeds into fertiliser, let bees pollinate, and watch the 3-day forecast — storms batter unprotected vines.
- Seasons change what grows best. Space ends the day.

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with `buildDossier`.
- `game/` — the playable game as static files (Canvas 2D, vanilla JS, no network).
- `screenshots/` — real renders of the game.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `serve.ts` — serves `game/` locally for play-testing.

## License

MIT — see `LICENSE`.
