/* 로비 위쪽 내 이름 → [회원정보] → 사진·닉네임·비밀번호 바꾸기, 회원 탈퇴 */
import { useEffect, useRef, useState } from 'react';
import { MAX, crop } from '../crop.js';
import { changePassword, saveProfile, withdraw } from '../flow.js';
import { openModal, useStore } from '../store.js';
import { RULES } from './Auth.jsx';

const rule = (key) => RULES.find(([k]) => k === key);
const [, NICK, NICK_HELP] = rule('nickname'), [, PW, PW_HELP] = rule('password');
const SIZE = 160;

const Face = ({ photo }) => (photo ? <img className="mypic" src={photo} alt="" /> : <i className="ic ic-user" />);

function draw(canvas, bmp, { x, y, side }) {
  const c = canvas.getContext('2d'), n = canvas.width;
  c.fillStyle = '#1a140d'; c.fillRect(0, 0, n, n);   // 투명한 그림의 바탕
  c.imageSmoothingQuality = 'high';
  c.drawImage(bmp, x - side / 2, y - side / 2, side, side, 0, 0, n, n);
}

// 고른 사진의 크기·위치 맞추기: 끌어서 옮기고, 막대나 두 손가락으로 키움. 저장은 작은 JPEG 로 (서버 auth.py 의 PHOTO 와 같은 모양)
function Cut({ bmp, sending, onSave, onCancel }) {
  const { width: w, height: h } = bmp, view = useRef(null), touch = useRef(new Map());
  const [at, setAt] = useState(() => crop(w, h, { z: 1, x: w / 2, y: h / 2 }));
  useEffect(() => draw(view.current, bmp, at), [bmp, at]);
  useEffect(() => { view.current.focus({ preventScroll: true }); view.current.parentElement.scrollIntoView({ block: 'nearest' }); }, []);   // 낮은 창에서는 이 칸이 아래로 밀려나 있음
  const change = (next) => setAt((a) => crop(w, h, { ...a, ...next(a) }));
  const hand = () => {   // 닿은 손가락들의 가운데와 벌어진 거리
    const [a, b = a] = [...touch.current.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  const down = (e) => { if (touch.current.size < 2) { e.currentTarget.setPointerCapture(e.pointerId); touch.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); } };
  const up = (e) => touch.current.delete(e.pointerId);
  const drag = (e) => {
    if (!touch.current.has(e.pointerId)) return;
    const was = hand(); touch.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = hand(), wide = e.currentTarget.getBoundingClientRect().width;
    change((a) => ({ x: a.x - (now.x - was.x) * a.side / wide, y: a.y - (now.y - was.y) * a.side / wide, z: was.gap && now.gap ? a.z * now.gap / was.gap : a.z }));
  };
  const key = (e) => {
    const go = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (go) { e.preventDefault(); change((a) => ({ x: a.x - go[0] * a.side / 25, y: a.y - go[1] * a.side / 25 })); }
  };
  const save = () => {
    const c = document.createElement('canvas'); c.width = c.height = SIZE; draw(c, bmp, at);
    onSave(c.toDataURL('image/jpeg', 0.85));
  };
  return <div className="more cut">
    <canvas ref={view} width={480} height={480} tabIndex={0} role="img" aria-label="고른 사진. 화살표 키로 위치를 옮길 수 있어요."
      onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} onKeyDown={key} />
    <p>사진을 끌어서 위치를 맞추고, 막대로 크기를 조절해 주세요.</p>
    <label>크기 <input type="range" min="1" max={MAX} step="0.01" value={at.z} onChange={(e) => { const z = +e.target.value; change(() => ({ z })); }} /></label>
    <div className="acts"><button className="btn-sub on" disabled={sending} onClick={save}>저장</button><button className="btn-sub" onClick={onCancel}>취소</button></div>
  </div>;
}

export function Me() {
  const { user, account } = useStore(), [open, setOpen] = useState(false), box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const off = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !box.current.contains(e.target))) setOpen(false); };
    addEventListener('pointerdown', off); addEventListener('keydown', off);
    return () => { removeEventListener('pointerdown', off); removeEventListener('keydown', off); };
  }, [open]);
  const name = <span id="nick">{user}</span>;
  if (!account) return <div className="chip"><Face /> {name}</div>;   // 게스트는 바꿀 계정이 없음
  return <div className="me" ref={box}>
    <button className="chip chip-btn" id="meBtn" aria-expanded={open} aria-controls="meMenu" onClick={() => { SFX.click(); setOpen(!open); }}><Face photo={account.photo} /> {name}</button>
    {open && <div id="meMenu"><button onClick={() => { SFX.click(); setOpen(false); openModal('회원정보', <Info />); }}>회원정보</button></div>}
  </div>;
}

const Pw = ({ id, name, label, auto = 'new-password', ...rest }) => <div className="field"><label htmlFor={id}>{label}</label><input id={id} name={name} type="password" autoComplete={auto} {...rest} /></div>;

