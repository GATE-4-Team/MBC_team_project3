/* 실시간 채팅 (server 와 SSE + POST 로 통신) */

/* ==========================================================
   실시간 채팅 — server.js 와 연결 (SSE 수신 + POST 전송)
   [전체] = 'lobby' 채널: 로그인해 있는 동안 로비·모든 방에서 늘 연결 (같은 대화가 어디서나 보임)
   [방]   = 'room-1' ~ 'room-4': 그 방에 있는 동안만 함께 연결, 입력칸 위 탭으로 골라 봄
   ========================================================== */
const CHAT = { es: {}, room: null, tab: 'lobby', unread: 0, min: true, users: {}, total: 0 };
// 닉네임 색: 사람마다 다르되 금빛 패널에 어울리게 채도를 낮춘 색 (금·하늘·장미·쑥·연보라·주홍·옥·산호)
const NICK_COLORS = ['#e0b65a', '#9fb8d6', '#d79aa8', '#9cc59a', '#b8a5d8', '#d9976a', '#86c2b8', '#d98f86'];
const nickColor = (n) => NICK_COLORS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % NICK_COLORS.length];
const hhmm = (ts) => new Date(ts).toTimeString().slice(0, 5);

function chatRoute(screenId) {
  if (screenId === 'scr-auth' || !user) return chatClose();
  $('chat').classList.remove('hidden');
  chatOpen('lobby');
  const room = screenId === 'scr-game' && G ? `room-${G.i + 1}` : null;
  if (room !== CHAT.room) { if (CHAT.room) chatDrop(CHAT.room); CHAT.room = room; }
  $('chTabs').classList.toggle('hidden', !room);
  if (room) { chatOpen(room); $('chTabRoom').dataset.ch = room; $('chTabRoom').textContent = ROOMS[G.i].title; chatTab(room); chatMin(true); }
  else { chatTab('lobby'); chatMin(true); }   // 어느 화면이든 처음엔 접어 둠 → 화살표를 눌러야 펼침
}
function chatOpen(ch) {
  if (CHAT.es[ch]) return;
  const es = new EventSource(`/chat/stream?ch=${encodeURIComponent(ch)}&nick=${encodeURIComponent(user)}`);
  es.onmessage = (e) => onChat(JSON.parse(e.data));
  es.onerror = () => {
    if (ch === CHAT.tab) setOnline(false, '연결 끊김');
    if (!$('chBody').querySelector('.ch-off')) $('chBody').insertAdjacentHTML('beforeend',
      '<div class="ch-off">채팅 서버에 연결할 수 없어요.<br>프로젝트 폴더에서 <b>node server.js</b> 로 실행했는지 확인해 주세요. (자동 재연결 중)</div>');
  };
  CHAT.es[ch] = es;
}
function chatDrop(ch) {
  CHAT.es[ch]?.close(); delete CHAT.es[ch]; delete CHAT.users[ch];
  $('chBody').querySelectorAll(`.m[data-ch="${ch}"]`).forEach((el) => el.remove());
}
function chatClose() { Object.keys(CHAT.es).forEach(chatDrop); CHAT.room = null; $('chat').classList.add('hidden'); }
function onChat(m) {
  if (!CHAT.es[m.ch]) return;   // 이미 닫은 채널에서 늦게 온 것
  if (m.type === 'history') {   // 처음 붙을 때와 다시 붙을 때마다 옴 → 그 채널 것만 새로
    $('chBody').querySelectorAll(`.m[data-ch="${m.ch}"]`).forEach((el) => el.remove());
    m.msgs.forEach((x) => addMsg(x, false));
    if (m.ch === CHAT.tab) setOnline(true);
    return;
  }
  if (m.type === 'presence') { CHAT.users[m.ch] = m.users; CHAT.total = m.total; if (m.ch === CHAT.tab) updOnline(); return; }
  addMsg(m, true);
}
function addMsg(m, live) {
  const body = $('chBody'), atBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 40;
  body.querySelector('.ch-off')?.remove();
  const el = document.createElement('div'), ch = m.ch || CHAT.tab;
  el.dataset.ch = ch;   // 보이는 탭이 아닌 채널의 줄은 chat.css 가 숨김
  if (m.type === 'sys') {
    el.className = `m sys ${m.kind || ''}`; el.textContent = m.text;
    // 들어옴/나감 알림이 잇달아 오면 한 줄로 묶음: 앞 줄을 지우고 마지막 소식 + "외 N건"
    if (!m.kind && /님이 (들어왔|나갔)어요$/.test(m.text)) {
      el.classList.add('pres');
      const last = body.lastElementChild;
      if (last?.classList.contains('pres') && last.dataset.ch === ch) { el.dataset.more = +(last.dataset.more || 0) + 1; last.remove(); }
    }
  }
  else {
    el.className = 'm' + (m.nick === user ? ' me' : '');
    el.innerHTML = `<span class="n" style="color:${nickColor(m.nick)}">${esc(m.nick)}</span>${esc(m.text)}<span class="t">${hhmm(m.ts)}</span>`;
  }
  body.appendChild(el);
  while (body.children.length > 200) body.firstChild.remove();
  if (atBottom || !live || m.nick === user) body.scrollTop = body.scrollHeight;
  if (!live || m.type !== 'msg' || m.nick === user) return;
  if (ch !== CHAT.tab) $('chTabs').querySelector(`[data-ch="${ch}"]`)?.classList.add('new');   // 안 보고 있는 탭에 새 글 표시
  if (CHAT.min) { CHAT.unread++; updBadge(); tone(880, 0.06, { vol: 0.06 }); }
}
function chatTab(ch) {
  CHAT.tab = ch; $('chat').dataset.tab = ch;
  $('chTabs').querySelectorAll('button').forEach((b) => { const on = b.dataset.ch === ch; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) b.classList.remove('new'); });
  updOnline(); $('chBody').scrollTop = $('chBody').scrollHeight;
}
function updOnline() {
  const n = (CHAT.users[CHAT.tab] || []).length;
  setOnline(CHAT.es[CHAT.tab]?.readyState === EventSource.OPEN, CHAT.users[CHAT.tab] ? `${n}명${CHAT.tab === 'lobby' ? '' : ' · 전체 ' + CHAT.total + '명'}` : '연결 중…');
}
function setOnline(on, text) {
  const users = CHAT.users[CHAT.tab] || [];
  $('chDot').classList.toggle('on', on);
  if (text) $('chOnline').lastChild.textContent = text;
  $('chOnline').title = users.length ? '접속 중: ' + users.join(', ') : '';
}
function updBadge() { $('chBadge').textContent = CHAT.unread; $('chBadge').classList.toggle('hidden', !CHAT.unread); }
function chatMin(v) {
  CHAT.min = v; $('chat').classList.toggle('min', v);
  // 화살표 = 누르면 창이 움직일 쪽. 게임 화면에선 위에 붙어 아래로 펼침, 그 밖엔 아래에 붙어 위로 펼침 (chat.css)
  const top = $('scr-game').classList.contains('active');
  $('chTog').textContent = v === top ? '▼' : '▲';
  $('chTog').setAttribute('aria-label', v ? '채팅 펼치기' : '채팅 접기'); $('chTog').setAttribute('aria-expanded', !v);
  if (!v) { CHAT.unread = 0; updBadge(); $('chBody').scrollTop = $('chBody').scrollHeight; }
}
$('chHead').addEventListener('click', () => chatMin(!CHAT.min));
$('chTabs').addEventListener('click', (e) => { const b = e.target.closest('button[data-ch]'); if (b) { chatTab(b.dataset.ch); $('chInput').focus(); } });
$('chForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = $('chInput').value.trim(), ch = CHAT.tab; if (!text || !CHAT.es[ch]) return;
  $('chInput').value = '';
  try {
    const r = await fetch('/chat/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ch, nick: user, text }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); addMsg({ type: 'sys', text: j.error || '전송 실패', kind: 'fail', ch }, true); }
  } catch { addMsg({ type: 'sys', text: '서버에 연결할 수 없어 전송하지 못했어요', kind: 'fail', ch }, true); }
});
// 탈출/실패 소식을 [전체] 채팅에 공지
function chatEvent(kind, i, time) {
  fetch('/chat/event', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, nick: user, room: i + 1, title: ROOMS[i].title, time: time != null ? fmt(time) : '' }) }).catch(() => {});
}
