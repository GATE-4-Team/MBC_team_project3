/* 1. 로그인 / 회원가입 / 설정 */
import { useEffect, useRef, useState } from 'react';
import { login } from '../flow.js';
import { IntroAgain } from './Intro.jsx';
import Settings from './Settings.jsx';

export const RULES = [   // 서버(backend/auth.py)도 같은 검사를 함
  ['userid', /^[a-zA-Z0-9]{6,50}$/, '아이디는 영문과 숫자만 사용하여 6~50자로 입력해 주세요.'],
  ['name', /^[가-힣a-zA-Z0-9 ]{1,50}$/, '이름은 한글, 영문, 숫자만 입력해 주세요.'],
  ['email', /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, '올바른 이메일 형식(영문·숫자)으로 입력해 주세요.'],
  ['nickname', /^[가-힣a-zA-Z0-9]{1,30}$/, '닉네임은 한글, 영문, 숫자만 사용하여 1~30자로 입력해 주세요.'],
  ['password', /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?`~])[\x21-\x7E]{10,100}$/, '비밀번호는 영문, 숫자, 특수문자를 모두 포함하여 10자 이상 입력해 주세요.'],
];
const TABS = [['login', '로그인'], ['signup', '회원가입'], ['settings', <><i className="ic ic-gear" /> 설정</>]];

// 같은 탭에선 같은 게스트 이름 → 다른 페이지에 갔다 와도 하던 판을 이어 감 (flow.js savedRun)
function guest() {
  const nick = sessionStorage.getItem('esc_guest') || '게스트' + Math.floor(100 + Math.random() * 900);
  try { sessionStorage.setItem('esc_guest', nick); } catch {}
  login(nick);
}

const Field = ({ label, id, ...input }) => <div className="field"><label htmlFor={id}>{label}</label><input id={id} type="text" {...input} /></div>;

// 보내기 공통: 로그인 화면과 방 안 창(Join)이 같이 씀. onDone = 들어간 뒤 할 일
function useSubmit(onDone) {
  const [err, setErr] = useState(null), [sending, setSending] = useState(false), errRef = useRef(null);
  useEffect(() => { if (err) errRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [err]);
  const fail = (text) => { setErr({ text }); SFX.error(); };   // 매번 새 객체 → 같은 말이 다시 나와도 그 자리로 스크롤

  // 폼 값 검사(check 가 잘못된 점을 말로 돌려줌) → 서버로 → 들어가기
  const submit = (url, check) => async (e) => {
    e.preventDefault();
    const form = e.currentTarget, data = Object.fromEntries(new FormData(form));
    for (const k in data) if (!k.startsWith('password')) data[k] = data[k].trim();
    const wrong = check(data); if (wrong) return fail(wrong);
    setErr(null); setSending(true);
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const got = await res.json().catch(() => ({}));
      if (!res.ok) return fail(got.error || '요청을 처리하지 못했어요.');
      form.querySelectorAll('[type=password]').forEach((x) => { x.value = ''; });
      onDone(got.user);
    } catch { fail('서버에 연결할 수 없어요. 서버가 켜져 있는지 확인해 주세요.'); } finally { setSending(false); }
  };
  const onLogin = submit('/api/auth/login', (d) => (!d.userid || !d.password) && '아이디와 비밀번호를 입력해 주세요.');
  const onSignup = submit('/api/auth/signup', (d) => (Object.values(d).some((v) => !v) && '모든 항목을 입력해 주세요.')
    || RULES.find(([k, re]) => !re.test(d[k]))?.[2] || (d.password !== d.password2 && '비밀번호와 비밀번호 확인이 서로 달라요.'));
  return { err, setErr, errRef, sending, onLogin, onSignup };
}

// 엔터 한 번에 로그인: 한글 입력 중이면 첫 엔터가 글자 확정에 쓰여(key 가 'Process') 두 번 눌러야 하므로 직접 보냄. 보내는 중이면 무시
const enterLogin = (e) => {
  if ((e.key !== 'Enter' && e.code !== 'Enter' && e.code !== 'NumpadEnter') || e.target.tagName !== 'INPUT') return;
  e.preventDefault();
  if (!e.currentTarget.querySelector('[type=submit]').disabled) e.currentTarget.requestSubmit();
};

// 다른 사이트 비밀번호를 여기에 다시 쓰면 크롬이 피싱으로 의심해 사이트 전체에 경고를 띄움 (2026-12-30)
const OwnAccount = () => <p className="note own">이 게임에서만 쓰는 계정이에요. 다른 사이트에서 쓰는 비밀번호는 넣지 마세요.</p>;

// p: 칸 id 앞글자. 로그인 화면은 늘 뒤에 남아 있어서, 창으로 띄울 땐 id 가 겹치지 않게 다른 글자를 씀
const LoginFields = ({ p, sending }) => <>
  <Field label="아이디" id={`${p}id`} name="userid" autoComplete="username" maxLength={50} placeholder="아이디를 입력하세요" />
  <Field label="비밀번호" id={`${p}pw`} name="password" type="password" autoComplete="current-password" enterKeyHint="go" placeholder="비밀번호를 입력하세요" />
  <OwnAccount />
  <button className="btn-main" type="submit" disabled={sending}>{sending ? '로그인 중…' : '로그인'}</button>
</>;
const SignupFields = ({ p, sending, autoFocus }) => <>
  <Field label="아이디" id={`${p}id`} name="userid" autoComplete="username" maxLength={50} placeholder="영문·숫자 6자 이상" autoFocus={autoFocus} />
  <Field label="이름" id={`${p}name`} name="name" autoComplete="name" maxLength={50} placeholder="본인 확인용 이름" />
  <Field label="이메일" id={`${p}email`} name="email" type="email" autoComplete="email" maxLength={255} placeholder="이메일 주소 (예: user@example.com)" />
  <Field label="닉네임" id={`${p}nick`} name="nickname" autoComplete="off" maxLength={30} placeholder="게임 내 표시될 닉네임" />
  <Field label="비밀번호" id={`${p}pw`} name="password" type="password" autoComplete="new-password" placeholder="영문·숫자·특수문자 10자 이상" />
  <Field label="비밀번호 확인" id={`${p}pw2`} name="password2" type="password" autoComplete="new-password" placeholder="비밀번호 다시 입력" />
  <OwnAccount />
  <button className="btn-main" type="submit" disabled={sending}>회원가입</button>
</>;

// 게스트가 방 안에서 여는 회원가입·로그인 창의 내용 (Game.jsx). 회원가입이 먼저 보임
export function Join({ onDone }) {
  const [tab, setTab] = useState('signup'), { err, setErr, errRef, sending, onLogin, onSignup } = useSubmit(onDone);
  const hide = (t) => (tab === t ? undefined : 'hidden');
  return <>
    <div className="tabs">
      {[TABS[1], TABS[0]].map(([t, label]) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => { SFX.click(); setTab(t); setErr(null); }}>{label}</button>)}
    </div>
    <form className={hide('signup')} noValidate onSubmit={onSignup}><SignupFields p="ms" sending={sending} autoFocus /></form>
    <form className={hide('login')} onSubmit={onLogin} onKeyDown={enterLogin}><LoginFields p="ml" sending={sending} /></form>
    <p className="err" role="alert" ref={errRef}>{err?.text}</p>
  </>;
}

export default function Auth() {
  const [tab, setTab] = useState('login'), { err, setErr, errRef, sending, onLogin, onSignup } = useSubmit((u) => login(u.nickname, u));
  const hide = (t) => (tab === t ? undefined : 'hidden');   // 탭을 옮겨도 적던 글이 남게 지우지 않고 숨김
  return <div className="auth">
    <div className="brand">
      <div className="lock"><i className="ic ic-lock" /></div>
      <h1 className="serif">ESCAPE</h1>
      <p>팀 방탈출 프로젝트 · 4개의 방, 4개의 세계</p>
    </div>
    <div className="tabs" id="authTabs">
      {TABS.map(([t, label]) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => { SFX.click(); setTab(t); setErr(null); }}>{label}</button>)}
    </div>

    <form id="fLogin" className={hide('login')} onSubmit={onLogin} onKeyDown={enterLogin}><LoginFields p="l" sending={sending} /></form>

    <form id="fSignup" className={hide('signup')} noValidate onSubmit={onSignup}><SignupFields p="s" sending={sending} /></form>

    {tab === 'settings' ? <Settings /> : <div id="authFoot">
      <button className="btn-sub" id="guestBtn" onClick={guest}>게스트로 시작하기</button>
      <p className="err" id="authErr" ref={errRef}>{err?.text}</p>
      <p className="note">※ 비밀번호는 암호화(bcrypt)되어 MySQL DB에 안전하게 저장돼요</p>
      <IntroAgain inCard />
    </div>}
  </div>;
}
