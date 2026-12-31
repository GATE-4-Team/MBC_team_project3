/* 로비 안내 AI: [채팅] 버튼 위의 네온 얼굴(끌어서 옮길 수 있음) + 대화창 (대답은 backend/guide_ai.py 가 Claude 로 만듦) */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DIZZY, bubble, panel, ratio, shake, spot } from '../botPlace.js';
import { fitOf } from '../fit.js';
import { set, useStore } from '../store.js';

const NAME = '고리';   // 이름은 여기 한 곳만 고치면 화면과 AI 가 모두 바뀜
const ASKS = ['여기 뭐 하는 데야?', '처음인데 뭐부터 해?', '1번 방', '2번 방', '3번 방', '4번 방'];
// 대화창을 닫아 두었을 때 말풍선으로 번갈아 하는 말 (정해진 글이라 AI 요금이 들지 않음)
const NUDGES = [
  ['happy', '궁금한 게 있으면 나한테 물어봐!'],
  ['think', '어느 방부터 할지 고민돼?'],
  ['joy', '심심하면 나랑 수다 떨자!'],
  ['happy', '처음이면 쉬운 방부터 알려 줄게.'],
  ['wow', '제일 무서운 방이 어딘지 궁금하지 않아?'],
  ['side', '나 여기 있는데… 안 눌러 볼 거야?'],
];
const FIRST = 2000, SHOW = 6000, REST = 6000;   // 처음 나올 때까지, 떠 있는 시간, 쉬는 시간 (ms)

const cheeks = (y) => <><circle cx="14.5" cy={y} r="3.6" /><circle cx="49.5" cy={y} r="3.6" /></>;
// 표정: 글자, 눈, 입, 볼 (이름은 guide_ai.py 의 MOODS 와 같아야 함)
const MOOD = {
  happy: { kao: "(●'◡'●)", eyes: <path d="M24 22v7M40 22v7" />, mouth: <path d="M25.5 34.5a6.5 6.5 0 0 0 13 0" />, extra: cheeks(34) },
  joy: { kao: '(≧◡≦)', eyes: <path d="M19 21l8 4.5-8 4.5M45 21l-8 4.5 8 4.5" />, mouth: <path d="M24.5 36a7.5 7.5 0 0 0 15 0" />, extra: cheeks(39) },
  sad: { kao: 'T_T', eyes: <path d="M17 24h11M22.5 24v13M36 24h11M41.5 24v13" />, mouth: <path d="M27 45h10" /> },
  side: { kao: '¬_¬', eyes: <path d="M17 26h11v6M36 26h11v6" />, mouth: <path d="M26 43h12" /> },
  wow: { kao: '(°ㅇ°)', eyes: <><circle cx="22" cy="26" r="3.4" /><circle cx="42" cy="26" r="3.4" /></>, mouth: <circle cx="32" cy="42" r="4.6" /> },
  think: { kao: '(・_・)', eyes: <path d="M22.5 27v.1M41.5 27v.1" strokeWidth="5.5" />, mouth: <path d="M27 41h10" /> },
};
// 잡고 돌리거나 흔들면 나오는 얼굴: X 눈에 토하는 입 (AI 가 고르는 표정이 아니라 kao 없음)
MOOD.dizzy = { eyes: <path d="M17 19l9 9M26 19l-9 9M38 19l9 9M47 19l-9 9" />, mouth: <path d="M23 38.5q9-6 18 0" />, extra: <path className="puke" d="M26 40v20q0 5-4 8M32 39v31M38 40v20q0 5 4 8" /> };
const BARFS = ['그만 돌려 어지러워!!', '우웨에에에엑', '속이 안 좋은데...', '세상이 빙글빙글 돌아…', '나 토할 것 같아… 살살 좀!'];   // 이 가운데 아무거나 (바로 앞에 한 말은 빼고)
const DIZZY_MS = 3000;
const moodOf = (m) => (Object.hasOwn(MOOD, m) ? m : 'happy');

