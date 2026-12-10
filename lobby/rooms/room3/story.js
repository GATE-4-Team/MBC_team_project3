/* 3번 방 스토리 영상 — 입장(왜 갇혔는지 모른 채) / 클리어(보통·트루) / 실패(영원히)
   장면 문법은 js/film/engine.js 맨 위 설명 참고 */

/* ---------- 이 방 전용 세트 (이름은 r3 로 시작: 다른 방과 안 겹치게) ---------- */
// 그림은 게임과 같은 파일을 씀 (경로는 로비 index.html 기준). 그림이 없으면 뒤의 색만 보임
const R3_IMG = 'rooms/room3/game/img/';
// 별당 그림 한 장(1920×1084 비율)을 화면보다 크게 깔고 카메라가 다가감. 문 자리 = 그림 가운데에서 아래로 8.6%
// 카메라 z=-80 에서 그림 폭이 화면 폭에 딱 맞게(원근 900 / 거리 1580 ≈ 0.57배). 문·아씨 위치는 그림 높이 비율로
// shortcut: 크기는 페이지를 열 때의 화면 폭으로 정함, 영상 도중 창 크기를 바꾸면 안 맞을 수 있음
const R3_W = Math.round(Math.max(innerWidth, 1024) * 1.76), R3_H = Math.round(R3_W * 1084 / 1920);
// 큰 그림은 CSS 배경 대신 decoding="sync" 인 <img> 로: 크롬이 큰 배경 그림을 나중에 디코딩하는 동안 뒤의 어두운 바탕색이 조각(검은 사각형)으로 비치던 것 막음
const r3Pic = (file, fit) => `<img src="${R3_IMG}${file}" decoding="sync" alt="" style="display:block;width:100%;height:100%;object-fit:${fit}">`;
const r3Room = (o = {}) => [
  Object.assign(D(0, 0, -600, R3_W, R3_H, '', { cls: o.glow ? 'glowbox' : '', html: r3Pic('bg.jpg', 'fill') }), { r3back: { file: 'bg.jpg', fit: 'fill' } }),
  ...(o.locked ? [D(0, R3_H * 0.086, -590, R3_H * 0.05, R3_H * 0.056, `background:url(${R3_IMG}door-lock.png) center/contain no-repeat;filter:drop-shadow(0 0 12px #000)`)] : []),
];
const r3Ghost = () => D(0, R3_H * 0.095, -590, R3_H * 0.262, R3_H * 0.342,
  `background:url(${R3_IMG}yeonhwa-ghost.png) center bottom/contain no-repeat`, { id: 'r3yh', cls: 'ghost' });
const r3Desk = () => D(0, 90, -700, 1000, 544, `background:url(${R3_IMG}desk-book.png) center/contain no-repeat`);
const r3Paper = (html) => D(0, 0, -250, 620, 420, '', { cls: 'paper', html });
const r3Well = () => Object.assign(D(0, 0, -600, R3_W, R3_H, '', { html: r3Pic('place-well-open.jpg', 'cover') }),
  { r3back: { file: 'place-well-open.jpg', iw: 640, ih: 482, fit: 'cover' } });   // iw·ih: 그림 크기
// 결말 마지막 아침: 보통 = 비 맺힌 창·덮인 세책본 / 트루 = 비 갠 아침·새 마지막 장·붉은 댕기
const r3Morning = (img = 'end-morning') => Object.assign(D(0, 0, -600, R3_W, R3_H, '', { html: r3Pic(img + '.jpg', 'cover') }),
  { r3back: { file: img + '.jpg', iw: 1920, ih: 988, fit: 'cover' } });   // iw·ih: end-morning·end-true 그림 크기
