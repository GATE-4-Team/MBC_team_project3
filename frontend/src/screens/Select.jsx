/* 2. 방 선택 */
import { useEffect, useRef, useState } from 'react';
import { enterRoom, logout, reloadLobby, savedRun, touch } from '../flow.js';
import { gpuName } from '../gpu.js';
import { myRecords, scored, seenEndings } from '../records.js';
import { closeModal, get, openModal, useStore } from '../store.js';
import { down, dragged, move, run, up } from '../swipe.js';
import Admin from './Admin.jsx';
import { Me } from './Profile.jsx';
import Rank from './Rank.jsx';
import Settings from './Settings.jsx';

const level = (r) => '★'.repeat(r.level) + '☆'.repeat(5 - r.level);
const hum = (i) => tone(420 + i * 90, 0.06, { vol: 0.06 });

// 카드로 입장: 권장 사양(config 의 spec)이 있는 방은 안내를 먼저 보고 [확인]해야 들어감
function enter(i) {
  const r = ROOMS[i];
  if (!r.spec) return enterRoom(i);
  if (busy) return;
  SFX.click(); openModal(`${r.title} 안내`, <Spec r={r} i={i} />);
}

// 카드 입장: 밀기·클릭·키보드 모두 손잡이가 끝까지 간 뒤 enter
let sliding = false;
async function slide(i) {
  if (busy || sliding || get().modal) return;
  sliding = true;
  const reset = await run(document.querySelector(`.card[data-i="${i}"] .swipe`));
  if (get().screen === 'scr-select' && !get().modal) enter(i);   // 움직이는 사이 로그아웃했거나 다른 창을 열었으면 들어가지 않음
  setTimeout(() => { reset(); sliding = false; }, 600);
}

// 숫자 키: 처음 누르면 그 카드를 고르기만(포커스 → 카드가 들리고 빛남), 같은 숫자를 한 번 더 누르면 입장
function onKey(e) {
  if (e.target.tagName === 'INPUT' || get().screen !== 'scr-select' || busy || get().modal || !/^[1-4]$/.test(e.key)) return;
  const i = e.key - 1, card = document.querySelector(`.card[data-i="${i}"]`);
  if (document.activeElement === card) return slide(i);
  card.focus(); card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); hum(i);
}

export default function Select() {
  const lastHover = useRef(null), { account } = useStore();
  useEffect(() => { addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey); }, []);
  const hover = (i) => { if (lastHover.current !== i) { lastHover.current = i; hum(i); } };
  return <>
    <div className="topbar">
      <button className="logo serif" aria-label="ESCAPE 로비 새로고침" onClick={reloadLobby}><i className="ic ic-lock" /> ESCAPE</button>
      <button className="chip chip-btn" id="rankBtn" onClick={() => { SFX.click(); openModal(<><i className="ic ic-trophy" /> 랭킹</>, <Rank />); }}><i className="ic ic-trophy" /> 랭킹</button>
      <button className="chip chip-btn" id="setBtn" onClick={() => { SFX.click(); openModal(<><i className="ic ic-gear" /> 설정</>, <Settings />); }}><i className="ic ic-gear" /> 설정</button>
      {account?.role === 'admin' && <button className="chip chip-btn" id="adminBtn" onClick={() => { SFX.click(); openModal('관리자', <Admin />); }}><i className="ic ic-lock" /> 관리자</button>}
      <Me />
      <button className="chip chip-btn" id="logoutBtn" onClick={logout}><i className="ic ic-door" /> 로그아웃</button>
    </div>
    <div className="sel-head">
      <h2 className="serif">탈출할 방을 선택하세요</h2>
      <p>버튼을 오른쪽으로 밀거나 카드를 클릭해 입장 · 키보드 <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> 로 고른 뒤 같은 숫자를 한 번 더 누르면 입장</p>
    </div>
    <div className="cards" id="cards">{ROOMS.map((r, i) => <Card key={i} r={r} i={i} onHover={hover} />)}</div>
  </>;
}

// 카드 기울기: 마우스 자리를 따라 위·왼쪽·오른쪽으로만 살짝 기울고(아래는 입장 버튼이 눕지 않게 뺌) 그 자리에 빛이 비침 (마우스일 때만, 움직임 줄이기 설정이면 끔)
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function tilt(e) {
  if (e.pointerType !== 'mouse' || calm.matches || e.buttons) return;   // 누르고 미는 동안엔 기울이지 않음
  const c = e.currentTarget, b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
  c.style.setProperty('--rx', `${(Math.max(0, 0.5 - y) * 6).toFixed(2)}deg`); c.style.setProperty('--ry', `${((x - 0.5) * 6).toFixed(2)}deg`);
  c.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); c.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
}
function untilt(e) { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); }