function Face({ mood, talking }) {
  const f = MOOD[mood];
  return <svg className={`face ${mood}${talking ? ' talk' : ''}`} viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" /><g className="eyes">{f.eyes}</g><g className="mouth">{f.mouth}</g>{f.extra}
  </svg>;
}

const hello = { mood: 'happy', text: `안녕! 내 이름은 ${NAME}. 여기 처음이야? 궁금한 거 있으면 편하게 물어봐.` };
// z: 로비 배율 (fit.js). 자리는 배율을 뺀 px 로 셈하고, CSS zoom 이 다시 곱함
const winSize = () => { const z = fitOf(innerWidth, innerHeight) || 1; return { w: innerWidth / z, h: innerHeight / z, z }; };
function savedSpot() {   // 끌어 놓은 자리는 이 브라우저에 기억
  try { const p = JSON.parse(localStorage.getItem('esc_bot')); return p?.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1 ? p : null; } catch { return null; }
}
const oops = (mood, text) => ({ mood, text, fail: true });   // fail: 진짜 대답이 아니라 AI 에게 다시 보내지 않음

export default function Bot() {
  const { screen, bot: open } = useStore();
  const [msgs, setMsgs] = useState([hello]), [busy, setBusy] = useState(false);
  const [win, setWin] = useState(winSize), [saved, setSaved] = useState(savedSpot), at = spot(saved, win);
  const drag = useRef(null);   // 끄는 중: { id, dx, dy(잡은 점), x, y(누른 곳), moved, to(놓을 곳), shake }
  const log = useRef(null), input = useRef(null), button = useRef(null);
  const [turn, setTurn] = useState(0);   // 홀수면 말풍선이 떠 있음
  const [dizzy, setDizzy] = useState(null), barf = useRef({ at: -Infinity });   // 어지러울 때 { text, at(말을 꺼낸 때) }. 멈추고 3초 지나면 null
  const nudge = dizzy ? ['dizzy', dizzy.text] : !open && turn % 2 ? NUDGES[(turn >> 1) % NUDGES.length] : null, say = bubble(at, win);
  const mood = dizzy ? 'dizzy' : busy ? 'think' : open ? moodOf(msgs.at(-1).mood) : nudge ? nudge[0] : 'happy';

  useLayoutEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [msgs, busy, open, screen]);
  useEffect(() => { if (open && matchMedia('(pointer: fine)').matches) input.current?.focus(); }, [open]);   // 휴대폰은 자판이 창을 가리므로 누를 때만
  useEffect(() => { const f = () => setWin(winSize()); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
  useEffect(() => {
    if (open || screen !== 'scr-select') { setTurn((n) => n + n % 2); return; }   // 띄웠던 말풍선은 접고, 다음 말부터 이어서
    const t = setTimeout(() => setTurn(turn + 1), turn === 0 ? FIRST : turn % 2 ? SHOW : REST);
    return () => clearTimeout(t);
  }, [turn, open, screen]);
  useEffect(() => { if (!dizzy) return; const t = setTimeout(() => setDizzy(null), DIZZY_MS); return () => clearTimeout(t); }, [dizzy]);
  if (screen !== 'scr-select') return null;   // 로비에서만 보임 (방에 다녀와도 나눈 이야기는 남아 있음)

  const grab = (e) => {
    if (e.button) return;
    drag.current = { id: e.pointerId, dx: e.clientX / win.z - at.x, dy: e.clientY / win.z - at.y, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current; if (d?.id !== e.pointerId) return;
    d.moved ||= Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5;   // 손이 살짝 떨린 것은 그냥 누르기
    if (d.moved) setSaved(d.to = ratio({ x: e.clientX / win.z - d.dx, y: e.clientY / win.z - d.dy }, win));
    d.shake = shake(d.shake, e.clientX, e.clientY, e.timeStamp);
    if (d.shake.turns < DIZZY) return;
    d.shake.turns = DIZZY / 2;   // 계속하면 조금 뒤 다시 → 3초가 늘어남
    const { text, at: since } = barf.current, now = performance.now(), rest = BARFS.filter((s) => s !== text);
    if (now - since > 1500) barf.current = { text: rest[Math.floor(Math.random() * rest.length)], at: now };   // 읽을 틈은 주고 다음 말로
    setDizzy({ ...barf.current });
  };
  const drop = (e) => {
    const d = drag.current; if (d?.id !== e.pointerId) return;
    d.id = null;   // moved 는 바로 뒤에 오는 click 이 봄
    if (d.moved) localStorage.setItem('esc_bot', JSON.stringify(d.to));
  };
  const toggle = (e) => { if (e.detail && drag.current?.moved) return; SFX.click(); set({ bot: !open }); };   // 끌어 놓은 것은 누른 게 아님 (키보드는 detail 0)
  const close = () => { set({ bot: false }); button.current.focus(); };
  const ask = async (text) => {
    if (!text || busy) return;
    const next = [...msgs, { me: true, text }];
    setMsgs(next); setBusy(true);
    let a;
    try {
      const messages = next.filter((m) => !m.fail).slice(-12).map(({ me, text, mood }) => ({ me: !!me, text, mood }));
      const r = await fetch('/ai/guide', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: NAME, messages }) });
      const j = await r.json();
      a = j.day ? oops('sad', '오늘은 말을 너무 많이 해서 목이 쉬었어. 내일 다시 놀자!')
        : r.status === 429 ? oops('side', '잠깐, 말이 너무 빨라! 조금만 쉬었다가 다시 말해 줘.')
        : j.text ? j : oops('sad', '미안, 지금은 대답하기가 어려워. 조금 있다가 다시 말 걸어 줘!');
    } catch { a = oops('sad', '서버랑 연결이 끊겼나 봐. 조금 있다가 다시 말 걸어 줘!'); }
    setMsgs((m) => [...m, a]); setBusy(false);
  };
  const send = (e) => { e.preventDefault(); if (busy) return; const text = input.current.value.trim(); input.current.value = ''; ask(text); };

  return <>
    <button id="botBtn" ref={button} className={saved ? 'moved' : ''} style={{ left: at.x, top: at.y }} aria-label={`안내 AI ${NAME}`} aria-expanded={open} title={`${NAME}한테 물어보기 (끌어서 옮기기)`}
      onPointerDown={grab} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop} onClick={toggle}>
      <Face mood={mood} talking={busy && !dizzy} />
    </button>
    {/* 얼굴 버튼과 하는 일이 같아 화면 낭독기에는 숨김 */}
    {nudge && <div key={dizzy ? dizzy.text : turn} id="botSay" className={`${say.side}${dizzy ? ' dizzy' : ''}`} style={say.style} aria-hidden="true" onClick={() => { SFX.click(); set({ bot: true }); }}>{nudge[1]}</div>}
    {open && <section id="bot" style={panel(at, win)} aria-label={`안내 AI ${NAME}`} onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      <div className="bot-head"><b>{NAME}</b><small>뭐든 물어봐</small><button className="bot-x" aria-label="닫기" onClick={close}>✕</button></div>
      <div className="bot-log" ref={log} role="log">
        {msgs.map((m, i) => <div key={i} className={`say${m.me ? ' me' : ''}`}>{m.text}{!m.me && <span className="kao" aria-hidden="true">{MOOD[moodOf(m.mood)].kao}</span>}</div>)}
        {busy && <div className="say wait" aria-label="생각하는 중"><i /><i /><i /></div>}
      </div>
      <div className="bot-asks">{ASKS.map((t) => <button key={t} type="button" disabled={busy} onClick={() => ask(/^\d번 방$/.test(t) ? `${t} 소개해 줘` : t)}>{t}</button>)}</div>
      <form className="bot-form" autoComplete="off" onSubmit={send}>
        <input type="text" ref={input} maxLength={200} placeholder={`${NAME}한테 말 걸기`} aria-label={`${NAME}한테 말 걸기`} />
        <button type="submit" disabled={busy}>전송</button>
      </form>
    </section>}
  </>;
}
