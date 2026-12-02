/* 💬 실시간 채팅 (server 와 SSE + POST 로 통신) */

/* ==========================================================
   💬 실시간 채팅 — server.js 와 연결 (SSE 수신 + POST 전송)
   채널: 방 선택/결과 화면 = 'lobby', 게임 중 = 'room-1' ~ 'room-4'
   ========================================================== */
const CHAT = { es: null, ch: null, unread: 0, min: false, users: [] };
const NICK_COLORS = ['#fbbf24', '#93c5fd', '#f472b6', '#4ade80', '#c4b5fd', '#fb923c', '#5eead4', '#fca5a5'];
const nickColor = (n) => NICK_COLORS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % NICK_COLORS.length];
const hhmm = (ts) => new Date(ts).toTimeString().slice(0, 5);

function chatRoute(screenId) {
  if (screenId === 'scr-auth' || !user) return chatClose();
  $('chat').classList.remove('hidden');
  if (screenId === 'scr-game' && G) { chatConnect(`room-${G.i + 1}`); chatMin(true); }
  else { chatConnect('lobby'); chatMin(false); }
}
function chatConnect(ch) {
  if (CHAT.ch === ch && CHAT.es) return;
  CHAT.es?.close(); CHAT.ch = ch; CHAT.unread = 0; updBadge();
  $('chTitle').textContent = ch === 'lobby' ? '💬 로비 채팅' : `💬 ${ch.split('-')[1]}번 방 채팅`;
  $('chBody').innerHTML = ''; setOnline(false, '연결 중…');
  const es = new EventSource(`/chat/stream?ch=${encodeURIComponent(ch)}&nick=${encodeURIComponent(user)}`);
  es.onmessage = (e) => onChat(JSON.parse(e.data));
  es.onerror = () => {
    setOnline(false, '연결 끊김');
    if (!$('chBody').querySelector('.ch-off')) $('chBody').insertAdjacentHTML('beforeend',
      '<div class="ch-off">채팅 서버에 연결할 수 없어요.<br>프로젝트 폴더에서 <b>node server.js</b> 로 실행했는지 확인해 주세요. (자동 재연결 중)</div>');
  };
  CHAT.es = es;
}
function chatClose() { CHAT.es?.close(); CHAT.es = null; CHAT.ch = null; $('chat').classList.add('hidden'); }
function onChat(m) {
  if (m.ch !== CHAT.ch) return;
  if (m.type === 'history') { $('chBody').innerHTML = ''; m.msgs.forEach((x) => addMsg(x, false)); setOnline(true); return; }
  if (m.type === 'presence') { CHAT.users = m.users; setOnline(true, `${m.users.length}명${m.ch === 'lobby' ? '' : ' · 전체 ' + m.total + '명'}`); return; }
  addMsg(m, true);
}
function addMsg(m, live) {
  const body = $('chBody'), atBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 40;
  body.querySelector('.ch-off')?.remove();
  const el = document.createElement('div');
  if (m.type === 'sys') { el.className = `m sys ${m.kind || ''}`; el.textContent = m.text; }
  else {
    el.className = 'm' + (m.nick === user ? ' me' : '');
    el.innerHTML = `<span class="n" style="color:${nickColor(m.nick)}">${esc(m.nick)}</span>${esc(m.text)}<span class="t">${hhmm(m.ts)}</span>`;
  }
  body.appendChild(el);
  while (body.children.length > 120) body.firstChild.remove();
  if (atBottom || !live || m.nick === user) body.scrollTop = body.scrollHeight;
  if (live && CHAT.min && m.type === 'msg' && m.nick !== user) { CHAT.unread++; updBadge(); tone(880, 0.06, { vol: 0.06 }); }
}
function setOnline(on, text) {
  $('chDot').classList.toggle('on', on);
  if (text) $('chOnline').lastChild.textContent = text;
  $('chOnline').title = CHAT.users.length ? '접속 중: ' + CHAT.users.join(', ') : '';
}
function updBadge() { $('chBadge').textContent = CHAT.unread; $('chBadge').classList.toggle('hidden', !CHAT.unread); }
function chatMin(v) {
  CHAT.min = v; $('chat').classList.toggle('min', v); $('chTog').textContent = v ? '▴' : '▾';
  if (!v) { CHAT.unread = 0; updBadge(); $('chBody').scrollTop = $('chBody').scrollHeight; }
}
$('chHead').addEventListener('click', () => chatMin(!CHAT.min));
$('chForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = $('chInput').value.trim(); if (!text || !CHAT.ch) return;
  $('chInput').value = '';
  try {
    const r = await fetch('/chat/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ch: CHAT.ch, nick: user, text }) });
    if (!r.ok) { const j = await r.json().catch(() => ({})); addMsg({ type: 'sys', text: j.error || '전송 실패', kind: 'fail' }, true); }
  } catch { addMsg({ type: 'sys', text: '서버에 연결할 수 없어 전송하지 못했어요', kind: 'fail' }, true); }
});
// 탈출/실패 소식을 로비 채팅에 공지
function chatEvent(kind, i, time) {
  fetch('/chat/event', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, nick: user, room: i + 1, title: ROOMS[i].title, time: time != null ? fmt(time) : '' }) }).catch(() => {});
}
