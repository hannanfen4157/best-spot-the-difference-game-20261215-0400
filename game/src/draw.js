// Painting for Twin Lanterns: layered backdrops plus one small painter per
// object kind. Everything is vector shapes on canvas — no image files — so
// the two pictures can differ by exactly the objects the level names.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
const ell = (ctx, x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
const poly = (ctx, pts) => {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.closePath(); ctx.fill();
};
function shadow(ctx, x, y, rx) {
  ctx.save(); ctx.fillStyle = "rgba(20,24,40,.18)"; ell(ctx, x, y, rx, rx * 0.22); ctx.restore();
}

function skyFill(ctx, level, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, level.sky[0]); g.addColorStop(0.55, level.sky[1]); g.addColorStop(1, level.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

const BACKDROPS = {
  harbour(ctx, w, h) {
    ctx.fillStyle = "#8fb8c4"; ctx.fillRect(0, 356, w, 44);           // far shore
    ctx.fillStyle = "#e8d9b8"; ctx.fillRect(0, 392, w, 34);           // quay
    const sea = ctx.createLinearGradient(0, 426, 0, h);
    sea.addColorStop(0, "#3d8fa8"); sea.addColorStop(1, "#22647e");
    ctx.fillStyle = sea; ctx.fillRect(0, 426, w, h - 426);
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const y = 442 + i * 12, x = (i * 67) % w;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 5, x + 44, y); ctx.stroke();
    }
    ctx.fillStyle = "rgba(90,70,50,.55)";
    for (let x = 18; x < w; x += 46) ctx.fillRect(x, 414, 7, 16);      // quay posts
  },
  alpine(ctx, w, h) {
    ctx.fillStyle = "#cfe6f2"; poly(ctx, [[0, 330], [150, 210], [310, 330]]);
    ctx.fillStyle = "#bcd9ec"; poly(ctx, [[240, 330], [420, 195], [580, 330]]);
    const snow = ctx.createLinearGradient(0, 330, 0, h);
    snow.addColorStop(0, "#ffffff"); snow.addColorStop(1, "#dbeaf6");
    ctx.fillStyle = snow; ctx.fillRect(0, 330, w, h - 330);
    ctx.fillStyle = "rgba(140,180,215,.35)";
    ell(ctx, 110, 452, 130, 20); ell(ctx, 470, 430, 120, 18); ell(ctx, 300, 522, 190, 22);
  },
  market(ctx, w, h) {
    ctx.fillStyle = "#e9d3ac"; ctx.fillRect(0, 356, w, 60);
    ctx.fillStyle = "#cbb086"; ctx.fillRect(0, 416, w, h - 416);
    ctx.strokeStyle = "rgba(120,90,55,.4)"; ctx.lineWidth = 2;
    for (let x = -40; x < w; x += 58) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + 70, 416); ctx.stroke(); }
    for (let y = 448; y < h; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  },
  observatory(ctx, w, h) {
    ctx.fillStyle = "rgba(255,255,255,.8)";
    for (let i = 0; i < 70; i++) circ(ctx, (i * 83) % w, (i * 47) % 300, i % 5 === 0 ? 1.9 : 1.1);
    ctx.fillStyle = "#232a4a"; ell(ctx, 290, 640, 430, 210);
    ctx.fillStyle = "#2b3358"; ell(ctx, 60, 620, 260, 170); ell(ctx, 540, 630, 240, 180);
    ctx.strokeStyle = "rgba(190,200,235,.35)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(120, 540); ctx.quadraticCurveTo(260, 470, 330, 448); ctx.stroke();
  },
  oasis(ctx, w, h) {
    ctx.fillStyle = "#f6e2ac"; ctx.fillRect(0, 340, w, h - 340);
    ctx.fillStyle = "#efd294"; ell(ctx, 90, 420, 210, 62); ell(ctx, 510, 404, 200, 58);
    ctx.fillStyle = "#e7c67f"; ell(ctx, 290, 560, 360, 80);
    ctx.strokeStyle = "rgba(190,150,80,.5)"; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(30 + i * 20, 470 + i * 12);
      ctx.quadraticCurveTo(150 + i * 20, 452 + i * 12, 270 + i * 20, 470 + i * 12); ctx.stroke();
    }
  },
  bookshop(ctx, w, h) {
    ctx.fillStyle = "#77879c"; ctx.fillRect(0, 392, w, 40);
    ctx.fillStyle = "#5d6b80"; ctx.fillRect(0, 432, w, h - 432);
    ctx.strokeStyle = "rgba(30,40,58,.45)"; ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 72) { ctx.beginPath(); ctx.moveTo(x, 432); ctx.lineTo(x - 26, h); ctx.stroke(); }
    ctx.strokeStyle = "rgba(220,232,245,.55)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 90; i++) {
      const x = (i * 61) % (w + 40) - 20, y = (i * 37) % h;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15); ctx.stroke();
    }
  },
};

