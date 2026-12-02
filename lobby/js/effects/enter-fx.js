/* 3. 입장 연출 (간단히 모드) + 파티클 + 갇힘 */

/* ==========================================================
   3. 입장 연출 (컨셉별) → 갇힘
   ========================================================== */
const FX = (() => {   // 연출용 파티클 캔버스
  const c = $('fxc'), g = c.getContext('2d'); let W, H, ps = [], mode = null, rate = 0, cols = [], running = false;
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; cols = Array.from({ length: Math.ceil(W / 18) }, () => Math.random() * -H); };
  size(); addEventListener('resize', size);
  function spawn() {
    if (mode === 'snow') for (let i = 0; i < rate; i++) ps.push({ k: 'snow', x: Math.random() * W * 1.3, y: -10, vx: -1 - rate * 0.15 - Math.random(), vy: 1.5 + Math.random() * 2 + rate * 0.1, r: Math.random() * 3 + 1, l: 400 });
    if (mode === 'bubbles' && Math.random() < 0.6) ps.push({ k: 'bub', x: Math.random() * W, y: H + 10, vx: 0, vy: -(1 + Math.random() * 2.5), r: 2 + Math.random() * 7, l: 700 });
    if (mode === 'sparkle' && Math.random() < 0.5) ps.push({ k: 'spark', x: Math.random() * W, y: H * (0.55 + Math.random() * 0.4), vx: 0, vy: 0, r: Math.random() * 3 + 1, l: 40 });
  }
  function draw() {
    if (!running) return;
    if (mode === 'code') { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H);
    spawn();
    if (mode === 'code') {
      g.font = '16px monospace';
      cols.forEach((y, i) => {
        g.fillStyle = Math.random() < 0.05 ? '#d1fae5' : '#22c55e';
        g.fillText(String.fromCharCode(0x30A0 + Math.random() * 96), i * 18, y);
        cols[i] = y > H + Math.random() * 1e4 ? 0 : y + 18;
      });
    }
    ps = ps.filter((p) => --p.l > 0 && p.y < H + 20);
    for (const p of ps) {
      p.x += p.vx; p.y += p.vy;
      if (p.k === 'snow') { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
      if (p.k === 'bub') { p.x += Math.sin(p.y * 0.03) * 0.6; g.strokeStyle = 'rgba(220,245,255,.55)'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.stroke(); }
      if (p.k === 'spark') { g.fillStyle = `rgba(255,255,220,${p.l / 40})`; g.fillRect(p.x - p.r, p.y, p.r * 2, 1.5); g.fillRect(p.x, p.y - p.r, 1.5, p.r * 2); }
      if (p.k === 'conf') { p.vy += 0.18; p.vx *= 0.99; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); }
    }
    requestAnimationFrame(draw);
  }
  return {
    start(m, r = 0) { mode = m; rate = r; ps = []; g.clearRect(0, 0, W, H); if (!running) { running = true; draw(); } },
    rate(r) { rate = r; },
    burst(n = 220) {
      const cs = ['#fde68a', '#fbbf24', '#f472b6', '#60a5fa', '#4ade80', '#fff'];
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 12;
        ps.push({ k: 'conf', x: W / 2, y: H / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, r: 4 + Math.random() * 5, a: 0, va: Math.random() * 0.3, c: cs[i % cs.length], l: 260 }); }
    },
    stop() { running = false; mode = null; ps = []; g.clearRect(0, 0, W, H); },
  };
})();

const L = () => $('fxLayer');
const add = (html) => { L().insertAdjacentHTML('beforeend', html); return L().lastElementChild; };
function fxOpen() { $('fx').classList.add('on'); L().innerHTML = ''; }
function fxClose() { $('fx').classList.remove('on'); FX.stop(); L().innerHTML = ''; }
function shake() { if (!settings.shake) return; const f = $('fx'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }

const ENTER = {
  async summer(r) {
    add(`<div class="fill sum-sky"></div>`); add(`<div class="sun"></div>`); add(`<div class="sea"></div>`); add(`<div class="sand"></div>`);
    add(`<div class="palm" style="left:4%">🌴</div>`); add(`<div class="palm" style="right:6%;font-size:110px">⛱️</div>`);
    add(`<div class="caption" style="color:#fff">☀️ 뜨거운 여름 해변으로…<small>${esc(r.title)}</small></div>`);
    FX.start('sparkle'); SFX.whoosh();
    await wait(2000);
    const fl = add(`<div class="flood"></div>`); await raf2(); fl.classList.add('go'); SFX.wave();
    await wait(1100);
  },
  async winter(r) {
    add(`<div class="fill win-sky"></div>`); add(`<div class="mount back"></div>`); add(`<div class="mount"></div>`); add(`<div class="cabin">🛖</div>`);
    add(`<div class="caption">❄️ 눈보라가 몰아치는 산장…<small>${esc(r.title)}</small></div>`);
    FX.start('snow', 2); SFX.wind();
    for (let i = 3; i <= 14; i++) { await wait(140); FX.rate(i); }
    const wo = add(`<div class="whiteout"></div>`); await raf2(); wo.classList.add('go'); SFX.wind();
    await wait(1100);
  },
  async abroad(r) {
    add(`<div class="fill abr-sky"></div>`);
    [[12, 0], [30, 1.3], [58, 2.4], [72, .6]].forEach(([top, d]) => add(`<div class="cloud" style="top:${top}%;animation-delay:-${d}s"></div>`));
    add(`<div class="skyline">🗼🏛️🎡🕌🗽</div>`); add(`<div class="plane">✈️</div>`);
    add(`<div class="caption">✈️ 해외로 출국 중…<small>${esc(r.title)}</small></div>`);
    SFX.plane();
    await wait(2100);
    const st = add(`<div class="stamp">ENTRY<small>입국 · LOCKED IN</small></div>`); await raf2(); st.classList.add('go'); SFX.stamp(); shake();
    await wait(1000);
  },
  async cyber(r) {
    add(`<div class="fill cyb-bg"></div>`); add(`<div class="scanbar"></div>`); add(`<div class="scan"></div>`);
    const gl = add(`<div class="glitch">CONNECTING…</div>`);
    add(`<div class="caption" style="color:#86efac;font-family:monospace">&gt; 연구소 메인 시스템 접속 중_<small>${esc(r.title)}</small></div>`);
    FX.start('code'); SFX.whoosh();
    await wait(1900);
    gl.textContent = 'ACCESS DENIED'; gl.classList.add('go'); SFX.glitch(); shake();
    await wait(1000);
  },
};

async function lockIn(r) {
  const bars = add(`<div class="bars">${'<div class="bar"></div>'.repeat(11)}</div>`);
  add(`<div class="crossbar" style="top:18%"></div>`); add(`<div class="crossbar" style="bottom:18%"></div>`);
  bars.querySelectorAll('.bar').forEach((b, i) => b.style.transitionDelay = `${i * 0.04}s`);
  await raf2(); bars.classList.add('go'); SFX.clang(0.25); SFX.boom();
  await wait(500); shake();
  const t = add(`<div class="locked"><h2>🔒 갇혔다!</h2><p>${fmt(TIME_LIMIT)} 안에 ${esc(r.title)}에서 탈출하라</p></div>`);
  await raf2(); t.classList.add('go');
  await wait(1700);
}
