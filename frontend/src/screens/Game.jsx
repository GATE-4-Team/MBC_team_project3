/* 3. 게임 화면: 머리줄 + 팀원 게임(iframe) */
import { useEffect, useReducer, useState } from 'react';
import { Screen } from '../App.jsx';
import { clock, failRoom, gameFrame, goHome, joinInRoom, saveToAccount, tick } from '../flow.js';
import { closeModal, openModal, useStore } from '../store.js';
import { Join } from './Auth.jsx';

export default function Game() {
  const { run } = useStore(), [, redraw] = useReducer((n) => n + 1, 0);
  const [hudOpen, setHudOpen] = useState(false);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => { tick(); redraw(); watchSound(gameFrame()); }, 250);
    return () => clearInterval(t);
  }, [run]);
  // 게임 안 게스트 안내의 단추 (3번 방): [로비로], [로그인/회원가입]
  useEffect(() => {
    if (!run) return;
    const on = (e) => {
      if (run.done || e.source !== gameFrame()) return;
      if (e.data?.type === 'room-home') goHome();
      if (e.data?.type === 'room-join') openModal('로그인 / 회원가입', <Join onDone={joinInRoom} />);
    };
    addEventListener('message', on); return () => removeEventListener('message', on);
  }, [run]);
  if (!run) return <Screen id="scr-game" />;

  const r = ROOMS[run.i], c = clock(run);
  const isRoom1 = run.i === 0;
  return <Screen id="scr-game" data-room={run.i + 1} className={isRoom1 ? (hudOpen ? 'ghud-open' : 'ghud-closed') : ''} style={{ '--room-bg': r.bg, '--rc': r.color }}>
    {isRoom1 && (
      <button
        type="button"
        className="ghud-toggle-btn"
        onClick={() => setHudOpen((v) => !v)}
      >
        {hudOpen ? '메뉴 ▲' : '메뉴 ▼'}
      </button>
    )}
    <div className="ghud">
      <div className="title" id="gTitle">{r.title}</div>
      {/* 게임이 제 힌트 창을 엶 (1·4번 방). 3번 방은 story.js 가 이 단추의 클릭을 따로 들음 */}
      <button className="gbtn" id="hintBtn" onClick={() => !run.done && gameFrame()?.postMessage({ type: 'room-ask-hint' }, '*')}>힌트 <span id="hintCnt">{run.hints}</span></button>
      <div className={`timer${c.warn ? ' warn' : ''}${c.up ? ' up' : ''}${c.wait ? ' wait' : ''}`} id="timer">{c.text}</div>
      <SaveButton />
      <button className="gbtn" id="giveupBtn" onClick={() => openModal('정말 포기할까요?', <GiveUp />)}>포기</button>
      <button className="gbtn" id="homeBtn" aria-label="로비로 나가기" onClick={goHome}>로비</button>
    </div>
    <div className="stage" id="stage"><iframe key={run.run} className="game" title={r.title} src={`${r.url}${r.url.includes('?') ? '&' : '?'}run=${run.run}`} /></div>
  </Screen>;
}

function SaveButton() {
  const { run, account } = useStore(), [label, setLabel] = useState(null);
  const save = async () => {
    if (run.done || busy) return;
    if (!account) return openModal('중간 저장', <p style={{ color: 'var(--mute)' }}>중간 저장은 회원 계정으로 로그인했을 때만 할 수 있어요.<br />저장해 두면 같은 계정으로 어디서든 이어 할 수 있어요.</p>);
    SFX.click(); setLabel('저장 중…');
    setLabel(await saveToAccount() ? '저장했어요' : '저장 실패');
    setTimeout(() => setLabel(null), 1600);
  };
  return <button className="gbtn" id="saveBtn" title="회원 계정에 지금까지 한 것을 저장" disabled={!!label} onClick={save}>{label || '중간 저장'}</button>;
}

const GiveUp = () => <>
  <p style={{ color: 'var(--mute)' }}>포기하면… 이 방에 영원히 갇히게 됩니다.</p>
  <div className="ractions">
    <button className="btn-main" onClick={closeModal}>계속 도전</button>
    <button className="btn-sub" onClick={() => { closeModal(); failRoom('giveup'); }}>포기하기</button>
  </div>
</>;

