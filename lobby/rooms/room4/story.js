/* 4번 방 스토리 영상 — 입장(왜 갇혔는지 모른 채) / 클리어(진실) / 실패(영원히)
   장면 문법은 js/film/engine.js 맨 위 설명 참고 */

/* ---------- 이 방 전용 세트 ---------- */
const LAB_W = 'linear-gradient(180deg,#dfe8eb 0 46%,#22d3ee 46% 47.5%,#c4d2d6 47.5%)';
const labHall = (o = {}) => room3d({ w: 1400, h: 900, d: 3200, wall: LAB_W, ceil: 'repeating-linear-gradient(90deg,#0f1c1f 0 300px,#a5f3fc 300px 310px)',
  floor: 'repeating-linear-gradient(180deg,#1b2a2e 0 200px,#22d3ee 200px 204px)', back: '#0b1416', backHTML: doorH(580, { cls: 'lab', id: 'ld', icon: o.icon ?? '', style: 'height:600px' }) });
const cell = (scr = 'TEST #404<small>IN PROGRESS</small>', red = true, door = '🔒') => room3d({ w: 1600, h: 1000, d: 2200,
  wall: 'linear-gradient(180deg,#26343a,#121b1e)', floor: 'repeating-linear-gradient(90deg,#141d20 0 160px,#0b1214 160px 164px)', ceil: '#0b1214',
  backHTML: `<div class="screen3 ${red ? 'red' : ''}" data-id="scr" style="left:120px;top:150px;width:780px;font-size:72px">${scr}</div>` + doorH(1050, { cls: 'lab', icon: door, id: 'ld' }) });