// 대여 장부: 맨 아래 줄들이 먹으로 지워져 있고, 그 아래 빈 줄 하나
const r3Ledger = () => r3Paper('<small>「붉은 댕기」 대여 장부</small><br><br>이동형 · 김문성 · 김산일 · 김윤석 · 박이레<br>'
  + '<span style="background:#1a1a1a">　　　　</span> · <span style="background:#1a1a1a">　　　　　</span> · <span style="background:#1a1a1a">　　　</span><br><br>__________');
// 큰 그림 장면은 무대 바닥(stage 배경)에도 같은 그림을, 카메라 첫 위치에서 보이는 크기·자리 그대로 깔아 둠.
// 그래픽 카드가 큰 3D 그림의 한 조각을 늦게 그리면 그 자리만 바닥색이 비쳐 장면 첫머리에 검은/갈색 사각형이 보였음 → 이제 같은 그림이 비쳐 티가 안 남
function r3Back(s) {
  const b = (s.layers || []).flat().find((l) => l.r3back); if (!b) return s.bg;
  const c = (s.cam || [{}])[0], k = PERSP / (PERSP + 600 - (c.z || 0)), { file, iw, ih, fit } = b.r3back;   // k: z=-600 그림이 화면에서 보이는 배율
  const sc = fit === 'cover' ? Math.max(R3_W / iw, R3_H / ih) : 0, w = (sc ? iw * sc : R3_W) * k, h = (sc ? ih * sc : R3_H) * k;
  return `url(${R3_IMG}${file}) calc(50% - ${(c.x || 0) * k}px) calc(50% - ${(c.y || 0) * k}px)/${w}px ${h}px no-repeat,${s.bg || '#000'}`;
}
// 실패 결말: 어둠 속 화면 가운데에 떠오르는 세책본 (보통 결말 그림에서 책만 가운데로 잘라 가장자리를 어둠에 녹임)
const r3DarkBook = (hidden) => D(0, 0, -200, 800, 450, `background:url(${R3_IMG}end-morning.jpg) -136px -162px/1005px 517px no-repeat;`
  + `-webkit-mask-image:radial-gradient(closest-side,#000 25%,transparent 80%);mask-image:radial-gradient(closest-side,#000 25%,transparent 80%);filter:brightness(.55) sepia(.35);${hidden ? 'opacity:0' : ''}`, { id: 'r3bk' });

/* ---------- 3번 방 소리 (빗소리·천둥): 게임 시작(입장 영상 첫 장면)부터 별당 게임 내내만. 로비에선 하나도 안 들림 ---------- */
// 모든 소리는 3번 방 전용 통로(r3Bus) → 로비 master 로 → 로비 소리 설정(켜기·볼륨)을 따르고, 게임 화면을 떠나면 통로째 0 (남은 천둥 울림까지 바로 끊김)
// 게임(iframe) 안의 소리는 게임 화면이 떠 있을 때만 남 (game/main.js soundOn). 게임은 로비 안에선 제 빗소리·천둥을 내지 않고 여기에 맡김
let r3Bus = null, r3RainStop = null;
function r3Out() { if (!r3Bus) { r3Bus = audio().createGain(); r3Bus.connect(master); } return r3Bus; }
function r3RainSound(on) {
  const a = audio(), t = a.currentTime, bus = r3Out();
  bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t);
  if (!on) { bus.gain.linearRampToValueAtTime(0, t + 0.15); r3RainStop?.(); r3RainStop = null; return; }   // 0.15초: 딸깍 소리만 안 나게
  bus.gain.linearRampToValueAtTime(1, t + 0.05);
  if (r3RainStop) return;
  const b = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.6;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 2);   // 서서히 들어옴
  s.connect(f).connect(g).connect(bus); s.start();
  r3RainStop = () => s.stop(a.currentTime + 0.2);
}
// 게임 화면에 3번 방이 떠 있는 동안 켬 (이어 하기·'간단히' 설정처럼 입장 영상이 없을 때도), 화면을 떠나면(로비 버튼·결과 화면) 끔
new MutationObserver(() => {
  const g = $('scr-game');
  r3RainSound(g.classList.contains('active') && g.dataset.room === '3' && G && !G.done);
}).observe($('scr-game'), { attributes: true, attributeFilter: ['class'] });
// 결말 장면(보통·참)으로 가면 끔. 실패 결말은 R3_FAIL 첫 장면·r3FailEnd 에서
addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.type === 'escape-clear') r3RainSound(false); });
// 천둥: 게임이 창호지를 번쩍일 때마다 보내는 r3-thunder 를 받아 그 순간 냄 (빗소리가 깔린 동안만 = 게임 중, 결말 전)
// 번쩍임 두 번(game/style.css @keyframes bolt 4%·13%)에 맞춰 쩍, 쩌억 → 들리는 중간 음 + 낮은 음으로 우르릉
function r3Noise(dur, { type = 'lowpass', freq, sweep, vol, attack, at }) {
  const a = audio(), t = a.currentTime + at, b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(r3Out()); s.start(t);
}
function r3Thunder() {
  r3Noise(0.4, { type: 'bandpass', freq: 2600, sweep: 600, vol: 0.4, attack: 0.008, at: 0.05 });
  r3Noise(0.4, { type: 'bandpass', freq: 2600, sweep: 600, vol: 0.5, attack: 0.008, at: 0.19 });
  r3Noise(3.5, { freq: 800, sweep: 150, vol: 0.45, attack: 0.25, at: 0.15 });
  r3Noise(4, { freq: 200, sweep: 60, vol: 0.9, attack: 0.3, at: 0.2 });
}
addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.type === 'r3-thunder' && r3RainStop) r3Thunder(); });