// 카드가 <button> 이라 [?] 는 안에 못 넣고 옆에 겹쳐 둠 (.cardbox)
function Card({ r, i, onHover }) {
  const { user } = useStore(), recs = myRecords(user).filter((x) => x.room === i);
  const best = recs.length && Math.min(...recs.map((x) => x.time)), top = Math.max(0, ...scored(recs).map((x) => x.score));
  const label = <>{savedRun(i) ? '하던 곳에서 이어 하기' : `${i + 1}번 방 입장`}<i className="ar" /></>, drop = (e) => { if (up(e)) slide(i); };
  return <div className="cardbox" style={{ '--c': r.color, '--glow': `${r.color}55` }} onPointerMove={tilt} onPointerLeave={untilt}>
    <button className="card" data-i={i} style={{ '--art': r.art }} onClick={() => { if (!dragged()) slide(i); }} onMouseEnter={() => onHover(i)}>
      <div className="art">
        <span className="deco" style={{ top: '22%', left: '12%' }}>{r.deco[0]}</span><span className="deco" style={{ bottom: '14%', right: '12%' }}>{r.deco[1]}</span>
        <span className="deco" style={{ bottom: '18%', left: '18%' }}>{r.deco[2]}</span>{r.icon}
        <div className="num">{i + 1}</div>
      </div>
      <div className="info">
        <h3>{r.title}</h3>
        <div className="owner">by {r.owner}</div>
        <div className="tease">“{r.tease}”</div>
        <div className="tags"><span className="tag">{CONCEPT[r.concept]} 컨셉</span><span className="tag">{r.type} 방</span><span className="tag">난이도 {level(r)}</span></div>
        <div className="best">{recs.length ? <>내 최고 기록 <b>{fmt(best)}</b>{top > 0 && ` · ${top}점`}</> : '아직 탈출 기록 없음'}</div>
        <div className="swipe" onPointerDown={down} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
          <span className="lb">{label}</span><span className="lb on" aria-hidden="true">{label}</span>
          <svg className="ring" aria-hidden="true"><rect pathLength="100" /><rect pathLength="100" /><rect pathLength="100" /></svg>
          <span className="knob"><i className="ic ic-lock" /></span>
        </div>
      </div>
    </button>
    <button className="help" type="button" aria-label={`${r.title} 게임 안내`} onClick={() => { SFX.click(); openModal(`${r.title} 안내`, <Info r={r} i={i} />); }}>?</button>
  </div>;
}

// 입장 전 권장 사양 안내
function Spec({ r, i }) {
  const [gpu] = useState(gpuName);
  return <div className="rinfo" style={{ '--c': r.color }}>
    <p className="story">{r.spec}</p>
    {r.specMobile && touch() && <p className="story" style={{ color: 'var(--c)', whiteSpace: 'pre-line' }}>{r.specMobile}</p>}
    <ul className="ends"><li><b>현재 그래픽카드</b>{gpu || '확인할 수 없음'}</li></ul>
    <p className="meta">브라우저 기준이라, 그래픽카드가 2개인 노트북은 다르게 보일 수 있습니다.</p>
    <div className="ractions">
      <button className="btn-main" autoFocus onClick={() => enterRoom(i)}>확인</button>
      <button className="btn-sub" onClick={() => { SFX.click(); closeModal(); }}>돌아가기</button>
    </div>
  </div>;
}

// 방 안내 창: 줄거리 · 게임 방식 · 결말 (문구는 각 방 config.js 의 info)
// 본 결말만 공개. 안 본 결말은 글 대신 흐린 빈 줄 위에 ??? (DOM 에도 내용을 넣지 않음). 세 번째 값 = 결말 id (여러 개면 배열)
function Info({ r, i }) {
  const { story, how, endings } = r.info, time = r.time || TIME_LIMIT, seen = seenEndings(useStore().user, i);
  const got = (e) => [e[2]].flat().some((id) => seen.includes(id));
  return <div className="rinfo" style={{ '--c': r.color }}>
    <p className="story">{story}</p>
    <h4>게임 방식</h4><ul>{how.map((t) => <li key={t}>{t}</li>)}</ul>
    <h4>결말 {endings.length}가지 <small>· {endings.filter(got).length}개 봄</small></h4>
    <ul className="ends">{endings.map((e, k) => (got(e)
      ? <li key={k}><b>{e[0]}</b>{e[1]}</li>
      : <li key={k} className="unseen" aria-label="아직 보지 못한 결말"><i /><i /><em>???</em></li>))}</ul>
    <p className="meta">제한 시간 {r.gameClock && !r.time ? '없음' : `${Math.floor(time / 60)}분${time % 60 ? ` ${time % 60}초` : ''}`} · 난이도 {level(r)}</p>
  </div>;
}
