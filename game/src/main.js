// Senja Kembar — spot the difference between two near-identical paintings.
// Click a difference on either panel; find them all before the lantern timer
// runs out. Four scenes, hints, combos, keyboard play and synthesized sound.
import { SCENES, PANEL_W, PANEL_H, SCORE } from "./config.js";
import { paintScene } from "./paint.js";
import { soundFind, soundWrong, soundHint, soundWin, soundTick, toggleMute, isMuted } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
const PANELS = [{ x: 24, y: 116 }, { x: 656, y: 116 }];
const params = new URLSearchParams(location.search);
const shotMode = params.has("shot");

const state = {
  scene: 0,
  found: new Set(),
  score: 0,
  combo: 0,
  bestCombo: 0,
  hintsLeft: SCENES[0].hints,
  secondsLeft: SCENES[0].seconds,
  mode: "playing", // playing | paused | sceneDone | timeUp | finished
  toast: "Klik perbedaan pada salah satu lukisan!",
  toastUntil: 0,
  hintIndex: -1,
  hintUntil: 0,
  wrongMarks: [],
  particles: [],
  shakeUntil: 0,
  shakePanel: 0,
  cursor: { panel: 0, x: 300, y: 230, visible: false },
  sceneScores: [0, 0, 0, 0],
  lastTickSecond: -1,
  startedAt: performance.now(),
};

function scene() { return SCENES[state.scene]; }
function remaining() { return scene().diffs.length - state.found.size; }

function loadScene(index, keepScore = true) {
  state.scene = Math.max(0, Math.min(SCENES.length - 1, index));
  state.found = new Set();
  state.combo = 0;
  state.hintsLeft = scene().hints;
  state.secondsLeft = scene().seconds;
  state.mode = "playing";
  state.hintIndex = -1;
  state.wrongMarks = [];
  state.particles = [];
  state.lastTickSecond = -1;
  if (!keepScore) { state.score = 0; state.sceneScores = [0, 0, 0, 0]; }
  toast(scene().name + " — temukan " + scene().diffs.length + " perbedaan!");
}

function toast(text, seconds = 3.2) {
  state.toast = text;
  state.toastUntil = performance.now() + seconds * 1000;
}

function burst(panel, x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(a) * (40 + (i % 5) * 22),
      vy: Math.sin(a) * (40 + (i % 5) * 22) - 30,
      born: performance.now(), life: 750,
      color: ["#ffd23f", "#ffb347", "#ff9ecb", "#7ad9c2"][i % 4],
    });
  }
}

function guess(panel, x, y) {
  if (state.mode !== "playing") return;
  const diffs = scene().diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < d.r + 14 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = SCORE.find + (state.combo - 1) * SCORE.comboStep;
    state.score += gained;
    state.sceneScores[state.scene] += gained;
    if (state.hintIndex === best) state.hintIndex = -1;
    burst(0, diffs[best].x, diffs[best].y);
    burst(1, diffs[best].x, diffs[best].y);
    soundFind(state.combo);
    toast("Ketemu! " + diffs[best].label + "  (+" + gained + ")");
    if (remaining() === 0) completeScene();
  } else {
    state.combo = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - SCORE.wrongSeconds);
    state.wrongMarks.push({ panel, x, y, born: performance.now() });
    state.shakePanel = panel;
    state.shakeUntil = performance.now() + 320;
    soundWrong();
    toast("Bukan di situ — waktu berkurang " + SCORE.wrongSeconds + " detik.");
    if (state.secondsLeft <= 0) timeUp();
  }
}

function completeScene() {
  const bonus = Math.round(state.secondsLeft) * SCORE.timeBonusPerSecond;
  state.score += bonus;
  state.sceneScores[state.scene] += bonus;
  soundWin();
  state.mode = state.scene === SCENES.length - 1 ? "finished" : "sceneDone";
  toast("Semua perbedaan ketemu! Bonus waktu +" + bonus + ".");
}