// 글자비 속삭임: 공통 SFX.whisper 는 빗소리보다 30배쯤 커서 글자비 때 확 튐 → 3번 방은 1/3 크기로 (입장 lockIn·실패 영상)
// 영상 배경음도 3번 방은 '바람'(쉬익 소리가 빗소리처럼 들리고 빗소리의 4~5배) 대신 낮은 '방 안'(room)만 씀
const r3Whisper = () => noise(1.8, { type: 'bandpass', freq: 2600, sweep: 1400, vol: 0.1, attack: 0.6 });

/* ---------- 대본 ---------- */
const R3_INTRO = [
  { dur: 7000, amb: 'room', bg: '#0d0906', tint: 'rgba(255,150,60,.08)', cues: [[0, () => r3RainSound(true)]],
    layers: [r3Desk()],
    cam: [{ z: 0, y: -40 }, { z: 260, y: 0 }],
    subs: [['헌책방 주인', '집안에 대대로 내려오던 세책본이오. 마지막 장이 없어서… 값은 안 받겠소.'], ['', '(이상하게, 그 책을 두고 나올 수가 없었다.)']] },
  { dur: 6500, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」</small><br><br>옛날 옛적, 비가 그치지 않는 고을에<br>윤 진사 댁 막내아씨가 살았더래요.<br><br><small>— 세책점 필사본</small>')],
    cam: [{ z: 0, rz: -1 }, { z: 200, rz: 1 }],
    subs: [['', '(조선 시대 세책점에서 돈을 받고 빌려주던 한글 소설.)'], ['', '(무서운 이야기라더니, 동화처럼 곱게 쓰여 있었다.)']] },
  { dur: 6000, bg: '#1d140c', layers: [r3Ledger()], cam: [{ z: 0 }, { z: 220 }], cues: [[2600, C.cls('flicker')]],
    subs: [['', '(뒤표지 안쪽엔 빌려 간 사람들의 이름이 적혀 있었다.)'], ['', '(맨 아래 몇 줄은 먹으로 새까맣게 지워져 있었다. 그 아래, 빈 줄이 하나.)']] },
  { dur: 6500, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」 제1장</small><br><br>아씨는 혼례를 열흘 앞두고 별당에 머물렀대요.<br>문 안팎엔 똑같은 놋쇠 자물쇠가 한 쌍으로 걸려 있었고, 비는 사흘째 내렸대요.<br><br><small style="color:#b91c1c">— 마지막 장은 내가 찢었소. 더 읽지 마시오.</small>')],
    cam: [{ z: 0, rz: -1 }, { z: 220, rz: 1 }], cues: [[3800, C.sfx('whisper')], [3800, C.cls('flicker')]],
    subs: [['', '(여백에, 서툰 붉은 글씨.)'], ['???', '…거기, 누구 있소?']] },
  { dur: 2600, in: 'cut', out: 'fade', layers: [], cues: [[300, C.sfx('swirl')], [1400, C.sfx('heart')]], subs: [['', '(책장이… 저절로 넘어간다…?)']] },
  { dur: 9000, in: 'fade', out: 'hold', amb: 'room', tint: 'rgba(10,15,40,.45)', layers: r3Room({ locked: true }),
    cam: [{ z: -80, rz: -2 }, { z: 200 }], ease: 'ease-out',
    // 눈 뜨기 대신: 검은 화면에서 흐릿하게 나타나 점점 선명해짐 (커튼이 걷히기 전에 흐림을 걸어 둠)
    cues: [[0, C.filter('blur(16px) brightness(.55)', 0)], [250, C.filter('blur(0px) brightness(1)', 4200)], [700, C.sfx('heart')]],
    subs: [['', '(…낯선 방. 한지 문, 흔들리는 등잔불, 끝없는 빗소리.)'], ['', '(문은 안에서 놋쇠 자물쇠로 잠겨 있다.)'], ['문밖의 목소리', '못 보던 이인데… 어찌 내 방에 계시오?']] },
];

