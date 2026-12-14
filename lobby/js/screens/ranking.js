/* 기록 / 랭킹 (목업) + 결과 화면 렌더링 */

/* ---------- 기록 / 랭킹 (목업) ---------- */
const allRecords = () => JSON.parse(localStorage.getItem('esc_records') || '{}');
const myRecords = () => allRecords()[user] || [];
// 점수 공식 버전: 방별 기준 시간·힌트 감점(v2)부터. 점수 비교(최고 점수·주간/월간 합계·새 기록)는 같은 공식 기록끼리만. 걸린 시간·클리어 횟수는 예전 기록도 셈
const SCORE_V = 2;
const scored = (rs) => rs.filter((r) => r.v >= SCORE_V);
function scoreBase(r) { return r.score?.base || r.time || TIME_LIMIT; }   // 방 기준 시간(초): 점수·별점에 씀
function saveRecord(r) { const a = allRecords(); (a[user] ||= []).push(r); localStorage.setItem('esc_records', JSON.stringify(a)); }
/* 본 결말: 방 게임이 알려 준 결말 id (방 config.js info.endings 의 세 번째 값과 맞춰 [?] 안내 창에서 공개) */
const allEndings = () => JSON.parse(localStorage.getItem('esc_endings') || '{}');
const seenEndings = (i) => allEndings()[user]?.[i] || [];
function saveEnding(i, id) {
  if (typeof id !== 'string' || !id || id.length > 80) return;
  const a = allEndings(), s = ((a[user] ||= {})[i] ||= []);
  if (!s.includes(id)) { s.push(id); localStorage.setItem('esc_endings', JSON.stringify(a)); }
}
function myTotal(days) {
  const since = Date.now() - days * 864e5, best = {};
  scored(myRecords()).filter((r) => r.at >= since).forEach((r) => { best[r.room] = Math.max(best[r.room] || 0, r.score); });
  return Object.values(best).reduce((a, b) => a + b, 0);
}
function board(kind) {
  const names = ['탈출왕', '밤의기사', '열쇠수집가', '퍼즐마스터', '그림자', '룬술사', '모험가K', '방탈출고수', '수수께끼', '고양이집사', '시간여행자', '도망자'];
  let seed = kind === 'week' ? 41 : 97; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const max = kind === 'week' ? 3400 : 9800;
  const rows = names.map((n) => ({ n, s: Math.round(max * (0.25 + rnd() * 0.75)) }));
  rows.push({ n: user, s: myTotal(kind === 'week' ? 7 : 30), me: true });
  rows.sort((a, b) => b.s - a.s); rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}
function renderRank(box, kind) {
  const tabs = `<div class="rank-tabs">${[['me', '개인 기록'], ['week', '주간 랭킹'], ['month', '월간 랭킹']]
    .map(([k, l]) => `<button data-k="${k}" class="${k === kind ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  let body;
  if (kind === 'me') {
    const recs = myRecords();
    body = `<table><thead><tr><th>방</th><th class="r">최고 기록</th><th class="r">최고 점수</th><th class="r">클리어</th></tr></thead><tbody>${
      ROOMS.map((r, i) => { const rs = recs.filter((x) => x.room === i);
        const bt = rs.length ? Math.min(...rs.map((x) => x.time)) : null, ss = scored(rs), bs = ss.length ? Math.max(...ss.map((x) => x.score)) : null;
        return `<tr style="animation-delay:${i * 0.06}s"><td>${i + 1}. ${esc(r.title)}</td><td class="r">${bt == null ? '—' : fmt(bt)}</td><td class="r">${bs ?? '—'}</td><td class="r">${rs.length}회</td></tr>`; }).join('')
    }</tbody></table><p class="note" style="margin-top:14px">주간 합계 ${myTotal(7).toLocaleString()}점 · 월간 합계 ${myTotal(30).toLocaleString()}점 (방별 최고 점수 합)</p>`;
  } else {
    const rows = board(kind), me = rows.find((r) => r.me);
    const shown = rows.slice(0, 10); if (me.rank > 10) shown.push(me);
    body = `<table><thead><tr><th>순위</th><th>닉네임</th><th class="r">점수</th></tr></thead><tbody>${
      shown.map((r, i) => `<tr class="${r.me ? 'me' : ''}" style="animation-delay:${i * 0.04}s"><td><span class="medal${r.rank <= 3 ? ' m' + r.rank : ''}">${r.rank}</span></td><td>${esc(r.n)}${r.me ? ' (나)' : ''}</td><td class="r">${r.s.toLocaleString()}</td></tr>`).join('')
    }</tbody></table>`;
  }
  box.innerHTML = tabs + body;
  box.querySelectorAll('.rank-tabs button').forEach((b) => b.onclick = () => { SFX.click(); renderRank(box, b.dataset.k); });
}

