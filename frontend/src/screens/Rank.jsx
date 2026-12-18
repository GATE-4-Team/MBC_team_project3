/* 개인 기록 / 주간·월간 랭킹 (결과 화면, 방 선택의 창) */
import { useState } from 'react';
import { board, myRecords, myTotal, scored } from '../records.js';
import { useStore } from '../store.js';

const TABS = [['me', '개인 기록'], ['week', '주간 랭킹'], ['month', '월간 랭킹']];

export default function Rank() {
  const { user } = useStore(), [kind, setKind] = useState('week');
  return <>
    <div className="rank-tabs">{TABS.map(([k, label]) =>
      <button key={k} className={k === kind ? 'on' : ''} onClick={() => { SFX.click(); setKind(k); }}>{label}</button>)}</div>
    {kind === 'me' ? <Mine user={user} /> : <Board key={kind} user={user} kind={kind} />}
  </>;
}

function Mine({ user }) {
  const recs = myRecords(user);
  return <>
    <table><thead><tr><th>방</th><th className="r">최고 기록</th><th className="r">최고 점수</th><th className="r">클리어</th></tr></thead><tbody>
      {ROOMS.map((r, i) => {
        const rs = recs.filter((x) => x.room === i), ss = scored(rs);
        return <tr key={i} style={{ animationDelay: `${i * 0.06}s` }}><td>{i + 1}. {r.title}</td>
          <td className="r">{rs.length ? fmt(Math.min(...rs.map((x) => x.time))) : '—'}</td>
          <td className="r">{ss.length ? Math.max(...ss.map((x) => x.score)) : '—'}</td><td className="r">{rs.length}회</td></tr>;
      })}
    </tbody></table>
    <p className="note" style={{ marginTop: 14 }}>주간 합계 {myTotal(user, 7).toLocaleString()}점 · 월간 합계 {myTotal(user, 30).toLocaleString()}점 (방별 최고 점수 합)</p>
  </>;
}

function Board({ user, kind }) {
  const rows = board(user, kind), shown = rows.filter((r, i) => i < 10 || r.me);   // 10위 안 + 그 밖이면 내 줄
  return <table><thead><tr><th>순위</th><th>닉네임</th><th className="r">점수</th></tr></thead><tbody>
    {shown.map((r, i) => <tr key={r.rank} className={r.me ? 'me' : ''} style={{ animationDelay: `${i * 0.04}s` }}>
      <td><span className={`medal${r.rank <= 3 ? ` m${r.rank}` : ''}`}>{r.rank}</span></td><td>{r.n}{r.me ? ' (나)' : ''}</td><td className="r">{r.s.toLocaleString()}</td></tr>)}
  </tbody></table>;
}
