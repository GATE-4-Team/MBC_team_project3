/* 0. 로그인 화면 앞 인트로 영상 (lobby/video/escape-intro.mp4, 세로 화면은 escape-intro-9x16.mp4, 스타일은 lobby/css/intro.css)
   들어가기 → 영상 → 영상 속 로고가 로그인 카드의 로고 자리로 옮겨 가며 카드가 나타남. 탭마다 한 번만, 로그인 화면의 [인트로 다시 보기]로 또 볼 수 있음 */
import { useEffect, useRef, useState } from 'react';
import { set, useStore } from '../store.js';

const HAND = 19.9, ZOOM = 2.6;   // 영상에서 로고가 다 나온 때(초), 영상(가로·세로 모두) 속 로고가 카드 로고보다 큰 배수
const SEEN = 'esc_intro';
export function wantIntro() {
  let seen = false; try { seen = !!sessionStorage.getItem(SEEN); } catch {}
  return !seen && settings.anim !== 'short' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}
// 로그인 카드의 모습: intro 숨김 → intro-hand 로고만 → intro-seen 카드가 나타남. 없으면 평소 로그인 화면
const look = (name) => { document.body.classList.remove('intro', 'intro-hand', 'intro-seen'); if (name) document.body.classList.add(name); };

// 컴퓨터는 화면 오른쪽 아래, 휴대폰은 로그인 카드 맨 아래(Auth.jsx, in-card): 떠 있으면 키보드가 올라왔을 때 [로그인] 위에 겹쳐 대신 눌림
export const IntroAgain = ({ inCard }) => <button type="button" className={`intro-again${inCard ? ' in-card' : ''}`} onClick={() => set({ intro: 'again' })}>인트로 다시 보기</button>;

export default function Intro() {
  const { intro, screen } = useStore();
  useEffect(() => { if (screen !== 'scr-auth') look(); }, [screen]);
  return intro ? <Film again={intro === 'again'} />
    : screen === 'scr-auth' && <IntroAgain />;
}

function Film({ again }) {   // again: 로그인 화면의 [인트로 다시 보기] → 이미 눌렀으니 [들어가기] 없이 바로 틂
  const [phase, setPhase] = useState(again ? 'play' : 'gate'), video = useRef(null), [tall] = useState(() => innerHeight > innerWidth);   // gate → play → hand
  const close = () => { look(); set({ intro: false }); };
  const start = () => {
    const v = video.current;
    v.volume = settings.sound ? settings.sfx : 0; setPhase('play');
    v.play().catch(close);   // 영상을 못 틀면 바로 로그인 창으로
  };
  const hand = () => {
    if (phase !== 'play') return;
    setPhase('hand'); look('intro-hand');
    // 영상은 화면을 꽉 채우고(cover) 로고는 영상 한가운데 → 그 자리에서 카드 로고 자리로 옮겨 감
    const v = video.current, brand = document.querySelector('.brand'), b = brand.getBoundingClientRect(), s = Math.max(innerWidth / v.videoWidth, innerHeight / v.videoHeight) * ZOOM;
    brand.animate([{ transform: `translate(${innerWidth / 2 - b.left - b.width / 2}px, ${innerHeight / 2 - b.top - b.height / 2}px) scale(${s})` }, { transform: 'none' }],
      { duration: 1300, delay: 250, fill: 'backwards', easing: 'cubic-bezier(.7, 0, .2, 1)' });
  };

  useEffect(() => {
    look('intro'); try { sessionStorage.setItem(SEEN, '1'); } catch {}
    if (again) start();
    const key = (e) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    if (phase !== 'hand') return;
    const v = video.current, card = setTimeout(() => look('intro-seen'), 1150), end = setTimeout(() => set({ intro: false }), 2200);
    const fade = setInterval(() => { v.volume = Math.max(0, v.volume - .02); }, 50);
    return () => { clearTimeout(card); clearTimeout(end); clearInterval(fade); };
  }, [phase]);

  return <div id="intro" className={phase}>
    <video ref={video} src={tall ? '/video/escape-intro-9x16.mp4' : '/video/escape-intro.mp4'} preload="auto" playsInline onError={close} onEnded={hand}
      onTimeUpdate={(e) => { if (e.currentTarget.currentTime >= HAND) hand(); }} />
    {phase === 'gate' && <button className="intro-in serif" onClick={start} autoFocus>들어가기<small>소리를 켜고 들어오세요</small></button>}
    {phase !== 'hand' && <button className="intro-skip" onClick={close}>건너뛰기</button>}
  </div>;
}