// 첫 결말: 애기씨가 우물에 잠든 이를 순이로 짐작함(실은 떠났음). 책은 받아 주지 않고 아씨의 이름도 끝내 불리지 않음 (다시 해 볼 이유)
const R3_CLEAR = [
  { dur: 5000, amb: 'room', tint: 'rgba(255,190,120,.12)', layers: r3Room({ glow: true }), cam: [{ z: -80 }, { z: 200 }],
    subs: [['', '(빈칸에 순이의 이름이 떠오르자, 책장이 희미하게 빛나다 이내 잦아들었다.)']] },
  { dur: 6500, out: 'white', tint: 'rgba(10,15,40,.35)', layers: [...r3Room(), r3Ghost()],
    cam: [{ z: -80 }, { z: 200 }], cues: [[4200, fadeOut('r3yh')]],
    subs: [['애기씨', '순이야… 이제야 너를 찾았구나.'], ['애기씨', '그런데… 나는 누구였을까. 내 이름은, 끝내 떠오르지 않는구려.']] },
  { dur: 7000, amb: 'room', bg: '#2a1d12', tint: 'rgba(255,220,160,.08)',
    layers: [r3Morning()], cam: [{ z: -80, y: 0 }, { z: 160, y: 110 }],   // z=-80 에서 그림이 화면에 맞음 → 아래쪽 책으로 다가감 (자막에 안 가리게)
    subs: [['', '(눈을 뜨니 아침이었다. 책은 덮여 있었다.)'], ['', '(마지막 장 맨 끝엔, 끝내 불리지 못한 이름 하나가 남아 있었다.)'], ['', '(책을 집어 들자, 책장 사이에서 접힌 쪽지 한 장이 툭 떨어졌다.)'], ['쪽지', '아직 이야기가 제대로 끝나질 않았어…']] },
];

