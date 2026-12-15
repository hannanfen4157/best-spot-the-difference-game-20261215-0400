// Twin Lanterns — a spot-the-difference game of six paired pictures.
// Click a difference in either panel; find them all before the lanterns
// gutter out. Hints, combos, a keyboard lens and a level ladder included.

import { LEVELS, PICTURE_W, PICTURE_H } from "./scenes.js";
import { drawBackdrop, drawObject, mutatedObjects, diffCentre, rr } from "./draw.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
const PANEL_Y = 116;
const PANELS = [{ x: 30 }, { x: 670 }];

const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const game = {
  state: "title",           // title | playing | paused | clear | over | victory
  level: 0,
  unlocked: 0,
  found: new Set(),
  score: 0,
  levelScore: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  hints: 3,
  timeLeft: 0,
  message: "",
  messageUntil: 0,
  hintDiff: null,
  hintUntil: 0,
  wrongMark: null,          // {x, y, panel, until}
  particles: [],
  lens: { x: PICTURE_W / 2, y: PICTURE_H / 2, show: false },
  mouse: { x: -99, y: -99 },
  buttons: [],
  lastTickSecond: -1,
  startedAt: 0,
};

function level() { return LEVELS[game.level]; }

function startLevel(index, keepScore = true) {
  game.level = index;
  game.state = "playing";
  game.found = new Set();
  game.combo = 0;
  game.mistakes = 0;
  game.hints = 3;
  game.levelScore = 0;
  if (!keepScore) game.score = 0;
  game.timeLeft = level().time;
  game.hintDiff = null;
  game.wrongMark = null;
  game.particles = [];
  game.lastTickSecond = -1;
  game.message = `${level().diffs.length} differences hide between the twins.`;
  game.messageUntil = performance.now() + 4200;
}

function remaining() { return level().diffs.length - game.found.size; }

function guess(px, py, panel) {
  if (game.state !== "playing") return;
  const now = performance.now();
  for (const diff of level().diffs) {
    if (game.found.has(diff.id)) continue;
    const c = diffCentre(level(), diff);
    if (Math.hypot(px - c.x, py - c.y) <= c.r) {
      game.found.add(diff.id);
      game.combo += 1;
      game.bestCombo = Math.max(game.bestCombo, game.combo);
      const gained = 100 + (game.combo - 1) * 25;
      game.score += gained;
      game.levelScore += gained;
      game.message = `${diff.label}  +${gained}`;
      game.messageUntil = now + 3400;
      if (game.hintDiff === diff.id) game.hintDiff = null;
      burst(c.x, c.y);
      sfx.found(game.combo - 1);
      if (remaining() === 0) levelCleared();
      return;
    }
  }
  game.combo = 0;
  game.mistakes += 1;
  game.score = Math.max(0, game.score - 25);
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.wrongMark = { x: px, y: py, panel, until: now + 650 };
  game.message = "Nothing differs there — five seconds gutter away.";
  game.messageUntil = now + 2600;
  sfx.wrong();
}

function levelCleared() {
  const bonus = Math.ceil(game.timeLeft) * 5;
  game.score += bonus;
  game.levelScore += bonus;
  game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length - 1, game.level + 1));
  game.state = game.level === LEVELS.length - 1 ? "victory" : "clear";
  game.message = `Every difference found. Time bonus +${bonus}.`;
  sfx.clear();
}

function useHint() {
  if (game.state !== "playing" || game.hints <= 0) return;
  const open = level().diffs.filter((diff) => !game.found.has(diff.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  game.hints -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hintDiff = pick.id;
  game.hintUntil = performance.now() + 2800;
  game.message = "A lantern flares near one difference…";
  game.messageUntil = performance.now() + 2600;
  sfx.hint();
}

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 40 + Math.random() * 110;
    game.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 30,
      born: performance.now(), life: 650 + Math.random() * 350,
      r: 2 + Math.random() * 3,
    });
  }
}

// ---------- drawing ----------

