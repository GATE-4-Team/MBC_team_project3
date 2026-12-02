/* 🎬 시네마틱 엔진 (카메라/자막/전환/사운드) */

/* ==========================================================
   🎬 시네마틱 엔진 — CSS 3D 원근 카메라 + 레터박스 + 자막 + 눈 깜빡임
   장면(scene) 데이터:
     layers : 3D 공간에 놓을 레이어들 (x, y, z 좌표 / z가 작을수록 멀리)
     cam    : [시작, 끝] 카메라 {x, y, z(앞으로 다가감), rx, ry, rz}
     subs   : [['말하는 사람', '대사'], ['', '(속마음)']]
     in/out : 'fade' | 'cut' | 'blink'(눈 뜨기/감기) | 'white' | 'hold'
     cues   : [[ms, 함수]] 타이밍 이벤트, fx: 파티클, amb: 배경 사운드
   ========================================================== */
const PERSP = 900;
const grainURL = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); const d = g.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c.toDataURL();
})();
const FILM_HTML = `<div class="film"><div class="stage"><div class="world"></div></div><div class="tint"></div><div class="vign"></div>
  <div class="grain" style="background-image:url(${grainURL})"></div><div class="lid top"></div><div class="lid bot"></div>
  <div class="curtain"></div><div class="lb t"></div><div class="lb b"></div><div class="sub"></div><button class="skip">건너뛰기 ▶▶</button></div>`;

const film = { skip: false, timers: new Set(), cues: [], stopAmb: null, ambKind: null, el: null };
function fw(ms) {
  return new Promise((r) => { if (film.skip) return r(); const o = { r }; o.id = setTimeout(() => { film.timers.delete(o); r(); }, ms); film.timers.add(o); });
}
function skipFilm() { film.skip = true; film.timers.forEach((o) => { clearTimeout(o.id); o.r(); }); film.timers.clear(); film.cues.forEach(clearTimeout); }
const camT = (c = {}) => `translate3d(${-(c.x || 0)}px,${-(c.y || 0)}px,${c.z || 0}px) rotateX(${c.rx || 0}deg) rotateY(${c.ry || 0}deg) rotateZ(${c.rz || 0}deg)`;
function layerHTML(l) {
  const sc = l.fill ? (PERSP - l.z) / PERSP * 1.35 : (l.s || 1);
  const size = l.fill ? 'width:100vw;height:100vh;' : l.w ? `width:${l.w}px;height:${l.h}px;` : '';
  return `<div class="lyr" style="${size}transform:translate(-50%,-50%) translate3d(${l.x || 0}px,${l.y || 0}px,${l.z || 0}px) ${l.rot || ''} scale(${sc})">`
    + `<div class="in ${l.cls || ''}" ${l.id ? `data-id="${l.id}"` : ''} style="${l.style || ''}">${l.html || ''}</div></div>`;
}

