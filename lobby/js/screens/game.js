/* 4. 게임 화면 (팀원 게임 iframe + 데모 퍼즐) */

/* 방 입장: 스토리 영상(또는 간단 연출) → 갇힘 → 게임 시작 */
async function enterRoom(i) {
  if (busy) return; busy = true; closeModal();
  const r = ROOMS[i]; SFX.select(); fxOpen();
  if (settings.anim === 'short') await ENTER[r.concept](r);
  else await playFilm(STORY[r.concept].intro, { title: [`ROOM ${i + 1}`, r.title, '그날, 나는 아무것도 몰랐다.'], keep: true });
  await lockIn(r);
  startGame(i);
  show('scr-game'); await wait(250); fxClose(); busy = false;
}

/* ==========================================================
   4. 게임 화면 (팀원 게임 자리 + 데모 퍼즐)
   ========================================================== */
const ROOM_BG = {
  summer: 'linear-gradient(180deg,#0e7490,#164e63 60%,#a16207)',
  winter: 'linear-gradient(180deg,#0f172a,#1e3a5f 70%,#cbd5e1)',
  abroad: 'linear-gradient(180deg,#3b0764,#831843 70%,#78350f)',
  cyber: 'radial-gradient(ellipse at center,#052e16,#000 80%)',
};
let G = null;
function startGame(i) {
  const r = ROOMS[i];
  G = { i, code: Array.from({ length: 4 }, () => Math.floor(Math.random() * 10)), found: [false, false, false, false], hints: 0, t0: performance.now(), done: false };
  $('scr-game').style.setProperty('--room-bg', ROOM_BG[r.concept]);
  $('scr-game').style.setProperty('--rc', r.color);
  $('gTitle').textContent = `${i + 1}. ${r.title}  ·  ${r.owner} (${r.type})`;
  $('hintCnt').textContent = 0;
  const order = ['첫', '두', '세', '네'];
  $('stage').innerHTML = r.url
    ? `<div class="slot-note">${esc(r.owner)}의 게임 (iframe)</div><iframe class="game" src="${esc(r.url)}"></iframe>`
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
  const left = Math.max(0, TIME_LIMIT - (performance.now() - G.t0) / 1000);
  $('timer').textContent = fmt(left); $('timer').classList.toggle('warn', left < 60);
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
  G.done = true; clearInterval(G.tick); busy = true; SFX.boom();
  chatEvent('fail', G.i);
  fxOpen();
  if (settings.anim !== 'short') await playFilm(STORY[ROOMS[G.i].concept].fail);
  const choice = await labyrinth(why);
  fxClose(); busy = false;
  if (choice === 'retry') enterRoom(G.i); else { renderCards(); show('scr-select'); }
}
// 팀원 게임(iframe)에서 클리어 신호를 보내면 탈출 처리
addEventListener('message', (e) => { if (e.data && e.data.type === 'escape-clear' && G && !G.done) clearRoom(); });
