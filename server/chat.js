/**
 * 실시간 채팅: Server-Sent Events(받기) + POST(보내기)
 *   GET  /chat/stream?ch=lobby&nick=홍길동   실시간 수신 (채널: lobby, room-1 ~ room-4)
 *   POST /chat/send   { ch, nick, text }    메시지 전송
 *   POST /chat/event  { kind, nick, room, title, time }  탈출/실패 알림 → 로비에 공지
 * ※ 와이어프레임용: 메모리에만 저장(재시작하면 기록 사라짐), 인증 없음
 */
const { CHANNELS, HISTORY_MAX, RATE } = require('./config');
const { clean, readJSON, json } = require('./http-utils');

const clients = new Set();          // { res, ch, nick }
const history = {};                 // ch -> [msg]
const rate = new Map();             // ip|nick -> [timestamps]
let seq = 0;

const write = (res, obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);
function broadcast(ch, obj) { for (const c of clients) if (c.ch === ch) write(c.res, obj); }
function remember(ch, msg) { (history[ch] ||= []).push(msg); if (history[ch].length > HISTORY_MAX) history[ch].shift(); }
function post(ch, obj) { const msg = { id: ++seq, ts: Date.now(), ch, ...obj }; remember(ch, msg); broadcast(ch, msg); }
function presence(ch) {
  const users = [...new Set([...clients].filter((c) => c.ch === ch).map((c) => c.nick))];
  const total = new Set([...clients].map((c) => c.nick)).size;
  broadcast(ch, { type: 'presence', ch, users, total });
}
const nickIn = (ch, nick) => [...clients].some((c) => c.ch === ch && c.nick === nick);

function limited(key) {
  const now = Date.now(); const list = (rate.get(key) || []).filter((t) => now - t < RATE.windowMs);
  list.push(now); rate.set(key, list); return list.length > RATE.max;
}

/* ---------- 실시간 수신 (SSE) ---------- */
function stream(req, res, url) {
  const ch = url.searchParams.get('ch'); const nick = clean(url.searchParams.get('nick'), 12);
  if (!CHANNELS.has(ch) || !nick) return json(res, 400, { error: 'bad channel or nick' });
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.write('retry: 3000\n\n');
  write(res, { type: 'history', ch, msgs: history[ch] || [] });
  const wasHere = nickIn(ch, nick);
  const client = { res, ch, nick }; clients.add(client);
  if (!wasHere) post(ch, { type: 'sys', text: `${nick}님이 들어왔어요` });
  presence(ch);
  const ping = setInterval(() => res.write(': ping\n\n'), 20000);
  req.on('close', () => {
    clearInterval(ping); clients.delete(client);
    if (!nickIn(ch, nick)) post(ch, { type: 'sys', text: `${nick}님이 나갔어요` });
    presence(ch);
  });
}

/* ---------- 메시지 보내기 ---------- */
async function send(req, res, ip) {
  try {
    const b = await readJSON(req);
    const ch = b.ch, nick = clean(b.nick, 12), text = clean(b.text, 200);
    if (!CHANNELS.has(ch) || !nick || !text) return json(res, 400, { error: 'invalid' });
    if (limited(`${ip}|${nick}`)) return json(res, 429, { error: '너무 빨라요. 잠시 후 다시 보내 주세요.' });
    post(ch, { type: 'msg', nick, text });
    return json(res, 200, { ok: true });
  } catch { return json(res, 400, { error: 'bad request' }); }
}

/* ---------- 탈출/실패 공지 ---------- */
async function event(req, res, ip) {
  try {
    const b = await readJSON(req);
    const nick = clean(b.nick, 12), title = clean(b.title, 30), room = Number(b.room), time = clean(b.time, 8);
    if (!nick || !(room >= 1 && room <= 4) || limited(`${ip}|${nick}|ev`)) return json(res, 400, { error: 'invalid' });
    const text = b.kind === 'clear'
      ? `🎉 ${nick}님이 ${room}번 방 「${title}」을(를) ${time} 만에 탈출했어요!`
      : `🕯️ ${nick}님이 ${room}번 방 「${title}」에 영원히 갇혔어요…`;
    post('lobby', { type: 'sys', text, kind: b.kind === 'clear' ? 'clear' : 'fail' });
    return json(res, 200, { ok: true });
  } catch { return json(res, 400, { error: 'bad request' }); }
}

/** 채팅 요청이면 처리하고 true, 아니면 false */
function handleChat(req, res, url) {
  const ip = req.socket.remoteAddress;
  if (url.pathname === '/chat/stream') { stream(req, res, url); return true; }
  if (url.pathname === '/chat/send' && req.method === 'POST') { send(req, res, ip); return true; }
  if (url.pathname === '/chat/event' && req.method === 'POST') { event(req, res, ip); return true; }
  return false;
}

module.exports = { handleChat };
