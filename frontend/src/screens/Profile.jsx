/* 로비 위쪽 내 이름 → [회원정보] → 사진·닉네임·비밀번호 바꾸기, 회원 탈퇴 */
import { useEffect, useRef, useState } from 'react';
import { changePassword, saveProfile, withdraw } from '../flow.js';
import { openModal, useStore } from '../store.js';
import { RULES } from './Auth.jsx';

const rule = (key) => RULES.find(([k]) => k === key);
const [, NICK, NICK_HELP] = rule('nickname'), [, PW, PW_HELP] = rule('password');
const SIZE = 160;

const Face = ({ photo }) => (photo ? <img className="mypic" src={photo} alt="" /> : <i className="ic ic-user" />);

// 고른 사진을 가운데 정사각형으로 잘라 작은 JPEG 로 (서버 auth.py 의 PHOTO 와 같은 모양)
async function shrink(file) {
  const bmp = await createImageBitmap(file), side = Math.min(bmp.width, bmp.height);
  const c = document.createElement('canvas'); c.width = c.height = SIZE;
  const x = c.getContext('2d'); x.fillStyle = '#1a140d'; x.fillRect(0, 0, SIZE, SIZE);   // 투명한 그림의 바탕
  x.imageSmoothingQuality = 'high';
  x.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, SIZE, SIZE); bmp.close();
  return c.toDataURL('image/jpeg', 0.85);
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
  const { account } = useStore(), [open, setOpen] = useState(null), [msg, setMsg] = useState(null), [sending, setSending] = useState(false);   // open: 'pw' | 'bye' 펼친 칸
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
    let photo; try { photo = await shrink(f); } catch { return fail('이 파일은 사진으로 열 수 없어요. JPG나 PNG 사진을 골라 주세요.'); }
    run(saveProfile({ photo }), '프로필 사진을 바꿨어요.');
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
      <Pw id="pNew" name="next" label="새 비밀번호" placeholder="영문·숫자·특수기호 10자 이상" />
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
