/* 2번 방 스토리 영상 — 입장(왜 갇혔는지 모른 채) / 클리어(진실) / 실패(영원히)
   장면 문법은 js/film/engine.js 맨 위 설명 참고 */

/* ---------- 이 방 전용 세트 ---------- */
const lodge = (o = {}) => room3d({ wall: WOOD, floor: PLANK, ceil: WOODC,
  backHTML: `<div class="fire3 ${o.cold ? 'cold' : ''}" style="left:200px">${o.cold ? '🪵' : '🔥'}</div>` + clockH(1180, 140, 230, o.h ?? 355, o.m ?? 354)
    + doorH(760, { icon: o.door ?? '', style: o.cold ? 'box-shadow:inset 0 -200px 0 #e8eef5' : '' }) + (o.extra || '') });

/* ---------- 대본 ---------- */
defineRoom(2, { story: {
  intro: [
    { dur: 7500, amb: 'wind', fx: 'snow', fxRate: 5, layers: [sky(SKY.night), mountains(-1500, 40, '#3a4a63', true), ground('linear-gradient(180deg,#8ea3bb,#e8eef5)'),
      E('🚌', -500, onG(200), -600, 200, { id: 'bus' })], cam: [{ x: -100 }, { x: 120, z: 120 }],
      cues: [[0, C.anim('bus', [{ transform: 'none' }, { transform: 'translateX(700px)' }], { duration: 7000, easing: 'ease-out' })]],
      subs: [['', '(스키장으로 가는 마지막 버스.)'], ['', '(눈이 그칠 기미가 없다.)'], ['버스 기사', '…도로가 막혔어요! 저 산장에서 잠깐 쉬어 가야겠습니다.']] },
    { dur: 5000, fx: 'snow', fxRate: 12, layers: [sky(SKY.night), mountains(-1600, 40, '#3a4a63', true), ground('linear-gradient(180deg,#8ea3bb,#e8eef5)'),
      E('🛖', 0, onG(320), -1700, 320, { style: 'filter:drop-shadow(0 0 50px rgba(255,170,60,.95))' })], cam: [{ z: 0 }, { z: 650 }],
      subs: [['', '(눈보라 너머로, 따뜻한 불빛이 보였다.)']] },
    { dur: 6500, amb: 'room', tint: 'rgba(255,140,40,.12)', layers: [lodge(), E('👴', 420, st(250), -1600, 250), D(-260, FL - 60, -800, 360, 120, 'background:linear-gradient(#5a3a20,#3d2714)'), E('☕', -260, FL - 160, -800, 80)],
      cam: [{ x: -80, z: 0 }, { x: 60, z: 200 }],
      subs: [['산장 주인', '어서 와요. 손님이 올 줄 알았지.'], ['산장 주인', '따뜻한 차 한 잔 해요. 눈보라는 곧 그칠 거요.'], ['', '(…그런데 저 시계, 멈춰 있잖아?)']] },
    { dur: 5500, out: 'blink', tint: 'rgba(255,140,40,.15)', layers: [lodge(), E('👴', 420, st(250), -1600, 250), E('☕', -200, st(80) - 100, -600, 80)],
      cam: [{ z: 120 }, { z: 260, rz: 6, rx: -4 }], cues: [[300, C.filter('blur(6px) brightness(.75)', 4500)]],
      subs: [['', '(눈꺼풀이… 무거워…)'], ['산장 주인', '…이번에는 꼭, 시간을 되돌려 줘요.']] },
    { dur: 2800, in: 'cut', out: 'cut', layers: [], cues: [[200, C.sfx('tick')], [900, C.sfx('tick')], [1600, C.sfx('tick')]], subs: [['', '……']] },
    { dur: 9000, in: 'blink', out: 'hold', amb: 'wind', tint: 'rgba(40,80,150,.42)', layers: [lodge({ cold: true, door: '🔒' }), D(-260, FL - 60, -800, 360, 120, 'background:linear-gradient(#5a3a20,#3d2714)')],
      cam: [{ z: -40, rx: 10, rz: 5 }, { z: 160 }], ease: 'ease-out',
      subs: [['', '(…불이 꺼져 있다. 주인도, 버스 기사도 없다.)'], ['', '(문 밖은 눈으로 완전히 막혀 버렸다.)'], ['', '(시계는 여전히… 11시 59분.)']] },
  ],
  clear: [
    { dur: 5500, amb: 'room', tint: 'rgba(40,80,150,.25)', layers: [lodge({ cold: true })], cam: [{ z: 0, x: 260, y: -120 }, { z: 1700, x: 260, y: -120 }],
      cues: [[600, C.anim('mh', [{ transform: 'rotate(354deg)' }, { transform: 'rotate(366deg)' }], { duration: 2400 })], ...[0, 1, 2, 3, 4, 5, 6].map((k) => [500 + k * 600, C.sfx('tick')]), [3200, C.tint('rgba(255,140,40,.1)', 2500)]],
      subs: [['', '(멈춰 있던 시계가… 다시 움직이기 시작했다.)']] },
    { dur: 6500, bg: '#1d140c', layers: [D(0, 0, -250, 620, 380, '', { cls: 'paper', html: '<div style="text-align:center;font-size:110px;line-height:1.1">👴👧</div><br><small>1987년 12월 24일 — 눈보라 속 실종</small>' })],
      cam: [{ z: 0, rz: 2 }, { z: 200, rz: -1 }],
      subs: [['', '(37년 전 크리스마스 이브, 주인의 딸이 눈보라 속에서 길을 잃었다.)'], ['', '(그날 이후 그는 매년 같은 밤, 같은 시각에 멈춰서\n딸을 기다려 왔다. 시간을 되돌려 줄 손님을.)']] },
    { dur: 5500, out: 'white', tint: 'rgba(255,150,60,.15)', layers: [lodge(), E('👴', 120, st(250), -1100, 250, { id: 'g1', cls: 'ghost' }), E('👧', 330, st(170), -1100, 170, { id: 'g2', cls: 'ghost' })],
      cam: [{ z: 0 }, { z: 300 }], cues: [[2600, fadeOut('g1')], [2600, fadeOut('g2')]], subs: [['산장 주인', '고마워요. 이제야… 그 애를 만나러 갈 수 있겠어.']] },
    { dur: 5500, amb: 'wind', fx: 'snow', fxRate: 1, layers: [sky(SKY.dawn), sun(0, 120, -1700, '#fff7e0', '#ffb56b', 'su'), mountains(-1500, 40, '#64748b', true), ground('linear-gradient(180deg,#c8d3e0,#f8fafc)'), E('🛖', -380, onG(200), -800, 200)],
      cam: [{ z: 0 }, { z: 160 }], cues: [[0, C.anim('su', [{ transform: 'none' }, { transform: 'translateY(-260px)' }], { duration: 6000 })]],
      subs: [['', '(아침이다. 눈보라가 그쳤다.)']] },
  ],
  fail: [
    { dur: 6500, amb: 'wind', tint: 'rgba(40,80,150,.45)', layers: [lodge({ cold: true, door: '🔒' })], cam: [{ z: 0, x: 260, y: -120 }, { z: 1500, x: 260, y: -120 }],
      cues: [[300, C.anim('mh', [{ transform: 'rotate(354deg)' }, { transform: 'rotate(-1080deg)' }], { duration: 6000, easing: 'ease-in' })], [300, C.anim('hh', [{ transform: 'rotate(355deg)' }, { transform: 'rotate(0deg)' }], { duration: 6000 })],
        [2500, C.tint('radial-gradient(ellipse at center,transparent 20%,rgba(235,245,255,.95) 75%)', 4000)]],
      subs: [['', '(시계가… 거꾸로 돈다.)'], ['', '(손끝부터 몸이 얼어붙는다…)']] },
    { dur: 7500, amb: 'room', tint: 'rgba(255,140,40,.12)', layers: [lodge({ extra: frameH(1180, 520, 230, 200, big('👤', 120)) }), E('👴', 300, st(250), -1100, 250)],
      cam: [{ z: 0 }, { z: 1500, x: 300, y: 110 }], ease: 'ease-in',
      subs: [['', '(일 년 뒤, 같은 밤.)'], ['산장 주인', '어서 와요. 손님이 올 줄 알았지.'], ['', '(벽에 걸린 사진 속에… 내가 있다.)']] },
  ],
} });
