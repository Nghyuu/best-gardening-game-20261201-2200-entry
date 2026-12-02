// weather.js — the 3-day forecast and the turning seasons.

export const WEATHERS = ["sun", "rain", "storm"];

export const WEATHER_LABEL = {
  sun: "Sunny",
  rain: "Rain",
  storm: "Storm",
};

export const WEATHER_ICON = {
  sun: "☀",
  rain: "☂",
  storm: "⛈",
};

// A day's weather, weighted: sun is common, storms are rare.
export function rollWeather() {
  const r = Math.random();
  if (r < 0.62) return "sun";
  if (r < 0.9) return "rain";
  return "storm";
}

export function createWeather() {
  return {
    today: rollWeather(),
    forecast: [rollWeather(), rollWeather(), rollWeather()],
  };
}

// Slide the forecast forward one day.
export function advanceWeather(weather) {
  weather.today = weather.forecast.shift();
  weather.forecast.push(rollWeather());
  return weather;
}

export const SEASON_COLORS = {
  spring: { sky: "#9fd8c9", leaf: "#7ed957", accent: "#ff8fb3" },
  summer: { sky: "#a8e0f0", leaf: "#3fae4a", accent: "#ffb703" },
  autumn: { sky: "#e8c39a", leaf: "#e07b39", accent: "#d95d39" },
  winter: { sky: "#b9cfe0", leaf: "#5b8c7a", accent: "#7fb3d5" },
};