function Info() {
  const { account } = useStore(), [open, setOpen] = useState(null), [msg, setMsg] = useState(null), [sending, setSending] = useState(false);   // open: 'cut' | 'pw' | 'bye' 펼친 칸
  const [bmp, setBmp] = useState(null);   // 고른 사진
  const file = useRef(null), msgRef = useRef(null);
  useEffect(() => { if (msg) msgRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [msg]);
  const toggle = (what) => { SFX.click(); setMsg(null); setOpen(open === what ? null : what); };
  const fail = (text) => { setMsg({ text }); SFX.error(); };
  const run = async (job, done) => {   // job 은 안 된 까닭을 돌려줌
    setMsg(null); setSending(true);
    const wrong = await job; setSending(false);
    if (wrong) return fail(wrong);
    SFX.select(); setOpen(null); setMsg({ text: done, ok: true });
  };
  const form = (then) => (e) => { e.preventDefault(); then(Object.fromEntries(new FormData(e.currentTarget))); };

  const pick = async (e) => {
    const f = e.target.files[0]; e.target.value = '';   // 같은 사진을 다시 골라도 바뀌게
    if (!f) return;
    let b; try { b = await createImageBitmap(f); } catch { return fail('이 파일은 사진으로 열 수 없어요. JPG나 PNG 사진을 골라 주세요.'); }
    setMsg(null); setBmp({ b, key: Date.now() }); setOpen('cut');
  };
  const rename = form(({ nickname }) => {
    nickname = nickname.trim();
    if (!NICK.test(nickname)) return fail(NICK_HELP);
    if (nickname === account.nickname) return fail('지금 쓰고 있는 닉네임이에요.');
    run(saveProfile({ nickname }), '닉네임을 바꿨어요.');
  });
  const newPw = form((d) => {
    if (!d.password) return fail('지금 비밀번호를 입력해 주세요.');
    if (!PW.test(d.next)) return fail(PW_HELP);
    if (d.next !== d.next2) return fail('새 비밀번호와 비밀번호 확인이 서로 달라요.');
    run(changePassword(d), '비밀번호를 바꿨어요. 다른 기기에서는 로그아웃돼요.');
  });
  const bye = form(({ password }) => (password ? run(withdraw(password), '') : fail('지금 비밀번호를 입력해 주세요.')));

  return <div className="profile">
    <div className="row">
      <b>프로필 사진</b><div className="pic"><Face photo={account.photo} /></div>
      <div className="acts">
        <button className="btn-sub" disabled={sending} onClick={() => file.current.click()}>사진 변경</button>
        {account.photo && <button className="btn-sub" disabled={sending} onClick={() => run(saveProfile({ photo: '' }), '프로필 사진을 지웠어요.')}>지우기</button>}
      </div>
      <input ref={file} type="file" accept="image/*" hidden onChange={pick} />
    </div>
    {open === 'cut' && <Cut key={bmp.key} bmp={bmp.b} sending={sending} onCancel={() => toggle('cut')} onSave={(photo) => run(saveProfile({ photo }), '프로필 사진을 바꿨어요.')} />}
    <form className="row" noValidate onSubmit={rename}>
      <label htmlFor="pNick">닉네임</label><input id="pNick" name="nickname" type="text" autoComplete="off" maxLength={30} defaultValue={account.nickname} />
      <button className="btn-sub" disabled={sending}>변경</button>
    </form>
    <div className="row">
      <label htmlFor="pPw">비밀번호</label><input id="pPw" type="text" value="••••••••••" disabled />
      <button className="btn-sub" aria-expanded={open === 'pw'} onClick={() => toggle('pw')}>비밀번호 변경하기</button>
    </div>
    {open === 'pw' && <form className="more" noValidate onSubmit={newPw}>
      <Pw id="pOld" name="password" label="지금 비밀번호" auto="current-password" autoFocus />
      <Pw id="pNew" name="next" label="새 비밀번호" placeholder="영문·숫자·특수문자 10자 이상" />
      <Pw id="pNew2" name="next2" label="새 비밀번호 확인" />
      <div className="acts"><button className="btn-sub on" disabled={sending}>바꾸기</button><button type="button" className="btn-sub" onClick={() => toggle('pw')}>취소</button></div>
    </form>}
    <div className="row last"><button className="btn-sub danger" aria-expanded={open === 'bye'} onClick={() => toggle('bye')}>회원 탈퇴</button></div>
    {open === 'bye' && <form className="more" noValidate onSubmit={bye}>
      <p>탈퇴하면 계정과 프로필 사진, 중간 저장, 이 브라우저의 점수와 본 결말이 모두 지워지고 <b>되돌릴 수 없어요.</b></p>
      <Pw id="pBye" name="password" label="지금 비밀번호" auto="current-password" autoFocus />
      <div className="acts"><button className="btn-sub danger" disabled={sending}>탈퇴하기</button><button type="button" className="btn-sub" onClick={() => toggle('bye')}>취소</button></div>
    </form>}
    <p className={`err${msg?.ok ? ' ok' : ''}`} role="alert" ref={msgRef}>{msg?.text}</p>
  </div>;
}
