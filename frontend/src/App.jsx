import { useEffect, useState } from 'react';
import { closeModal, useStore } from './store.js';
import Auth from './screens/Auth.jsx';
import Bot from './screens/Bot.jsx';
import Chat from './screens/Chat.jsx';
import Game from './screens/Game.jsx';
import { GameLink } from './screens/GameLink.jsx';
import Intro from './screens/Intro.jsx';
import Result from './screens/Result.jsx';
import Select from './screens/Select.jsx';

// 요소의 순서와 id 는 css/*.css, rooms/*/enter.css 가 기대는 것 (예: #scr-game.active ~ #chat)
export default function App() {
  const { ready, user, screen } = useStore();
  return <>
    <Screen id="scr-auth">{ready && <Auth />}</Screen>
    <Screen id="scr-select">{user && <Select />}</Screen>
    <Game />
    <Screen id="scr-result"><Result /></Screen>
    {/* 연출 오버레이: 안쪽은 lobby/js/effects, lobby/js/film 이 직접 그림 (React 는 건드리지 않음) */}
    <div id="fx"><div id="fxLayer" /><canvas id="fxc" /></div>
    <Intro />
    <Modal />
    <GameLink />
    <TurnHint id="rotateHint" way="가로" why="방 안 게임은 가로 화면에 맞춰져 있어요" />
    <TurnHint id="uprightHint" way="세로" why="로비는 세로 화면에 맞춰져 있어요" />
    {user && screen !== 'scr-auth' && <Chat key={user} />}
    {user && screen !== 'scr-auth' && <Bot key={`bot-${user}`} />}
  </>;
}

// 화면 한 장: 늘 자리에 있고, 보일 때 active → visible 클래스가 차례로 붙어 떠오르며 나타남 (base.css)
export function Screen({ id, className = '', children, ...rest }) {
  const active = useStore().screen === id, [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!active) return;
    let on = true; raf2().then(() => on && setVisible(true));
    return () => { on = false; setVisible(false); };
  }, [active]);
  return <section id={id} className={`screen${active ? ' active' : ''}${active && visible ? ' visible' : ''}${className && ` ${className}`}`} {...rest}>{children}</section>;
}

function Modal() {
  const { modal } = useStore();
  useEffect(() => {
    const on = (e) => { if (e.key === 'Escape') closeModal(); };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, []);
  if (!modal) return null;
  return <div id="modal" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
    <div className="rbox"><button className="x" onClick={closeModal}>✕</button><h3>{modal.title}</h3>{modal.body}</div>
  </div>;
}

// 휴대폰 방향 안내: 게임은 가로, 로비는 세로로만. 반대로 들고 있으면 돌려 달라는 안내로 덮음 (언제 보일지는 css/responsive.css)
function TurnHint({ id, way, why }) {
  return <div id={id} role="alert"><div>
    <svg className="ico" viewBox="0 0 96 96" aria-hidden="true">
      <g className="phone"><rect x="34" y="14" width="28" height="50" rx="5" /><path d="M44 20h8M45 57h6" /></g>
      <path className="arrow" d="M24 74a30 30 0 0 0 46 4" /><path className="arrow" d="M63 74l7 4-1 8" />
    </svg>
    <p>화면을 <b>{way}</b>로 돌려 주세요</p><small>{why}</small>
  </div></div>;
}
