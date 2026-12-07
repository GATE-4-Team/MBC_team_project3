/* 4. 게임 화면 (팀원 게임 iframe + 데모 퍼즐) */

/* 방 입장: 스토리 영상(또는 간단 연출) → 갇힘 → 게임 시작 */
async function enterRoom(i) {
  if (busy) return; busy = true; closeModal();
  const r = ROOMS[i]; SFX.select(); fxOpen();
  const run = savedRun(i);   // 하다 나간 판이 있으면 입장 연출 없이 그 자리로
  if (!run) {
    if (settings.anim === 'short') await r.enter(r);
    else await playFilm(r.story.intro, { title: [`ROOM ${i + 1}`, r.title, '그날, 나는 아무것도 몰랐다.'], keep: true });
    await (r.lockIn || lockIn)(r);   // 방마다 갇히는 연출을 따로 둘 수 있음 (없으면 공통 철창)
  }
  startGame(i, run);
  show('scr-game'); await wait(250); fxClose(); busy = false;
}

/* 하던 판 이어 하기 (iframe 게임만): 다른 페이지로 갔다 와도 같은 판 번호·쓴 시간·힌트로 다시 엶.
   iframe 게임은 주소의 ?run= 으로 자기 저장을 찾음. 탭을 닫으면 sessionStorage 와 함께 사라짐 */
const runKey = (i) => `esc_run_${i}`;
function savedRun(i) {
  try { const v = JSON.parse(sessionStorage.getItem(runKey(i))); return ROOMS[i].url && v && v.who === user ? v : null; } catch { return null; }
}
function saveRun() {
  if (G && !G.done && ROOMS[G.i].url) try { sessionStorage.setItem(runKey(G.i), JSON.stringify({ who: user, id: G.run, spent: performance.now() - G.t0, hints: G.hints })); } catch {}
}
const endRun = () => G && sessionStorage.removeItem(runKey(G.i));

/* ==========================================================
   4. 게임 화면 (팀원 게임 자리 + 데모 퍼즐)
   ========================================================== */
let G = null;
function startGame(i, run = null) {
  const r = ROOMS[i];
  G = { i, code: Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)), found: [false, false, false, false], hints: run?.hints || 0, t0: performance.now() - (run?.spent || 0), done: false, run: run?.id || String(Date.now()) };
  $('scr-game').style.setProperty('--room-bg', r.bg);
  $('scr-game').style.setProperty('--rc', r.color);
  $('scr-game').dataset.room = i + 1;   // 방마다 머리줄·채팅을 꾸밀 수 있게 (예: rooms/room3/enter.css 의 #scr-game[data-room="3"])
  $('gTitle').textContent = r.url ? r.title : `${i + 1}. ${r.title}  ·  ${r.owner} (${r.type})`;   // 실제 게임이 들어간 방은 제목만
  $('hintCnt').textContent = G.hints;
  const order = ['첫', '두', '세', '네'];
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
  }
  G.order = order;
  clearInterval(G.tick); G.tick = setInterval(updTimer, 250); updTimer();
}
function reveal(k, order = G.order) {
  if (G.found[k]) return; G.found[k] = true; SFX.found();
  const b = $('stage').querySelector(`.clue[data-k="${k}"]`);
  if (b) { b.classList.add('found'); b.querySelector('.d').innerHTML = `${order[k]} 번째 숫자: <b>${G.code[k]}</b>`; }
}
function updTimer() {
  if (!G || G.done) return;
  const left = Math.max(0, (ROOMS[G.i].time || TIME_LIMIT) - (performance.now() - G.t0) / 1000);   // 방마다 제한 시간을 따로 둘 수 있음 (초)
  $('timer').textContent = fmt(left); $('timer').classList.toggle('warn', left < 60);
  saveRun();   // 페이지를 떠나 있는 동안엔 시간이 흐르지 않음 (마지막으로 저장된 쓴 시간에서 이어 감)
  if (left <= 0) failRoom();
}
$('hintBtn').onclick = () => {
  if (!G || ROOMS[G.i].url) return;
  const k = G.found.indexOf(false); if (k < 0) return;
  G.hints++; $('hintCnt').textContent = G.hints; reveal(k);
};
$('cheatBtn').onclick = () => G && clearRoom();
$('giveupBtn').onclick = () => {
  if (!G) return;
  openModal('정말 포기할까요?', `<p style="color:var(--mute)">포기하면… 이 방에 영원히 갇히게 됩니다.</p><div class="ractions"><button class="btn-main" onclick="closeModal()">계속 도전</button><button class="btn-sub" id="gu">포기하기</button></div>`);
  $('gu').onclick = () => { closeModal(); failRoom('giveup'); };
};
// 실패: 영원히 갇히는 스토리 → 끝없는 미궁
async function failRoom(why = 'time') {
  if (!G || G.done || busy) return;
  G.done = true; clearInterval(G.tick); endRun(); busy = true; SFX.boom();
  chatEvent('fail', G.i);
  fxOpen();
  if (settings.anim !== 'short') await playFilm(ROOMS[G.i].story.fail, { keep: !!ROOMS[G.i].failEnd });   // 자기 끝 화면이 있는 방은 마지막 장면을 남겨 둠
  const choice = await (ROOMS[G.i].failEnd || labyrinth)(why);   // 방마다 실패 뒤 화면을 따로 둘 수 있음 (없으면 공통 미궁)
  fxClose(); busy = false;
  if (choice === 'retry') enterRoom(G.i); else { renderCards(); show('scr-select'); }
}
// 팀원 게임(iframe)에서 클리어 신호를 보내면 탈출 처리
addEventListener('message', (e) => { if (e.data && e.data.type === 'escape-clear' && G && !G.done) clearRoom(); });
