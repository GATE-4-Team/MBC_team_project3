/* 4. 게임 화면 (팀원 게임 iframe + 데모 퍼즐) */

/* 방 입장: 스토리 영상(또는 간단 연출) → 갇힘 → 게임 시작 */
// 휴대폰(터치)에서 방에 들어갈 때 전체 화면 + 가로 고정을 시도 (안드로이드 크롬 등). 안 되는 기기(아이폰 등)는 세로일 때 #rotateHint 안내가 덮음
// 누른 순간(사용자 동작) 안에서 불러야 해서 enterRoom 첫머리, 연출(await)보다 먼저
function landscape() {
  if (!matchMedia('(pointer: coarse)').matches || document.fullscreenElement) return;
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
}
// 방에서 로비(방 선택)로 나올 때: landscape() 가 건 가로 고정·전체 화면을 풂 (로비는 세로로도 씀)
function leaveLandscape() {
  if (!document.fullscreenElement) return;
  try { screen.orientation?.unlock?.(); } catch {}
  document.exitFullscreen?.().catch(() => {});
}
async function enterRoom(i) {
  if (busy) return; busy = true; closeModal(); landscape();
  const r = ROOMS[i]; SFX.select(); fxOpen();
  const run = savedRun(i);   // 하다 나간 판이 있으면 입장 연출 없이 그 자리로
  if (!run && r.story.intro.length) {   // 입장 장면이 없는 방(story.js 의 intro 가 빈 배열)은 영상·'간단히' 연출 없이 바로 게임으로
    if (settings.anim === 'short') await r.enter(r);
    else await playFilm(r.story.intro, { title: [`ROOM ${i + 1}`, r.title, r.subtitle || '그날, 나는 아무것도 몰랐다.'], keep: true });   // 부제는 방 config 의 subtitle (없으면 공통 문구)
    if (r.lockIn) await r.lockIn(r);   // 방마다 갇히는 연출을 따로 둘 수 있음 (공통 철창 lockIn 은 쓰지 않음)
  }
  startGame(i, run);
  show('scr-game'); await wait(250); fxClose(); busy = false;
}

/* 하던 판 이어 하기: 다른 페이지로 갔다 와도 같은 판 번호·쓴 시간·힌트(데모 퍼즐은 비밀번호·찾은 칸)로 다시 엶.
   ① 이 탭의 자동 저장(sessionStorage, 탭을 닫으면 사라짐) ② 없으면 계정의 [중간 저장](서버 game_saves, 같은 계정이면 어디서든)
   iframe 게임은 주소의 ?run= 으로 자기 저장을 찾음. 중간 저장에 든 게임 상태는 sessionStorage 'esc_game_<run>' 으로 건네줌 */
const runKey = (i) => `esc_run_${i}`;
let SAVES = {};   // 계정의 중간 저장: 방 순번(0부터) → 판 정보
function savedRun(i) {
  try { const v = JSON.parse(sessionStorage.getItem(runKey(i))); if (v && v.who === user) return v; } catch {}
  return (authUser && SAVES[i]) || null;
}
async function loadSaves() {   // 로그인할 때 (auth.js login)
  SAVES = {}; if (!authUser) return;
  try { const j = await (await fetch('/api/save')).json(); if (j.ok) for (const [room, v] of Object.entries(j.saves)) SAVES[room - 1] = v; } catch {}
}
function saveRun() {
  if (G && !G.done) try { sessionStorage.setItem(runKey(G.i), JSON.stringify({ who: user, id: G.run, spent: performance.now() - G.t0, hints: G.hints, freeHints: G.freeHints, code: G.code, found: G.found })); } catch {}
}
function endRun() {   // 탈출·실패로 판이 끝남 → 이 탭 자동 저장과 계정 중간 저장 둘 다 지움
  if (!G) return;
  sessionStorage.removeItem(runKey(G.i)); delete SAVES[G.i];
  if (authUser) fetch(`/api/save?room=${G.i + 1}`, { method: 'DELETE' }).catch(() => {});
}