function timeUp() {
  state.mode = "timeUp";
  soundWrong();
  toast("Waktu habis — masih ada " + remaining() + " perbedaan.");
}

function useHint() {
  if (state.mode !== "playing" || state.hintsLeft <= 0) {
    if (state.hintsLeft <= 0) toast("Petunjuk habis untuk babak ini.");
    return;
  }
  const open = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hintIndex = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2400;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - SCORE.hintCost);
  soundHint();
  toast("Petunjuk menyala — lingkaran berdenyut di kedua lukisan. (-" + SCORE.hintCost + ")");
}

// ------------------------------------------------------------- drawing
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function text(str, x, y, size, color, align = "left", weight = "bold", font = "Georgia, serif") {
  ctx.font = weight + " " + size + "px " + font;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
function fmtTime(s) {
  const m = Math.floor(s / 60), sec = Math.ceil(s % 60);
  return m + ":" + String(sec === 60 ? 0 : sec).padStart(2, "0");
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#241839"); g.addColorStop(0.6, "#1b122e"); g.addColorStop(1, "#120b20");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % H;
    ctx.beginPath(); ctx.arc(x, y, i % 6 === 0 ? 1.8 : 1, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,230,190,.35)"; ctx.fill();
  }
}

function drawHud(now) {
  text("SENJA KEMBAR", 26, 34, 34, "#ffd98a");
  text(scene().name + " · " + scene().subtitle, 28, 70, 17, "#e8d3ae", "left", "normal");
  // remaining counter, the heart of the HUD
  const label = remaining() === 0 ? "SEMUA KETEMU!" : "SISA " + remaining() + " PERBEDAAN";
  rr(452, 14, 376, 62, 31, remaining() <= 2 && state.mode === "playing" ? "#8c2f45" : "#3d2b52");
  ctx.strokeStyle = "#e8b34b"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(452, 14, 376, 62, 31); ctx.stroke();
  text(label, 640, 38, 27, "#fff3cf", "center");
  // found pips
  const total = scene().diffs.length;
  const pipW = Math.min(26, 320 / total);
  const startX = 640 - (total * pipW) / 2 + pipW / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(startX + i * pipW, 64, 6, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(i) ? "#ffd23f" : "rgba(255,240,210,.22)";
    ctx.fill();
    if (state.found.has(i)) text("✓", startX + i * pipW, 65, 9, "#5d3a10", "center");
  }
  // score / combo / hints / timer
  text("SKOR " + state.score, 1254, 30, 26, "#ffd98a", "right");
  const comboText = state.combo >= 2 ? "Kombo ×" + state.combo + "  ·  " : "";
  text(comboText + "Petunjuk: " + "✦".repeat(state.hintsLeft) + "✧".repeat(scene().hints - state.hintsLeft),
    1254, 60, 17, "#e8d3ae", "right", "normal");
  const frac = Math.max(0, state.secondsLeft / scene().seconds);
  rr(26, 90, 1228, 12, 6, "rgba(255,240,210,.14)");
  const urgent = state.secondsLeft <= 30 && state.mode === "playing";
  const pulse = urgent ? 0.65 + 0.35 * Math.sin(now / 140) : 1;
  ctx.globalAlpha = pulse;
  rr(26, 90, 1228 * frac, 12, 6, urgent ? "#ff5a5a" : "#e8a13a");
  ctx.globalAlpha = 1;
  text("⏳ " + fmtTime(state.secondsLeft), 640, 96, 15, "#241839", "center");
}

