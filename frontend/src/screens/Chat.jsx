/* 💬 실시간 채팅 (backend/chat.py 와 SSE 받기 + POST 보내기)
   [전체] = 'lobby' 채널: 로그인해 있는 동안 로비·모든 방에서 늘 연결 (같은 대화가 어디서나 보임)
   [방]   = 'room-1' ~ 'room-4': 그 방에 있는 동안만 함께 연결, 입력칸 위 탭으로 골라 봄 */
import { useEffect, useLayoutEffect, useReducer, useRef } from 'react';
import { set, useStore } from '../store.js';

// 닉네임 색: 사람마다 다르되 금빛 패널에 어울리게 채도를 낮춘 색 (금·하늘·장미·쑥·연보라·주홍·옥·산호)
const NICK_COLORS = ['#e0b65a', '#9fb8d6', '#d79aa8', '#9cc59a', '#b8a5d8', '#d9976a', '#86c2b8', '#d98f86'];
const nickColor = (n) => NICK_COLORS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % NICK_COLORS.length];
const hhmm = (ts) => new Date(ts).toTimeString().slice(0, 5);

const isPresence = (m) => m?.type === 'sys' && !m.kind && /님이 (들어왔|나갔)어요$/.test(m.text);
let nextKey = 0;
// 줄 하나 더하기. 들어옴/나감 알림이 잇달아 오면 한 줄로 묶음: 앞 줄을 지우고 마지막 소식 + "외 N건"
export function append(list, m) {
  const last = list.at(-1), merge = isPresence(m) && isPresence(last);
  return [...(merge ? list.slice(0, -1) : list), { ...m, key: nextKey++, more: merge ? (last.more || 0) + 1 : undefined }].slice(-200);
}

// chans: 채널마다 { msgs, users, online(null 연결 중, true, false 끊김), fresh(안 본 새 글) }
const start = { chans: {}, tab: 'lobby', min: true, unread: 0, total: 0 };
const empty = { msgs: [], users: null, online: null, fresh: false };
function reduce(s, a) {
  const put = (patch, rest) => ({ ...s, ...rest, chans: { ...s.chans, [a.ch]: { ...(s.chans[a.ch] || empty), ...patch } } });
  const msgs = s.chans[a.ch]?.msgs || [];
  switch (a.do) {
    case 'close': { const { [a.ch]: _, ...chans } = s.chans; return { ...s, chans }; }
    case 'lost': return put({ online: false });
    case 'history': return put({ online: true, msgs: a.msgs.reduce(append, []) });   // 처음 붙을 때와 다시 붙을 때마다 옴 → 그 채널 것만 새로
    case 'presence': return put({ users: a.users }, { total: a.total });
    case 'add': {
      const fromOther = a.msg.type === 'msg' && !a.mine;
      return put({ msgs: append(msgs, a.msg), fresh: s.chans[a.ch]?.fresh || (fromOther && a.ch !== s.tab) }, { unread: s.unread + (fromOther && s.min ? 1 : 0) });
    }
    case 'tab': return { ...put({ fresh: false }), tab: a.ch };
    case 'min': return { ...s, min: a.min, unread: a.min ? s.unread : 0 };
  }
}

