// audio.js — tiny WebAudio synthesiser for card and combat sounds.
// No audio files: every sound is a few oscillators with an envelope,
// created lazily after the first user gesture so autoplay rules pass.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = Boolean(value);
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return context;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

function tone(freq, start, length, type, gainPeak, slideTo) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playCardSound(suit) {
  const base = { ember: 220, tide: 330, grove: 262, storm: 440 }[suit] || 300;
  tone(base, 0, 0.16, 'triangle', 0.12, base * 1.5);
  tone(base * 2, 0.03, 0.12, 'sine', 0.06);
}

export function playHitSound(big) {
  tone(big ? 90 : 140, 0, 0.22, 'sawtooth', 0.14, 55);
  tone(720, 0, 0.06, 'square', 0.04, 300);
}

export function playBlockSound() {
  tone(520, 0, 0.14, 'sine', 0.1, 780);
}

export function playHealSound() {
  tone(523, 0, 0.18, 'sine', 0.08);
  tone(659, 0.09, 0.18, 'sine', 0.08);
  tone(784, 0.18, 0.24, 'sine', 0.08);
}

export function playTurnSound() {
  tone(392, 0, 0.1, 'triangle', 0.07);
  tone(294, 0.08, 0.14, 'triangle', 0.07);
}

export function playVictoryFanfare() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.11));
  tone(1319, 0.55, 0.5, 'sine', 0.09);
}

export function playDefeatDirge() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.2, 0.4, 'sine', 0.1));
}

export function playClickSound() {
  tone(660, 0, 0.06, 'sine', 0.05);
}