function drawPanel(panel, alt, now) {
  const p = PANELS[panel];
  let shakeX = 0;
  if (state.shakePanel === panel && now < state.shakeUntil) {
    shakeX = Math.sin((state.shakeUntil - now) / 28) * 5;
  }
  ctx.save();
  ctx.translate(p.x + shakeX, p.y);
  // frame + shadow
  ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  rr(-6, -6, PANEL_W + 12, PANEL_H + 12, 16, "#6e4530");
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  rr(-2, -2, PANEL_W + 4, PANEL_H + 4, 13, "#e8b34b");
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 10); ctx.clip();
  paintScene(ctx, scene().id, alt, now / 1000);
  // hint ring
  if (state.hintIndex >= 0 && now < state.hintUntil) {
    const d = scene().diffs[state.hintIndex];
    const r = d.r + 12 + Math.sin(now / 160) * 7;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#7ad9ff"; ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);
    text("✦", d.x, d.y - r - 12, 22, "#bfeaff", "center");
  }
  // found markers on both paintings
  let n = 0;
  scene().diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    n += 1;
    const pulse = 1 + Math.sin(now / 420 + i) * 0.05;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,150,60,.55)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd23f"; ctx.fill();
    ctx.strokeStyle = "#8c5a10"; ctx.lineWidth = 2; ctx.stroke();
    text(String(n), d.x + d.r * 0.72, d.y - d.r * 0.72 + 1, 15, "#5d3a10", "center");
  });
  // wrong marks
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.born < 900);
  for (const m of state.wrongMarks) {
    if (m.panel !== panel) continue;
    const a = 1 - (now - m.born) / 900;
    ctx.globalAlpha = a;
    ctx.strokeStyle = "#ff5a5a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(m.x - 14, m.y - 14); ctx.lineTo(m.x + 14, m.y + 14);
    ctx.moveTo(m.x + 14, m.y - 14); ctx.lineTo(m.x - 14, m.y + 14);
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  // particles
  for (const pt of state.particles) {
    if (pt.panel !== panel) continue;
    const age = (now - pt.born) / 1000;
    const x = pt.x + pt.vx * age, y = pt.y + pt.vy * age + 130 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / (pt.life / 1000));
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = pt.color; ctx.fill(); ctx.globalAlpha = 1;
  }
  // keyboard reticle
  if (state.cursor.visible && state.cursor.panel === panel && state.mode === "playing") {
    const { x, y } = state.cursor;
    ctx.strokeStyle = "#bfeaff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 34, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 34, y);
    ctx.moveTo(x, y - 34); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 34);
    ctx.stroke();
  }
  ctx.restore();
  // panel label chip
  const chip = alt ? "LUKISAN B · ada yang berubah" : "LUKISAN A · aslinya";
  rr(p.x + 14, p.y + PANEL_H - 40, 252, 30, 15, "rgba(24,16,40,.78)");
  text(chip, p.x + 140, p.y + PANEL_H - 24, 15, "#ffe9c4", "center");
}

const BUTTONS = [
  { id: "hint", label: "✦ Petunjuk (H)", x: 26, w: 190 },
  { id: "restart", label: "↺ Ulangi (R)", x: 228, w: 170 },
  { id: "pause", label: "❚❚ Jeda (P)", x: 410, w: 160 },
  { id: "mute", label: "♪ Suara (M)", x: 582, w: 160 },
  { id: "next", label: "Babak Berikutnya ▸ (N)", x: 754, w: 300 },
];
function drawBottom(now) {
  for (const b of BUTTONS) {
    const active = (b.id === "next" && state.mode === "sceneDone") || (b.id === "pause" && state.mode === "paused");
    rr(b.x, 592, b.w, 46, 12, active ? "#e8a13a" : "#3d2b52");
    ctx.strokeStyle = "rgba(232,179,75,.6)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(b.x, 592, b.w, 46, 12); ctx.stroke();
    const label = b.id === "mute" && isMuted() ? "♪ Suara: mati (M)" : b.label;
    text(label, b.x + b.w / 2, 616, 18, active ? "#241839" : "#ffe9c4", "center");
  }
  // scene dots
  SCENES.forEach((s, i) => {
    const x = 1108 + i * 42;
    ctx.beginPath(); ctx.arc(x, 615, 16, 0, Math.PI * 2);
    ctx.fillStyle = i === state.scene ? "#ffd23f" : "#3d2b52"; ctx.fill();
    ctx.strokeStyle = "rgba(232,179,75,.7)"; ctx.lineWidth = 1.5; ctx.stroke();
    text(String(i + 1), x, 616, 16, i === state.scene ? "#241839" : "#ffe9c4", "center");
  });
  if (now < state.toastUntil || state.mode !== "playing") {
    text(state.toast, 640, 668, 20, "#fff3cf", "center", "normal");
  } else {
    text("Klik perbedaan di lukisan mana pun · panah + Enter untuk keyboard · Tab pindah lukisan",
      640, 668, 18, "#cbb894", "center", "normal");
  }
  text("4 babak · 38 perbedaan · petunjuk terbatas · klik salah memotong waktu",
    640, 698, 15, "#9a86b8", "center", "normal");
}

