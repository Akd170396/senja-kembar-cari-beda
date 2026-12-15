// Procedural painters for the four Senja Kembar scenes. Each painter draws
// the same rich picture twice; with alt=true it applies exactly the changes
// listed for that scene in config.js, nothing else.
const TAU = Math.PI * 2;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill();
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fillStyle = fill; c.fill();
}
function line(c, x0, y0, x1, y1, stroke, w = 2) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = "round"; c.stroke();
}
function cloud(c, x, y, s, fill) {
  ellipse(c, x, y, 42 * s, 15 * s, fill);
  ellipse(c, x - 26 * s, y + 5 * s, 28 * s, 11 * s, fill);
  ellipse(c, x + 28 * s, y + 5 * s, 30 * s, 12 * s, fill);
  ellipse(c, x + 2 * s, y - 9 * s, 26 * s, 13 * s, fill);
}
function bird(c, x, y, s, stroke) {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = "round"; c.stroke();
}
function star(c, x, y, r, fill) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fillStyle = fill; c.fill();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(255,190,90,0)");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function lantern(c, x, y, r, body, cap = "#7a3b2e") {
  glow(c, x, y, r * 2.6, "rgba(255,180,80,.35)");
  ellipse(c, x, y, r * 0.82, r, body);
  c.strokeStyle = "rgba(120,50,30,.45)"; c.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(f)), r, 0, 0, TAU); c.stroke();
  }
  rect(c, x - r * 0.4, y - r - 4, r * 0.8, 6, cap);
  rect(c, x - r * 0.4, y + r - 2, r * 0.8, 6, cap);
  line(c, x, y + r + 4, x, y + r + 14, "#e8b34b", 2);
}
function catSit(c, x, y, s, body) {
  ellipse(c, x, y, 20 * s, 15 * s, body);
  circle(c, x - 12 * s, y - 16 * s, 11 * s, body);
  poly(c, [[x - 21 * s, y - 22 * s], [x - 19 * s, y - 34 * s], [x - 11 * s, y - 25 * s]], body);
  poly(c, [[x - 8 * s, y - 25 * s], [x - 3 * s, y - 35 * s], [x - 1 * s, y - 22 * s]], body);
  c.beginPath(); c.arc(x + 22 * s, y + 4 * s, 13 * s, -0.4, 1.9);
  c.strokeStyle = body; c.lineWidth = 5 * s; c.lineCap = "round"; c.stroke();
  circle(c, x - 16 * s, y - 17 * s, 1.8 * s, "#ffd98a");
  circle(c, x - 8 * s, y - 17 * s, 1.8 * s, "#ffd98a");
}
function waves(c, y0, color, seed = 0) {
  c.strokeStyle = color; c.lineWidth = 2; c.lineCap = "round";
  for (let row = 0; row < 5; row++) {
    const y = y0 + row * 26;
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 68 + ((row * 37 + seed) % 40);
      c.beginPath(); c.arc(x, y, 16, Math.PI * 1.08, Math.PI * 1.72); c.stroke();
    }
  }
}

