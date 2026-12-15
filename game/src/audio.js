// Tiny WebAudio chimes for Twin Lanterns — no audio files, everything is
// synthesised, and nothing plays until the player first interacts.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.16) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const start = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export const sfx = {
  found(combo = 0) {
    const base = 660 * Math.pow(2, Math.min(combo, 6) / 12);
    tone(base, 0, 0.22, "sine", 0.18);
    tone(base * 1.5, 0.07, 0.3, "sine", 0.15);
  },
  wrong() { tone(164, 0, 0.24, "triangle", 0.14); tone(138, 0.05, 0.26, "triangle", 0.1); },
  hint() { tone(1175, 0, 0.18, "sine", 0.1); tone(1568, 0.1, 0.24, "sine", 0.09); },
  tick() { tone(988, 0, 0.07, "square", 0.035); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.34, "sine", 0.16)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.36, "triangle", 0.14)); },
  click() { tone(784, 0, 0.08, "sine", 0.07); },
};