// 트루 결말: 그날 밤의 진짜 일 (연모한 이 = 돌쇠, 아버지와의 실랑이)
const R3_TRUE = [
  { dur: 5000, amb: 'room', tint: 'rgba(255,190,120,.12)', layers: r3Room({ glow: true }), cam: [{ z: -80 }, { z: 200 }],
    subs: [['', '(마지막 빈칸까지 이름이 채워지자, 동화 같던 글자들이 하나씩 지워지고 다시 쓰였다.)']] },
  { dur: 9000, amb: 'room', tint: 'rgba(10,20,50,.55)',
    layers: [r3Well()],
    cam: [{ z: -60 }, { z: 260, rz: -2 }], cues: [[5200, C.sfx('heart')], [6400, C.cls('flicker')]],   // 시작은 기울이지 않음: 무대 바닥 그림(r3Back)과 첫 화면이 딱 겹치게
    subs: [['윤 진사', '머슴 놈과 달아나겠다는 게냐!'], ['연화', '아버님의 딸로 갇혀 사느니, 차라리…'], ['', '(댕기를 움켜쥔 손. 젖은 우물돌. 끊어지는 두레박 줄.)']] },
  { dur: 8000, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」 마지막 장</small><br><br>아버지는 딸을 밀지 않았다. 붙잡으려 했다.<br>멀리서 그것을 본 순이는 아씨가 떠밀렸다 믿었고,<br>그 밤, 쪽지 한 장만 남기고 뒷담을 넘어 사라졌다.<br><br>어멈은 모든 것을 가슴에 묻었다.<br>그리고 늙어서, 동화 한 편을 남겼다.')],
    cam: [{ z: 0, rz: -2 }, { z: 200, rz: 1 }],
    subs: [['연화', '순이야, 미안해하지 마라. 네 잘못이 아니다.']] },
  { dur: 6500, tint: 'rgba(10,15,40,.35)', layers: [...r3Room(), r3Ghost()], cam: [{ z: -80 }, { z: 200 }], cues: [[4800, fadeOut('r3yh')]],
    subs: [['윤 진사', '(병풍 뒤에서, 처음으로) …연화야.'], ['연화', '…안녕히 계셔요, 아버님.']] },
  { dur: 6000, out: 'white', amb: 'room', tint: 'rgba(10,20,50,.5)',
    layers: [r3Well()],
    cam: [{ z: 0 }, { z: 220 }],
    subs: [['', '(뒷담 밖, 빗속에 오래 서 있던 그림자 하나.)'], ['연화', '…기다렸소?']] },
  { dur: 7500, amb: 'room', bg: '#2a1d12', tint: 'rgba(255,220,160,.08)',
    layers: [r3Morning('end-true')], cam: [{ z: -80, y: 40 }, { z: 160, y: 210 }],   // 이 그림은 책이 더 아래 → 더 내려가야 새 마지막 장이 자막에 안 가림
    subs: [['', '(눈을 뜨니 아침이었다. 비가 그쳐 있었다.)'], ['', '(찢겨 나갔던 자리엔, 못 보던 마지막 장이 끼워져 있었다.)'], ['헌책방 주인', '할머니가 그러셨소. 언젠가 누가 이 책을 끝내 줄 거라고. …어멈이 하지 못한 말을.']] },
];

// 실패 결말: 책의 결말을 알아내지 못해 갇힌 독자들의 원념이 글자비로 내림 → 암전 속 가운데 한 줄 → 그 자리에 세책본 → 헌책방 주인
const R3_GRUDGE = ['너도 알아내지 못했구나.', '우리랑 같이 여기 있자.', '다음 사람은… 알아낼 수 있을까.',   // 0번은 붉은 노이즈 문구
  '마지막 장은 끝내 아무도 찾지 못했어.', '이름을 잃은 건 너 하나가 아니야.', '책이 끝나야 문이 열려.'];
const r3RainIn = (w, F) => { const cv = r3Rain(F, R3_GRUDGE); raf2().then(() => cv.classList.add('go'));   // r3Rain 은 enter.js (입장 글자비와 같음)
  // [건너뛰기]·Esc 를 누르는 즉시 글자비를 치움 (film.skip 은 같은 틱 안에 다시 false 가 되어 지켜보기로는 못 잡음)
  const off = (e) => { if (e.type === 'click' || e.key === 'Escape') { cv.remove(); removeEventListener('keydown', off); } };
  F.querySelector('.skip')?.addEventListener('click', off); addEventListener('keydown', off); };