// ---------------------------------------------------------------- harbor
function paintHarbor(c, alt, t) {
  rect(c, 0, 0, 600, 460, grad(c, 0, 0, 0, 320, [[0, "#3b2a63"], [0.45, "#b34a6e"], [0.78, "#f08a4b"], [1, "#ffc46b"]]));
  // sun (difference: it shrinks)
  const sunR = alt ? 25 : 40;
  glow(c, 452, 96, 120, "rgba(255,170,80,.55)");
  circle(c, 452, 96, sunR, "#ffe3a1");
  circle(c, 452, 96, sunR * 0.78, "#fff3cf");
  cloud(c, 120, 70, 1.1, "rgba(255,190,160,.75)");
  cloud(c, 330, 128, 0.8, "rgba(255,170,150,.55)");
  cloud(c, 540, 52, 0.7, "rgba(255,200,170,.6)");
  // gulls (difference: one is missing)
  bird(c, 238, 52, 1, "#2e2148"); bird(c, 262, 84, 0.8, "#2e2148");
  if (!alt) bird(c, 286, 64, 1.15, "#241a3d");
  bird(c, 314, 92, 0.85, "#2e2148"); bird(c, 344, 58, 0.7, "#2e2148");
  bird(c, 150, 118, 0.75, "#3a2a55"); bird(c, 392, 44, 0.65, "#3a2a55");
  // far hills
  poly(c, [[0, 300], [90, 238], [190, 282], [300, 228], [420, 286], [520, 244], [600, 292], [600, 330], [0, 330]], "#5d3a63");
  poly(c, [[0, 318], [140, 272], [300, 312], [470, 270], [600, 314], [600, 345], [0, 345]], "#472c52");
  // sea
  rect(c, 0, 318, 600, 142, grad(c, 0, 318, 0, 460, [[0, "#e8795a"], [0.25, "#9c4a72"], [1, "#33255c"]]));
  ellipse(c, 452, 352, 60, 7, "rgba(255,210,130,.75)");
  ellipse(c, 452, 378, 42, 5, "rgba(255,190,110,.55)");
  ellipse(c, 452, 404, 28, 4, "rgba(255,180,100,.4)");
  waves(c, 338, "rgba(255,220,190,.4)", 7);
  // shore houses, left
  const house = (x, y, w, h, wall, roof) => {
    rect(c, x, y, w, h, wall);
    poly(c, [[x - 6, y], [x + w / 2, y - 26], [x + w + 6, y]], roof);
    rr(c, x + w * 0.18, y + h * 0.3, 13, 16, 2, "#ffd98a");
    rr(c, x + w * 0.62, y + h * 0.3, 13, 16, 2, "#ffca70");
    rect(c, x + w * 0.4, y + h * 0.55, 15, h * 0.45, "#4a2c3a");
  };
  house(18, 258, 74, 62, "#f2d5ae", "#8c3f4e");
  house(102, 274, 62, 48, "#eec39b", "#6e3550");
  // chimney smoke (difference: it stops)
  rect(c, 68, 224, 14, 26, "#7a4a44");
  if (!alt) {
    circle(c, 76, 210, 9, "rgba(255,240,230,.85)");
    circle(c, 84, 196, 12, "rgba(255,240,230,.7)");
    circle(c, 96, 180, 15, "rgba(255,240,230,.5)");
  }
  // big boat (difference: sail colour)
  const sail = alt ? "#2e8b8b" : "#d94f4f";
  line(c, 188, 208, 188, 336, "#3a2438", 5);
  poly(c, [[184, 216], [184, 330], [104, 330]], sail);
  poly(c, [[194, 232], [194, 330], [258, 330]], alt ? "#57b8a5" : "#f08a5a");
  poly(c, [[92, 336], [272, 336], [246, 368], [118, 368]], "#5a3049");
  rect(c, 92, 336, 180, 7, "#e8b34b");
  circle(c, 150, 352, 6, "#ffd98a"); circle(c, 188, 352, 6, "#ffd98a"); circle(c, 226, 352, 6, "#ffd98a");
  ellipse(c, 182, 380, 92, 6, "rgba(40,25,70,.45)");
  // small boat with flag (difference: flag missing)
  line(c, 238, 214, 238, 332, "#3a2438", 4);
  if (!alt) poly(c, [[238, 214], [270, 222], [238, 233]], "#ffd23f");
  poly(c, [[242, 240], [242, 326], [292, 326]], "#f4e8d8");
  poly(c, [[206, 332], [306, 332], [288, 354], [224, 354]], "#3f5a7a");
  ellipse(c, 256, 364, 54, 5, "rgba(40,25,70,.4)");
  // distant boat
  poly(c, [[352, 322], [398, 322], [388, 334], [362, 334]], "#43304f");
  poly(c, [[375, 292], [375, 320], [352, 320]], "#e8d8c8");
  // lighthouse (difference: lamp dark)
  poly(c, [[508, 330], [518, 176], [546, 176], [556, 330]], "#f4e8d8");
  poly(c, [[514, 262], [550, 262], [553, 300], [511, 300]], "#c94f5e");
  poly(c, [[517, 206], [547, 206], [549, 232], [515, 232]], "#c94f5e");
  rect(c, 510, 164, 44, 12, "#43304f");
  if (!alt) {
    glow(c, 532, 150, 58, "rgba(255,210,110,.8)");
    poly(c, [[532, 150], [430, 128], [430, 172]], "rgba(255,220,140,.28)");
  }
  rr(c, 520, 138, 24, 26, 3, alt ? "#4a4258" : "#ffe9a8");
  poly(c, [[514, 138], [532, 120], [550, 138]], "#43304f");
  rr(c, 524, 306, 16, 24, 6, "#43304f");
  ellipse(c, 532, 336, 44, 10, "#3c2a4e");
  // buoy (difference: missing)
  if (!alt) {
    poly(c, [[402, 378], [418, 404], [386, 404]], "#d94f4f");
    rect(c, 386, 404, 32, 8, "#f4e8d8");
    circle(c, 402, 376, 5, "#ffd23f");
    ellipse(c, 402, 418, 26, 4, "rgba(255,220,190,.5)");
  }
  // pier foreground + barrel (difference: barrel colour)
  poly(c, [[0, 460], [0, 402], [210, 388], [250, 460]], "#4a2e42");
  for (let i = 0; i < 6; i++) line(c, 8 + i * 38, 404 - i, 30 + i * 38, 458, "rgba(0,0,0,.25)", 3);
  line(c, 0, 402, 212, 388, "#e8b34b", 3);
  const barrel = alt ? "#2e8b8b" : "#a05a34";
  rr(c, 78, 382, 36, 44, 8, barrel);
  line(c, 78, 394, 114, 394, "rgba(0,0,0,.35)", 4);
  line(c, 78, 414, 114, 414, "rgba(0,0,0,.35)", 4);
  rr(c, 128, 392, 34, 34, 3, "#8a5a3a");
  line(c, 128, 392, 162, 426, "rgba(0,0,0,.3)", 3);
  line(c, 162, 392, 128, 426, "rgba(0,0,0,.3)", 3);
  lantern(c, 196, 372, 13, "#ffb347");
  line(c, 196, 338, 196, 360, "#2e2148", 4);
  catSit(c, 46, 392, 0.85, "#2e2148");
  void t;
}

