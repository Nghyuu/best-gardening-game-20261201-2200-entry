// audio.js — tiny WebAudio synth: all sounds are generated, no audio files.
// Created lazily on first user gesture so browsers allow playback.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensureCtx();
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, lowpass) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  plant() {
    tone(220, 0.12, 'sine', 0.25, 0, 330);
    tone(440, 0.1, 'triangle', 0.12, 0.05);
  },
  water() {
    noiseBurst(0.35, 0.22, 1400);
    tone(520, 0.18, 'sine', 0.08, 0.05, 760);
  },
  harvest() {
    tone(523, 0.12, 'triangle', 0.22);
    tone(659, 0.12, 'triangle', 0.22, 0.08);
    tone(784, 0.22, 'triangle', 0.25, 0.16);
  },
  coin() {
    tone(988, 0.09, 'square', 0.08);
    tone(1319, 0.16, 'square', 0.08, 0.07);
  },
  error() {
    tone(160, 0.15, 'sawtooth', 0.12, 0, 110);
  },
  day() {
    tone(392, 0.14, 'triangle', 0.2);
    tone(523, 0.14, 'triangle', 0.2, 0.12);
    tone(659, 0.2, 'triangle', 0.2, 0.24);
  },
  season() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.2, i * 0.1));
  },
  click() {
    tone(700, 0.05, 'sine', 0.12);
  },
};
