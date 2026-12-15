// Tiny WebAudio chimes, synthesized live so the game ships no sound files.
let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = "sine", gain = 0.12) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function soundFind(combo) {
  const base = 660 + Math.min(combo, 8) * 45;
  tone(base, 0, 0.22, "sine", 0.14);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.1);
}

export function soundWrong() {
  tone(196, 0, 0.2, "triangle", 0.1);
  tone(147, 0.09, 0.26, "triangle", 0.09);
}

export function soundHint() {
  tone(880, 0, 0.16, "sine", 0.08);
  tone(1175, 0.1, 0.22, "sine", 0.07);
}

export function soundWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.4, "sine", 0.12));
}

export function soundTick() {
  tone(1047, 0, 0.07, "square", 0.035);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