// ---------------------------------------------------------------- market
function paintMarket(c, alt) {
  rect(c, 0, 0, 600, 460, grad(c, 0, 0, 0, 460, [[0, "#141b3d"], [0.55, "#27305e"], [1, "#3d2b52"]]));
  for (let i = 0; i < 46; i++) {
    const x = (i * 137) % 600, y = (i * 53) % 150;
    circle(c, x, y, i % 5 === 0 ? 2 : 1.2, "rgba(255,240,210,.8)");
  }
  // moon (difference: full -> crescent)
  glow(c, 516, 66, 70, "rgba(255,240,200,.4)");
  circle(c, 516, 66, 27, "#f7ead0");
  circle(c, 506, 58, 5, "#e3d2ae"); circle(c, 526, 76, 4, "#e3d2ae");
  if (alt) circle(c, 532, 56, 24, "#1b2349");
  // rooftops
  poly(c, [[0, 170], [0, 110], [70, 84], [140, 110], [140, 170]], "#232a52");
  poly(c, [[420, 170], [420, 104], [500, 78], [580, 104], [600, 96], [600, 170]], "#20264c");
  rect(c, 180, 96, 120, 80, "#262e58"); rect(c, 310, 84, 100, 92, "#232a52");
  // window (difference: lights up)
  rr(c, 54, 164, 24, 32, 3, alt ? "#ffd98a" : "#39406e");
  line(c, 66, 164, 66, 196, "#232a52", 3); line(c, 54, 180, 78, 180, "#232a52", 3);
  for (const [x, y] of [[210, 120], [250, 140], [340, 112], [372, 140], [462, 128], [548, 140], [104, 128]]) {
    rr(c, x, y, 18, 24, 2, "#ffca70");
  }
  // string lights
  const stringRow = (y, sag) => {
    c.beginPath(); c.moveTo(-6, y);
    c.quadraticCurveTo(300, y + sag, 606, y - 8);
    c.strokeStyle = "rgba(20,16,40,.8)"; c.lineWidth = 2; c.stroke();
    const cols = ["#ffb347", "#ff7a6b", "#ffd23f", "#7ad9c2", "#ff9ecb"];
    for (let i = 0; i < 15; i++) {
      const f = i / 14, x = -6 + f * 612;
      const yy = y + sag * 2 * f * (1 - f) - 8 * f;
      glow(c, x, yy + 8, 16, "rgba(255,190,100,.35)");
      circle(c, x, yy + 8, 4.5, cols[i % cols.length]);
    }
  };
  stringRow(96, 44); stringRow(150, 36);
  // bunting (difference: one triangle missing)
  const buntCols = ["#ff7a6b", "#ffd23f", "#7ad9c2", "#ff9ecb", "#ffb347"];
  for (let i = 0; i < 10; i++) {
    if (alt && i === 6) continue;
    const x = 168 + i * 34, y = 104 + Math.sin(i / 9 * Math.PI) * 16;
    poly(c, [[x, y], [x + 26, y + 3], [x + 13, y + 28]], buntCols[i % 5]);
  }
  // hanging lanterns (difference: one changes colour)
  lantern(c, 120, 128, 21, alt ? "#7ad9c2" : "#ff7a6b");
  lantern(c, 196, 112, 16, "#ffb347");
  lantern(c, 448, 118, 18, "#ff9ecb");
  lantern(c, 556, 150, 15, "#ffd23f");
  // sign board (difference: fish -> star)
  rr(c, 262, 142, 76, 52, 6, "#6e4530");
  rr(c, 268, 148, 64, 40, 4, "#f4e3c2");
  if (!alt) {
    ellipse(c, 296, 168, 18, 9, "#2e8b8b");
    poly(c, [[312, 168], [326, 158], [326, 178]], "#2e8b8b");
    circle(c, 286, 165, 2.6, "#f4e3c2");
  } else star(c, 300, 168, 17, "#e8a13a");
  line(c, 276, 142, 276, 122, "#2e2148", 3); line(c, 324, 142, 324, 122, "#2e2148", 3);
  // ground
  rect(c, 0, 392, 600, 68, "#2c2145");
  for (let i = 0; i < 12; i++) ellipse(c, 30 + i * 52, 420 + (i % 3) * 14, 24, 7, "rgba(255,220,190,.08)");
  // left stall with striped awning (difference: stripe colour)
  const stripeA = alt ? "#2e8b8b" : "#d94f4f";
  for (let i = 0; i < 7; i++) {
    poly(c, [[52 + i * 28, 252], [80 + i * 28, 252], [88 + i * 28, 216], [60 + i * 28, 216]],
      i % 2 === 0 ? stripeA : "#f4e8d8");
  }
  line(c, 66, 252, 66, 398, "#5a3a2e", 6); line(c, 236, 252, 236, 398, "#5a3a2e", 6);
  rect(c, 56, 340, 190, 16, "#7a4a34");
  rect(c, 56, 356, 190, 42, "#5d3828");
  // jars and cloth bolts on the counter
  const jarCols = ["#e8a13a", "#c94f5e", "#7ad9c2", "#9b7ad9", "#ffb347"];
  jarCols.forEach((col, i) => {
    rr(c, 70 + i * 36, 306, 24, 34, 7, col);
    rect(c, 76 + i * 36, 298, 12, 9, "#6e4530");
  });
  // fruit pile (difference: colour)
  const fruit = alt ? "#9b7ad9" : "#f08a3a";
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 5 - row; i++) {
      circle(c, 202 + i * 19 + row * 9, 384 - row * 15, 10, fruit);
      circle(c, 198 + i * 19 + row * 9, 380 - row * 15, 3, "rgba(255,255,255,.35)");
    }
  }
  rr(c, 190, 392, 104, 12, 3, "#7a4a34");
  // middle stall, textiles
  poly(c, [[300, 262], [470, 262], [448, 224], [322, 224]], "#3f6e8c");
  for (let i = 0; i < 6; i++) line(c, 322 + i * 26, 226, 306 + i * 28, 260, "rgba(255,255,255,.25)", 5);
  line(c, 318, 262, 318, 400, "#5a3a2e", 6); line(c, 452, 262, 452, 400, "#5a3a2e", 6);
  const cloth = ["#ff7a6b", "#ffd23f", "#7ad9c2", "#ff9ecb", "#8ab8ff", "#ffb347"];
  cloth.forEach((col, i) => {
    rr(c, 330 + i * 20, 276, 15, 74, 3, col);
    line(c, 330 + i * 20, 292, 345 + i * 20, 292, "rgba(0,0,0,.18)", 3);
  });
  rect(c, 310, 356, 150, 14, "#7a4a34");
  // crates + cat (difference: cat leaves)
  rr(c, 416, 372, 72, 34, 3, "#8a5a3a");
  line(c, 416, 389, 488, 389, "rgba(0,0,0,.3)", 3);
  if (!alt) catSit(c, 452, 362, 1, "#171126");
  rr(c, 330, 376, 56, 30, 3, "#75502f");
  circle(c, 346, 372, 9, "#d94f4f"); circle(c, 364, 370, 9, "#ffd23f"); circle(c, 380, 372, 9, "#7ad9c2");
  // parasol stall right (difference: parasol colour)
  const parasol = alt ? "#ffd23f" : "#c94f5e";
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i * Math.PI) / 6, a1 = Math.PI + ((i + 1) * Math.PI) / 6;
    poly(c, [[520, 286], [520 + Math.cos(a0) * 72, 286 + Math.sin(a0) * 52],
      [520 + Math.cos(a1) * 72, 286 + Math.sin(a1) * 52]], i % 2 ? "#f4e8d8" : parasol);
  }
  line(c, 520, 286, 520, 402, "#5a3a2e", 5);
  rect(c, 466, 352, 116, 14, "#7a4a34");
  rect(c, 466, 366, 116, 36, "#5d3828");
  for (let i = 0; i < 4; i++) {
    ellipse(c, 486 + i * 28, 342, 12, 10, ["#e8a13a", "#7ad9c2", "#ff9ecb", "#ffd23f"][i]);
  }
  lantern(c, 486, 316, 12, "#ffb347");
  lantern(c, 556, 322, 12, "#ff7a6b");
  // shopper silhouettes
  const person = (x, y, coat, hat) => {
    circle(c, x, y - 52, 11, "#e8b98a");
    poly(c, [[x - 14, y], [x - 9, y - 42], [x + 9, y - 42], [x + 14, y]], coat);
    ellipse(c, x, y - 62, 17, 5, hat);
    rect(c, x - 9, y - 74, 18, 12, hat);
  };
  person(282, 428, "#3f6e8c", "#ffd23f");
  person(404, 434, "#8c3f5e", "#7ad9c2");
}

