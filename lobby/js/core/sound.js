/* 효과음 (WebAudio로 즉석 생성) */

/* ---------- 효과음 (WebAudio로 즉석 생성) ---------- */
let ac, master;
function audio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); }
  master.gain.value = settings.sound ? settings.sfx : 0;
  return ac;
}
function tone(freq, dur, { type = 'sine', vol = 0.3, at = 0, slide = 0 } = {}) {
  const a = audio(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur);
}
function noise(dur, { freq = 800, type = 'lowpass', vol = 0.4, at = 0, attack = 0.02, sweep = 0 } = {}) {
  const a = audio(), t = a.currentTime + at;
  const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b;
  const f = a.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  const g = a.createGain(); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t);
}
const SFX = {
  click: () => tone(660, 0.08, { vol: 0.15 }),
  select: () => { tone(520, 0.1, { vol: 0.2 }); tone(780, 0.15, { vol: 0.2, at: 0.08 }); },
  whoosh: () => noise(0.9, { type: 'bandpass', freq: 300, sweep: 2500, vol: 0.5, attack: 0.4 }),
  wave: () => noise(1.6, { freq: 500, sweep: 150, vol: 0.8, attack: 0.5 }),
  wind: () => noise(2.2, { type: 'bandpass', freq: 600, sweep: 1400, vol: 0.5, attack: 1 }),
  plane: () => noise(2.2, { type: 'bandpass', freq: 200, sweep: 900, vol: 0.5, attack: 0.9 }),
  stamp: () => { noise(0.3, { freq: 200, vol: 1, attack: 0.005 }); tone(90, 0.3, { vol: 0.5 }); },
  glitch: () => { for (let i = 0; i < 8; i++) tone(200 + Math.random() * 1200, 0.05, { type: 'square', vol: 0.08, at: i * 0.06 }); },
  clang: (at = 0) => { [220, 331, 467, 612].forEach((f) => tone(f, 0.9, { type: 'triangle', vol: 0.12, at })); noise(0.15, { freq: 3000, type: 'highpass', vol: 0.4, at }); },
  boom: () => { tone(70, 0.8, { vol: 0.7, slide: 35 }); noise(0.6, { freq: 150, vol: 0.6 }); },
  found: () => { tone(880, 0.12, { vol: 0.2 }); tone(1320, 0.2, { vol: 0.15, at: 0.08 }); },
  error: () => tone(140, 0.3, { type: 'sawtooth', vol: 0.15 }),
  unlock: () => { tone(900, 0.05, { type: 'square', vol: 0.15 }); tone(600, 0.06, { type: 'square', vol: 0.15, at: 0.1 }); tone(300, 0.7, { vol: 0.25, slide: 900, at: 0.2 }); },
  heart: () => { tone(62, 0.2, { vol: 0.9 }); tone(55, 0.25, { vol: 0.7, at: 0.24 }); },
  whisper: () => noise(1.8, { type: 'bandpass', freq: 2600, sweep: 1400, vol: 0.3, attack: 0.6 }),
  tick: () => tone(2300, 0.03, { type: 'square', vol: 0.05 }),
  alarm: () => { for (let i = 0; i < 4; i++) tone(560, 0.4, { type: 'sawtooth', vol: 0.1, slide: 900, at: i * 0.5 }); },
  beep: () => { tone(1250, 0.1, { type: 'square', vol: 0.08 }); tone(1650, 0.16, { type: 'square', vol: 0.08, at: 0.13 }); },
  creak: () => tone(105, 1.3, { type: 'sawtooth', vol: 0.07, slide: 190 }),
  swirl: () => noise(2.2, { type: 'bandpass', freq: 180, sweep: 3200, vol: 0.55, attack: 1.6 }),
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i > 3 ? 0.6 : 0.2, { type: 'triangle', vol: 0.22, at: i * 0.13 })),
};