const r3RainDim = (w, F) => F.querySelector('.r3-rain')?.classList.add('dim');
const r3RainOff = (w, F) => F.querySelector('.r3-rain')?.remove();
const R3_FAIL = [
  { dur: 9000, amb: 'room', tint: 'rgba(90,0,0,.22)', layers: r3Room({ locked: true }),
    cam: [{ z: -80 }, { z: 240, rz: 3 }], ease: 'ease-in',
    cues: [[0, () => r3RainSound(false)], [0, r3RainIn], [200, r3Whisper], [3200, C.sfx('heart')], [6000, r3RainDim], [6200, C.sfx('heart')]],   // 뒤가 까매지고(5초) 끝무렵 글자도 어둠에 묻힘
    subs: [['???', '너도 알아내지 못했구나.'], ['???', '우리랑 같이 여기 있자.'], ['???', '다음 사람은… 알아낼 수 있을까.']] },
  { dur: 5200, in: 'cut', out: 'hold', amb: null, bg: '#000', cam: [{ z: 0 }, { z: 60 }],
    layers: [D(0, 0, -200, 1000, 240, 'display:grid;place-items:center;text-align:center;color:#e8dcc4;font:600 38px/1.9 "Noto Serif KR","Batang",serif;letter-spacing:.06em;text-shadow:0 0 22px rgba(185,28,28,.55);opacity:0',
      { id: 'r3vow', html: '나는… 아니, 우리는<br>다음에 이 책을 펼칠 이가 올 때까지<br>이곳에 갇혀 있어야 한다…' })],
    cues: [[0, r3RainOff], [0, C.anim('r3vow', [{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 1800 })], [3600, fadeOut('r3vow', 1600)]] },
  { dur: 2600, in: 'cut', out: 'hold', bg: '#000', layers: [r3DarkBook(true)], cam: [{ z: 0 }],   // 문구가 사라진 자리에 세책본이 떠오름
    cues: [[200, C.anim('r3bk', [{ opacity: 0 }, { opacity: 1 }], { duration: 2400 })]] },
  { dur: 8000, in: 'cut', out: 'hold', bg: '#000', layers: [r3DarkBook()], cam: [{ z: 0 }, { z: 160 }], cues: [[4400, C.sfx('whisper')]],   // 암전하지 않고 이 장면에 머묾 → r3FailEnd 가 버튼을 올림
    subs: [] },   // 자막은 어디까지 갔는지에 따라 r3FailSubs 가 채움
];
// 실패 결말 주인의 말: 게임이 알려 준 장(r3-stage)에 따라 가운데 한 줄이 달라짐 (지난 독자가 어디서 멈췄는지 아는 듯이)
const R3_FAIL_AT = {
  locked: '문 하나 열지 못했구려. 그 아씨는 아직 문 밖에 서 있을 게요.',
  open: '하인들 말까지는 들었구려. 누가 거짓을 말했는지는 끝내 가리지 못했지만.',
  truth: '그 집의 진실 가까이까지는 갔구려. 찢긴 장은 아직 우물 속에 있소.',
  page: '찢긴 장까지는 찾았구려. 그런데 그 빈칸은… 끝내 채우지 못했소.',
  page2: '아씨의 이름까지 불러 주었구려. 그 밤 아씨가 누구에게 가던 길이었는지만 남았는데.',
};
let r3Stage = 'locked';
const r3FailSubs = () => [['헌책방 주인', '이번에도 끝을 맺지 못했구려…'], ['헌책방 주인', R3_FAIL_AT[r3Stage] || R3_FAIL_AT.locked], ['헌책방 주인', '다음 손님은…\n부디 진실을 밝혀낼 수 있기를.']];

// 게임(iframe)이 클리어 직전에 어느 결말인지 알려 줌 → 탈출 영상이 그 결말로 나옴
let r3Ending = 'normal';
// 게임에서 힌트를 받을 때마다 로비 상단 힌트 횟수 +1 (공통 game.js 의 G·hintCnt 를 그대로 씀 → 점수·기록에도 반영)
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.type === 'r3-ending') r3Ending = e.data.ending;
  if (e.data.type === 'r3-stage' && R3_FAIL_AT[e.data.stage]) r3Stage = e.data.stage;   // 'done'(결말)은 실패 결말이 없어 그대로 둠
  if (e.data.type === 'r3-hint' && G && !G.done) { G.hints++; $('hintCnt').textContent = G.hints; }
});
// 로비 상단 "힌트" 버튼: iframe 게임엔 공통 처리가 없어서, 3번 방일 땐 애기씨에게 힌트를 묻게 함 (공통 onclick 은 그대로 둠)
document.addEventListener('click', (e) => {
  if (!e.target.closest('#hintBtn') || !G || G.done || ROOMS[G.i] !== ROOMS[2]) return;
  document.querySelector('#stage iframe')?.contentWindow.postMessage({ type: 'r3-ask-hint' }, '*');
});
// 실패(포기·시간 초과): 공통 미궁 없이, 배드 엔딩 마지막 장면(어둠 속 세책본)을 그대로 둔 채 버튼만 올림
async function r3FailEnd() {
  r3RainSound(false);   // '간단히' 설정이라 실패 영상 없이 바로 왔을 때도 비를 끊음
  film.el?.querySelector('.r3-rain')?.remove();   // 첫 장면에서 건너뛰면 둘째 장면의 r3RainOff 가 안 불려 글자비가 끝 화면 뒤에서 계속 내림 → 여기서 치움
  if (!film.el?.isConnected) {   // '간단히' 설정이라 영상이 없었으면 마지막 장면만 띄움
    L().insertAdjacentHTML('beforeend', FILM_HTML); film.el = L().lastElementChild; film.el.querySelector('.skip').remove();
    setupScene(R3_FAIL[R3_FAIL.length - 1]); await raf2(); film.el.classList.add('on');
    const cur = film.el.querySelector('.curtain'); cur.style.transition = 'opacity .8s'; cur.style.opacity = 0;
  }
  film.el.insertAdjacentHTML('beforeend', `<div class="maze-end" style="place-items:end center;padding-bottom:17vh">
    <div class="ractions"><button class="btn-sub" data-c="select">방 선택</button><button class="btn-main" data-c="retry">다시 도전</button></div></div>`);
  const end = film.el.lastElementChild;
  await raf2(); end.classList.add('go');
  return new Promise((res) => end.querySelectorAll('button').forEach((b) => (b.onclick = () => res(b.dataset.c))));
}
/* ---------- 후일담 (참 결말 뒤, 결과 화면의 "이어지는 이야기") — 대본·순서는 epilogue.js ---------- */
// 대여 장부: 입장 영상과 같은 장부, 빈자리였던 이름이 3단계에서 떠오름 (.r3-revealed)
const r3LedgerInked = () => r3Paper('<small>「붉은 댕기」 대여 장부</small><br><br>이동형 · 김문성 · 김산일 · 김윤석 · 박이레<br>'
  + '<span class="r3-inked">한서진</span> · <span class="r3-inked">오정민</span> · <span class="r3-inked">유하람</span><br><br>__________');