export function drawBackdrop(ctx, level, w, h) {
  skyFill(ctx, level, w, h);
  BACKDROPS[level.backdrop](ctx, w, h);
}

const PAINTERS = {
  sun(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
      ctx.lineTo(Math.cos(a) * 47, Math.sin(a) * 47); ctx.stroke();
    }
    ctx.fillStyle = o.c; circ(ctx, 0, 0, 28);
    ctx.fillStyle = "rgba(255,255,255,.45)"; circ(ctx, -9, -9, 9);
    ctx.restore();
  },
  moon(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    ctx.fillStyle = o.c; circ(ctx, 0, 0, 30);
    ctx.fillStyle = "#2c3560"; circ(ctx, 15, -8, 25);
    ctx.fillStyle = "rgba(210,190,150,.8)"; circ(ctx, -14, 10, 5); circ(ctx, -20, -6, 3.6);
    ctx.restore();
  },
  cloud(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s); ctx.fillStyle = o.c;
    ell(ctx, 0, 6, 46, 17); circ(ctx, -26, 2, 19); circ(ctx, 2, -8, 24); circ(ctx, 30, 2, 17);
    ctx.fillStyle = "rgba(120,140,170,.16)"; ell(ctx, 2, 14, 42, 10);
    ctx.restore();
  },
  star(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s); ctx.fillStyle = o.c;
    poly(ctx, [[0, -14], [3.5, -4], [14, -4], [5.5, 2.5], [8.5, 13], [0, 6.5], [-8.5, 13], [-5.5, 2.5], [-14, -4], [-3.5, -4]]);
    ctx.restore();
  },
  bird(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    ctx.strokeStyle = o.c; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-17, 2); ctx.quadraticCurveTo(-8, -9, 0, 0);
    ctx.quadraticCurveTo(8, -9, 17, 2); ctx.stroke();
    ctx.restore();
  },
  mountain(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = o.c; poly(ctx, [[-86, 66], [0, -92], [86, 66]]);
    ctx.fillStyle = "rgba(255,255,255,.92)";
    poly(ctx, [[-26, -44], [0, -92], [26, -44], [12, -52], [0, -40], [-13, -52]]);
    ctx.fillStyle = "rgba(0,0,0,.12)"; poly(ctx, [[0, -92], [86, 66], [18, 66]]);
    ctx.restore();
  },
  dune(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s); ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(-110, 44);
    ctx.quadraticCurveTo(-30, -52, 66, -18); ctx.quadraticCurveTo(104, -4, 110, 44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(190,150,80,.65)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-78, 26); ctx.quadraticCurveTo(-6, -34, 74, -6); ctx.stroke();
    ctx.restore();
  },
  house(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 56, 52);
    ctx.fillStyle = o.c; rr(ctx, -42, -6, 84, 62, 4); ctx.fill();
    ctx.fillStyle = o.c2 || "#b6502f"; poly(ctx, [[-52, -4], [0, -46], [52, -4]]);
    ctx.fillStyle = "rgba(0,0,0,.16)"; poly(ctx, [[0, -46], [52, -4], [20, -4]]);
    ctx.fillStyle = "#6e4630"; rr(ctx, -10, 18, 20, 38, 8); ctx.fill();
    ctx.fillStyle = "#ffd97a"; circ(ctx, 5, 38, 2.6);
    ctx.fillStyle = "#ffe9a8";
    rr(ctx, -34, 8, 17, 20, 3); ctx.fill(); rr(ctx, 18, 8, 17, 20, 3); ctx.fill();
    ctx.strokeStyle = "rgba(90,60,40,.7)"; ctx.lineWidth = 2;
    ctx.strokeRect(-34, 8, 17, 20); ctx.strokeRect(18, 8, 17, 20);
    ctx.beginPath(); ctx.moveTo(-25.5, 8); ctx.lineTo(-25.5, 28);
    ctx.moveTo(26.5, 8); ctx.lineTo(26.5, 28); ctx.stroke();
    ctx.fillStyle = "#8a6242"; ctx.fillRect(24, -40, 11, 24);
    ctx.restore();
  },
  shopfront(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 84, 86);
    ctx.fillStyle = o.c; rr(ctx, -78, -70, 156, 154, 6); ctx.fill();
    ctx.fillStyle = "#54332a"; poly(ctx, [[-88, -68], [0, -108], [88, -68]]);
    ctx.fillStyle = o.c2 || "#ffd97a";
    rr(ctx, -64, -6, 52, 62, 4); ctx.fill(); rr(ctx, 14, -6, 52, 62, 4); ctx.fill();
    ctx.fillStyle = "rgba(90,55,35,.85)";
    for (let i = 0; i < 3; i++) { ctx.fillRect(-64, 12 + i * 18, 52, 4); ctx.fillRect(14, 12 + i * 18, 52, 4); }
    const cols = ["#c0392b", "#2e6f8e", "#40916c", "#f2b705", "#8c4a63"];
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(-60 + (i % 5) * 10, -2 + Math.floor(i / 5) * 18, 7, 14);
      ctx.fillRect(18 + (i % 5) * 10, 16 + Math.floor(i / 5) * 18, 7, 14);
    }
    ctx.fillStyle = "#2e6f8e"; rr(ctx, -13, 6, 26, 78, 10); ctx.fill();
    ctx.fillStyle = "#ffd97a"; circ(ctx, 7, 46, 3);
    ctx.fillStyle = "#3f7d74"; poly(ctx, [[-72, -14], [72, -14], [62, 2], [-62, 2]]);
    ctx.restore();
  },
  tower(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 128, 40);
    ctx.fillStyle = o.c; rr(ctx, -26, -70, 52, 198, 5); ctx.fill();
    ctx.fillStyle = "#b6502f"; poly(ctx, [[-34, -68], [0, -122], [34, -68]]);
    ctx.fillStyle = "#ffe9a8"; rr(ctx, -9, -48, 18, 26, 8); ctx.fill(); rr(ctx, -9, 8, 18, 26, 8); ctx.fill();
    ctx.fillStyle = "#6e4630"; rr(ctx, -11, 88, 22, 40, 9); ctx.fill();
    if (o.extra === "clock") {
      ctx.fillStyle = "#fffaf0"; circ(ctx, 0, -84, 17);
      ctx.strokeStyle = "#3a2e28"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -84, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(0, -96);
      ctx.moveTo(0, -84); ctx.lineTo(9, -80); ctx.stroke();
    }
    ctx.restore();
  },
  lighthouse(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 104, 42);
    ctx.fillStyle = "#f7f2e6"; poly(ctx, [[-24, 104], [-15, -78], [15, -78], [24, 104]]);
    ctx.fillStyle = o.c;
    poly(ctx, [[-20, 58], [20, 58], [18, 22], [-18, 22]]);
    poly(ctx, [[-17, -14], [17, -14], [15.5, -48], [-15.5, -48]]);
    ctx.fillStyle = "#3a4656"; rr(ctx, -17, -104, 34, 28, 4); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; circ(ctx, 0, -90, 10);
    ctx.fillStyle = "rgba(255,233,168,.35)";
    poly(ctx, [[-10, -90], [-118, -118], [-118, -58]]);
    ctx.fillStyle = "#3a4656"; poly(ctx, [[-21, -104], [0, -126], [21, -104]]);
    ctx.fillStyle = "#6e4630"; rr(ctx, -8, 66, 16, 38, 7); ctx.fill();
    ctx.restore();
  },
  dome(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 82, 92);
    ctx.fillStyle = "#8d99b8"; rr(ctx, -72, 6, 144, 76, 6); ctx.fill();
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.arc(0, 8, 74, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.arc(-24, -18, 40, Math.PI * 1.05, Math.PI * 1.55); ctx.lineTo(-24, -18); ctx.fill();
    ctx.strokeStyle = "#3a4066"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(18, -52); ctx.lineTo(76, -96); ctx.stroke();
    ctx.fillStyle = "#ffd97a";
    rr(ctx, -52, 34, 20, 26, 4); ctx.fill(); rr(ctx, 34, 34, 20, 26, 4); ctx.fill();
    ctx.fillStyle = "#3a4066"; rr(ctx, -13, 38, 26, 44, 10); ctx.fill();
    ctx.restore();
  },
  pine(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 58, 34);
    ctx.fillStyle = "#6e4630"; ctx.fillRect(-5, 30, 10, 28);
    ctx.fillStyle = o.c;
    poly(ctx, [[-36, 38], [0, -16], [36, 38]]);
    poly(ctx, [[-29, 8], [0, -44], [29, 8]]);
    poly(ctx, [[-21, -20], [0, -70], [21, -20]]);
    ctx.fillStyle = "rgba(255,255,255,.55)";
    poly(ctx, [[-13, -46], [0, -70], [13, -46], [5, -52], [0, -44], [-6, -52]]);
    ctx.restore();
  },
  palm(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    shadow(ctx, 6, 74, 40);
    ctx.strokeStyle = "#9a6a3f"; ctx.lineWidth = 11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.quadraticCurveTo(10, 10, 30, -44); ctx.stroke();
    ctx.strokeStyle = o.c; ctx.lineWidth = 7;
    for (const [dx, dy] of [[-58, -30], [-34, -52], [6, -62], [48, -48], [66, -18], [-64, 2]]) {
      ctx.beginPath(); ctx.moveTo(30, -46);
      ctx.quadraticCurveTo(30 + dx * 0.6, -46 + dy, 30 + dx, -34 + dy * 0.55); ctx.stroke();
    }
    ctx.fillStyle = "#7d5533"; circ(ctx, 22, -38, 7); circ(ctx, 38, -36, 6);
    ctx.restore();
  },
  lamp(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 52, 20);
    ctx.fillStyle = "#333a4a"; ctx.fillRect(-3, -26, 6, 78);
    ctx.fillRect(-13, 48, 26, 6);
    ctx.fillStyle = "rgba(255,217,122,.28)"; circ(ctx, 0, -38, 27);
    ctx.fillStyle = o.c; circ(ctx, 0, -38, 13);
    ctx.fillStyle = "#333a4a"; poly(ctx, [[-16, -48], [0, -62], [16, -48]]);
    ctx.restore();
  },
  boat(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = "#6e4630"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -66); ctx.stroke();
    ctx.fillStyle = o.c2 || "#ffffff"; poly(ctx, [[3, -64], [3, -4], [44, -4]]);
    ctx.fillStyle = "rgba(0,0,0,.1)"; poly(ctx, [[-3, -56], [-3, -4], [-32, -4]]);
    ctx.fillStyle = o.c; poly(ctx, [[-52, 8], [52, 8], [36, 34], [-36, 34]]);
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(-52, 8, 104, 6);
    ctx.fillStyle = "#e4572e"; poly(ctx, [[0, -66], [20, -60], [0, -53]]);
    ctx.restore();
  },
  wave(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = o.c; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(-17, -11, 0, 0);
    ctx.quadraticCurveTo(17, -11, 34, 0); ctx.stroke();
    ctx.restore();
  },
  buoy(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = o.c; poly(ctx, [[-16, 16], [16, 16], [9, -20], [-9, -20]]);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(-13, -4, 26, 9);
    ctx.fillStyle = "#ffd97a"; circ(ctx, 0, -27, 6);
    ctx.restore();
  },
  barrel(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 30, 24);
    ctx.fillStyle = o.c; rr(ctx, -20, -28, 40, 58, 9); ctx.fill();
    ctx.strokeStyle = "rgba(60,38,20,.65)"; ctx.lineWidth = 4;
    for (const y of [-16, 2, 20]) { ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(20, y); ctx.stroke(); }
    ctx.fillStyle = "rgba(255,255,255,.2)"; ell(ctx, 0, -28, 19, 6);
    ctx.restore();
  },
  crate(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 30, 30);
    ctx.fillStyle = o.c; rr(ctx, -28, -26, 56, 56, 3); ctx.fill();
    ctx.strokeStyle = "rgba(90,60,30,.75)"; ctx.lineWidth = 4;
    ctx.strokeRect(-28, -26, 56, 56);
    ctx.beginPath(); ctx.moveTo(-28, -26); ctx.lineTo(28, 30);
    ctx.moveTo(28, -26); ctx.lineTo(-28, 30); ctx.stroke();
    ctx.restore();
  },
  cat(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    shadow(ctx, 0, 26, 28);
    ctx.fillStyle = o.c;
    ell(ctx, 0, 8, 24, 17); circ(ctx, 20, -8, 14);
    poly(ctx, [[10, -18], [13, -32], [20, -20]]); poly(ctx, [[24, -20], [31, -31], [33, -17]]);
    ctx.strokeStyle = o.c; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-22, 12); ctx.quadraticCurveTo(-42, 2, -36, -20); ctx.stroke();
    ctx.fillStyle = "#ffd97a"; circ(ctx, 25, -10, 2.6);
    ctx.restore();
  },
  flag(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = "#5d4a36"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(0, -36); ctx.stroke();
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(0, -36);
    ctx.quadraticCurveTo(20, -42, 38, -32); ctx.quadraticCurveTo(20, -24, 0, -18);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  },
  snowman(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 52, 36);
    ctx.fillStyle = o.c; circ(ctx, 0, 26, 30); circ(ctx, 0, -14, 21); circ(ctx, 0, -44, 15);
    ctx.fillStyle = o.c2 || "#c0392b"; rr(ctx, -15, -32, 30, 9, 4); ctx.fill();
    ctx.fillRect(6, -26, 9, 24);
    ctx.fillStyle = "#22263a"; circ(ctx, -5, -48, 2.4); circ(ctx, 5, -48, 2.4);
    circ(ctx, 0, -12, 3); circ(ctx, 0, 2, 3);
    ctx.fillStyle = "#e67e22"; poly(ctx, [[0, -44], [17, -40], [0, -37]]);
    ctx.strokeStyle = "#6e4630"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-18, -18); ctx.lineTo(-42, -34);
    ctx.moveTo(18, -18); ctx.lineTo(42, -30); ctx.stroke();
    ctx.restore();
  },
  sled(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 26, 44);
    ctx.strokeStyle = "#6e4630"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-48, 20); ctx.lineTo(38, 20);
    ctx.quadraticCurveTo(54, 20, 52, 4); ctx.stroke();
    ctx.fillStyle = o.c; rr(ctx, -42, -2, 82, 12, 5); ctx.fill();
    ctx.fillStyle = "#8c4a2f"; rr(ctx, -34, -18, 14, 18, 3); ctx.fill();
    ctx.restore();
  },
  smoke(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s); ctx.fillStyle = o.c;
    ctx.globalAlpha = 0.9;
    circ(ctx, 0, 0, 13); circ(ctx, 14, -16, 17); circ(ctx, 34, -30, 21); circ(ctx, 58, -40, 16);
    ctx.restore();
  },
  deer(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    shadow(ctx, 0, 44, 40);
    ctx.fillStyle = o.c; ell(ctx, 0, 2, 36, 20);
    ctx.strokeStyle = o.c; ctx.lineWidth = 8; ctx.lineCap = "round";
    for (const x of [-24, -12, 18, 30]) { ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x, 44); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(30, -8); ctx.lineTo(46, -30); ctx.stroke();
    ctx.fillStyle = o.c; ell(ctx, 52, -34, 15, 10);
    ctx.strokeStyle = "#7d5533"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(46, -42); ctx.lineTo(38, -62); ctx.moveTo(42, -52); ctx.lineTo(30, -56);
    ctx.moveTo(54, -43); ctx.lineTo(52, -64); ctx.moveTo(53, -54); ctx.lineTo(64, -60); ctx.stroke();
    ctx.fillStyle = "#22263a"; circ(ctx, 60, -36, 2.6);
    ctx.fillStyle = "rgba(255,255,255,.75)"; circ(ctx, -14, -4, 4); circ(ctx, 4, 6, 3.4); circ(ctx, 16, -8, 3);
    ctx.restore();
  },
  fence(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = o.c;
    for (let x = -44; x <= 44; x += 22) { rr(ctx, x - 5, -26, 10, 52, 4); ctx.fill(); }
    ctx.fillRect(-52, -16, 104, 7); ctx.fillRect(-52, 8, 104, 7);
    ctx.restore();
  },
  rock(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 20, 34);
    ctx.fillStyle = o.c;
    poly(ctx, [[-36, 18], [-26, -8], [-4, -22], [24, -14], [38, 18]]);
    ctx.fillStyle = "rgba(255,255,255,.3)"; poly(ctx, [[-26, -8], [-4, -22], [8, -4], [-10, 4]]);
    ctx.restore();
  },
  stall(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 62, 62);
    ctx.fillStyle = "#8a6242"; rr(ctx, -52, 8, 104, 54, 4); ctx.fill();
    ctx.fillStyle = "#6e4630"; ctx.fillRect(-52, 8, 104, 10);
    const goods = ["#e4572e", "#f2b705", "#40916c", "#e56399", "#f6d8d8"];
    for (let i = 0; i < 5; i++) { ctx.fillStyle = goods[i]; circ(ctx, -38 + i * 19, 2, 10); }
    ctx.strokeStyle = "#6e4630"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-56, 62); ctx.lineTo(-56, -34);
    ctx.moveTo(56, 62); ctx.lineTo(56, -34); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? (o.c2 || "#ffffff") : o.c;
      poly(ctx, [[-66 + i * 22, -34], [-55 + i * 22, -58], [-33 + i * 22, -58], [-44 + i * 22, -34]]);
    }
    ctx.restore();
  },
  bunting(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = "rgba(90,60,40,.8)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-170, -26); ctx.quadraticCurveTo(0, 26, 170, -26); ctx.stroke();
    const cols = [o.c, "#f2b705", "#2ec4b6", "#e56399", "#40916c"];
    for (let i = 0; i < 11; i++) {
      const t = i / 10, x = -170 + t * 340;
      const y = -26 + 52 * (1 - Math.pow(2 * t - 1, 2)) * 0.5 + 13 * (1 - Math.pow(2 * t - 1, 2));
      ctx.fillStyle = cols[i % cols.length];
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]]);
    }
    ctx.restore();
  },
  sign(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = "#5d4a36"; ctx.fillRect(-4, 10, 8, 40);
    ctx.fillStyle = o.c; rr(ctx, -58, -26, 116, 40, 7); ctx.fill();
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 2.4; rr(ctx, -52, -20, 104, 28, 5); ctx.stroke();
    ctx.fillStyle = "#ffd97a"; ctx.font = "bold 19px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(o.text || "", 0, -5);
    ctx.restore();
  },
  flower(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = "#35855a"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(3, 4, 0, -8); ctx.stroke();
    ctx.fillStyle = "#40916c"; ell(ctx, -9, 10, 10, 5);
    ctx.fillStyle = o.c;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(ctx, Math.cos(a) * 10, -16 + Math.sin(a) * 10, 8);
    }
    ctx.fillStyle = "#ffd23f"; circ(ctx, 0, -16, 7);
    ctx.restore();
  },
  balloon(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = "rgba(70,70,90,.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(8, 54, -2, 74); ctx.stroke();
    ctx.fillStyle = o.c; ell(ctx, 0, 0, 25, 31);
    ctx.fillStyle = "rgba(255,255,255,.45)"; ell(ctx, -9, -12, 7, 12);
    ctx.fillStyle = o.c; poly(ctx, [[-5, 30], [5, 30], [0, 39]]);
    ctx.restore();
  },
  telescope(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    shadow(ctx, 0, 44, 36);
    ctx.strokeStyle = "#5d4a36"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-24, 44);
    ctx.moveTo(0, 2); ctx.lineTo(24, 44); ctx.moveTo(0, 2); ctx.lineTo(0, 44); ctx.stroke();
    ctx.save(); ctx.rotate(-0.62);
    ctx.fillStyle = o.c; rr(ctx, -14, -52, 28, 62, 9); ctx.fill();
    ctx.fillStyle = "#8c6d1f"; rr(ctx, -17, -58, 34, 14, 6); ctx.fill();
    ctx.fillStyle = "#9be7ff"; ell(ctx, 0, -51, 11, 4);
    ctx.restore();
    ctx.restore();
  },
  owl(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = "#5d4a36"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-34, 30); ctx.lineTo(34, 26); ctx.stroke();
    ctx.fillStyle = o.c; ell(ctx, 0, 0, 21, 27);
    ctx.fillStyle = "#e8d9b8"; ell(ctx, 0, 10, 13, 16);
    ctx.fillStyle = o.c;
    poly(ctx, [[-18, -20], [-13, -34], [-5, -22]]); poly(ctx, [[18, -20], [13, -34], [5, -22]]);
    ctx.fillStyle = "#ffffff"; circ(ctx, -8, -12, 8); circ(ctx, 8, -12, 8);
    ctx.fillStyle = "#22263a"; circ(ctx, -8, -12, 3.6); circ(ctx, 8, -12, 3.6);
    ctx.fillStyle = "#f2b705"; poly(ctx, [[-4, -4], [4, -4], [0, 3]]);
    ctx.restore();
  },
  kite(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.strokeStyle = "rgba(230,235,250,.75)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 34); ctx.quadraticCurveTo(-24, 76, -6, 116); ctx.stroke();
    ctx.fillStyle = o.c; poly(ctx, [[0, -36], [27, 0], [0, 38], [-27, 0]]);
    ctx.fillStyle = "#ffd97a"; poly(ctx, [[0, -36], [27, 0], [0, 0]]);
    ctx.fillStyle = "#2ec4b6"; poly(ctx, [[0, 38], [-27, 0], [0, 0]]);
    ctx.restore();
  },
  tent(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 56, 78);
    ctx.fillStyle = o.c; poly(ctx, [[-84, 56], [0, -62], [84, 56]]);
    ctx.fillStyle = "rgba(0,0,0,.14)"; poly(ctx, [[0, -62], [84, 56], [26, 56]]);
    ctx.fillStyle = o.c2 || "#8c4a2f"; poly(ctx, [[-26, 56], [0, -16], [26, 56]]);
    ctx.strokeStyle = "#6e4630"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-84, 56); ctx.lineTo(-104, 66);
    ctx.moveTo(84, 56); ctx.lineTo(104, 66); ctx.stroke();
    ctx.fillStyle = "#ffd97a";
    for (let i = 0; i < 5; i++) circ(ctx, -52 + i * 26, 34 - Math.abs(i - 2) * -4, 3.4);
    ctx.restore();
  },
  camel(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    shadow(ctx, 0, 52, 52);
    ctx.strokeStyle = o.c; ctx.lineWidth = 9; ctx.lineCap = "round";
    for (const x of [-34, -20, 28, 42]) { ctx.beginPath(); ctx.moveTo(x, 16); ctx.lineTo(x, 52); ctx.stroke(); }
    ctx.fillStyle = o.c; ell(ctx, 0, 0, 52, 25);
    circ(ctx, -16, -24, 19); circ(ctx, 18, -24, 19);
    ctx.strokeStyle = o.c; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(46, -10); ctx.quadraticCurveTo(66, -30, 62, -52); ctx.stroke();
    ctx.fillStyle = o.c; ell(ctx, 68, -56, 17, 10);
    ctx.fillStyle = "#22263a"; circ(ctx, 72, -59, 2.6);
    if (o.extra === "saddle") {
      ctx.fillStyle = "#c0392b"; rr(ctx, -24, -46, 48, 26, 6); ctx.fill();
      ctx.fillStyle = "#ffd97a"; ctx.fillRect(-24, -30, 48, 6);
      for (let i = 0; i < 4; i++) circ(ctx, -16 + i * 11, -16, 3);
    }
    ctx.restore();
  },
  cactus(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 52, 30);
    ctx.fillStyle = o.c;
    rr(ctx, -13, -52, 26, 104, 13); ctx.fill();
    rr(ctx, -38, -26, 15, 42, 7); ctx.fill(); ctx.fillRect(-38, 2, 27, 14);
    rr(ctx, 24, -38, 15, 48, 7); ctx.fill(); ctx.fillRect(11, -4, 28, 14);
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-5, -44); ctx.lineTo(-5, 44);
    ctx.moveTo(6, -44); ctx.lineTo(6, 44); ctx.stroke();
    if (o.extra === "flower") {
      ctx.fillStyle = "#e56399";
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        circ(ctx, Math.cos(a) * 9, -58 + Math.sin(a) * 9, 7.5);
      }
      ctx.fillStyle = "#ffd23f"; circ(ctx, 0, -58, 6);
    }
    ctx.restore();
  },
  pond(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = o.c; ell(ctx, 0, 0, 92, 24);
    ctx.fillStyle = "rgba(255,255,255,.5)"; ell(ctx, -26, -6, 40, 8);
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(18, 6); ctx.quadraticCurveTo(38, -2, 58, 6); ctx.stroke();
    ctx.fillStyle = "#40916c"; ell(ctx, 52, -4, 13, 6);
    ctx.fillStyle = "#e56399"; circ(ctx, 52, -9, 5);
    ctx.restore();
  },
  jar(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 30, 24);
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.moveTo(-11, -30); ctx.lineTo(11, -30);
    ctx.quadraticCurveTo(24, -8, 20, 14); ctx.quadraticCurveTo(16, 30, 0, 30);
    ctx.quadraticCurveTo(-16, 30, -20, 14); ctx.quadraticCurveTo(-24, -8, -11, -30);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(-17, -2, 34, 6);
    ctx.restore();
  },
  umbrella(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 4, 52, 34);
    ctx.strokeStyle = "#3a4656"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 44);
    ctx.quadraticCurveTo(0, 56, 13, 52); ctx.stroke();
    ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.arc(0, -4, 52, Math.PI, 0);
    for (let i = 0; i < 4; i++) ctx.arc(-39 + i * 26, -4, 13, Math.PI, 0, true);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    poly(ctx, [[0, -56], [26, -4], [0, -4]]);
    ctx.strokeStyle = "#3a4656"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, -66); ctx.stroke();
    ctx.restore();
  },
  bookstack(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 34, 36);
    const cols = [o.c, "#2e6f8e", "#c9a227", "#40916c"];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = cols[i];
      const w = 58 - i * 6, y = 20 - i * 15;
      rr(ctx, -w / 2 + (i % 2 ? 4 : -3), y - 13, w, 14, 3); ctx.fill();
      ctx.fillStyle = "rgba(255,250,235,.9)";
      ctx.fillRect(-w / 2 + (i % 2 ? 4 : -3) + 5, y - 10, w - 12, 3);
    }
    ctx.restore();
  },
  bicycle(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    shadow(ctx, 0, 34, 52);
    ctx.strokeStyle = "#333a4a"; ctx.lineWidth = 4.4;
    for (const x of [-36, 38]) { ctx.beginPath(); ctx.arc(x, 12, 21, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = o.c; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-36, 12); ctx.lineTo(-8, -16); ctx.lineTo(26, -14); ctx.lineTo(38, 12);
    ctx.moveTo(-8, -16); ctx.lineTo(2, 12); ctx.lineTo(-36, 12);
    ctx.moveTo(2, 12); ctx.lineTo(26, -14);
    ctx.moveTo(-14, -22); ctx.lineTo(-2, -22);
    ctx.moveTo(26, -14); ctx.lineTo(32, -26); ctx.stroke();
    ctx.fillStyle = "#c49a5f"; rr(ctx, 30, -18, 24, 17, 3); ctx.fill();
    ctx.restore();
  },
  puddle(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s, o.s);
    ctx.fillStyle = o.c; ell(ctx, 0, 0, 56, 13);
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(-14, 0, 20, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(24, 2, 12, 3.6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  },
  teapot(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
    shadow(ctx, 0, 28, 30);
    ctx.fillStyle = o.c; ell(ctx, 0, 4, 30, 23);
    poly(ctx, [[24, -4], [48, -18], [30, 8]]);
    ctx.strokeStyle = o.c; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-32, 2, 14, Math.PI * 0.55, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = "#8c6d1f"; ell(ctx, 0, -18, 15, 6); circ(ctx, 0, -25, 5.5);
    ctx.fillStyle = "rgba(255,255,255,.4)"; ell(ctx, -11, -4, 8, 12);
    ctx.restore();
  },
};

export function drawObject(ctx, obj) {
  const painter = PAINTERS[obj.kind];
  if (painter) painter(ctx, obj);
}

// The right-hand picture's object list: same objects, differences applied.
export function mutatedObjects(level) {
  const byId = new Map(level.diffs.map((diff) => [diff.id, diff.change]));
  const out = [];
  for (const obj of level.objects) {
    const change = byId.get(obj.id);
    if (!change) { out.push(obj); continue; }
    if (change.hide) continue;
    out.push({
      ...obj,
      c: change.c ?? obj.c,
      c2: change.c2 ?? obj.c2,
      x: obj.x + (change.dx ?? 0),
      y: obj.y + (change.dy ?? 0),
      s: change.s ?? obj.s,
      flip: change.flip ?? obj.flip,
      extra: change.extra ?? obj.extra,
      text: change.text ?? obj.text,
    });
  }
  return out;
}

export function diffCentre(level, diff) {
  const obj = level.objects.find((item) => item.id === diff.id);
  return {
    x: diff.cx ?? obj.x + (diff.change.dx ?? 0) / 2,
    y: diff.cy ?? obj.y + (diff.change.dy ?? 0) / 2,
    r: diff.r,
  };
}
