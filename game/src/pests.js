// pests.js — aphids, bees and ladybugs: the tower's small visitors.
// Aphids appear on crops and slow them; bees visit flowers and boost yield;
// ladybugs patrol and eat aphids. All of it is visible on the tower.

export function createPests() {
  return {
    bees: [],      // {plotId, x, y, vx, vy, t}
    ladybugs: [],  // {plotId, x, y, t}
  };
}

// Each new day, aphids may land on a random growing crop.
export function spawnDailyPests(garden, weather) {
  const growing = garden.plots.filter((p) => p.crop && p.crop.stage >= 1);
  if (growing.length === 0) return 0;
  let landed = 0;
  for (const plot of growing) {
    if (Math.random() < 0.18) {
      plot.crop.aphids = Math.min(5, plot.crop.aphids + 1);
      landed++;
    }
  }
  return landed;
}

// Bees drift toward flowering crops; a visit pollinates the crop.
export function updateBees(pests, garden, dt) {
  const flowering = garden.plots.filter((p) => p.crop && p.crop.stage === 3);
  // Spawn a bee when a flower is waiting and the sky is kind.
  if (flowering.length > 0 && pests.bees.length < 3 && Math.random() < dt * 0.25) {
    const plot = flowering[Math.floor(Math.random() * flowering.length)];
    pests.bees.push({
      plotId: plot.id,
      x: plot.x + Math.random() * plot.w,
      y: plot.y - 20,
      vx: (Math.random() - 0.5) * 30,
      vy: (Math.random() - 0.5) * 20,
      t: 0,
    });
  }
  for (const bee of pests.bees) {
    bee.t += dt;
    bee.x += bee.vx * dt + Math.sin(bee.t * 9) * 14 * dt;
    bee.y += bee.vy * dt + Math.cos(bee.t * 7) * 10 * dt;
    const plot = garden.plots.find((p) => p.id === bee.plotId);
    if (plot && plot.crop && plot.crop.stage === 3) {
      plot.crop.pollinated = true;
      plot.crop.bees = 1;
    }
  }
  pests.bees = pests.bees.filter((b) => b.t < 14);
}

// A ladybug walks a plot and nibbles aphids over time.
export function updateLadybugs(pests, garden, dt) {
  for (const lb of pests.ladybugs) {
    lb.t += dt;
    lb.x += Math.sin(lb.t * 2) * 6 * dt;
    const plot = garden.plots.find((p) => p.id === lb.plotId);
    if (plot && plot.crop && plot.crop.aphids > 0 && Math.random() < dt * 0.5) {
      plot.crop.aphids--;
    }
  }
  pests.ladybugs = pests.ladybugs.filter((lb) => lb.t < 20);
}

export function releaseLadybugVisual(pests, plot) {
  pests.ladybugs.push({
    plotId: plot.id,
    x: plot.x + plot.w / 2,
    y: plot.y + 10,
    t: 0,
  });
}