const R3_EPI_SCENE = {
  desk: { layers: () => [r3Desk()], cam: [{ z: 0, y: -40 }, { z: 160, y: 0 }] },
  ledger: { layers: () => [r3LedgerInked()], cam: [{ z: 0 }, { z: 120 }] },
  morning: { layers: () => [r3Morning('end-true')], cam: [{ z: -80, y: 40 }, { z: 60, y: 120 }] },
};
// 선택지 단추를 띄우고 고른 번호를 돌려줌
function r3EpiAsk(texts) {
  film.el.insertAdjacentHTML('beforeend', `<div class="r3-epi-ask">${texts.map((t, i) => `<button class="btn-sub" data-i="${i}">${esc(t)}</button>`).join('')}</div>`);
  const box = film.el.lastElementChild; raf2().then(() => box.classList.add('go'));
  return new Promise((res) => box.querySelectorAll('button').forEach((b) => (b.onclick = () => { SFX.click(); box.remove(); res(+b.dataset.i); })));
}
// 서버 AI 가 이 단계 대사·선택지를 씀 (키가 없거나 실패·지연되면 null → 대본 그대로)
async function r3EpiAI(st, picked, prev) {
  try {
    const r = await fetch('/ai/r3-epilogue', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ step: st.step, kind: st.kind, picked, prev, hints: G?.hints }), signal: AbortSignal.timeout(13000) });   // 서버가 12초까지 기다림
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
async function r3Epilogue() {
  if (busy) return; busy = true; SFX.select(); fxOpen();
  L().insertAdjacentHTML('beforeend', FILM_HTML); film.el = L().lastElementChild; film.el.querySelector('.skip').remove(); film.skip = false;
  await raf2(); film.el.classList.add('on');
  let st = epiNew(), shown = null, picked = '', prev = [];
  for (;;) {
    const base = epiView(st), ai = base.done ? null : r3EpiAI(st, picked, prev);   // 장면을 바꾸는 동안 함께 기다림
    if (base.scene !== shown) {   // 장면이 바뀔 때만 암전 → 새 장면
      if (shown) await transOut('fade');
      const sc = R3_EPI_SCENE[base.scene], layers = sc.layers();
      setupScene({ dur: 14000, amb: 'room', bg: r3Back({ bg: '#1d140c', layers, cam: sc.cam }), tint: 'rgba(255,200,140,.06)', layers, cam: sc.cam });
      await transIn('fade'); shown = base.scene;
    }
    const v = epiUseAI(st, base, await ai);
    for (const [k, [who, text]] of v.lines.entries()) { if (k === v.reveal) film.el.classList.add('r3-revealed'); await say(who, text); }
    const pick = await r3EpiAsk(v.done ? ['책을 덮는다'] : v.choices);
    film.el.querySelector('.sub').innerHTML = '';
    if (v.done) break;
    picked = v.choices[pick]; prev = v.lines.filter(([w]) => w).map(([, t]) => t);   // 다음 단계 AI 에게: 고른 말, 방금 주인이 한 말 (되풀이 막기)
    st = epiChoose(st, pick);
  }
  await transOut('fade'); film.stopAmb?.(); film.stopAmb = null; film.ambKind = null;
  fxClose(); busy = false;
}
// 결과 화면: 참 결말로 나왔을 때만 "이어지는 이야기" 버튼
function r3AfterResult() {
  if (r3Ending !== 'true') return;
  $('retryBtn').parentElement.insertAdjacentHTML('afterend', '<button class="btn-main room-extra" id="r3EpiBtn" style="width:100%;margin:10px 0 0">📖 이어지는 이야기 →</button>');
  $('r3EpiBtn').onclick = r3Epilogue;
}
[R3_INTRO, R3_CLEAR, R3_TRUE, R3_FAIL].flat().forEach((s) => { s.bg = r3Back(s); });   // 큰 그림 장면의 무대 바닥에 같은 그림 (r3Back)
defineRoom(3, { noEscaped: true, failEnd: r3FailEnd, afterResult: r3AfterResult, story: { intro: R3_INTRO, get clear() { return r3Ending === 'true' ? R3_TRUE : R3_CLEAR; }, get fail() { R3_FAIL[R3_FAIL.length - 1].subs = r3FailSubs(); return R3_FAIL; } } });
