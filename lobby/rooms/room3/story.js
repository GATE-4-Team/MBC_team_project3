/* 3번 방 스토리 영상 — 입장(왜 갇혔는지 모른 채) / 클리어(진실) / 실패(영원히)
   장면 문법은 js/film/engine.js 맨 위 설명 참고 */

/* ---------- 이 방 전용 세트 (이름은 r3 로 시작: 다른 방과 안 겹치게) ---------- */
const R3_HANJI = 'repeating-linear-gradient(90deg,#3b2a1a 0 16px,#e9dcc0 16px 320px)';
const R3_MARU = 'repeating-linear-gradient(90deg,#5a3d22 0 90px,#4a321b 90px 94px)';
const R3_DOOR = 'background:repeating-linear-gradient(90deg,transparent 0 36px,#3b2a1a 36px 42px),repeating-linear-gradient(180deg,#efe5cf 0 36px,#3b2a1a 36px 42px);border-color:#3b2a1a';
const r3Hanok = (o = {}) => room3d({ wall: R3_HANJI, floor: R3_MARU, ceil: '#1e140b',
  backHTML: doorH(780, { icon: o.locked ? '🔒' : '', style: R3_DOOR, id: 'r3door', cls: o.glow ? 'glowbox' : '' }) + winH(260, 200, 300, 300, 'repeating-linear-gradient(90deg,#9a917f 0 30px,#3b2a1a 30px 34px)'),
  leftHTML: frameH(900, 220, 240, 340, big('🪞', 160), { style: 'background:#3a2414' }),
  rightHTML: frameH(1100, 300, 300, 200, big('🪔', 120), { style: 'background:transparent;box-shadow:none' }) });
const r3Paper = (html) => D(0, 0, -250, 620, 420, '', { cls: 'paper', html });

/* ---------- 대본 ---------- */
defineRoom(3, { story: {
  intro: [
    { dur: 6500, amb: 'room', bg: '#0d0906', tint: 'rgba(255,150,60,.08)',
      layers: [D(0, 220, -700, 900, 160, 'background:linear-gradient(#5a3d22,#3a2614)'), E('📖', -80, 110, -700, 120), E('🕯️', 260, 90, -720, 110, { style: 'filter:drop-shadow(0 0 40px rgba(255,170,80,.9))' })],
      cam: [{ z: 0, y: -40 }, { z: 260, y: 0 }],
      subs: [['', '(헌책방 구석에서 산 낡은 필사본.)'], ['', '(조선 시대 세책점에서 돈 받고 빌려주던 한글 소설이라 했다.)'], ['', '(제목은 「붉은 댕기」. 마지막 장이 찢겨 나가 있었다.)']] },
    { dur: 6500, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」 제1장</small><br><br>사흘째 비가 내렸다.<br>하녀 순이가 사라진 뒤로, 윤 진사 댁 사람들은<br>누구도 우물가에 가지 않았다.<br><br><small style="color:#b91c1c">— 마지막 장은 내가 찢었소. 더 읽지 마시오.</small>')],
      cam: [{ z: 0, rz: -1 }, { z: 220, rz: 1 }], cues: [[3800, C.sfx('whisper')], [3800, C.cls('flicker')]],
      subs: [['', '(여백에 누군가 남긴 붉은 낙서.)'], ['???', '…거기, 누구 있소?']] },
    { dur: 2600, in: 'cut', out: 'cut', layers: [], cues: [[300, C.sfx('swirl')], [1400, C.sfx('heart')]], subs: [['', '(책장이… 저절로 넘어간다…?)']] },
    { dur: 9000, in: 'blink', out: 'hold', amb: 'wind', tint: 'rgba(10,15,40,.5)', layers: [r3Hanok({ locked: true })],
      cam: [{ z: 0, rx: 8, rz: -3 }, { z: 520 }], ease: 'ease-out',
      subs: [['', '(…낯선 방. 한지 문, 흔들리는 등잔불, 빗소리.)'], ['', '(문은 밖에서 잠겨 있다.)'], ['문밖의 목소리', '못 보던 이인데… 어찌 별당 안에 계시오?']] },
  ],
  clear: [
    { dur: 5000, amb: 'wind', tint: 'rgba(10,15,40,.45)', layers: [r3Hanok({ glow: true })], cam: [{ z: 300 }, { z: 1200 }],
      subs: [['', '(빈칸에 이름을 쓰자, 책장이 희미하게 빛나기 시작했다.)']] },
    { dur: 7500, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」 마지막 장</small><br><br>우물에 잠든 이는 연화 아씨였다.<br>그날 밤 이후, 아씨는 거울에도 창호지에도 비치지 않았다.<br><br>그리고 누군가 이 결말을 써 주기를,<br>오래도록 기다렸다.')],
      cam: [{ z: 0, rz: -2 }, { z: 200, rz: 1 }],
      subs: [['', '(아씨는 자신이 죽은 줄도 모른 채, 이야기 속을 떠돌고 있었다.)']] },
    { dur: 5500, out: 'white', tint: 'rgba(10,15,40,.35)', layers: [r3Hanok(), E('👧', 0, st(240), -1300, 240, { id: 'r3yh', cls: 'ghost' })],
      cam: [{ z: 300 }, { z: 900 }], cues: [[2800, fadeOut('r3yh')]], subs: [['연화', '고맙소. 이제야 이야기가 끝이 났구려.']] },
    { dur: 5500, amb: 'room', bg: '#2a1d12', tint: 'rgba(255,220,160,.12)',
      layers: [D(0, 220, -700, 900, 160, 'background:linear-gradient(#5a3d22,#3a2614)'), E('📕', 0, 120, -700, 120)],
      cam: [{ z: 0 }, { z: 200 }],
      subs: [['', '(눈을 뜨니 아침이었다. 책은 덮여 있었다.)'], ['', '(찢겨 나갔던 자리엔, 못 보던 마지막 장이 끼워져 있었다.)']] },
  ],
  fail: [
    { dur: 6000, out: 'white', bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」 등장인물</small><br><br>윤 진사 · 연화 아씨 · 하녀 순이<br>머슴 돌쇠 · 찬모 끝순 어멈 · 문지기 박 서방<br><br>…그리고 <b style="color:#b91c1c">이름 모를 독자</b>')],
      cam: [{ z: 0 }, { z: 700, rz: 20 }], ease: 'ease-in', cues: [[300, C.sfx('swirl')], [2600, C.filter('blur(4px) sepia(1)', 2500)]],
      subs: [['연화', '축시가 지났구려.'], ['연화', '이제 당신도… 이 이야기 속 사람이오.']] },
    { dur: 7000, amb: 'room', bg: '#0d0906', layers: [D(0, 220, -700, 900, 160, 'background:linear-gradient(#5a3d22,#3a2614)'), E('📖', -80, 110, -700, 120), E('🧑', 300, 60, -900, 200)],
      cam: [{ z: 0 }, { z: 300 }], subs: [['', '(얼마 뒤, 헌책방.)'], ['손님', '세책본이네… 마지막 장이 없잖아?'], ['???', '…거기, 누구 있소?']] },
  ],
} });