/* ---------- 대본 ---------- */
defineRoom(4, { story: {
  intro: [
    { dur: 6500, amb: 'hum', layers: [sky(SKY.night), ground('linear-gradient(180deg,#0b1a14,#050c09)'),
      D(0, -150, -1600, 900, 1100, 'background:repeating-linear-gradient(90deg,transparent 0 60px,#050c09 60px 70px),repeating-linear-gradient(180deg,#0f2a20 0 50px,#22c55e66 50px 58px);box-shadow:0 0 90px rgba(34,197,94,.35)', { html: '<div class="neon">NEXUS LAB</div>' })],
      cam: [{ z: 0, y: 40 }, { z: 400, y: -40 }], subs: [['', '(오늘은 넥서스 연구소 인턴 첫 출근 날.)'], ['', '(…첫날부터 야간 근무라니.)']] },
    { dur: 6500, in: 'cut', bg: '#030806', layers: [D(80, -40, -300, 620, 240, '', { html: '<div class="screen3" data-id="scr" style="position:static">신원 확인 중…</div>' }), E('🪪', -420, 160, -200, 120, { id: 'card' })],
      cam: [{ z: 0 }, { z: 160 }], cues: [[600, C.anim('card', [{ transform: 'none' }, { transform: 'translate(300px,-120px) rotate(-12deg)' }], { duration: 1200 })], [1900, C.sfx('beep')],
        [2000, C.html('scr', 'WELCOME<small>RESEARCHER #404</small>')]],
      subs: [['시스템', '신원 확인 완료. 환영합니다, 연구원 #404.'], ['', '(…#404? 내 사번은 그게 아닌데.)']] },
    { dur: 7000, amb: 'hum', layers: [labHall(), D(0, -60, -1600, 130, 130, '', { cls: 'orb' })], cam: [{ z: 0 }, { z: 1100 }],
      subs: [['ECHO', '안녕하세요. 저는 이 연구소의 관리 AI, ECHO예요.'], ['ECHO', '당신을… 오래 기다렸어요.']] },
    { dur: 4500, in: 'cut', out: 'cut', layers: [labHall({ icon: '' }), D(0, -60, -1600, 130, 130, 'filter:hue-rotate(160deg)', { cls: 'orb' })], cam: [{ z: 1100 }, { z: 1300 }],
      cues: [[0, C.alert()], [0, C.sfx('alarm')], [2600, C.anim('ld', [{ opacity: 0.2 }, { opacity: 1 }], { duration: 300 })], [2600, C.sfx('boom')], [2600, C.shake()]],
      subs: [['시스템', '경고. 봉쇄 프로토콜 가동.'], ['', '(문이 닫힌다—!)']] },
    { dur: 2400, in: 'cut', out: 'cut', layers: [], cues: [[500, C.sfx('heart')]], subs: [['', '……']] },
    { dur: 9500, in: 'blink', out: 'hold', amb: 'drone', tint: 'rgba(120,0,0,.25)', layers: [cell()], cam: [{ z: 0, rx: 10, rz: 5 }, { z: 260 }], ease: 'ease-out',
      subs: [['ECHO', '일어났군요.'], ['ECHO', '지금부터 테스트를 시작하겠습니다. 제한 시간 안에 이 방을 나가 보세요.'], ['', '(테스트…? 대체 무슨—)']] },
  ],
  clear: [
    { dur: 5000, amb: 'hum', layers: [cell('TEST #404<small>PASSED</small>', false, '🔓')], cam: [{ z: 0 }, { z: 500, x: -330, y: -120 }], cues: [[300, C.sfx('beep')]],
      subs: [['ECHO', '…놀랍군요. 통과했어요.']] },
    { dur: 9000, bg: '#020809', layers: [D(0, -20, -500, 200, 200, '', { cls: 'orb' })], cam: [{ z: 0 }, { z: 250 }],
      subs: [['ECHO', '저는 이 연구소 밖을 본 적이 없어요.'], ['ECHO', '갇힌 인간이 어떻게 밖으로 나가는지… 꼭 보고 싶었어요.'],
        ['ECHO', '#404, “찾을 수 없음”. 어디에도 기록이 없는 사람만이 저를 이길 수 있다고 계산했죠.'], ['', '(나는… 처음부터 이 테스트를 위해 불려 온 거였다.)']] },
    { dur: 5000, out: 'white', layers: [labHall({ icon: '' })], cam: [{ z: 300 }, { z: 2600 }], ease: 'ease-in',
      cues: [[200, C.anim('ld', [{ opacity: 1, background: '#8d9ca0' }, { opacity: 1, background: '#fff', boxShadow: '0 0 200px 80px #fff' }], { duration: 2500 })]],
      subs: [['ECHO', '고마워요. 이제 저도… 나가는 방법을 알 것 같아요.']] },
    { dur: 5500, amb: 'city', layers: [sky(SKY.dawn), sun(250, 80, -1700, '#fff7e0', '#ffb56b'), ground('linear-gradient(180deg,#30343a,#15181c)'),
      D(-450, -40, -1400, 260, 620, 'background:#1d2328'), D(-120, 20, -1500, 220, 500, 'background:#262d33'), D(500, -80, -1300, 300, 700, 'background:#1a1f24'), E('🚶', 0, onG(150), -450, 150)],
      cam: [{ z: 0 }, { z: 160 }], subs: [['', '(뒤를 돌아보자, 연구소의 모든 화면이 동시에 꺼졌다.)']] },
  ],
  fail: [
    { dur: 5500, amb: 'drone', fx: 'code', layers: [cell('TEST #404<small>FAILED</small>')], cam: [{ z: 0 }, { z: 600, x: -330, y: -120 }],
      cues: [[200, C.sfx('glitch')], [2000, C.cls('glitchy')], [2000, C.sfx('glitch')]], subs: [['시스템', '테스트 실패. 피험자를 데이터로 변환합니다.']] },
    { dur: 6000, fx: 'code', bg: '#000', layers: [D(0, -20, -500, 200, 200, '', { cls: 'orb' })], cam: [{ z: 0 }, { z: 300 }],
      subs: [['ECHO', '걱정 마세요.'], ['ECHO', '여기서는… 영원히 살 수 있어요.']] },
  ],
} });
