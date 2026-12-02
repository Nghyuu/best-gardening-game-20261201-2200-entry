// Wild Meadow — sound: every effect is synthesised with WebAudio.
// One job: sow rustle, water trickle, bloom chime, weed tug, bee hum. No audio files.

let ctx = null;
let humNodes = null;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when = 0, slideTo = null) {
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq, when = 0) {
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  sow() {
    noiseBurst(0.18, 0.25, 2400);
    noiseBurst(0.12, 0.15, 3200, 0.08);
  },
  water() {
    // a falling trickle: three descending droplet tones over soft noise
    noiseBurst(0.5, 0.10, 900);
    tone(880, 0.12, 'sine', 0.12, 0.0, 520);
    tone(740, 0.12, 'sine', 0.10, 0.12, 440);
    tone(620, 0.16, 'sine', 0.10, 0.24, 360);
  },
  harvest() {
    tone(523, 0.14, 'triangle', 0.18);
    tone(784, 0.2, 'triangle', 0.18, 0.09);
  },
  bloom() {
    tone(659, 0.18, 'sine', 0.16);
    tone(988, 0.3, 'sine', 0.14, 0.1);
    tone(1319, 0.35, 'sine', 0.08, 0.2);
  },
  weed() {
    noiseBurst(0.14, 0.2, 500);
    tone(220, 0.12, 'sawtooth', 0.06, 0.0, 130);
  },
  click() {
    tone(660, 0.06, 'square', 0.05);
  },
  dusk() {
    tone(392, 0.4, 'sine', 0.12);
    tone(330, 0.5, 'sine', 0.1, 0.18);
    tone(262, 0.7, 'sine', 0.1, 0.36);
  },
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.15, i * 0.12));
  },
  error() {
    tone(180, 0.15, 'square', 0.06, 0, 140);
  },
};

// A soft bee hum that fades in while blooms are on screen, out when none are.
export function setBeeHum(on) {
  const ac = audioCtx();
  if (!ac) return;
  if (on && !humNodes) {
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 190;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 6;
    const lfoGain = ac.createGain();
    lfoGain.gain.value = 12;
    lfo.connect(lfoGain).connect(osc.frequency);
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.018, ac.currentTime + 1.2);
    osc.connect(filter).connect(g).connect(ac.destination);
    osc.start();
    lfo.start();
    humNodes = { osc, lfo, g };
  } else if (!on && humNodes) {
    const { osc, lfo, g } = humNodes;
    humNodes = null;
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.6);
    setTimeout(() => {
      try { osc.stop(); lfo.stop(); } catch { /* already stopped */ }
    }, 700);
  }
}

export function unlockAudio() {
  audioCtx();
}