export default function Chat() {
  const { user, screen, run, shown, bot } = useStore();
  const inRoom = screen === 'scr-game' && run, room = inRoom ? `room-${run.i + 1}` : null;
  const [s, act] = useReducer(reduce, start), { tab, min, unread } = s, ch = s.chans[tab] || empty;
  const body = useRef(null), input = useRef(null), atBottom = useRef(true);

  const connect = (ch) => {
    if (!ch) return;
    const es = new EventSource(`/chat/stream?ch=${encodeURIComponent(ch)}&nick=${encodeURIComponent(user)}`);
    let short = false, t;   // short: 터널로 들어와 짧게 끊어 받는 중 (번호가 붙어 옴) → 끊김은 늘 있는 일이라 35초 동안 안 이어질 때만 알림
    es.onmessage = (e) => {
      const m = JSON.parse(e.data); short = !!e.lastEventId; clearTimeout(t);
      if (m.type === 'ping') return;
      act(m.type === 'history' || m.type === 'presence' ? { ...m, do: m.type } : { do: 'add', ch, msg: m, mine: m.nick === user });
    };
    es.onerror = () => { clearTimeout(t); t = setTimeout(() => act({ do: 'lost', ch }), short ? 35000 : 0); };   // 브라우저가 스스로 다시 연결함
    return () => { es.close(); clearTimeout(t); act({ do: 'close', ch }); };
  };
  useEffect(() => connect('lobby'), []);
  useEffect(() => connect(room), [room]);
  // 어느 화면이든 처음엔 접어 둠 → 화살표를 눌러야 펼침. 방 안에선 방 채널부터
  useEffect(() => { act({ do: 'tab', ch: room || 'lobby' }); act({ do: 'min', min: true }); }, [shown]);
  useEffect(() => { if (bot) act({ do: 'min', min: true }); }, [bot]);   // 안내 AI 창과 둘 중 하나만 폄
  useEffect(() => { if (unread) tone(880, 0.06, { vol: 0.06 }); }, [unread]);

  // 맨 아래를 보고 있었거나 내가 보낸 글이면 따라 내려감. 탭을 바꾸거나 펼치면 맨 아래로
  useLayoutEffect(() => { atBottom.current = true; }, [tab, min]);
  useLayoutEffect(() => {
    const b = body.current;
    if (atBottom.current || ch.msgs.at(-1)?.nick === user) b.scrollTop = b.scrollHeight;
  }, [ch.msgs, tab, min]);
  const onScroll = () => { const b = body.current; atBottom.current = b.scrollHeight - b.scrollTop - b.clientHeight < 40; };

  const send = async (e) => {
    e.preventDefault();
    const text = input.current.value.trim(); if (!text) return;
    input.current.value = '';
    const oops = (text) => act({ do: 'add', ch: tab, msg: { type: 'sys', kind: 'fail', text } });
    try {
      const r = await fetch('/chat/send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ch: tab, nick: user, text }) });
      if (!r.ok) oops((await r.json().catch(() => ({}))).error || '전송 실패');
    } catch { oops('서버에 연결할 수 없어 전송하지 못했어요'); }
  };

  const count = ch.users && `${ch.users.length}명${tab === 'lobby' ? '' : ` · 전체 ${s.total}명`}`;
  const tabButton = (id, label) => <button type="button" role="tab" data-ch={id} aria-selected={tab === id} className={`${tab === id ? 'on' : ''}${s.chans[id]?.fresh ? ' new' : ''}`}
    onClick={() => { act({ do: 'tab', ch: id }); input.current.focus(); }}>{label}</button>;
  return <div id="chat" className={min ? 'min' : ''} data-tab={tab}>
    <div className="ch-head" id="chHead" onClick={() => { act({ do: 'min', min: !min }); set({ bot: false }); }}>
      <span className="ch-title">채팅</span>
      <span className="ch-online" title={ch.users?.length ? `접속 중: ${ch.users.join(', ')}` : ''}><span className={`dot${ch.online ? ' on' : ''}`} />{ch.online === false ? '연결 끊김' : count || '연결 중…'}</span>
      {unread > 0 && <span className="badge" id="chBadge">{unread}</span>}
      {/* 화살표 = 누르면 창이 움직일 쪽. 게임 화면에선 위에 붙어 아래로 펼침, 그 밖엔 아래에 붙어 위로 펼침 (chat.css) */}
      <button className="ch-tog" aria-label={min ? '채팅 펼치기' : '채팅 접기'} aria-expanded={!min}>{min === !!inRoom ? '▼' : '▲'}</button>
    </div>
    <div className="ch-body" id="chBody" ref={body} onScroll={onScroll}>
      {ch.msgs.map((m) => <Line key={m.key} m={m} ch={tab} me={m.nick === user} />)}
      {ch.online === false && <div className="ch-off">채팅 서버에 연결할 수 없어요.<br />서버가 켜져 있는지 확인해 주세요. (자동 재연결 중)</div>}
    </div>
    {room && <div className="ch-tabs" role="tablist">{tabButton('lobby', '전체')}{tabButton(room, ROOMS[run.i].title)}</div>}
    <form className="ch-form" autoComplete="off" onSubmit={send}>
      <input type="text" id="chInput" ref={input} maxLength={200} placeholder="메시지를 입력하세요 (Enter)" aria-label="채팅 메시지" />
      <button type="submit">전송</button>
    </form>
  </div>;
}

function Line({ m, ch, me }) {
  if (m.type === 'sys') return <div className={`m sys ${m.kind || (isPresence(m) ? 'pres' : '')}`} data-ch={ch} data-more={m.more}>{m.text}</div>;
  return <div className={`m${me ? ' me' : ''}`} data-ch={ch}><span className="n" style={{ color: nickColor(m.nick) }}>{m.nick}</span>{m.text}<span className="t">{hhmm(m.ts)}</span></div>;
}