/* ---------- 세트 도우미 ---------- */
const SKY = {
  day: 'linear-gradient(180deg,#3d8fd6,#9fd5fb 55%,#ffe9b8)',
  sunset: 'linear-gradient(180deg,#24184a,#a8366a 42%,#f08a5d 66%,#ffd39a)',
  night: 'linear-gradient(180deg,#03060f,#0f1d3d 60%,#26365a)',
  dawn: 'linear-gradient(180deg,#4c6aa8,#e9a88a 58%,#ffe2b4)',
};
const sky = (css) => ({ fill: true, z: -1800, style: `background:${css}` });
const ground = (css, y = 260, d = 5000) => ({ x: 0, y, z: 200 - d / 2, w: 12000, h: d, rot: 'rotateX(90deg)', style: `background:${css}` });
const E = (ch, x, y, z, size = 140, o = {}) => ({ x, y, z, html: ch, style: `font-size:${size}px;line-height:1;${o.style || ''}`, cls: o.cls, id: o.id });
const D = (x, y, z, w, h, style, o = {}) => ({ x, y, z, w, h, style, html: o.html || '', cls: o.cls, id: o.id, rot: o.rot });
const onG = (size, gy = 260) => gy - size * 0.5;          // 땅 위에 선 물체의 y
const FL = 500, st = (s) => FL - s * 0.5;                 // 방 바닥 위 물체의 y
const sun = (x, y, z, c1 = '#fffbe0', c2 = '#ffd54a', id) => D(x, y, z, 260, 260, `border-radius:50%;background:radial-gradient(${c1},${c2} 58%,transparent 70%);box-shadow:0 0 160px 60px ${c2}55`, { id });
const mountains = (z = -1500, y = 40, c = '#4b5b74', snow = false) => D(0, y, z, 7000, 900,
  `background:${snow ? `linear-gradient(180deg,#f1f5f9 0 30%,${c} 52%)` : c};clip-path:polygon(0 100%,0 60%,8% 30%,15% 55%,24% 12%,33% 50%,42% 22%,50% 48%,58% 8%,67% 45%,76% 20%,85% 52%,93% 28%,100% 50%,100% 100%)`);
function room3d({ w = 1800, h = 1000, d = 2600, z0 = 200, wall, floor, ceil = '#1a120b', back, backHTML = '', leftHTML = '', rightHTML = '' }) {
  const zc = z0 - d / 2;
  return [
    { x: 0, y: 0, z: z0 - d, w, h, style: `background:${back || wall}`, html: backHTML, cls: 'face' },
    { x: 0, y: h / 2, z: zc, w, h: d, rot: 'rotateX(90deg)', style: `background:${floor}`, cls: 'face' },
    { x: 0, y: -h / 2, z: zc, w, h: d, rot: 'rotateX(-90deg)', style: `background:${ceil}`, cls: 'face' },
    { x: -w / 2, y: 0, z: zc, w: d, h, rot: 'rotateY(90deg)', style: `background:${wall}`, html: leftHTML, cls: 'face' },
    { x: w / 2, y: 0, z: zc, w: d, h, rot: 'rotateY(-90deg)', style: `background:${wall}`, html: rightHTML, cls: 'face' },
  ];
}
const idA = (id) => (id ? `data-id="${id}"` : '');
const doorH = (left, o = {}) => `<div class="door3 ${o.cls || ''}" ${idA(o.id)} style="left:${left}px;${o.style || ''}">${o.icon ?? '🔒'}</div>`;
const lightH = (left) => `<div class="doorlight" style="left:${left}px"></div>`;
const winH = (l, t, w, h, css) => `<div class="win3" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;background:${css}"></div>`;
const frameH = (l, t, w, h, inner = '', o = {}) => `<div class="frame3 ${o.cls || ''}" ${idA(o.id)} style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;${o.style || ''}">${inner}</div>`;
const clockH = (l, t, s, hDeg, mDeg) => `<div class="clock" style="left:${l}px;top:${t}px;width:${s}px;height:${s}px"><div class="h" data-id="hh" style="transform:rotate(${hDeg}deg)"></div><div class="m" data-id="mh" style="transform:rotate(${mDeg}deg)"></div></div>`;
const big = (e, s = 150) => `<span style="font-size:${s}px">${e}</span>`;

/* ---------- 타이밍 이벤트(cue) 도우미 ---------- */
const C = {
  anim: (id, kf, o = {}) => (w) => w.querySelectorAll(`[data-id="${id}"]`).forEach((el) => el.animate(kf, { duration: 1500, fill: 'forwards', easing: 'ease-in-out', ...o })),
  tint: (css, ms = 1500) => (w, F) => { const t = F.querySelector('.tint'); t.style.transition = `background ${ms}ms`; t.style.background = css; },
  sfx: (n) => () => SFX[n](),
  shake: () => (w, F) => settings.shake && F.querySelector('.stage').animate(
    [{ transform: 'none' }, { transform: 'translate(-16px,7px)' }, { transform: 'translate(12px,-9px)' }, { transform: 'translate(-6px,4px)' }, { transform: 'none' }], { duration: 520 }),
  filter: (f, ms = 1500) => (w, F) => { const s = F.querySelector('.stage'); s.style.transition = `filter ${ms}ms`; s.style.filter = f; },
  cls: (c) => (w, F) => F.querySelector('.stage').classList.add(c),
  alert: () => (w, F) => F.querySelector('.tint').classList.add('alert'),
  html: (id, h) => (w) => w.querySelectorAll(`[data-id="${id}"]`).forEach((el) => (el.innerHTML = h)),
  addCls: (id, c) => (w) => w.querySelectorAll(`[data-id="${id}"]`).forEach((el) => el.classList.add(c)),
  fx: (m, r) => () => FX.start(m, r),
  rate: (r) => () => FX.rate(r),
};
const fadeOut = (id, ms = 2500) => C.anim(id, [{ opacity: 1 }, { opacity: 0 }], { duration: ms });

/* ---------- 배경 사운드 (루프) ---------- */
function ambience(kind) {
  if (!kind) return null;
  const a = audio(), t = a.currentTime;
  const cfg = {
    waves: { type: 'lowpass', f: 650, v: 0.35, lfo: 0.13 }, wind: { type: 'bandpass', f: 520, q: 0.8, v: 0.32, lfo: 0.21, ff: 320 },
    city: { type: 'lowpass', f: 900, v: 0.1 }, room: { type: 'lowpass', f: 230, v: 0.1 },
    hum: { type: 'lowpass', f: 170, v: 0.1, osc: 60 }, drone: { type: 'lowpass', f: 140, v: 0.16, osc: 55 }, under: { type: 'lowpass', f: 260, v: 0.35, lfo: 0.3 },
  }[kind];
  const out = a.createGain(); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(1, t + 1.5); out.connect(master);
  const len = a.sampleRate * 3, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b; s.loop = true;
  const f = a.createBiquadFilter(); f.type = cfg.type; f.frequency.value = cfg.f; if (cfg.q) f.Q.value = cfg.q;
  const g = a.createGain(); g.gain.value = cfg.v;
  s.connect(f).connect(g).connect(out); s.start();
  const nodes = [s];
  if (cfg.lfo) {
    const l = a.createOscillator(); l.frequency.value = cfg.lfo; const lg = a.createGain(); lg.gain.value = cfg.v * 0.6; l.connect(lg).connect(g.gain);
    if (cfg.ff) { const lf = a.createGain(); lf.gain.value = cfg.ff; l.connect(lf).connect(f.frequency); }
    l.start(); nodes.push(l);
  }
  if (cfg.osc) {
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; const og = a.createGain(); og.gain.value = 0.06;
    [cfg.osc, cfg.osc * 1.012].forEach((fr) => { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(lp); o.start(); nodes.push(o); });
    lp.connect(og).connect(out);
  }
  return () => { const t2 = a.currentTime; out.gain.cancelScheduledValues(t2); out.gain.setValueAtTime(out.gain.value, t2); out.gain.linearRampToValueAtTime(0, t2 + 1); nodes.forEach((n) => n.stop(t2 + 1.1)); };
}

/* ---------- 재생 ---------- */
function setupScene(s) {
  const F = film.el, stg = F.querySelector('.stage'), w = F.querySelector('.world'), tint = F.querySelector('.tint');
  film.cues.forEach(clearTimeout); film.cues = [];
  stg.style.transition = 'none'; stg.style.filter = ''; stg.className = 'stage'; stg.style.background = s.bg || '#000';
  tint.style.transition = 'none'; tint.className = 'tint'; tint.style.background = s.tint || 'transparent';
  w.getAnimations().forEach((a) => a.cancel());
  w.innerHTML = (s.layers || []).flat().map(layerHTML).join('');
  const c = s.cam || [{}]; const dur = s.dur || 6000;
  w.style.transform = camT(c[0]);
  w.animate([{ transform: camT(c[0]) }, { transform: camT(c[1] || c[0]) }], { duration: dur + 1500, easing: s.ease || 'ease-in-out', fill: 'forwards' });
  FX.stop(); if (s.fx) FX.start(s.fx, s.fxRate ?? 6);
  if (s.amb !== undefined && s.amb !== film.ambKind) { film.stopAmb?.(); film.stopAmb = ambience(s.amb); film.ambKind = s.amb; }
  return w;
}
async function transIn(kind) {
  const F = film.el, cur = F.querySelector('.curtain');
  if (kind === 'blink') {
    F.classList.add('lids', 'instant'); void F.offsetWidth; F.classList.remove('instant');
    cur.style.transition = 'none'; cur.style.opacity = 0;
    const stg = F.querySelector('.stage'); stg.style.filter = 'blur(12px) brightness(.7)';
    await fw(900); F.classList.remove('lids'); SFX.heart();
    await fw(900); F.classList.add('lids'); await fw(450); F.classList.remove('lids');
    stg.style.transition = 'filter 2.6s'; stg.style.filter = 'none'; await fw(600); return;
  }
  F.classList.remove('lids');
  if (kind === 'cut') { cur.style.transition = 'none'; cur.style.opacity = 0; return; }
  cur.style.transition = 'opacity 1.1s'; cur.style.opacity = 0; await fw(1100);
}
async function transOut(kind) {
  const F = film.el, cur = F.querySelector('.curtain');
  if (kind === 'hold' || kind === 'cut') return;
  if (kind === 'blink') { F.querySelector('.lid.top').style.transition = F.querySelector('.lid.bot').style.transition = 'transform 1.4s ease-in';
    F.classList.add('lids'); await fw(1500); F.querySelectorAll('.lid').forEach((l) => (l.style.transition = '')); return; }
  cur.classList.toggle('white', kind === 'white');
  cur.style.transition = `opacity ${kind === 'white' ? 1.4 : 1.1}s`; cur.style.opacity = 1; await fw(kind === 'white' ? 1400 : 1100);
}
async function say(who, text) {
  const sub = film.el.querySelector('.sub');
  sub.className = 'sub' + (who ? '' : ' thought');
  sub.innerHTML = (who ? `<span class="who">${esc(who)}</span>` : '') + '<span class="tx"></span>';
  const tx = sub.querySelector('.tx');
  for (let i = 1; i <= text.length; i++) { if (film.skip) return; tx.textContent = text.slice(0, i); await fw(40); }
  await fw(1300 + text.length * 32);
}
async function playScene(s) {
  if (film.skip) return;
  const w = setupScene(s), F = film.el;
  (s.cues || []).forEach(([at, fn]) => film.cues.push(setTimeout(() => { if (!film.skip) fn(w, F); }, at)));
  await transIn(s.in || 'fade');
  const t0 = performance.now();
  for (const [who, text] of s.subs || []) { if (film.skip) return; await say(who, text); }
  const rest = (s.dur || 6000) - (performance.now() - t0); if (rest > 0) await fw(rest);
  F.querySelector('.sub').innerHTML = '';
  await transOut(s.out || 'fade');
}
async function playFilm(scenes, { title, keep = false } = {}) {
  film.skip = false; film.ambKind = null;
  L().insertAdjacentHTML('beforeend', FILM_HTML); film.el = L().lastElementChild;
  film.el.querySelector('.skip').onclick = () => { SFX.click(); skipFilm(); };
  await raf2(); film.el.classList.add('on');
  if (title) {
    film.el.insertAdjacentHTML('beforeend', `<div class="titlecard"><div><div class="r">${esc(title[0])}</div><h1 class="serif">${esc(title[1])}</h1><p>${esc(title[2])}</p></div></div>`);
    const tc = film.el.lastElementChild; await fw(4300); tc.remove();
  }
  for (const s of scenes) { if (film.skip) break; await playScene(s); }
  const skipped = film.skip;
  film.cues.forEach(clearTimeout); film.stopAmb?.(); film.stopAmb = null; film.ambKind = null; FX.stop();
  film.el.querySelector('.skip')?.remove(); film.el.querySelector('.sub').innerHTML = '';
  if (skipped && keep) {   // 건너뛰었으면 마지막 장면(갇힌 방)을 바로 보여줌
    film.skip = false; setupScene(scenes[scenes.length - 1]);
    film.el.classList.remove('lids'); const cur = film.el.querySelector('.curtain'); cur.style.transition = 'opacity .5s'; cur.style.opacity = 0; await wait(500);
  }
  film.skip = false;
  if (!keep) film.el.remove();
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && film.el && film.el.isConnected && film.el.querySelector('.skip')) skipFilm(); });
