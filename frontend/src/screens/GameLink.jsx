/* 컴퓨터용 게임(2번 방 조오노)이 브라우저로 로비를 열었을 때(/?game=연결번호): 로그인한 뒤 [연결하기] → 게임이 저절로 로그인됨 (서버 backend/game.py) */
import { useEffect, useState } from 'react';
import { logout } from '../flow.js';
import { closeModal, openModal, useStore } from '../store.js';

const query = new URLSearchParams(location.search), asked = query.get('game') || '';
const phone = query.get('app') === '1' && /Android/i.test(navigator.userAgent);   // 폰 앱이 연 창이면 연결한 뒤 앱으로 돌아감
const BACK = 'intent://back#Intent;scheme=jhohno;package=com.jhonoh.jhohno;end';
let code = /^[A-Za-z0-9]{6}$/.test(asked) ? asked.toUpperCase() : '';
if (asked) history.replaceState(null, '', location.pathname);   // 새로 고침해도 또 묻지 않게
export const linking = () => !!code;

function Link() {
  const { user, account } = useStore(), [state, setState] = useState('ask'), [err, setErr] = useState('');   // ask | sending | done
  const connect = async () => {
    setErr(''); setState('sending');
    try {
      const res = await fetch('/api/game/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      const got = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(got.error || '연결하지 못했어요.');
      SFX.select(); code = ''; setState('done');
      if (phone) location.href = BACK;
    } catch (e) { SFX.error(); setErr(e instanceof TypeError ? '서버에 연결할 수 없어요.' : e.message); setState('ask'); }
  };
  const relogin = () => { closeModal(); logout(); };
  if (state === 'done') return <div className="gamelink">
    <p><b>{user}</b> 님으로 연결했어요.<br />{phone ? '게임으로 돌아가는 중이에요. 안 넘어가면 아래를 눌러 주세요.' : '이제 게임 창으로 돌아가면 돼요!'}</p>
    {phone ? <a className="btn-main" style={{ display: 'grid', placeItems: 'center', textDecoration: 'none' }} href={BACK}>게임으로 돌아가기</a> : <button className="btn-main" onClick={closeModal}>확인</button>}
  </div>;
  if (!account) return <div className="gamelink">
    <p>게스트는 게임을 연결할 수 없어요.<br />로그인하거나 회원가입을 해 주세요.</p>
    <button className="btn-main" onClick={relogin}>로그인하러 가기</button>
  </div>;
  return <div className="gamelink">
    <p><b>{user}</b> 님으로 <b>조오노</b> 게임을 시작할까요?</p>
    <p className="code" aria-label="연결 번호">{code}</p>
    <p className="note">게임 화면에 나온 번호와 같을 때만 눌러 주세요. 내가 켠 게임이 아니면 창을 닫으세요.</p>
    <button className="btn-main" disabled={state === 'sending'} onClick={connect}>연결하기</button>
    <button className="btn-sub" onClick={relogin}>다른 계정으로 로그인</button>
    <p className="err" role="alert">{err}</p>
  </div>;
}

export function GameLink() {   // 로그인(또는 게스트 입장)하면 창을 띄움
  const { user } = useStore();
  useEffect(() => { if (user && code) openModal('조오노 게임 연결', <Link />); }, [user]);
  return null;
}