/* ==========================================================
   4. 게임 화면 (팀원 게임 자리 + 데모 퍼즐)
   ========================================================== */
let G = null;
function startGame(i, run = null) {
  const r = ROOMS[i];
  G = { i, code: run?.code || Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)), found: [false, false, false, false], hints: run?.hints || 0, freeHints: run?.freeHints || 0, t0: performance.now() - (run?.spent || 0), done: false, run: run?.id || String(Date.now()) };
  $('scr-game').style.setProperty('--room-bg', r.bg);
  $('scr-game').style.setProperty('--rc', r.color);
  $('scr-game').dataset.room = i + 1;   // 방마다 머리줄·채팅을 꾸밀 수 있게 (예: rooms/room3/enter.css 의 #scr-game[data-room="3"])
  $('gTitle').textContent = r.url ? r.title : `${i + 1}. ${r.title}  ·  ${r.owner} (${r.type})`;   // 실제 게임이 들어간 방은 제목만
  $('hintCnt').textContent = G.hints;
  const order = ['첫', '두', '세', '네'];
  if (r.url && run?.game) try { sessionStorage.setItem(`esc_game_${G.run}`, JSON.stringify(run.game)); } catch {}   // 중간 저장의 게임 상태를 iframe 에 건넴
  $('stage').innerHTML = r.url
    ? `<iframe class="game" src="${esc(r.url + (r.url.includes('?') ? '&' : '?') + 'run=' + G.run)}"></iframe>`
    : `<div class="slot-note">📦 ${esc(r.owner)}의 ${r.type} 게임이 들어갈 자리 — 지금은 데모 퍼즐</div>
       <p style="margin:0;font-size:18px;color:#eee">방 안의 물건을 조사해 4자리 비밀번호를 찾아라</p>
       <div class="clues">${r.clues.map((e, k) => `<button class="clue" data-k="${k}"><span class="e">${e}</span><span class="d">조사하기</span></button>`).join('')}</div>
       <form class="lockbox" id="lockbox"><span style="font-size:34px">🔒</span>
         <div class="digits">${[0, 1, 2, 3].map((k) => `<input type="text" inputmode="numeric" maxlength="1" data-k="${k}" aria-label="${k + 1}번째 숫자">`).join('')}</div>
         <button class="btn-main" style="margin:0;height:72px;padding:0 24px">열기</button></form>`;
  if (!r.url) {
    $('stage').querySelectorAll('.clue').forEach((b) => b.onclick = () => reveal(+b.dataset.k, order));
    const ins = [...$('stage').querySelectorAll('.digits input')];
    ins.forEach((inp, k) => {
      inp.oninput = () => { inp.value = inp.value.replace(/\D/g, ''); if (inp.value && ins[k + 1]) ins[k + 1].focus(); };
      inp.onkeydown = (e) => { if (e.key === 'Backspace' && !inp.value && ins[k - 1]) ins[k - 1].focus(); };
    });
    $('lockbox').onsubmit = (e) => {
      e.preventDefault();
      if (ins.map((x) => x.value).join('') === G.code.join('')) return clearRoom();
      SFX.error(); const lb = $('lockbox'); lb.classList.remove('bad'); void lb.offsetWidth; lb.classList.add('bad');
    };
    (run?.found || []).forEach((f, k) => f && reveal(k, order, true));   // 이어 하기: 찾았던 칸 다시 펼침
  }
  G.order = order;
  clearInterval(G.tick); G.tick = setInterval(updTimer, 250); updTimer();
}
function reveal(k, order = G.order, quiet = false) {
  if (G.found[k]) return; G.found[k] = true; if (!quiet) SFX.found();
  const b = $('stage').querySelector(`.clue[data-k="${k}"]`);
  if (b) { b.classList.add('found'); b.querySelector('.d').innerHTML = `${order[k]} 번째 숫자: <b>${G.code[k]}</b>`; }
}
function updTimer() {
  if (!G || G.done) return;
  const now = performance.now(), left = Math.max(0, (ROOMS[G.i].time || TIME_LIMIT) - (now - G.t0) / 1000);   // 방마다 제한 시간을 따로 둘 수 있음 (초)
  // 게임이 제 시계를 알려 오면(room-time, 1·4번 방) 그 시계를 그대로 보여 줌: 게임 안 벌칙으로 줄어든 시간까지 맞음. up = 제한 없이 흐르는 경과 시간
  const gt = G.gameTime;   // 게임이 끝나 알림이 멈추면 마지막 게임 시계에 멈춰 있음
  $('timer').textContent = gt ? fmt(gt.left ?? gt.up) : ROOMS[G.i].gameClock ? '--:--' : fmt(left);   // 게임 시계를 쓰는 방은 첫 알림 전 로비 시계를 잠깐 보이지 않게
  $('timer').classList.toggle('warn', gt ? gt.left != null && gt.left < 60 : left < 60);
  $('timer').classList.toggle('up', !!gt && gt.left == null);   // 방 CSS 가 '경과'/'남은 시간' 이름표를 바꿀 수 있게
  $('timer').classList.toggle('wait', !gt && !!ROOMS[G.i].gameClock);
  saveRun();   // 페이지를 떠나 있는 동안엔 시간이 흐르지 않음 (마지막으로 저장된 쓴 시간에서 이어 감)
  if (gt ? gt.left === 0 && now - gt.zeroAt > 90000 : left <= 0) failRoom();   // 게임 시계를 받는 방은 게임 시계로만. 0이 되면 게임이 결말 뒤 escape-fail 을 보냄 → 이건 그게 안 올 때의 안전장치. 로비 제한 시간은 게임 시계가 없을 때만
}
$('hintBtn').onclick = () => {
  if (G && !G.done && ROOMS[G.i].url) $('stage').querySelector('iframe.game')?.contentWindow.postMessage({ type: 'room-ask-hint' }, '*');   // 게임이 제 힌트 창을 엶 (1·4번 방)
  if (!G || ROOMS[G.i].url) return;
  const k = G.found.indexOf(false); if (k < 0) return;
  G.hints++; $('hintCnt').textContent = G.hints; reveal(k);
};
// 중간 저장 (회원 계정만): 로비 판 정보 + 게임(iframe) 상태를 서버에. 같은 계정이면 다른 기기·나중에도 카드에서 이어 함
$('saveBtn').onclick = async () => {
  if (!G || G.done || busy) return;
  if (!authUser) return openModal('중간 저장', '<p style="color:var(--mute)">중간 저장은 회원 계정으로 로그인했을 때만 할 수 있어요.<br>저장해 두면 같은 계정으로 어디서든 이어 할 수 있어요.</p>');
  const b = $('saveBtn'), i = G.i; SFX.click(); b.disabled = true; b.textContent = '저장 중…';
  const data = { id: G.run, spent: performance.now() - G.t0, hints: G.hints, freeHints: G.freeHints, code: G.code, found: G.found, game: ROOMS[i].url ? await askGameState() : null };
  let ok = false;
  try { ok = (await fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: i + 1, data }) })).ok; } catch {}
  if (ok) SAVES[i] = data;
  b.textContent = ok ? '저장했어요' : '저장 실패'; setTimeout(() => { b.textContent = '중간 저장'; b.disabled = false; }, 1600);
};
// 게임(iframe)에 지금 상태를 물음: { type: 'save-request' } → { type: 'save-state', data }. 답이 없으면 null (로비 정보만 저장)
function askGameState() {
  const f = $('stage').querySelector('iframe.game'); if (!f) return Promise.resolve(null);
  return new Promise((done) => {
    const on = (e) => { if (e.source === f.contentWindow && e.data?.type === 'save-state') { off(); done(e.data.data ?? null); } };
    const off = () => { removeEventListener('message', on); clearTimeout(t); };
    const t = setTimeout(() => { off(); done(null); }, 1500);
    addEventListener('message', on); f.contentWindow.postMessage({ type: 'save-request' }, '*');
  });
}
// 로비로: 하던 판은 이 탭 자동 저장에 남아 카드에서 [하던 곳에서 이어 하기] (떠나 있는 동안 시간은 멈춤)
$('homeBtn').onclick = () => {
  if (!G || busy) return;
  SFX.click(); saveRun(); clearInterval(G.tick); G = null;
  $('stage').innerHTML = ''; renderCards(); show('scr-select'); leaveLandscape();
};
$('giveupBtn').onclick = () => {
  if (!G) return;
  openModal('정말 포기할까요?', `<p style="color:var(--mute)">포기하면… 이 방에 영원히 갇히게 됩니다.</p><div class="ractions"><button class="btn-main" onclick="closeModal()">계속 도전</button><button class="btn-sub" id="gu">포기하기</button></div>`);
  $('gu').onclick = () => { closeModal(); failRoom('giveup'); };
};
// 실패: 영원히 갇히는 스토리 → 끝없는 미궁
async function failRoom(why = 'time') {
  if (!G || G.done || busy) return;
  G.done = true; clearInterval(G.tick); endRun(); busy = true; SFX.boom();
  if (why !== 'lose') saveEnding(G.i, 'fail');   // 포기·시간 초과 (3번 방 실패 결말, 1·4번 방은 배드·패배 엔딩). 게임에서 진 결말은 게임이 알려 준 id 로 이미 기록
  chatEvent('fail', G.i);
  fxOpen();
  if (settings.anim !== 'short' && ROOMS[G.i].story.fail.length) await playFilm(ROOMS[G.i].story.fail, { keep: !!ROOMS[G.i].failEnd });   // 자기 끝 화면이 있는 방은 마지막 장면을 남겨 둠
  const choice = await (ROOMS[G.i].failEnd || (ROOMS[G.i].story.fail.length ? labyrinth : failCard))(why);   // 방마다 실패 뒤 화면을 따로 둘 수 있음 (없으면 공통 미궁, 실패 장면도 없는 방은 미궁 없이 끝 화면만)
  fxClose(); busy = false;
  if (choice === 'retry') enterRoom(G.i); else { renderCards(); show('scr-select'); leaveLandscape(); }
}
// 팀원 게임(iframe)에서 클리어 신호를 보내면 탈출 처리
// 어떤 결말을 봤는지도 기록 ([?] 안내 창의 결말 공개용): room-ending 의 id, 1번 방은 escape-fail 의 reason, 탈출은 'clear'
addEventListener('message', (e) => {
  const d = e.data; if (!d || !G) return;
  if (d.type === 'escape-clear') { const end = d.ending || d.endingId || 'clear'; saveEnding(G.i, end); if (!G.done) clearRoom(end); }   // 결말 id: 1번 방은 endingId, 4번 방은 ending
  else if (d.type === 'room-ending') saveEnding(G.i, d.id);
  else if (d.type === 'escape-fail') { saveEnding(G.i, d.reason); failRoom('lose'); }   // 게임 안에서 짐(배드 엔딩) → 로비 실패 화면
  // 게임 안 힌트·시계를 로비 머리줄에 (1·4번 방). 이 판의 게임 화면에서 온 것만
  else if (G.done || e.source !== $('stage').querySelector('iframe.game')?.contentWindow) return;
  else if (d.type === 'room-hint') { G.hints++; if (d.free) G.freeHints++; $('hintCnt').textContent = G.hints; }   // 무료 힌트는 상단엔 세고 점수에선 빼지 않음
  else if (d.type === 'room-time') {
    const n = Number(d.left ?? d.up), now = performance.now();
    if (!Number.isFinite(n) || n < 0 || n > 36000) return;
    const was = G.gameTime;
    G.gameTime = d.left != null ? { left: Math.floor(n), zeroAt: n === 0 ? (was?.left === 0 ? was.zeroAt : now) : 0 } : { up: Math.floor(n) };
  }
});
// 임시 테스트용 [테스트 클리어] (index.html): 방 클리어 메시지를 받은 것과 똑같이 처리. 나중에 단추와 함께 지울 것
$('testClearBtn').onclick = () => { if (G && !G.done) clearRoom(); };