// ---------------------------------------------------------------- tea hills
function paintTea(c, alt) {
  rect(c, 0, 0, 600, 460, grad(c, 0, 0, 0, 300, [[0, "#a8d8ea"], [0.6, "#f7e3b8"], [1, "#ffe9c4"]]));
  // morning sun (difference: cloud covers half)
  glow(c, 96, 78, 86, "rgba(255,220,140,.6)");
  circle(c, 96, 78, 34, "#ffd76e");
  circle(c, 96, 78, 26, "#ffeeb0");
  if (alt) cloud(c, 116, 72, 0.95, "rgba(255,252,246,.96)");
  cloud(c, 300, 60, 0.9, "rgba(255,255,255,.85)");
  cloud(c, 500, 96, 0.75, "rgba(255,255,255,.75)");
  bird(c, 210, 96, 0.8, "#4a6e7a"); bird(c, 244, 78, 0.65, "#4a6e7a"); bird(c, 420, 56, 0.7, "#4a6e7a");
  // layered hills
  poly(c, [[0, 240], [120, 168], [260, 224], [400, 160], [600, 232], [600, 460], [0, 460]], "#7ab87a");
  poly(c, [[0, 300], [160, 232], [340, 292], [600, 238], [600, 460], [0, 460]], "#5da463");
  // mist bands
  ellipse(c, 180, 238, 190, 16, "rgba(255,255,255,.35)");
  ellipse(c, 460, 272, 170, 14, "rgba(255,255,255,.3)");
  // tea rows: scalloped hedges
  const hedgeRow = (y, r, color, offset) => {
    for (let x = -20 + offset; x < 620; x += r * 1.55) {
      ellipse(c, x, y, r, r * 0.52, color);
      ellipse(c, x - r * 0.3, y - r * 0.22, r * 0.4, r * 0.2, "rgba(255,255,255,.18)");
    }
  };
  hedgeRow(318, 34, "#4c9455", 0);
  hedgeRow(356, 40, "#3f8549", 26);
  hedgeRow(402, 48, "#35753f", 6);
  hedgeRow(452, 58, "#2b6536", 34);
  // winding path with stepping stones (difference: one stone missing)
  poly(c, [[306, 460], [322, 392], [338, 330], [356, 286], [372, 286], [360, 336], [352, 398], [362, 460]], "#e8d3a8");
  const stones = [[340, 446], [330, 420], [338, 394], [346, 366], [352, 340]];
  stones.forEach(([x, y], i) => {
    if (alt && i === 1) return;
    ellipse(c, x, y, 17, 8, "#b8a888");
    ellipse(c, x - 4, y - 2, 9, 4, "#cfc0a0");
  });
  // gate with lantern (difference: lantern dark)
  line(c, 336, 300, 336, 238, "#6e4530", 8);
  line(c, 380, 300, 380, 238, "#6e4530", 8);
  poly(c, [[318, 244], [358, 222], [398, 244], [388, 254], [358, 238], [328, 254]], "#8c3f4e");
  if (!alt) lantern(c, 356, 286, 13, "#ffb347");
  else { ellipse(c, 356, 286, 11, 13, "#8a7a68"); rect(c, 351, 270, 10, 5, "#7a3b2e"); }
  // pagoda (difference: finial missing)
  const px = 492;
  rect(c, px - 30, 252, 60, 52, "#f2d5ae");
  rect(c, px - 24, 206, 48, 40, "#f7e0bc");
  rect(c, px - 17, 168, 34, 32, "#f2d5ae");
  poly(c, [[px - 44, 254], [px, 228], [px + 44, 254]], "#5d6e8c");
  poly(c, [[px - 36, 208], [px, 186], [px + 36, 208]], "#5d6e8c");
  poly(c, [[px - 28, 170], [px, 150], [px + 28, 170]], "#4a5a78");
  if (!alt) { line(c, px, 150, px, 132, "#e8a13a", 4); circle(c, px, 128, 7, "#ffd23f"); }
  rr(c, px - 9, 268, 18, 36, 7, "#6e4530");
  rr(c, px - 8, 216, 16, 20, 3, "#ffd98a");
  rr(c, px - 7, 178, 14, 16, 3, "#ffca70");
  lantern(c, px - 40, 262, 10, "#ff7a6b");
  lantern(c, px + 40, 262, 10, "#ffb347");
  // fruit tree (difference: red fruit gone)
  line(c, 428, 316, 428, 258, "#5d4028", 9);
  line(c, 428, 282, 398, 252, "#5d4028", 6);
  line(c, 428, 276, 458, 248, "#5d4028", 6);
  circle(c, 428, 232, 42, "#3f8549");
  circle(c, 396, 252, 30, "#4c9455");
  circle(c, 460, 252, 30, "#35753f");
  circle(c, 428, 214, 30, "#55a35e");
  if (!alt) {
    for (const [x, y] of [[404, 228], [436, 210], [456, 240], [420, 250], [446, 264], [398, 258]]) {
      circle(c, x, y, 6, "#d94f4f");
      circle(c, x - 2, y - 2, 2, "rgba(255,255,255,.5)");
    }
  }
  // scarecrow (difference: hat colour)
  line(c, 150, 356, 150, 282, "#6e5030", 6);
  line(c, 112, 308, 188, 300, "#6e5030", 5);
  poly(c, [[128, 356], [136, 302], [164, 302], [174, 356]], "#c96a3a");
  poly(c, [[136, 356], [150, 318], [164, 356]], "#a8542e");
  circle(c, 150, 288, 15, "#f2d5ae");
  circle(c, 144, 286, 2.2, "#43304f"); circle(c, 156, 286, 2.2, "#43304f");
  c.beginPath(); c.arc(150, 292, 6, 0.2, Math.PI - 0.2);
  c.strokeStyle = "#43304f"; c.lineWidth = 2; c.stroke();
  ellipse(c, 150, 276, 30, 7, alt ? "#c94f5e" : "#e8c85a");
  poly(c, [[132, 276], [150, 252], [168, 276]], alt ? "#a83a4a" : "#d9b84a");
  bird(c, 186, 292, 0.7, "#43304f");
  // butterflies (difference: one missing)
  const butterfly = (x, y, col) => {
    ellipse(c, x - 8, y, 9, 6, col, -0.6);
    ellipse(c, x + 8, y, 9, 6, col, 0.6);
    ellipse(c, x - 6, y + 7, 7, 5, col, 0.5);
    ellipse(c, x + 6, y + 7, 7, 5, col, -0.5);
    line(c, x, y - 6, x, y + 9, "#43304f", 2.5);
  };
  if (!alt) butterfly(330, 150, "#ff9ecb");
  butterfly(282, 178, "#8ab8ff");
  butterfly(392, 132, "#ffb347");
  butterfly(196, 150, "#c9a8ff");
  // flower patch (difference: missing)
  if (!alt) {
    for (const [x, y, col] of [[70, 392, "#ff9ecb"], [92, 404, "#ffd23f"], [112, 390, "#ff7a6b"],
      [84, 414, "#ffffff"], [120, 408, "#ff9ecb"], [58, 408, "#ffd23f"]]) {
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU;
        circle(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, col);
      }
      circle(c, x, y, 3.5, "#e8a13a");
    }
  }
  // picking basket (difference: missing)
  if (!alt) {
    poly(c, [[244, 384], [292, 384], [284, 416], [252, 416]], "#b8824e");
    for (let i = 0; i < 4; i++) line(c, 248 + i * 12, 386, 254 + i * 10, 414, "rgba(90,55,25,.5)", 2.5);
    line(c, 244, 396, 290, 396, "rgba(90,55,25,.5)", 3);
    ellipse(c, 268, 382, 26, 9, "#55a35e");
    ellipse(c, 256, 376, 14, 7, "#6ab86e");
    ellipse(c, 282, 377, 13, 7, "#4c9455");
  }
  // birdhouse (difference: colour)
  line(c, 540, 392, 540, 344, "#6e5030", 6);
  rr(c, 522, 306, 36, 40, 3, alt ? "#3f6e8c" : "#c96a3a");
  poly(c, [[516, 308], [540, 288], [564, 308]], "#6e4530");
  circle(c, 540, 322, 8, "#2e2148");
  line(c, 530, 338, 550, 338, "#6e4530", 4);
  bird(c, 540, 334, 0.55, "#ffd23f");
  // tea picker figure
  circle(c, 212, 330, 10, "#e8b98a");
  ellipse(c, 212, 322, 19, 5, "#e8c85a");
  poly(c, [[198, 386], [204, 342], [220, 342], [228, 386]], "#3f6e8c");
  line(c, 220, 352, 244, 368, "#e8b98a", 6);
}