function drawPanel(panelIndex, objects, now) {
  const { x } = PANELS[panelIndex];
  ctx.save();
  rr(ctx, x - 4, PANEL_Y - 4, PICTURE_W + 8, PICTURE_H + 8, 16);
  ctx.fillStyle = "#0d101c"; ctx.fill();
  ctx.strokeStyle = "rgba(255,217,122,.5)"; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x, PANEL_Y, PICTURE_W, PICTURE_H, 12);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  drawBackdrop(ctx, level(), PICTURE_W, PICTURE_H);
  for (const obj of objects) drawObject(ctx, obj);

  // found markers: a gold ring and tick on both twins
  for (const diff of level().diffs) {
    if (!game.found.has(diff.id)) continue;
    const c = diffCentre(level(), diff);
    const pulse = 1 + Math.sin(now / 320) * 0.04;
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.92 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(20,24,40,.85)"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.92 * pulse + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.arc(c.x + c.r * 0.68, c.y - c.r * 0.68, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a2e10"; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(c.x + c.r * 0.68 - 6, c.y - c.r * 0.68);
    ctx.lineTo(c.x + c.r * 0.68 - 1.5, c.y - c.r * 0.68 + 5);
    ctx.lineTo(c.x + c.r * 0.68 + 7, c.y - c.r * 0.68 - 6);
    ctx.stroke();
  }

  // hint flare
  if (game.hintDiff && now < game.hintUntil) {
    const diff = level().diffs.find((item) => item.id === game.hintDiff);
    const c = diffCentre(level(), diff);
    const t = 1 - (game.hintUntil - now) / 2800;
    ctx.strokeStyle = `rgba(255,150,80,${0.95 - t * 0.4})`;
    ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(c.x, c.y, 96 - t * 46, now / 300, now / 300 + Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  // wrong-click cross
  if (game.wrongMark && game.wrongMark.panel === panelIndex && now < game.wrongMark.until) {
    const { x: wx, y: wy } = game.wrongMark;
    ctx.strokeStyle = "#ff5f56"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(wx - 16, wy - 16); ctx.lineTo(wx + 16, wy + 16);
    ctx.moveTo(wx + 16, wy - 16); ctx.lineTo(wx - 16, wy + 16);
    ctx.stroke();
  }

  // particles (drawn on both twins)
  for (const p of game.particles) {
    const age = (now - p.born) / p.life;
    if (age >= 1) continue;
    ctx.fillStyle = `rgba(255,210,63,${1 - age})`;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age * 0.7, p.y + p.vy * age * 0.7 + 60 * age * age, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // mirrored lens ring, so the eye can compare the same spot on both twins
  if (game.state === "playing" && game.lens.show) {
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(game.lens.x, game.lens.y, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(20,24,40,.6)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(game.lens.x, game.lens.y, 33, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.95)";
    ctx.beginPath(); ctx.arc(game.lens.x, game.lens.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function button(x, y, w, h, label, action, opts = {}) {
  game.buttons.push({ x, y, w, h, action, disabled: !!opts.disabled });
  const hover = !opts.disabled && game.mouse.x >= x && game.mouse.x <= x + w &&
    game.mouse.y >= y && game.mouse.y <= y + h;
  ctx.save();
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = opts.disabled ? "#2a2f45" : hover ? "#ffd97a" : opts.primary ? "#f2b705" : "#2e3554";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,217,122,.65)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = opts.disabled ? "#7d84a0" : (hover || opts.primary) ? "#2a2108" : "#f4ecd8";
  ctx.font = `${opts.big ? "bold 24px" : "bold 17px"} Georgia, serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

function lanternIcon(x, y, s, lit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    g.addColorStop(0, "rgba(255,217,122,.85)"); g.addColorStop(1, "rgba(255,217,122,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#c9a227"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -22, 7, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = lit ? "#ffd97a" : "#3a4060";
  rr(ctx, -13, -16, 26, 36, 10); ctx.fill();
  ctx.strokeStyle = "#8c6d1f"; ctx.lineWidth = 2.4; rr(ctx, -13, -16, 26, 36, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(13, -4);
  ctx.moveTo(-13, 8); ctx.lineTo(13, 8); ctx.stroke();
  ctx.restore();
}

function drawHeader(now) {
  ctx.fillStyle = "#171b2c"; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(640, -60, 60, 640, -60, 760);
  glow.addColorStop(0, "rgba(255,190,90,.16)"); glow.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 240);

  lanternIcon(52, 52, 1.05, true);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("Twin Lanterns", 92, 38);
  ctx.fillStyle = "#c9c2ab"; ctx.font = "16px Georgia, serif";
  ctx.fillText(`Level ${game.level + 1} of ${LEVELS.length} — ${level().name}`, 94, 72);

  // remaining counter, the number the whole game turns on
  const remain = remaining();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd97a"; ctx.font = "bold 44px Georgia, serif";
  ctx.fillText(String(remain), 640, 36);
  ctx.fillStyle = "#c9c2ab"; ctx.font = "15px Georgia, serif";
  ctx.fillText(remain === 1 ? "difference remains" : "differences remain", 640, 72);
  for (let i = 0; i < level().diffs.length; i++) {
    const x = 640 + (i - (level().diffs.length - 1) / 2) * 26;
    lanternIcon(x, 94, 0.42, i < game.found.size);
  }

  // timer bar
  const frac = Math.max(0, game.timeLeft / level().time);
  rr(ctx, 830, 26, 250, 18, 9); ctx.fillStyle = "#2a2f45"; ctx.fill();
  rr(ctx, 830, 26, 250 * frac, 18, 9);
  ctx.fillStyle = frac < 0.18 ? "#ff5f56" : frac < 0.4 ? "#f2a541" : "#7bc47f"; ctx.fill();
  ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 19px Georgia, serif"; ctx.textAlign = "left";
  const secs = Math.ceil(game.timeLeft);
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`, 1092, 36);

  ctx.font = "17px Georgia, serif"; ctx.fillStyle = "#c9c2ab";
  ctx.fillText(`Score ${game.score}`, 830, 68);
  if (game.combo >= 2) {
    ctx.fillStyle = "#ffd97a"; ctx.font = "bold 17px Georgia, serif";
    ctx.fillText(`Combo ×${game.combo}`, 972, 68);
  }
  ctx.fillStyle = "#c9c2ab"; ctx.font = "17px Georgia, serif";
  ctx.fillText(`Hints ${"✦".repeat(game.hints)}${"·".repeat(3 - game.hints)}`, 830, 94);

  if (game.state === "playing" || game.state === "paused") {
    button(1106, 56, 66, 40, "Hint", useHint, { disabled: game.hints <= 0 || game.state !== "playing" });
    button(1180, 56, 70, 40, game.state === "paused" ? "Play" : "Pause", togglePause);
  }
  void now;
}

function drawFooter(now) {
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (now < game.messageUntil && game.message) {
    ctx.fillStyle = "#ffd97a"; ctx.font = "italic 21px Georgia, serif";
    ctx.fillText(game.message, 640, 688);
  } else {
    ctx.fillStyle = "#8d94b0"; ctx.font = "16px Georgia, serif";
    ctx.fillText("Click a difference in either picture · H hint · arrow keys move the lens, Enter marks · P pause · R restart", 640, 688);
  }
}

function overlay(title, lines, actions) {
  ctx.fillStyle = "rgba(10,12,22,.68)"; ctx.fillRect(0, PANEL_Y - 8, W, PICTURE_H + 16);
  const bw = 620, bh = 300 + actions.length * 8, bx = (W - bw) / 2, by = 232;
  rr(ctx, bx, by, bw, bh, 20);
  ctx.fillStyle = "#1d2338"; ctx.fill();
  ctx.strokeStyle = "rgba(255,217,122,.7)"; ctx.lineWidth = 2; ctx.stroke();
  lanternIcon(bx + 58, by + 58, 1.1, true);
  lanternIcon(bx + bw - 58, by + 58, 1.1, true);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 40px Georgia, serif";
  ctx.fillText(title, 640, by + 58);
  ctx.fillStyle = "#c9c2ab"; ctx.font = "19px Georgia, serif";
  lines.forEach((line, i) => ctx.fillText(line, 640, by + 116 + i * 30));
  actions.forEach((action, i) => {
    if (actions.length === 1) {
      button(640 - 150, by + bh - 78, 300, 54, action.label, action.fn, { primary: true, big: true });
    } else {
      button(640 - 316 + i * 332, by + bh - 78, 300, 54, action.label, action.fn,
        { primary: i === 0, big: true });
    }
  });
}

function drawTitle() {
  // the first pair of pictures, dimmed, behind the title card
  game.level = 0;
  drawPanel(0, LEVELS[0].objects, performance.now());
  drawPanel(1, mutatedObjects(LEVELS[0]), performance.now());
  ctx.fillStyle = "rgba(10,12,22,.62)"; ctx.fillRect(0, PANEL_Y - 8, W, PICTURE_H + 16);
  const bw = 760, bh = 440, bx = (W - bw) / 2, by = 168;
  rr(ctx, bx, by, bw, bh, 22);
  ctx.fillStyle = "rgba(29,35,56,.96)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,217,122,.75)"; ctx.lineWidth = 2; ctx.stroke();
  lanternIcon(bx + 72, by + 84, 1.5, true);
  lanternIcon(bx + bw - 72, by + 84, 1.5, true);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4ecd8"; ctx.font = "bold 58px Georgia, serif";
  ctx.fillText("Twin Lanterns", 640, by + 78);
  ctx.fillStyle = "#ffd97a"; ctx.font = "italic 23px Georgia, serif";
  ctx.fillText("spot the difference, six paired pictures", 640, by + 126);
  ctx.fillStyle = "#c9c2ab"; ctx.font = "19px Georgia, serif";
  ctx.fillText("Two near-identical pictures hang side by side. Click every", 640, by + 172);
  ctx.fillText("difference in either one before the lanterns gutter out.", 640, by + 200);
  ctx.fillText("Wrong clicks cost five seconds. Hints flare, combos pay.", 640, by + 228);
  button(640 - 170, by + 262, 340, 60, "Light the lanterns", () => startLevel(0, false), { primary: true, big: true });
  ctx.fillStyle = "#8d94b0"; ctx.font = "16px Georgia, serif";
  ctx.fillText("or jump to a picture you have reached:", 640, by + 352);
  LEVELS.forEach((item, i) => {
    button(640 + (i - 2.5) * 104 - 44, by + 372, 88, 44, `No. ${i + 1}`,
      () => startLevel(i, false), { disabled: i > game.unlocked });
    void item;
  });
}

function togglePause() {
  if (game.state === "playing") game.state = "paused";
  else if (game.state === "paused") game.state = "playing";
  sfx.click();
}

function render(now) {
  game.buttons = [];
  drawHeader(now);
  if (game.state === "title") {
    drawTitle();
  } else {
    drawPanel(0, level().objects, now);
    drawPanel(1, mutatedObjects(level()), now);
    // centre divider lanterns
    lanternIcon(640, 300, 0.85, true);
    lanternIcon(640, 470, 0.85, true);
    if (game.state === "paused") {
      overlay("Paused", ["The lanterns hold their breath."], [
        { label: "Keep looking", fn: togglePause },
        { label: "Restart level", fn: () => startLevel(game.level) },
      ]);
    } else if (game.state === "clear") {
      overlay("Picture complete", [
        `${level().name} — every difference found.`,
        `Level score ${game.levelScore} · mistakes ${game.mistakes} · best combo ×${game.bestCombo}`,
        `Total score ${game.score}. The next pair is hung and waiting.`,
      ], [
        { label: "Next picture", fn: () => startLevel(game.level + 1) },
        { label: "Replay this one", fn: () => startLevel(game.level) },
      ]);
    } else if (game.state === "over") {
      overlay("The lanterns guttered out", [
        `${remaining()} ${remaining() === 1 ? "difference" : "differences"} stayed hidden in ${level().name}.`,
        `Score ${game.score}. Look again — the twins reward patience.`,
      ], [
        { label: "Try this picture again", fn: () => startLevel(game.level) },
        { label: "Back to the first", fn: () => startLevel(0, false) },
      ]);
    } else if (game.state === "victory") {
      overlay("All six pictures solved", [
        "Every twin told apart, every lantern still lit.",
        `Final score ${game.score} · best combo ×${game.bestCombo}`,
        "The gallery is yours, sharp-eyed keeper.",
      ], [
        { label: "Play again", fn: () => startLevel(0, false) },
        { label: "Replay the bookshop", fn: () => startLevel(LEVELS.length - 1) },
      ]);
    }
  }
  drawFooter(now);
}

// ---------- input ----------

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener("pointermove", (event) => {
  const pos = canvasPos(event);
  game.mouse = pos;
  for (const panel of PANELS) {
    if (pos.x >= panel.x && pos.x <= panel.x + PICTURE_W &&
        pos.y >= PANEL_Y && pos.y <= PANEL_Y + PICTURE_H) {
      game.lens = { x: pos.x - panel.x, y: pos.y - PANEL_Y, show: true };
      return;
    }
  }
  game.lens.show = false;
});

canvas.addEventListener("pointerdown", (event) => {
  const pos = canvasPos(event);
  game.mouse = pos;
  for (const btn of [...game.buttons].reverse()) {
    if (!btn.disabled && pos.x >= btn.x && pos.x <= btn.x + btn.w &&
        pos.y >= btn.y && pos.y <= btn.y + btn.h) {
      sfx.click();
      btn.action();
      return;
    }
  }
  if (game.state !== "playing") return;
  PANELS.forEach((panel, index) => {
    if (pos.x >= panel.x && pos.x <= panel.x + PICTURE_W &&
        pos.y >= PANEL_Y && pos.y <= PANEL_Y + PICTURE_H) {
      guess(pos.x - panel.x, pos.y - PANEL_Y, index);
    }
  });
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "p" || key === "escape") togglePause();
  else if (key === "r" && game.state !== "title") startLevel(game.level);
  else if (key === "m") setMuted(!isMuted());
  else if (key === " " || key === "enter") {
    if (game.state === "title") startLevel(0, false);
    else if (game.state === "clear") startLevel(game.level + 1);
    else if (game.state === "playing") guess(game.lens.x, game.lens.y, 0);
    event.preventDefault();
  } else if (key.startsWith("arrow")) {
    const step = event.shiftKey ? 6 : 22;
    game.lens.show = true;
    if (key === "arrowleft") game.lens.x = Math.max(0, game.lens.x - step);
    if (key === "arrowright") game.lens.x = Math.min(PICTURE_W, game.lens.x + step);
    if (key === "arrowup") game.lens.y = Math.max(0, game.lens.y - step);
    if (key === "arrowdown") game.lens.y = Math.min(PICTURE_H, game.lens.y + step);
    event.preventDefault();
  }
});

// ---------- main loop ----------

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.state === "playing" && !shot) {
    game.timeLeft -= dt;
    const secs = Math.ceil(game.timeLeft);
    if (secs <= 10 && secs !== game.lastTickSecond && secs > 0) {
      game.lastTickSecond = secs;
      sfx.tick();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.state = "over";
      sfx.over();
    }
  }
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  render(now);
  requestAnimationFrame(frame);
}

// Screenshot poses (?shot=…): deterministic states for the dossier images.
if (shot) {
  const poses = {
    cover: () => { startLevel(2, false); game.score = 740; game.combo = 3; game.bestCombo = 3;
      ["stall-a", "balloon", "bunting"].forEach((id) => game.found.add(id));
      game.timeLeft = 96; game.lens = { x: 452, y: 140, show: true };
      game.message = "The bunting changed colour — four differences remain.";
      game.messageUntil = Infinity; },
    play: () => { startLevel(0, false); game.score = 225; game.combo = 2;
      ["sun", "house-b"].forEach((id) => game.found.add(id));
      game.timeLeft = 121; game.lens = { x: 150, y: 438, show: true };
      game.message = "A roof changed colour  +125"; game.messageUntil = Infinity; },
    hint: () => { startLevel(4, false); game.score = 1180; game.combo = 4; game.hints = 2;
      ["tent", "flag", "jar-b", "sun"].forEach((id) => game.found.add(id));
      game.timeLeft = 74; game.hintDiff = "camel"; game.hintUntil = performance.now() + 1700;
      game.lens = { x: 150, y: 462, show: true };
      game.message = "A lantern flares near one difference…"; game.messageUntil = Infinity; },
    alpine: () => { startLevel(1, false); game.score = 410; game.combo = 2;
      ["cabin", "snowman"].forEach((id) => game.found.add(id));
      game.timeLeft = 108; game.lens = { x: 96, y: 486, show: true };
      game.message = "The snowman's scarf is blue  +125"; game.messageUntil = Infinity; },
    night: () => { startLevel(3, false); game.score = 890; game.combo = 3;
      ["moon", "dome", "kite"].forEach((id) => game.found.add(id));
      game.timeLeft = 88; game.lens = { x: 404, y: 486, show: true };
      game.message = "The kite changed colour  +150"; game.messageUntil = Infinity; },
    victory: () => { startLevel(5, false); game.score = 3420; game.bestCombo = 6;
      LEVELS[5].diffs.forEach((diff) => game.found.add(diff.id));
      game.timeLeft = 41; game.state = "victory";
      game.message = "Every difference found. Time bonus +205."; game.messageUntil = Infinity; },
  };
  (poses[shot] || poses.cover)();
}

requestAnimationFrame(frame);
