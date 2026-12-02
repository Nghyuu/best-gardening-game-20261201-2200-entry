// Wild Meadow — screenshot poses: deterministic setups for the four screenshots.
// One job: put the meadow in a photogenic state for each named shot.

import { FLOWERS, TUNING } from './config.js';
import { flowerById, stageOf, endDay } from './world.js';

// Plant a plot directly, skipping the seed economy (poses only, not gameplay).
function plant(world, i, flowerId, age, moisture = 0.9, weed = false) {
  const plot = world.plots[i];
  plot.flower = flowerId;
  plot.age = age;
  plot.moisture = moisture;
  plot.weed = weed;
}

// A meadow at several stages: seeds, sprouts, buds and blooms side by side.
function mixedMeadow(world) {
  plant(world, 0, 'cornflower', 2.0); // bloom
  plant(world, 1, 'poppy', 2.2); // bud
  plant(world, 2, 'foxglove', 3.6); // growing
  plant(world, 3, 'lupine', 1.2); // sprout
  plant(world, 4, 'poppy', 3.0); // bloom
  plant(world, 5, 'cornflower', 0.4); // seed
  plant(world, 6, 'foxglove', 5.0); // bloom
  plant(world, 7, 'lupine', 5.4); // bud
  plant(world, 8, 'cornflower', 1.0); // sprout
  plant(world, 9, 'poppy', 1.4); // growing
  plant(world, 10, 'foxglove', 2.0); // sprout
  plant(world, 11, 'lupine', 7.0); // bloom
  world.plots[3].weed = true;
  world.plots[9].weed = true;
  world.seeds = { cornflower: 5, poppy: 4, foxglove: 3, lupine: 2 };
  world.harvest = { cornflower: 3, poppy: 2, foxglove: 1, lupine: 0 };
  world.pollinators = [
    { kind: 'bee', x: 420, y: 200, tx: 500, ty: 240, speed: 0.6, phase: 0.5 },
    { kind: 'bee', x: 760, y: 260, tx: 700, ty: 300, speed: 0.7, phase: 2.1 },
    { kind: 'butterfly', x: 560, y: 180, tx: 620, ty: 220, speed: 0.5, phase: 1.2 },
    { kind: 'butterfly', x: 900, y: 340, tx: 840, ty: 300, speed: 0.5, phase: 3.4 },
    { kind: 'bee', x: 340, y: 380, tx: 400, ty: 340, speed: 0.6, phase: 4.0 },
  ];
  world.message = 'Watering can in hand — the meadow is coming alive.';
}

export function applyShot(world, name) {
  if (name === 'cover') {
    // Mid-play, day 9 of Summer: stages everywhere, can in hand, both inventories full.
    world.day = 9;
    world.tool = 'water';
    world.rainToday = false;
    mixedMeadow(world);
    world.message = 'Summer, day 9 — water the thirsty plots and watch the meadow bloom.';
  } else if (name === 'sow') {
    // Early Spring morning: fresh soil, first seeds going in.
    world.day = 2;
    world.tool = 'sow';
    world.selectedSeed = 1;
    plant(world, 0, 'cornflower', 0.3);
    plant(world, 1, 'cornflower', 0.2);
    plant(world, 4, 'poppy', 0.1);
    world.plots[5].moisture = 0.95;
    world.plots[6].moisture = 0.95;
    world.seeds = { ...TUNING.startSeeds };
    world.harvest = { cornflower: 0, poppy: 0, foxglove: 0, lupine: 0 };
    world.message = 'Spring, day 2 — poppy seed in hand. Sow it in the damp soil.';
  } else if (name === 'bloom') {
    // Late Summer: nearly every plot in bloom, pollinators everywhere.
    world.day = 13;
    world.tool = 'harvest';
    world.rainToday = false;
    for (let i = 0; i < 12; i++) {
      const f = FLOWERS[i % FLOWERS.length];
      plant(world, i, f.id, f.days);
    }
    world.seeds = { cornflower: 6, poppy: 5, foxglove: 4, lupine: 3 };
    world.harvest = { cornflower: 5, poppy: 4, foxglove: 2, lupine: 1 };
    world.pollinators = [];
    for (let b = 0; b < 10; b++) {
      world.pollinators.push({
        kind: b % 2 ? 'butterfly' : 'bee',
        x: 300 + b * 72,
        y: 170 + (b % 4) * 80,
        tx: 400, ty: 240,
        speed: 0.6, phase: b * 0.9,
      });
    }
    world.message = 'Summer, day 13 — the meadow is in full bloom. Harvest the ripe flowers!';
  } else if (name === 'dusk') {
    // End of a good day: the dusk summary over a blooming meadow.
    world.day = 10;
    world.tool = 'water';
    mixedMeadow(world);
    world.harvest = { cornflower: 4, poppy: 3, foxglove: 2, lupine: 1 };
    const summary = endDay(world);
    world.message = `Dusk falls on day ${summary.dayEnded}. ${summary.newBlooms} new bloom${summary.newBlooms === 1 ? '' : 's'} opened today.`;
  }
  // Keep the stage cache honest after direct planting.
  for (const plot of world.plots) void stageOf(plot);
  void flowerById;
}