// ---------------------------------------------------------------- library
function paintLibrary(c, alt) {
  rect(c, 0, 0, 600, 460, grad(c, 0, 0, 0, 460, [[0, "#2e2140"], [1, "#43304f"]]));
  // wall panels
  for (let i = 0; i < 6; i++) rect(c, i * 100, 0, 2, 460, "rgba(255,220,180,.05)");
  rect(c, 0, 398, 600, 62, "#241830");
  for (let i = 0; i < 8; i++) line(c, i * 80, 460, i * 80 + 40, 398, "rgba(255,220,180,.07)", 3);
  // arched window (difference: moon gone)
  c.beginPath();
  c.moveTo(52, 196); c.lineTo(52, 104); c.arc(96, 104, 44, Math.PI, 0); c.lineTo(140, 196);
  c.closePath();
  c.fillStyle = grad(c, 0, 56, 0, 196, [[0, "#141b3d"], [1, "#27305e"]]); c.fill();
  c.save(); c.clip();
  for (let i = 0; i < 22; i++) circle(c, 56 + (i * 37) % 84, 66 + (i * 29) % 120, 1.6, "rgba(255,240,210,.9)");
  if (!alt) { glow(c, 96, 110, 44, "rgba(255,240,200,.45)"); circle(c, 96, 110, 19, "#f7ead0"); circle(c, 104, 102, 16, "#1b2349"); }
  poly(c, [[40, 196], [84, 158], [118, 182], [152, 160], [152, 196]], "#10142e");
  c.restore();
  c.beginPath();
  c.moveTo(52, 196); c.lineTo(52, 104); c.arc(96, 104, 44, Math.PI, 0); c.lineTo(140, 196);
  c.closePath(); c.strokeStyle = "#8a5a3a"; c.lineWidth = 7; c.stroke();
  line(c, 96, 62, 96, 196, "#8a5a3a", 4);
  line(c, 52, 140, 140, 140, "#8a5a3a", 4);
  // bookshelves
  const shelf = (x, y, w, rows, gapAt) => {
    rect(c, x, y, w, rows * 52 + 10, "#4a2e28");
    const cols = ["#c94f5e", "#e8a13a", "#3f7a6e", "#5d6e9c", "#9b5a8c", "#d9b84a", "#7a9c4a", "#b85a3a"];
    for (let r = 0; r < rows; r++) {
      let bx = x + 8;
      const by = y + 8 + r * 52;
      let i = 0;
      while (bx < x + w - 20) {
        const bw = 11 + ((r * 7 + i * 5) % 9);
        const bh = 34 + ((r * 3 + i * 7) % 9);
        if (!(gapAt && gapAt[0] === r && gapAt[1] === i)) {
          rr(c, bx, by + 42 - bh, bw, bh, 2, cols[(r * 3 + i) % cols.length]);
          line(c, bx + 2, by + 48 - bh, bx + bw - 2, by + 48 - bh, "rgba(255,230,180,.55)", 2);
        }
        bx += bw + 3; i++;
      }
      rect(c, x + 4, by + 42, w - 8, 6, "#6e4530");
    }
  };
  // left shelf holds the missing-book difference around (180,180)
  shelf(150, 128, 92, 3, alt ? [1, 2] : null);
  shelf(382, 96, 84, 2, null);
  shelf(150, 296, 92, 2, null);
  // clock (difference: hands move)
  glow(c, 300, 92, 52, "rgba(255,220,160,.25)");
  circle(c, 300, 92, 34, "#6e4530");
  circle(c, 300, 92, 28, "#f7ead0");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    line(c, 300 + Math.cos(a) * 22, 92 + Math.sin(a) * 22, 300 + Math.cos(a) * 26, 92 + Math.sin(a) * 26, "#6e4530", 2.5);
  }
  const hourA = alt ? -0.5 : -2.2, minA = alt ? 2.4 : 0.6;
  line(c, 300, 92, 300 + Math.cos(hourA) * 15, 92 + Math.sin(hourA) * 15, "#43304f", 4.5);
  line(c, 300, 92, 300 + Math.cos(minA) * 22, 92 + Math.sin(minA) * 22, "#43304f", 3);
  circle(c, 300, 92, 3.5, "#c94f5e");
  // candle on the right shelf (difference: flame out)
  rect(c, 414, 150, 12, 30, "#f4e8d8");
  rect(c, 408, 178, 24, 5, "#e8a13a");
  if (!alt) {
    glow(c, 420, 140, 34, "rgba(255,190,90,.7)");
    ellipse(c, 420, 140, 5, 10, "#ffb347");
    ellipse(c, 420, 143, 2.6, 6, "#fff3cf");
  } else line(c, 420, 150, 420, 142, "#43304f", 2);
  // hanging plant (difference: fewer leaves)
  line(c, 548, 0, 548, 128, "#6e5030", 3);
  poly(c, [[528, 128], [568, 128], [560, 158], [536, 158]], "#b85a3a");
  const leaves = alt ? 4 : 9;
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
    const lx = 548 + Math.cos(a) * 34, ly = 142 + Math.sin(a) * 30 + Math.abs(i - 4) * 5;
    ellipse(c, lx, ly, 13, 6, i % 2 ? "#3f8549" : "#55a35e", a);
  }
  // reading lamp (difference: shade colour)
  line(c, 356, 330, 356, 252, "#2e2148", 6);
  ellipse(c, 356, 334, 24, 6, "#2e2148");
  glow(c, 356, 244, 66, "rgba(255,200,110,.45)");
  poly(c, [[330, 252], [342, 216], [370, 216], [382, 252]], alt ? "#3f7a9c" : "#e8a13a");
  circle(c, 356, 252, 7, "#ffe9a8");
  // armchair + reader's book stack
  rr(c, 292, 320, 84, 66, 16, "#7a3b4e");
  rr(c, 282, 344, 26, 48, 12, "#8c465c");
  rr(c, 360, 344, 26, 48, 12, "#8c465c");
  rr(c, 306, 348, 56, 30, 10, "#9c5468");
  rr(c, 318, 330, 34, 24, 4, "#f4e8d8");
  line(c, 335, 330, 335, 354, "#c9b894", 2);
  // ladder (difference: a rung missing)
  line(c, 228, 398, 246, 238, "#8a5a3a", 7);
  line(c, 262, 398, 280, 238, "#8a5a3a", 7);
  for (let i = 0; i < 6; i++) {
    if (alt && i === 2) continue;
    const f = i / 5;
    line(c, 232 + f * 16, 384 - f * 132, 266 + f * 16, 384 - f * 132, "#a8764a", 6);
  }
  // globe (difference: continent colour)
  glow(c, 128, 318, 60, "rgba(140,190,255,.25)");
  circle(c, 128, 318, 38, "#3f6e9c");
  const land = alt ? "#e8a13a" : "#55a35e";
  ellipse(c, 112, 300, 17, 12, land, -0.5);
  ellipse(c, 140, 330, 14, 17, land, 0.4);
  ellipse(c, 150, 298, 10, 8, land, 0.2);
  ellipse(c, 106, 338, 9, 7, land, 0.3);
  c.beginPath(); c.arc(128, 318, 44, Math.PI * 0.72, Math.PI * 1.62);
  c.strokeStyle = "#e8a13a"; c.lineWidth = 4; c.stroke();
  line(c, 128, 362, 128, 384, "#6e4530", 7);
  ellipse(c, 128, 390, 30, 7, "#6e4530");
  // telescope (difference: tube colour)
  const tube = alt ? "#c94f5e" : "#e8a13a";
  c.save(); c.translate(452, 300); c.rotate(-0.62);
  rr(c, -58, -13, 116, 26, 12, tube);
  rr(c, 34, -16, 30, 32, 8, "#8a5a3a");
  rr(c, -74, -9, 20, 18, 6, "#43304f");
  line(c, -30, -13, -30, 13, "rgba(0,0,0,.25)", 5);
  line(c, 8, -13, 8, 13, "rgba(0,0,0,.25)", 5);
  c.restore();
  line(c, 452, 316, 424, 398, "#5d4028", 6);
  line(c, 452, 316, 480, 398, "#5d4028", 6);
  line(c, 452, 316, 452, 398, "#6e5030", 6);
  circle(c, 452, 316, 8, "#43304f");
  star(c, 512, 226, 9, "#ffd98a"); star(c, 540, 262, 6, "#ffd98a");
  // rug (difference: centre diamond gone)
  ellipse(c, 300, 424, 190, 30, "#6e3550");
  ellipse(c, 300, 424, 168, 24, "#8c465c");
  ellipse(c, 300, 424, 140, 18, "#6e3550");
  if (!alt) poly(c, [[300, 406], [336, 424], [300, 442], [264, 424]], "#e8c85a");
  for (const dx of [-110, -72, 72, 110]) {
    poly(c, [[300 + dx, 414], [300 + dx + 16, 424], [300 + dx, 434], [300 + dx - 16, 424]], "#d9b84a");
  }
  // sleeping cat (difference: gone)
  if (!alt) {
    ellipse(c, 500, 406, 34, 15, "#e8a13a");
    circle(c, 472, 398, 14, "#e8a13a");
    poly(c, [[462, 388], [464, 374], [472, 386]], "#e8a13a");
    poly(c, [[476, 386], [484, 374], [486, 388]], "#e8a13a");
    for (const dx of [-14, 0, 14]) line(c, 500 + dx, 394, 500 + dx, 406, "rgba(140,80,30,.6)", 4);
    c.beginPath(); c.arc(532, 410, 14, -0.6, 1.8);
    c.strokeStyle = "#e8a13a"; c.lineWidth = 6; c.lineCap = "round"; c.stroke();
    c.fillStyle = "#f4e8d8"; c.font = "bold 15px Georgia, serif";
    c.fillText("z", 452, 382); c.fillText("z", 442, 366);
  }
  // stacked books on the floor
  rr(c, 52, 378, 56, 13, 3, "#3f7a6e");
  rr(c, 58, 365, 46, 13, 3, "#c94f5e");
  rr(c, 64, 352, 36, 13, 3, "#e8a13a");
}

const PAINTERS = { harbor: paintHarbor, market: paintMarket, tea: paintTea, library: paintLibrary };

export function paintScene(c, sceneId, alt, t = 0) {
  const painter = PAINTERS[sceneId] || paintHarbor;
  painter(c, alt, t);
}
