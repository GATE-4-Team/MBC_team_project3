/* 관리자 창: 한눈에 · 회원 · 로그인 기록 · 플레이 기록 (서버 backend/admin.py 가 관리자인지 다시 확인함) */
import { useEffect, useState } from 'react';

const TABS = [['overview', '한눈에'], ['users', '회원'], ['logins', '로그인 기록'], ['plays', '플레이 기록']];
const PLACE = { L_House: '집', L_Town: '동네', L_Tiny: '작아진 세상', L_Cube: '큐브', L_Prison: '감옥', L_School: '이상한 학교' };
const SOURCE = { lobby: '로비', web: '웹에서 바로 하기', pc: 'PC 게임', app: '휴대폰 앱' };
const RESULT = { playing: '하는 중', left: '나감', clear: '탈출', fail: '실패' };
const KIND = { signup: '회원가입', login: '로그인', game: '게임 연결' }, DEVICE = { pc: 'PC', phone: '휴대폰', game: 'PC 게임', app: '휴대폰 앱' };
const STREAM = { off: '꺼져 있음', loading: '준비 중', ready: '비어 있음', busy: '플레이 중', hold: '방금 나감', turn: '다음 사람이 들어오는 중' };
const when = (t) => (t ? new Date(t * 1000).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }) : '—');
const long = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}시간 ${Math.floor(s % 3600 / 60)}분` : s >= 60 ? `${Math.floor(s / 60)}분` : `${s}초`);
const roomName = (n) => `${n}. ${ROOMS[n - 1]?.title ?? ''}`;
const where = (p) => roomName(p.room) + (p.place ? ` · ${PLACE[p.place] ?? p.place}` : '');

// 주소의 자료를 받아 옴. every: 몇 초마다 새로
function useData(url, every) {
  const [got, setGot] = useState({});
  useEffect(() => {
    let on = true;
    const load = async () => {
      let data; try { data = await (await fetch(url, { cache: 'no-store' })).json(); } catch { data = { error: '서버에 연결할 수 없어요.' }; }
      if (on) setGot({ url, ...data });
    };
    load(); const t = every && setInterval(load, every * 1000);
    return () => { on = false; clearInterval(t); };
  }, [url, every]);
  return got;
}

export default function Admin() {
  const [tab, setTab] = useState('overview'), [who, setWho] = useState(null);   // who: 기록을 한 사람 것만 볼 때 { id, nickname }
  const go = (next, person = null) => { SFX.click(); setWho(person); setTab(next); };
  return <div className="admin">
    <div className="rank-tabs">{TABS.map(([k, label]) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => go(k)}>{label}</button>)}</div>
    {who && <p className="who"><b>{who.nickname}</b> 님의 기록만 보고 있어요. <button className="link" onClick={() => go(tab)}>모두 보기</button></p>}
    {tab === 'overview' ? <Overview /> : tab === 'users' ? <Users go={go} /> : <List key={tab + (who?.id ?? '')} kind={tab} user={who?.id ?? 0} />}
  </div>;
}

function Overview() {
  const d = useData('/api/admin/overview', 15);
  if (d.error) return <p className="note" role="alert">{d.error}</p>;
  if (!d.url) return <p className="note">불러오는 중…</p>;
  const { stream } = d;
  return <>
    <div className="stats">{[['전체 회원', d.users_n], ['오늘 가입', d.new_n], ['오늘 로그인', d.logins_n], ['오늘 플레이', d.players_n]].map(([k, v]) => <div key={k}><b>{v}</b>명<span>{k}</span></div>)}</div>
    <h4>지금 하는 사람 {d.playing.length}명</h4>
    {d.playing.length ? <table><tbody>{d.playing.map((p, i) => <tr key={i}><td>{p.nickname}</td><td>{where(p)}</td><td>{SOURCE[p.source]}</td><td className="r">{long(p.seconds)}</td></tr>)}</tbody></table> : <p className="note">지금은 아무도 없어요.</p>}
    <h4>2번 방 웹에서 바로 하기</h4>
    <p className="note">{STREAM[stream.state]}{stream.player && ` · ${stream.player}`} · 기다리는 사람 {stream.waiting.length}명{stream.waiting.length > 0 && ` (${stream.waiting.join(', ')})`}</p>
    <h4>방별 기록</h4>
    <table><thead><tr><th>방</th><th className="r">판</th><th className="r">사람</th><th className="r">탈출</th><th className="r">평균 시간</th><th className="r">최고 점수</th></tr></thead><tbody>
      {ROOMS.map((_, i) => { const r = d.rooms.find((x) => x.room === i + 1); return <tr key={i}><td>{roomName(i + 1)}</td><td className="r">{r?.plays_n ?? 0}</td><td className="r">{r?.people_n ?? 0}</td><td className="r">{r?.clears_n ?? 0}</td><td className="r">{r ? long(Math.round(r.total_sec / r.plays_n)) : '—'}</td><td className="r">{r?.best ?? '—'}</td></tr>; })}
    </tbody></table>
  </>;
}

const Pages = ({ page, setPage, data }) => (page > 0 || data.rows.length === data.size) && <div className="pages">
  <button className="btn-sub" disabled={!page} onClick={() => setPage(page - 1)}>이전</button><span>{page + 1}쪽</span><button className="btn-sub" disabled={data.rows.length < data.size} onClick={() => setPage(page + 1)}>다음</button></div>;

function Users({ go }) {
  const [q, setQ] = useState(''), [page, setPage] = useState(0), d = useData(`/api/admin/users?page=${page}&q=${encodeURIComponent(q)}`);
  return <>
    <form className="find" onSubmit={(e) => { e.preventDefault(); setPage(0); setQ(new FormData(e.currentTarget).get('q')); }}><input name="q" aria-label="닉네임이나 아이디" placeholder="닉네임이나 아이디" maxLength={50} /><button className="btn-sub">찾기</button></form>
    <Table d={d} heads={['닉네임', '아이디', '가입', '마지막 로그인', '로그인', '플레이 시간', '기록']} row={(u) => <tr key={u.id}><td>{u.nickname}{u.role === 'admin' && ' (관리자)'}</td><td>{u.userid}</td><td>{when(u.created_at)}</td><td>{when(u.login_at)}</td><td>{u.logins_n}번</td><td>{long(u.play_sec)}</td>
      <td><button className="link" onClick={() => go('logins', u)}>로그인</button> <button className="link" onClick={() => go('plays', u)}>플레이</button></td></tr>} />
    {d.rows && <Pages page={page} setPage={setPage} data={d} />}
  </>;
}

function List({ kind, user }) {
  const [page, setPage] = useState(0), d = useData(`/api/admin/${kind}?user=${user}&page=${page}`, page ? 0 : 30);
  return <>
    {kind === 'logins'
      ? <Table d={d} heads={['언제', '닉네임', '아이디', '무엇', '기기']} row={(l) => <tr key={l.id}><td>{when(l.created_at)}</td><td>{l.nickname}</td><td>{l.userid}</td><td>{KIND[l.kind]}</td><td>{DEVICE[l.device]}</td></tr>} />
      : <Table d={d} heads={['시작', '마지막', '닉네임', '방', '어디서', '시간', '결과', '점수']} row={(p) => <tr key={p.id}><td>{when(p.started_at)}</td><td>{when(p.last_at)}</td><td>{p.nickname}</td><td>{where(p)}</td><td>{SOURCE[p.source]}</td><td>{long(p.seconds)}</td><td className={`res ${p.result}`}>{RESULT[p.result]}</td><td>{p.score ?? '—'}</td></tr>} />}
    {d.rows && <Pages page={page} setPage={setPage} data={d} />}
  </>;
}

function Table({ d, heads, row }) {
  if (d.error) return <p className="note" role="alert">{d.error}</p>;
  if (!d.rows) return <p className="note">불러오는 중…</p>;
  if (!d.rows.length) return <p className="note">아직 기록이 없어요.</p>;
  return <div className="wide"><table><thead><tr>{heads.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{d.rows.map(row)}</tbody></table></div>;
}