function countUp(el, to, dur = 1200, f = (v) => Math.round(v).toLocaleString()) {
  const t0 = performance.now();
  (function step(t) { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = f(to * e); if (p < 1) requestAnimationFrame(step); })(t0);
}
let lastResult = null;
function showResult(res) {
  lastResult = res; const r = ROOMS[res.room];
  $('rRoom').textContent = `${res.room + 1}번 방 · ${r.title} (${r.owner})`;
  const free = res.free || 0, paid = res.hints - free;   // 무료 힌트(1번 방 5회)는 감점도 없고 '노힌트'도 안 깸
  $('rBadge').textContent = (paid ? `탈출 성공 · 힌트 ${paid}회` : '탈출 성공 · 노힌트!') + (free ? ` (무료 힌트 ${free}회)` : '');
  const base = scoreBase(r), stars = res.time <= base / 3 && !paid ? 3 : res.time <= base * 2 / 3 ? 2 : 1;   // 방 기준 시간의 1/3 안·노힌트 = ★3, 2/3 안 = ★2
  $('rStars').querySelectorAll('span').forEach((s, i) => { s.classList.remove('on'); if (i < stars) setTimeout(() => { s.classList.add('on'); SFX.found(); }, 500 + i * 350); });
  countUp($('kTime'), res.time, 1000, (v) => fmt(v));
  countUp($('kScore'), res.score, 1400);
  const wk = board('week').find((x) => x.me).rank;
  $('kRank').textContent = '-'; setTimeout(() => ($('kRank').textContent = `#${wk}`), 1400);
  $('rNew').classList.toggle('hidden', !res.newBest);
  renderRank($('rankPanel'), 'week');
  document.querySelectorAll('#scr-result .room-extra').forEach((e) => e.remove());   // 앞 판에서 방이 붙인 버튼 치우기
  r.afterResult?.(res);   // 방마다 결과 화면에 버튼을 더 붙일 수 있음 (붙일 땐 class="room-extra")
  if (!r.noEscaped) confetti();   // noEscaped 방(3번)은 축하 색종이도 없이 결과 창만
}
$('retryBtn').onclick = () => enterRoom(lastResult.room);
$('backBtn').onclick = () => { SFX.click(); renderCards(); show('scr-select'); leaveLandscape(); };

function confetti() {
  const c = $('confetti'), g = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cs = ['#fde68a', '#fbbf24', '#f472b6', '#60a5fa', '#4ade80', '#fff'];
  const ps = Array.from({ length: 160 }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height, vy: 2 + Math.random() * 3, vx: Math.random() * 2 - 1, r: 4 + Math.random() * 5, a: Math.random() * 6, va: Math.random() * 0.2, c: cs[i % 6] }));
  const t0 = performance.now();
  (function loop(t) {
    g.clearRect(0, 0, c.width, c.height);
    const fade = Math.max(0, 1 - (t - t0 - 4000) / 1500); g.globalAlpha = fade;
    for (const p of ps) { p.y += p.vy; p.x += p.vx + Math.sin(p.a) * 0.5; p.a += p.va; if (p.y > c.height + 10) p.y = -10;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore(); }
    if (fade > 0 && $('scr-result').classList.contains('active')) requestAnimationFrame(loop); else g.clearRect(0, 0, c.width, c.height);
  })(t0);
}
