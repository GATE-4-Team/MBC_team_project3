/* 3번 방 스토리 영상 — 입장(왜 갇혔는지 모른 채) / 클리어(진실) / 실패(영원히)
   장면 문법은 js/film/engine.js 맨 위 설명 참고 */

/* ---------- 이 방 전용 세트 ---------- */
const MARBLE = 'linear-gradient(135deg,#ebe5d9,#d1c7b5 60%,#e3dccd)';
const CHECK = 'repeating-conic-gradient(#d9d2c3 0 25%,#7f776a 0 50%) 0 0/260px 260px';
const museum = (o = {}) => room3d({ wall: MARBLE, floor: CHECK, ceil: '#cfc6b6',
  backHTML: frameH(650, 140, 500, 580, o.painting ?? big('🧑‍🎨', 280), { id: 'pf', cls: o.glow ? 'glowbox' : '' }),
  leftHTML: frameH(380, 260, 360, 300, big('🌻')) + doorH(1300, { cls: 'stone', icon: o.locked ? '🔒' : '' }) + frameH(1900, 260, 360, 300, big('🌊')),
  rightHTML: frameH(380, 260, 360, 300, big('⛵')) + doorH(1100, { cls: 'stone', icon: o.locked ? '🔒' : '' }) + frameH(1700, 260, 360, 300, big('🌹')) });

/* ---------- 대본 ---------- */
defineRoom(3, { story: {
  intro: [
    { dur: 6000, amb: 'city', layers: [sky(SKY.day), sun(-500, -280, -1700), ground('linear-gradient(180deg,#a99a7c,#8c7b5e)'), E('🗼', 260, onG(560), -1500, 560), E('🏛️', -520, onG(300), -1100, 300), E('🚶', -120, onG(140), -500, 140), E('🥐', 330, onG(70), -260, 70)],
      cam: [{ x: -100, y: 30 }, { x: 80, z: 140 }], subs: [['', '(꿈에 그리던 파리.)'], ['', '(여행 마지막 일정은, 백 년 된 박물관이다.)']] },
    { dur: 7500, amb: 'room', layers: [museum(), E('🧑‍💼', -420, st(220), -1400, 220)], cam: [{ z: 0 }, { z: 950 }],
      subs: [['가이드', '폐관 10분 전입니다~ 천천히 나가 주세요.'], ['가이드', '어머? 이 그림 속 화가… 손님이랑 똑 닮았네요?'], ['', '(…정말이다. 소름 돋을 만큼.)']] },
    { dur: 5000, in: 'cut', out: 'cut', bg: '#120d08', layers: [D(0, 0, -300, 560, 680, '', { cls: 'frame3', html: big('🧑‍🎨', 330) })],
      cam: [{ z: 0 }, { z: 380 }], cues: [[1800, C.cls('flicker')], [1800, C.sfx('whisper')], [3600, C.sfx('boom')]], subs: [['그림 속 화가', '…드디어 왔군.']] },
    { dur: 2500, in: 'cut', out: 'cut', layers: [], cues: [[600, C.sfx('heart')]], subs: [['', '(정전…?)']] },
    { dur: 9000, in: 'blink', out: 'hold', amb: 'room', tint: 'rgba(10,20,70,.55)', layers: [museum({ painting: '', locked: true })], cam: [{ z: 0, rx: 10, rz: -4 }, { z: 500 }], ease: 'ease-out',
      subs: [['', '(…바닥에 쓰러져 있었다. 가이드도, 관람객도 없다.)'], ['', '(출구는 모두 잠겨 있다.)'], ['', '(그리고… 그림 속 화가가 사라졌다.)']] },
  ],
  clear: [
    { dur: 5000, amb: 'room', tint: 'rgba(10,20,70,.45)', layers: [museum({ painting: '', glow: true })], cam: [{ z: 300 }, { z: 1300 }],
      subs: [['', '(마지막 퍼즐이 맞춰지자, 빈 액자가 빛나기 시작했다.)']] },
    { dur: 7000, bg: '#1d140c', layers: [D(0, 0, -250, 620, 400, '', { cls: 'paper', html: '<small>1924년, 파리.</small><br><br>“나는 내 얼굴을 한 누군가가 올 때까지<br>이 그림 속에서 기다리겠다.<br>그가 수수께끼를 푼다면, 우리 둘 다 자유로워지리라.”' })],
      cam: [{ z: 0, rz: -2 }, { z: 200, rz: 1 }],
      subs: [['', '(100년 전, 화가는 스스로를 그림 속에 가두었다.)'], ['', '(자신과 똑같은 얼굴을 한 누군가가 대신 풀어 주기를 기다리며.)']] },
    { dur: 5000, out: 'white', tint: 'rgba(10,20,70,.35)', layers: [museum({ painting: '' }), E('🧑‍🎨', 0, st(260), -1300, 260, { id: 'pa', cls: 'ghost' })],
      cam: [{ z: 300 }, { z: 900 }], cues: [[2400, fadeOut('pa')]], subs: [['화가', 'Merci. 이제 당신도, 나도 자유요.']] },
    { dur: 5500, amb: 'city', layers: [sky(SKY.dawn), sun(-300, 60, -1700, '#fff7e0', '#ffb56b', 'su'), ground('linear-gradient(180deg,#b3a083,#8c7b5e)'), E('🗼', 200, onG(560), -1500, 560)],
      cam: [{ z: 0 }, { z: 200 }], cues: [[0, C.anim('su', [{ transform: 'none' }, { transform: 'translateY(-240px)' }], { duration: 6000 })]],
      subs: [['', '(아침 햇살. 박물관 문은 활짝 열려 있었다.)']] },
  ],
  fail: [
    { dur: 5500, out: 'white', bg: '#120d08', layers: [D(0, 0, -300, 560, 680, '', { cls: 'frame3', html: big('🧑‍🎨', 330) })],
      cam: [{ z: 0 }, { z: 820, rz: 40 }], ease: 'ease-in', cues: [[300, C.sfx('swirl')], [2500, C.filter('blur(4px) saturate(2)', 2500)]],
      subs: [['그림 속 화가', '시간이 다 됐군.'], ['그림 속 화가', '이제… 당신 차례요.']] },
    { dur: 7000, amb: 'room', layers: [museum({ painting: big('👤', 280) }), E('🧍', -300, st(230), -900, 230), E('🧍‍♀️', 300, st(220), -1000, 220), E('🧑‍💼', -80, st(220), -700, 220)],
      cam: [{ z: 0 }, { z: 1100 }], subs: [['', '(다음 날 아침.)'], ['가이드', '어머? 이 그림 속 사람… 손님이랑 똑 닮았네요?']] },
  ],
} });
