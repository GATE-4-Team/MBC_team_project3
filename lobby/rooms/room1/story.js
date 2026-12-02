/* 1번 방 스토리 영상 — 입장(왜 갇혔는지 모른 채) / 클리어(진실) / 실패(영원히)
   장면 문법은 js/film/engine.js 맨 위 설명 참고 */

/* ---------- 이 방 전용 세트 ---------- */
const beachDay = () => [sky(SKY.day), sun(380, -300, -1600),
  ground('linear-gradient(180deg,#0b5f96 0%,#1c9fd8 60%,#5cc8ee 76%,#e6f7fc 79%,#f2d9a0 81%,#e8c27a 100%)')];
const beachSunset = () => [sky(SKY.sunset), sun(-200, 40, -1700, '#fff1c9', '#ff8a4c'),
  ground('linear-gradient(180deg,#3b2a5a 0%,#8a3a66 50%,#f39b78 77%,#ffd0a8 79%,#d9a066 81%,#7a4f33 100%)')];
const cabin = (door = doorH(780), extra = '') => room3d({ wall: WOOD, floor: PLANK, ceil: WOODC,
  backHTML: winH(180, 230, 380, 250, 'linear-gradient(180deg,#7cc8f0,#2a8cc4 55%,#e8c27a 56%)') + door + extra });
const cabinProps = () => [D(-380, FL - 70, -1300, 420, 140, 'background:linear-gradient(#5a3a20,#3d2714);border-radius:6px'),
  E('🐚', -380, FL - 190, -1300, 90), E('🕯️', 430, st(110), -1700, 110)];

