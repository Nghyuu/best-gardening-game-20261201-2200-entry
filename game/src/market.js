// market.js — Market Day: every 7th day the stall opens and prices move.
// Prices drift each market day; selling is how seeds are earned back.

import { CROPS, CROP_ORDER } from "./crops.js";

export function createMarket() {
  const prices = {};
  for (const key of CROP_ORDER) prices[key] = CROPS[key].sellPrice;
  return {
    prices,
    open: false,
    seedPrices: Object.fromEntries(CROP_ORDER.map((k) => [k, CROPS[k].seedPrice])),
    ladybugPrice: 5,
    lastSold: 0,
    lastEarned: 0,
  };
}

// Prices wobble ±30% each Market Day so timing matters.
export function rollPrices(market) {
  for (const key of CROP_ORDER) {
    const base = CROPS[key].sellPrice;
    const wobble = 0.7 + Math.random() * 0.6;
    market.prices[key] = Math.max(1, Math.round(base * wobble));
  }
}

// Sell everything in the basket at today's prices.
export function sellBasket(garden, market) {
  let earned = 0;
  let sold = 0;
  for (const key of CROP_ORDER) {
    const n = garden.basket[key] || 0;
    if (n > 0) {
      earned += n * market.prices[key];
      sold += n;
      garden.basket[key] = 0;
    }
  }
  garden.coins += earned;
  market.lastSold = sold;
  market.lastEarned = earned;
  return { sold, earned };
}

// Buy seeds (or a ladybug) with coins.
export function buySeed(garden, market, key, count = 1) {
  const price = market.seedPrices[key] * count;
  if (garden.coins < price) return `Not enough coins — ${CROPS[key].name} seeds cost ${price}c.`;
  garden.coins -= price;
  garden.seeds[key] = (garden.seeds[key] || 0) + count;
  return `Bought ${count}× ${CROPS[key].name} seeds for ${price}c.`;
}

export function buyLadybug(garden, market) {
  if (garden.coins < market.ladybugPrice) return "Ladybugs cost 5c — not enough coins.";
  garden.coins -= market.ladybugPrice;
  garden.ladybugs += 1;
  return "Bought a ladybug — it will patrol for aphids.";
}
