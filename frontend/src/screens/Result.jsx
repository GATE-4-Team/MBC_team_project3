/* 4. 결과 화면 */
import { useEffect, useRef, useState } from 'react';
import { enterRoom, toLobby } from '../flow.js';
import { board, starsAt, starsOf } from '../records.js';
import { useStore } from '../store.js';
import Rank from './Rank.jsx';

export default function Result() {
  const { result, screen } = useStore();
  if (!result) return null;
  return <>
    {screen === 'scr-result' && !ROOMS[result.room].noEscaped && <Confetti />}{/* noEscaped 방(3번)은 축하 색종이도 없이 결과 창만 */}
    <div className="result" key={result.id}>{/* 판마다 새로 그림 → 앞 판에서 방이 붙인 버튼(room-extra)도 함께 사라짐 */}
      <Hero res={result} />
      <div className="rbox" id="rankPanel"><Rank /></div>
    </div>
  </>;
}

function Hero({ res }) {
  const { user } = useStore(), r = ROOMS[res.room], paid = res.hints - res.free;   // 무료 힌트(1번 방 5회)는 감점도 없고 '노힌트'도 안 깸
  const stars = res.parts ? starsAt(r, res.score) : starsOf(r, res.time, paid, TIME_LIMIT), [lit, setLit] = useState(0), [rank, setRank] = useState('-');
  useEffect(() => {
    const ts = Array.from({ length: stars }, (_, i) => setTimeout(() => { setLit(i + 1); SFX.found(); }, 500 + i * 350));
    ts.push(setTimeout(() => setRank(`#${board(user, 'week').find((x) => x.me).rank}`), 1400));
    r.afterResult?.(res);   // 방마다 결과 화면에 버튼을 더 붙일 수 있음 (3번 방: [이어지는 이야기])
    return () => ts.forEach(clearTimeout);
  }, []);
  return <div className="rbox hero">
    <span className="badge" id="rBadge">{paid ? `탈출 성공 · 힌트 ${paid}회` : '탈출 성공 · 노힌트!'}{res.free ? ` (무료 힌트 ${res.free}회)` : ''}</span>
    <h2 className="serif">ESCAPED!</h2>
    <div className="room" id="rRoom">{res.room + 1}번 방 · {r.title} ({r.owner})</div>
    <div className="stars" id="rStars" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className={`ic ic-star${i < lit ? ' on' : ''}`} />)}</div>
    <div className="kpis">
      <div className="kpi"><CountUp to={res.time} ms={1000} show={fmt} /><span>클리어 시간</span></div>
      <div className="kpi"><CountUp to={res.score} ms={1400} show={(v) => Math.round(v).toLocaleString()} /><span>획득 점수</span></div>
      <div className="kpi"><b id="kRank">{rank}</b><span>주간 순위</span></div>
    </div>
    {res.parts && <dl className="parts" id="rParts">{res.parts.map(([name, n]) => <div key={name}><dt>{name}</dt><dd>{n > 0 ? `+${n}` : n || 0}</dd></div>)}</dl>}
    {res.newBest && <div className="newrec" id="rNew">개인 최고 기록 갱신!</div>}
    <div className="ractions">
      <button className="btn-sub" id="retryBtn" onClick={() => enterRoom(res.room)}>다시 도전</button>
      <button className="btn-main" id="backBtn" onClick={() => { SFX.click(); toLobby(); }}>다른 방 선택</button>
    </div>
  </div>;
}

function CountUp({ to, ms, show }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t0 = performance.now(); let id;
    (function step(t) { const p = Math.min(1, Math.max(0, t - t0) / ms); setV(to * (1 - (1 - p) ** 3)); if (p < 1) id = requestAnimationFrame(step); })(t0);
    return () => cancelAnimationFrame(id);
  }, []);
  return <b>{show(v)}</b>;
}

function Confetti() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cs = ['#fde68a', '#fbbf24', '#f472b6', '#60a5fa', '#4ade80', '#fff'];
    const ps = Array.from({ length: 160 }, (_, i) => ({ x: Math.random() * c.width, y: -Math.random() * c.height, vy: 2 + Math.random() * 3, vx: Math.random() * 2 - 1, r: 4 + Math.random() * 5, a: Math.random() * 6, va: Math.random() * 0.2, c: cs[i % 6] }));
    const t0 = performance.now(); let id;
    (function loop(t) {
      g.clearRect(0, 0, c.width, c.height);
      const fade = Math.max(0, 1 - (t - t0 - 4000) / 1500); g.globalAlpha = Math.min(1, fade);
      for (const p of ps) {
        p.y += p.vy; p.x += p.vx + Math.sin(p.a) * 0.5; p.a += p.va; if (p.y > c.height + 10) p.y = -10;
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore();
      }
      if (fade > 0) id = requestAnimationFrame(loop);
    })(t0);
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas id="confetti" ref={ref} />;
}