function drawOverlay() {
  if (state.mode === "playing") return;
  ctx.fillStyle = "rgba(14,9,26,.62)"; ctx.fillRect(0, 108, W, 484);
  rr(390, 196, 500, 300, 22, "#2b1d42");
  ctx.strokeStyle = "#e8b34b"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(390, 196, 500, 300, 22); ctx.stroke();
  if (state.mode === "paused") {
    text("❚❚ JEDA", 640, 280, 44, "#ffd98a", "center");
    text("Tekan P atau klik Jeda untuk lanjut.", 640, 340, 20, "#e8d3ae", "center", "normal");
    return;
  }
  if (state.mode === "timeUp") {
    text("⏳ WAKTU HABIS", 640, 262, 42, "#ff9a8a", "center");
    text("Masih ada " + remaining() + " perbedaan yang bersembunyi.", 640, 316, 21, "#e8d3ae", "center", "normal");
    text("Skor babak ini: " + state.sceneScores[state.scene], 640, 354, 21, "#ffd98a", "center");
    text("Tekan R untuk mencoba lagi.", 640, 408, 20, "#cbb894", "center", "normal");
    return;
  }
  if (state.mode === "sceneDone") {
    text("★ BABAK SELESAI! ★", 640, 256, 42, "#ffd23f", "center");
    text(scene().name + " tuntas — semua " + scene().diffs.length + " perbedaan ketemu.", 640, 308, 20, "#e8d3ae", "center", "normal");
    text("Skor babak: " + state.sceneScores[state.scene] + "   ·   Total: " + state.score, 640, 348, 22, "#ffd98a", "center");
    text("Kombo terbaik ×" + state.bestCombo + " · sisa waktu " + fmtTime(state.secondsLeft), 640, 384, 18, "#cbb894", "center", "normal");
    text("Klik Babak Berikutnya atau tekan N.", 640, 432, 20, "#fff3cf", "center");
    return;
  }
  if (state.mode === "finished") {
    text("🏆 SEMUA LUKISAN TUNTAS!", 640, 252, 40, "#ffd23f", "center");
    text("38 perbedaan ditemukan di empat babak.", 640, 302, 21, "#e8d3ae", "center", "normal");
    text("SKOR AKHIR " + state.score, 640, 352, 34, "#ffd98a", "center");
    text("Kombo terbaik ×" + state.bestCombo, 640, 392, 19, "#cbb894", "center", "normal");
    text("Tekan R untuk bermain lagi dari babak 1.", 640, 438, 20, "#fff3cf", "center");
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === "playing" && !shotMode) {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole; soundTick();
    }
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; timeUp(); }
  }
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  drawBackground();
  drawHud(now);
  drawPanel(0, false, now);
  drawPanel(1, true, now);
  drawBottom(now);
  drawOverlay();
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- input
function canvasPoint(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - r.left) / r.width) * W,
    y: ((ev.clientY - r.top) / r.height) * H,
  };
}
function pressButton(id) {
  if (id === "hint") useHint();
  else if (id === "restart") {
    if (state.mode === "finished") loadScene(0, false);
    else { state.score -= state.sceneScores[state.scene]; state.sceneScores[state.scene] = 0; loadScene(state.scene); }
  } else if (id === "pause") {
    if (state.mode === "playing") state.mode = "paused";
    else if (state.mode === "paused") state.mode = "playing";
  } else if (id === "mute") {
    toast(toggleMute() ? "Suara dimatikan." : "Suara dinyalakan.");
  } else if (id === "next") {
    if (state.scene < SCENES.length - 1) loadScene(state.scene + 1);
    else toast("Ini babak terakhir — tuntaskan untuk trofi!");
  }
}
canvas.addEventListener("pointerdown", (ev) => {
  const { x, y } = canvasPoint(ev);
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= 592 && y <= 638) { pressButton(b.id); return; }
  }
  for (let i = 0; i < SCENES.length; i++) {
    if (Math.hypot(x - (1108 + i * 42), y - 615) <= 18) { loadScene(i); return; }
  }
  if (state.mode !== "playing") return;
  PANELS.forEach((p, i) => {
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      state.cursor = { panel: i, x: x - p.x, y: y - p.y, visible: false };
      guess(i, x - p.x, y - p.y);
    }
  });
});
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  const step = ev.shiftKey ? 42 : 16;
  if (k === "h") useHint();
  else if (k === "r" || k === "p" || k === "m" || k === "n") {
    pressButton({ r: "restart", p: "pause", m: "mute", n: "next" }[k]);
  } else if (["1", "2", "3", "4"].includes(k)) loadScene(Number(k) - 1);
  else if (k === "tab") {
    ev.preventDefault();
    state.cursor.panel = 1 - state.cursor.panel;
    state.cursor.visible = true;
  } else if (k.startsWith("arrow")) {
    ev.preventDefault();
    state.cursor.visible = true;
    if (k === "arrowleft") state.cursor.x = Math.max(8, state.cursor.x - step);
    if (k === "arrowright") state.cursor.x = Math.min(PANEL_W - 8, state.cursor.x + step);
    if (k === "arrowup") state.cursor.y = Math.max(8, state.cursor.y - step);
    if (k === "arrowdown") state.cursor.y = Math.min(PANEL_H - 8, state.cursor.y + step);
  } else if (k === "enter" || k === " ") {
    ev.preventDefault();
    state.cursor.visible = true;
    guess(state.cursor.panel, state.cursor.x, state.cursor.y);
  }
});

// ------------------------------------------------- screenshot staging
// ?shot=1..4 stages a mid-hunt moment of that scene for the entry photos:
// several differences already ringed, several still hiding, counter live.
function stageShot() {
  const n = Math.max(1, Math.min(4, Number(params.get("shot")) || 1));
  loadScene(n - 1, false);
  const preFound = [3, 4, 4, 5][n - 1];
  for (let i = 0; i < preFound; i++) state.found.add(i);
  state.combo = 3;
  state.bestCombo = 4;
  state.score = [640, 1180, 1960, 2740][n - 1];
  state.sceneScores[state.scene] = state.score;
  state.secondsLeft = [118, 96, 132, 84][n - 1];
  state.hintsLeft = [2, 3, 1, 2][n - 1];
  if (n === 2) { state.hintIndex = 5; state.hintUntil = performance.now() + 60000; }
  if (n === 3) state.cursor = { panel: 1, x: 428, y: 250, visible: true };
  toast("Ketemu! " + scene().diffs[preFound - 1].label + "  (+175)", 600);
}
if (shotMode) {
  document.body.style.padding = "0";
  document.getElementById("fallback").style.display = "none";
  stageShot();
}
else loadScene(0, false);
requestAnimationFrame(frame);
