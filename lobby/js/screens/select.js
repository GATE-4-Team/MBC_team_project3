/* 2. 방 선택 + 모달 */

/* ==========================================================
   2. 방 선택
   ========================================================== */
function renderCards() {
  const recs = myRecords();
  $('cards').innerHTML = ROOMS.map((r, i) => {
    const best = recs.filter((x) => x.room === i).sort((a, b) => a.time - b.time)[0];
    // 방 안내(config 의 info)가 있으면 2D/3D 표시 대신 [?] → 안내 창. 카드가 <button> 이라 [?] 는 안에 못 넣고 옆에 겹쳐 둠 (.cardbox)
    return `<div class="cardbox" style="--c:${r.color};--glow:${r.color}55">
      <button class="card" data-i="${i}" style="--art:${r.art}">
      <div class="art">
        <span class="deco" style="top:22%;left:12%">${r.deco[0]}</span><span class="deco" style="bottom:14%;right:12%">${r.deco[1]}</span>
        <span class="deco" style="bottom:18%;left:18%">${r.deco[2]}</span>${r.icon}
        <div class="num">${i + 1}</div>${r.info ? '' : `<div class="type" style="color:${r.color}">${r.type}</div>`}
      </div>
      <div class="info">
        <h3>${esc(r.title)}</h3>
        <div class="owner">by ${esc(r.owner)}</div>
        <div class="tease">“${esc(r.tease || '')}”</div>
        <div class="tags"><span class="tag">${CONCEPT[r.concept]} 컨셉</span><span class="tag">${r.type} 방</span><span class="tag">난이도 ${'★'.repeat(r.level)}${'☆'.repeat(5 - r.level)}</span></div>
        <div class="best">${best ? `내 최고 기록 <b>${fmt(best.time)}</b> · ${best.score}점` : '아직 탈출 기록 없음'}</div>
        <div class="go">${savedRun(i) ? '하던 곳에서 이어 하기' : `${i + 1}번 방 입장`} →</div>
      </div></button>${r.info ? `<button class="help" type="button" aria-label="${esc(r.title)} 게임 안내" data-help="${i}">?</button>` : ''}</div>`;
  }).join('');
}
$('cards').addEventListener('click', (e) => {
  const h = e.target.closest('.help'); if (h) return openInfo(+h.dataset.help);   // [?] 는 입장하지 않고 안내만
  const c = e.target.closest('.card'); if (c) enterRoom(+c.dataset.i);
});
// 방 안내 창: 줄거리 · 게임 방식 · 결말 (문구는 각 방 config.js 의 info)
function openInfo(i) {
  const r = ROOMS[i], f = r.info; SFX.click();
  openModal(`${esc(r.title)} 안내`, `<div class="rinfo" style="--c:${r.color}">
    <p class="story">${esc(f.story)}</p>
    <h4>게임 방식</h4><ul>${f.how.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    <h4>결말 ${f.endings.length}가지</h4><ul class="ends">${f.endings.map(([n, t]) => `<li><b>${esc(n)}</b>${esc(t)}</li>`).join('')}</ul>
    <p class="meta">제한 시간 ${Math.round((r.time || TIME_LIMIT) / 60)}분 · 난이도 ${'★'.repeat(r.level)}${'☆'.repeat(5 - r.level)}</p></div>`);
}
$('cards').addEventListener('mouseover', (e) => { const c = e.target.closest('.card'); if (c && c !== lastHover) { lastHover = c; tone(420 + +c.dataset.i * 90, 0.06, { vol: 0.06 }); } });
let lastHover = null, busy = false;
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if ($('scr-select').classList.contains('active') && !busy && /^[1-4]$/.test(e.key) && $('modal').classList.contains('hidden')) enterRoom(+e.key - 1);
  if (e.key === 'Escape') closeModal();
});
$('setBtn').addEventListener('click', () => { SFX.click(); openModal('⚙ 설정', '<div id="mSet"></div>'); renderSettings($('mSet')); });
$('rankBtn').addEventListener('click', () => { SFX.click(); openModal('🏆 랭킹', '<div id="mRank"></div>'); renderRank($('mRank'), 'week'); });

function openModal(title, html) {
  $('modal').innerHTML = `<div class="rbox"><button class="x" onclick="closeModal()">✕</button><h3>${title}</h3>${html}</div>`;
  $('modal').classList.remove('hidden');
}
function closeModal() { $('modal').classList.add('hidden'); }
$('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
