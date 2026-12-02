// audio.js — tiny WebAudio synth for planting, watering, harvest and coins.
// No audio files: every sound is a few oscillators shaped in code.

export function createAudio() {
  return { ctx: null, enabled: true, muted: false };
}

function ensureCtx(audio) {
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
  }
  if (audio.ctx.state === "suspended") audio.ctx.resume();
  return audio.ctx;
}

// One short tone: frequency, duration, wave shape, volume.
export function blip(audio, freq, dur = 0.12, type = "sine", vol = 0.15, slideTo = null) {
  if (audio.muted) return;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur + 0.02);
}

export const sfx = {
  plant(audio) { blip(audio, 320, 0.1, "triangle", 0.18, 520); },
  water(audio) {
    blip(audio, 900, 0.25, "sine", 0.08, 300);
    blip(audio, 1200, 0.18, "sine", 0.05, 400);
  },
  harvest(audio) { blip(audio, 660, 0.1, "triangle", 0.18); blip(audio, 880, 0.14, "triangle", 0.18); },
  coin(audio) { blip(audio, 1320, 0.08, "square", 0.08); blip(audio, 1760, 0.12, "square", 0.08); },
  squish(audio) { blip(audio, 180, 0.08, "sawtooth", 0.12, 90); },
  error(audio) { blip(audio, 160, 0.15, "square", 0.08, 120); },
  dayEnd(audio) { blip(audio, 523, 0.15, "triangle", 0.15); blip(audio, 784, 0.2, "triangle", 0.15); },
  market(audio) { blip(audio, 440, 0.1, "triangle", 0.15); blip(audio, 554, 0.1, "triangle", 0.15); blip(audio, 659, 0.16, "triangle", 0.15); },
};