/* ---------- 대본 ---------- */
defineRoom(1, { story: {
  intro: [
    { dur: 6500, amb: 'waves', fx: 'sparkle', layers: [beachDay(), E('🌴', -700, onG(340), -700, 340), E('⛱️', 520, onG(220), -500, 220), E('🏐', 210, onG(60), -260, 60)],
      cam: [{ x: -140 }, { x: 140, z: 140 }], subs: [['', '(드디어 여름휴가다.)'], ['', '(파도 소리, 뜨거운 모래… 아무 생각도 하기 싫다.)']] },
    { dur: 6500, in: 'cut', fx: 'sparkle', layers: [beachDay(), E('🌴', -700, onG(340), -700, 340), E('🧒', 40, onG(230), -260, 230), E('🐚', 150, onG(230) + 30, -200, 60, { cls: 'bob' })],
      cam: [{ z: 0 }, { z: 300, y: -10 }], subs: [['낯선 아이', '이거, 귀에 대 보세요.'], ['낯선 아이', '바다 소리가 들려요. …진짜예요.'], ['', '(…조개?)']] },
    { dur: 6500, in: 'cut', out: 'cut', bg: '#06121c', layers: [sky('radial-gradient(circle,#2a6f96,#06121c 70%)'), E('🐚', 0, 0, -200, 420, { cls: 'breathe' })],
      cam: [{ z: 0 }, { z: 430 }], cues: [[400, C.sfx('whisper')], [3200, C.sfx('whisper')], [2500, C.tint('rgba(0,8,25,.6)', 3000)], [5000, C.shake()]],
      subs: [['???', '…기억해 줘…'], ['???', '…우리를… 잊지 마…'], ['', '(뭐지…? 머리가…)']] },
    { dur: 3600, in: 'cut', out: 'white', layers: [beachDay(), E('🌴', -700, onG(340), -700, 340),
      D(0, 950, -350, 7000, 1700, 'background:linear-gradient(180deg,#a5e4ff 0,#1679b8 6%,#0a3f6b 55%,#041d33);border-radius:45% 45% 0 0/140px 140px 0 0', { id: 'wave' })],
      cam: [{ z: 0 }, { z: -120, rx: 7 }], cues: [[200, C.sfx('wave')], [300, C.anim('wave', [{ transform: 'none' }, { transform: 'translateY(-1650px)' }], { duration: 2700, easing: 'cubic-bezier(.5,0,.7,1)' })], [2000, C.shake()], [2300, C.sfx('boom')]],
      subs: [['', '(어…? 파도가 왜 이렇게—)']] },
    { dur: 2600, in: 'fade', out: 'cut', layers: [], cues: [[300, C.sfx('heart')], [1500, C.sfx('heart')]], subs: [['', '……']] },
    { dur: 9000, in: 'blink', out: 'hold', amb: 'room', layers: [cabin(), cabinProps()], cam: [{ z: -60, rx: 12, rz: -5 }, { z: 160 }], ease: 'ease-out',
      subs: [['', '(…여기가 어디지?)'], ['', '(낡은 오두막. 창밖으로 아까 그 바다가 보인다.)'], ['', '(문이… 밖에서 잠겨 있다.)'], ['', '(그 아이는… 누구였지?)']] },
  ],
  clear: [
    { dur: 5000, amb: 'room', layers: [cabin(doorH(780, { icon: '🔓' })), cabinProps()], cam: [{ z: 0 }, { z: 260 }], cues: [[600, C.sfx('unlock')]],
      subs: [['', '(찰칵— 마지막 자물쇠가 풀렸다.)'], ['', '(그때, 서랍 틈에서 낡은 일지가 떨어졌다.)']] },
    { dur: 6000, bg: '#1d140c', layers: [D(0, 0, -250, 620, 360, '', { cls: 'paper', html: '<b>해변 관리인 일지</b><br><small>1998년 8월 15일</small><br><br>“아이를 찾으러 바다로 나간다.<br>누군가 이 일지를 읽는다면… 우리를 기억해 줘.”' })],
      cam: [{ z: 0, rz: -2 }, { z: 180, rz: 1 }], subs: [['', '(1998년… 26년 전이다.)']] },
    { dur: 7000, amb: 'waves', layers: [beachSunset(), E('👨', -70, onG(230), -650, 230, { cls: 'silh' }), E('🧒', 70, onG(160), -650, 160, { cls: 'silh' })],
      cam: [{ x: -60 }, { x: 60, z: 120 }],
      subs: [['', '(그 아이는 26년 전, 이 바다에서 사라진 관리인의 아들이었다.)'], ['', '(조개 속 목소리는, 아무도 기억하지 않는 그들을\n기억해 줄 누군가를 부르고 있었던 거다.)']] },
    { dur: 5200, out: 'white', amb: 'room', layers: [cabin(lightH(780) + doorH(780, { icon: '🔓', id: 'dr' })), cabinProps()],
      cam: [{ z: 0 }, { z: 2150 }], ease: 'ease-in', cues: [[700, C.sfx('creak')], [700, C.anim('dr', [{ transform: 'perspective(900px) rotateY(0)' }, { transform: 'perspective(900px) rotateY(-105deg)' }], { duration: 1800 })]],
      subs: [['낯선 아이', '고마워요. 이제… 아빠랑 집에 갈 수 있어요.']] },
    { dur: 5500, fx: 'sparkle', amb: 'waves', layers: [beachSunset(), E('👋', 60, onG(150) - 80, -500, 90, { id: 'kid2' }), E('🧒', 60, onG(170), -500, 170, { id: 'kid', cls: 'ghost' })],
      cam: [{ z: 0 }, { z: 160 }], cues: [[2200, fadeOut('kid', 2600)], [2200, fadeOut('kid2', 2600)]], subs: [['', '(…나는 이 여름을, 그리고 그 아이를 잊지 않을 것이다.)']] },
  ],
  fail: [
    { dur: 6000, amb: 'under', layers: [cabin(), cabinProps(), D(0, 1300, -900, 6000, 1800, 'background:linear-gradient(180deg,rgba(56,189,248,.75),rgba(8,47,73,.95) 30%)', { id: 'water' })],
      cam: [{ z: 0 }, { z: 200, rx: 4 }], cues: [[300, C.anim('water', [{ transform: 'none' }, { transform: 'translateY(-1300px)' }], { duration: 6500, easing: 'linear' })], [300, C.sfx('wave')]],
      subs: [['', '(물이… 차오른다.)'], ['', '(문은 끝내 열리지 않았다.)']] },
    { dur: 6500, fx: 'bubbles', layers: [sky('linear-gradient(180deg,#0e5b85,#021626)'), E('🐚', 0, -150, -500, 160, { id: 'sh' })],
      cam: [{ z: 0 }, { z: 150 }], cues: [[300, C.anim('sh', [{ transform: 'none' }, { transform: 'translateY(420px) rotate(80deg)' }], { duration: 6500 })], [1500, C.sfx('whisper')]],
      subs: [['???', '…기억해 줘…'], ['', '(이제 그 목소리 중 하나는… 나다.)']] },
  ],
} });
