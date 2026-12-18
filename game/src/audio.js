// audio.js — tiny WebAudio synth: card snaps, hits, heals, win/lose flourishes.
// No audio files; everything is oscillators created on first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  deal()  { tone(520, 0.07, 'triangle', 0.06, 760); },
  play()  { tone(340, 0.1, 'triangle', 0.14, 620); tone(880, 0.08, 'sine', 0.07, null, 0.05); },
  hit()   { tone(160, 0.22, 'sawtooth', 0.16, 60); tone(90, 0.28, 'square', 0.1, 45, 0.02); },
  shield(){ tone(660, 0.18, 'sine', 0.1, 990); },
  heal()  { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.09, null, i * 0.09)); },
  draw()  { tone(740, 0.06, 'triangle', 0.05, 980); },
  oil()   { tone(440, 0.12, 'sine', 0.1, 880); },
  chain() { [784, 988, 1175].forEach((f, i) => tone(f, 0.16, 'triangle', 0.1, null, i * 0.06)); },
  deny()  { tone(180, 0.14, 'square', 0.08, 120); },
  win()   { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, null, i * 0.13)); },
  lose()  { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.13, null, i * 0.18)); },
};
