/* 3번 방 스토리 영상 — 입장(왜 갇혔는지 모른 채) / 클리어(보통·트루) / 실패(영원히)
   장면 문법은 js/film/engine.js 맨 위 설명 참고 */

/* ---------- 이 방 전용 세트 (이름은 r3 로 시작: 다른 방과 안 겹치게) ---------- */
// 그림은 게임과 같은 파일을 씀 (경로는 로비 index.html 기준). 그림이 없으면 뒤의 색만 보임
const R3_IMG = 'rooms/room3/game/img/';
// 별당 그림 한 장(1920×1084 비율)을 화면보다 크게 깔고 카메라가 다가감. 문 자리 = 그림 가운데에서 아래로 8.6%
// 카메라 z=-80 에서 그림 폭이 화면 폭에 딱 맞게(원근 900 / 거리 1580 ≈ 0.57배). 문·아씨 위치는 그림 높이 비율로
// shortcut: 크기는 페이지를 열 때의 화면 폭으로 정함, 영상 도중 창 크기를 바꾸면 안 맞을 수 있음
// 화면이 16:10 보다 높으면(네모에 가까운 창) 높이에 맞춰 키움. 휴대폰은 방을 가로로 하므로 짧은 쪽이 높이
const R3_VH = matchMedia('(pointer: coarse)').matches ? Math.min(innerWidth, innerHeight) : innerHeight;
const R3_W = Math.round(Math.max(innerWidth, 1024, R3_VH * 1.6) * 1.76), R3_H = Math.round(R3_W * 1084 / 1920);
// 큰 그림은 CSS 배경 대신 decoding="sync" 인 <img> 로: 크롬이 큰 배경 그림을 나중에 디코딩하는 동안 뒤의 어두운 바탕색이 조각(검은 사각형)으로 비치던 것 막음
const r3Pic = (file, fit) => `<img src="${R3_IMG}${file}" decoding="sync" alt="" style="display:block;width:100%;height:100%;object-fit:${fit}">`;
const r3Room = (o = {}) => [
  Object.assign(D(0, 0, -600, R3_W, R3_H, '', { cls: o.glow ? 'glowbox' : '', html: r3Pic('bg.jpg', 'fill') }), { r3back: { file: 'bg.jpg', fit: 'fill' } }),
  ...(o.locked ? [D(0, R3_H * 0.086, -590, R3_H * 0.05, R3_H * 0.056, `background:url(${R3_IMG}door-lock.png) center/contain no-repeat;filter:drop-shadow(0 0 12px #000)`)] : []),
];
const r3Ghost = (file = 'yeonhwa-ghost.png') => D(0, R3_H * 0.095, -590, R3_H * 0.262, R3_H * 0.342,
  `background:url(${R3_IMG}${file}) center bottom/contain no-repeat`, { id: 'r3yh', cls: 'ghost' });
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
// 카메라가 위아래로 움직여도 그림 끝이 위아래 검은 띠(11vh) 안쪽으로 들어오지 않을 만큼만 움직임 (들어오면 그 틈으로 무대 바닥의 같은 그림이 다른 크기로 비쳐 화면이 튐)
const r3Cam = (cam) => cam.map((c) => { const max = Math.max(0, R3_H / 2 - R3_VH * 0.395 * (PERSP + 600 - (c.z || 0)) / PERSP); return { ...c, y: Math.max(-max, Math.min(max, c.y || 0)) }; });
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
  if (on) r3WhisperLoad();   // 3번 방에 들어오면 실패 영상 글자비용 속삭임을 미리 받아 둠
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

/* ---------- 영상 목소리 (녹음: voice/*.mp3) — 장면에 voice: [[자막 번호, 파일 이름]] 을 적으면 그 자막이 뜰 때 틂 ---------- */
// 영상이 도는 동안에만 틀고(건너뛰거나 끝나면 끔) 로비 master 로 내보냄 → 로비 소리 설정을 따름. 파일을 못 받으면 그 줄은 소리 없이 자막만
// 파일 이름 → 녹음 길이(초): 자막을 녹음이 끝날 때까지 붙잡아 두는 데 씀. 파일을 바꾸면 길이도 고칠 것 (voice-script.md 의 파일 이름과 같음)
const R3_VOICE = {
  owner: 7.56, thought1: 2.45, thought2: 6.54, yeonhwa1: 1.26, yeonhwa2: 1.73,
  'intro-4-1': 3.27, 'intro-4-2': 5.93, 'intro-5-1': 2.42, 'intro-6-1': 2.2, 'intro-7-1': 5.75, 'intro-7-2': 2.59,
  'clear-1-1': 5, 'clear-2-1': 3.42, 'clear-2-2': 6.12, 'clear-3-1': 2.93, 'clear-3-2': 3.88, 'clear-3-3': 3.98, 'clear-3-4': 2.7,
  'true-1-1': 5.52, 'true-2-1': 2.36, 'true-2-2': 2.89, 'true-2-3': 4.26, 'true-3-1': 3.63, 'true-4-1': 0.66, 'true-4-2': 2.41,
  'true-5-1': 3.09, 'true-5-2': 0.63, 'true-6-1': 3.01, 'true-6-2': 3.43, 'true-6-3': 6.73,
  'fail-1-1': 2.08, 'fail-1-2': 2.35, 'fail-1-3': 2.87,   // fail-1-1 녹음 하나(세 줄)를 쉬는 자리(2.08초·4.47초)에서 셋으로 나눔
  // 후일담 (대본 글이 그대로 나올 때만 틂)
  'epi-amum-2': 9, 'epi-amum-3': 8.62, 'epi-amum-4': 8.2, 'epi-amum-5': 6.25, 'epi-amum-6': 7.17, 'epi-amum-7': 5.93,
  'epi-blank-1': 4.4, 'epi-blank-2': 2.07, 'epi-blank-3': 2.17, 'epi-blank-4': 3.47,
  'epi-end-empty-1': 3.77, 'epi-end-empty-2': 2.8, 'epi-end-empty-3': 2.59, 'epi-end-empty-4': 1.98,
  'epi-end-name-1': 4.1, 'epi-end-name-2': 4.84, 'epi-end-name-3': 1.94,
  'epi-end-yeonhwa-1': 5.04, 'epi-end-yeonhwa-2': 5.63, 'epi-end-yeonhwa-3': 0.95,
  'epi-ledger-1': 4.35, 'epi-ledger-2': 4.53, 'epi-ledger-3': 6.29, 'epi-ledger-4': 2.6, 'epi-ledger-5': 5.55, 'epi-ledger-6': 4.07, 'epi-ledger-7': 3.52,
  'epi-return-1': 5.02, 'epi-return-2': 5.16, 'epi-return-3': 3.84, 'epi-return-4': 5.82,
};
// 영상마다 제 파일만 받음 (후일담 30여 개를 입장 때부터 들고 있지 않게). 이미 받은(받는 중인) 이름은 건너뜀
const r3VoiceBuf = {};
function r3VoiceLoad(names) {
  for (const n of names) r3VoiceBuf[n] ??= fetch(`rooms/room3/voice/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => audio().decodeAudioData(b)).catch(() => null);
}
// 녹음 하나 틀기. gone() 이 참이 되면(건너뜀·영상 끝) 말하던 중이라도 끔
// r3Bus 가 아니라 로비 master 로: 결말에선 빗소리를 끄려고 r3Bus 를 0으로 내리므로 거기 물리면 결말·후일담 목소리가 안 들림 (master 라 로비 소리 설정은 따름)
function r3VoicePlay(buf, gone) {
  const s = audio().createBufferSource(); s.buffer = buf; s.connect(master); s.start();
  const iv = setInterval(() => { if (gone()) s.stop(); }, 100);
  s.onended = () => clearInterval(iv);
}
// 자막을 녹음 길이 + 0.3초만큼 붙잡아 둠: 보이지 않는 글자(U+200B)를 뒤에 붙여 say() 의 자막 시간(1300 + 글자당 72ms)을 늘림
// shortcut: js/film/engine.js say() 의 시간 계산에 기댐, 엔진 시간이 바뀌면 같이 고칠 것
const r3Pad = (text, sec) => text + '​'.repeat(Math.max(0, Math.ceil((sec * 1000 + 300 - 1300) / 72) - text.length));
// cue 는 계산한 시각에 오지만 실제 자막은 타자 지연이 쌓여 더 늦게 뜸(뒤쪽 자막일수록, 0.5초쯤) → 그 자막 글자가 찍히기 시작할 때까지 기다렸다 틂 (최대 3초)
const r3VoiceGone = () => film.skip || !film.el?.querySelector('.skip');   // 건너뛰었거나 영상이 끝남 (film.skip 은 엔진이 곧 되돌려서 '건너뛰기' 단추로도 봄)
const r3Voice = (name, text) => () => r3VoiceBuf[name]?.then(function go(buf, n = 0) {
  if (!buf || r3VoiceGone()) return;
  const tx = film.el?.querySelector('.sub .tx')?.textContent;
  if (!(tx && text.startsWith(tx)) && n < 100) return setTimeout(() => go(buf, n + 1), 30);
  r3VoicePlay(buf, r3VoiceGone);   // 건너뛰기는 앞으로 올 cue만 지움 → 말하던 중이면 여기서 끔
});
// 자막이 뜨는 가장 이른 시각(ms): 들어오는 전환(fade 1.1초, cut 0) + 앞 자막들이 차지한 시간(글자당 40ms 타자 + 1300 + 글자당 32ms)
// shortcut: js/film/engine.js 의 transIn·say() 시간을 베낌, 엔진 시간이 바뀌면 같이 고칠 것
const r3SubAt = (s, i) => (s.in === 'cut' ? 0 : 1100) + s.subs.slice(0, i).reduce((t, [, x]) => t + 1300 + x.length * 72, 0);

// 영상 배경음도 3번 방은 '바람'(쉬익 소리가 빗소리처럼 들리고 빗소리의 4~5배) 대신 낮은 '방 안'(room)만 씀
// 글자비 속삭임 (녹음 voice/whisper.mp3, 입장 lockIn·실패 영상): 글자비(cv)가 있는 동안 되풀이해 틀고,
// cv 에 'out' 이 붙으면(입장: 2.2초 동안 옅어짐) 같이 2.2초에 걸쳐 줄이고, 그냥 지워지면(실패 영상 장면 전환·건너뛰기·방 나가기) 0.4초에 줄임.
// 로비 master 로 냄(공통 효과음과 같은 길): r3Bus 는 입장 때 아직 0일 수 있음. 파일을 못 받으면 소리 없이 글자비만
const R3_WHISPER_VOL = 0.35;   // 속삭임 크기: 녹음은 대사와 같은 크기로 맞춰 둬서 그대로 틀면 빗소리·대사를 덮음
let r3WhisperBuf = null;
const r3WhisperLoad = () => (r3WhisperBuf ??= fetch('rooms/room3/voice/whisper.mp3').then((r) => r.arrayBuffer()).then((b) => audio().decodeAudioData(b)).catch(() => null));
function r3Whisper(cv) {
  r3WhisperLoad().then((buf) => {
    if (!buf || !cv?.isConnected) return;   // 받는 사이 글자비가 이미 끝남
    const a = audio(), s = a.createBufferSource(), g = a.createGain();
    s.buffer = buf; s.loop = true; g.gain.value = R3_WHISPER_VOL; s.connect(g).connect(master); s.start();
    const fade = (sec) => { clearInterval(iv); g.gain.setValueAtTime(g.gain.value, a.currentTime); g.gain.linearRampToValueAtTime(0, a.currentTime + sec); s.stop(a.currentTime + sec + 0.05); };
    const iv = setInterval(() => { if (!cv.isConnected) fade(0.4); else if (cv.classList.contains('out')) fade(2.2); }, 100);
  });
}

/* ---------- 결말 대화: 말하는 사람 얼굴 + 아래 말풍선 (모양은 enter.css .r3-talk) ---------- */
// 이름 → 얼굴 그림 (room3 기준 경로). 없는 이름(나, 실패 결말의 ???=갇힌 독자들, AI 가 새로 쓴 화자)은 얼굴 없이 말풍선만
const R3_FACE = {
  '헌책방 주인': 'img-draft/portrait-owner.png', '윤 진사': 'img-draft/portrait-jinsa.png',
  '애기씨': 'game/img/face-yeonhwa-sad.png', '연화': 'game/img/face-yeonhwa-calm.png', '쪽지': 'game/img/icon-note.png',
};
// say() 가 자막을 새로 쓸 때마다(.sub 자식이 바뀜, 글자 찍힘은 .tx 안이라 안 걸림) 화자 이름을 읽어 얼굴을 바꿈. .sub 의 class 는 say() 가 매번 덮어써서 film.el 에 둠
function r3Talk() {
  const el = film.el, sub = el.querySelector('.sub');
  el.classList.add('r3-talk');
  const url = (p) => new URL(`rooms/room3/${p}`, location.href).href;   // 절대 주소: CSS 변수 속 url() 은 브라우저마다 기준(문서/enter.css)이 달라서
  Object.values(R3_FACE).forEach((p) => { new Image().src = url(p); });   // 첫 화자가 빈 칸으로 깜빡이지 않게 미리 받음
  new MutationObserver(() => {
    const who = sub.querySelector('.who')?.textContent || '', face = R3_FACE[who];
    el.dataset.who = who;
    if (face) { el.dataset.face = ''; el.style.setProperty('--r3face', `url("${url(face)}")`); } else delete el.dataset.face;
  }).observe(sub, { childList: true });
}

/* ---------- 대본 ---------- */
const R3_INTRO = [
  // 헌책방 장면은 둘로 나눔: 주인 목소리(7.6초)가 자막 한 칸(4.3초)보다 길어서, 주인 자막을 장면 끝 자막으로 두고 목소리만큼 붙잡아 둠
  // 이음새: hold → cut, 같은 그림·색, 카메라는 앞 장면이 멈춘 자리(z 190)에서 이어감
  { dur: 7800, out: 'hold', amb: 'room', bg: '#0d0906', tint: 'rgba(255,150,60,.08)', cues: [[0, () => r3RainSound(true)]],
    layers: [r3Desk()],
    cam: [{ z: 0, y: -40 }, { z: 190, y: 0 }],
    subs: [['헌책방 주인', '집안에 대대로 내려오던 세책본이오. 마지막 장이 없어서… 값은 안 받겠소.']], voice: [[0, 'owner']] },
  { dur: 3200, in: 'cut', bg: '#0d0906', tint: 'rgba(255,150,60,.08)', layers: [r3Desk()], cam: [{ z: 190 }, { z: 260 }],
    subs: [['', '(이상하게, 그 책을 두고 나올 수가 없었다.)']], voice: [[0, 'thought1']] },
  { dur: 6500, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」</small><br><br>옛날 옛적, 비가 그치지 않는 고을에<br>윤 진사 댁 막내아씨가 살았더래요.<br><br><small>— 세책점 필사본</small>')],
    cam: [{ z: 0, rz: -1 }, { z: 200, rz: 1 }],
    subs: [['', '(조선 시대 세책점에서 돈을 받고 빌려주던 한글 소설.)'], ['', '(무서운 이야기라더니, 동화처럼 곱게 쓰여 있었다.)']], voice: [[0, 'thought2', 0]] },   // ③④ 두 자막에 걸친 한 파일 → 늘리지 않음 (두 자막 시간 안에 들어감)
  { dur: 6000, bg: '#1d140c', layers: [r3Ledger()], cam: [{ z: 0 }, { z: 220 }], cues: [[2600, C.cls('flicker')]],
    subs: [['', '(뒤표지 안쪽엔 빌려 간 사람들의 이름이 적혀 있었다.)'], ['', '(맨 아래 몇 줄은 먹으로 새까맣게 지워져 있었다. 그 아래, 빈 줄이 하나.)']], voice: [[0, 'intro-4-1'], [1, 'intro-4-2']] },
  { dur: 6500, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」 제1장</small><br><br>아씨는 혼례를 열흘 앞두고 별당에 머물렀대요.<br>문 안팎엔 똑같은 놋쇠 자물쇠가 한 쌍으로 걸려 있었고, 비는 사흘째 내렸대요.<br><br><small style="color:#b91c1c">— 마지막 장은 내가 찢었소. 더 읽지 마시오.</small>')],
    cam: [{ z: 0, rz: -1 }, { z: 220, rz: 1 }], cues: [[3800, C.sfx('whisper')], [3800, C.cls('flicker')]],
    subs: [['', '(여백에, 서툰 붉은 글씨.)'], ['???', '…거기, 누구 있소?']], voice: [[0, 'intro-5-1'], [1, 'yeonhwa1']] },
  { dur: 2600, in: 'cut', out: 'fade', layers: [], cues: [[300, C.sfx('swirl')], [1400, C.sfx('heart')]], subs: [['', '(책장이… 저절로 넘어간다…?)']], voice: [[0, 'intro-6-1']] },
  { dur: 9000, in: 'fade', out: 'hold', amb: 'room', tint: 'rgba(10,15,40,.45)', layers: r3Room({ locked: true }),
    cam: [{ z: -80, rz: -2 }, { z: 200 }], ease: 'ease-out',
    // 눈 뜨기 대신: 검은 화면에서 흐릿하게 나타나 점점 선명해짐 (커튼이 걷히기 전에 흐림을 걸어 둠)
    cues: [[0, C.filter('blur(16px) brightness(.55)', 0)], [250, C.filter('blur(0px) brightness(1)', 4200)], [700, C.sfx('heart')]],
    subs: [['', '(…낯선 방. 한지 문, 흔들리는 등잔불, 끝없는 빗소리.)'], ['', '(문은 안에서 놋쇠 자물쇠로 잠겨 있다.)'], ['문밖의 목소리', '…내 방에서 인기척이 나는구려.']], voice: [[0, 'intro-7-1'], [1, 'intro-7-2'], [2, 'yeonhwa2']] },
];

// 첫 결말: 애기씨가 우물에 잠든 이를 순이로 짐작함(실은 떠났음). 책은 받아 주지 않고 아씨의 이름도 끝내 불리지 않음 (다시 해 볼 이유)
const R3_CLEAR = [
  { dur: 5000, amb: 'room', tint: 'rgba(255,190,120,.12)', layers: r3Room({ glow: true }), cam: [{ z: -80 }, { z: 200 }],
    subs: [['', '(빈칸에 순이의 이름이 떠오르자, 책장이 희미하게 빛나다 이내 잦아들었다.)']], voice: [[0, 'clear-1-1']] },
  { dur: 6500, out: 'white', tint: 'rgba(10,15,40,.35)', layers: [...r3Room(), r3Ghost('face-yeonhwa-sad.png')],   // 말풍선 얼굴과 같은 그림
    cam: [{ z: -80 }, { z: 200 }], cues: [[7600, fadeOut('r3yh')]],   // 둘째 대사 뜬 뒤 4초에 2.5초 동안 사라짐 = 목소리(6.1초) 끝날 즈음
    subs: [['애기씨', '순이야… 이제야 너를 찾았구나.'], ['애기씨', '그런데… 나는 누구였을까. 내 이름은, 끝내 떠오르지 않는구려.']], voice: [[0, 'clear-2-1'], [1, 'clear-2-2']] },
  { dur: 7000, amb: 'room', bg: '#2a1d12', tint: 'rgba(255,220,160,.08)',
    layers: [r3Morning()], cam: [{ z: -80, y: 0 }, { z: 160, y: 110 }],   // z=-80 에서 그림이 화면에 맞음 → 아래쪽 책으로 다가감 (자막에 안 가리게)
    subs: [['', '(눈을 뜨니 아침이었다. 책은 덮여 있었다.)'], ['', '(마지막 장 맨 끝엔, 끝내 불리지 못한 이름 하나가 남아 있었다.)'], ['', '(책을 집어 들자, 책장 사이에서 접힌 쪽지 한 장이 툭 떨어졌다.)'], ['쪽지', '아직 이야기가 제대로 끝나질 않았어…']], voice: [[0, 'clear-3-1'], [1, 'clear-3-2'], [2, 'clear-3-3'], [3, 'clear-3-4']] },
];

// 트루 결말: 그날 밤의 진짜 일 (연모한 이 = 돌쇠, 아버지와의 실랑이)
const R3_TRUE = [
  { dur: 5000, amb: 'room', tint: 'rgba(255,190,120,.12)', layers: r3Room({ glow: true }), cam: [{ z: -80 }, { z: 200 }],
    subs: [['', '(마지막 빈칸까지 이름이 채워지자, 동화 같던 글자들이 하나씩 지워지고 다시 쓰였다.)']], voice: [[0, 'true-1-1']] },
  { dur: 9000, amb: 'room', tint: 'rgba(10,20,50,.55)',
    layers: [r3Well()],
    cam: [{ z: -60 }, { z: 260, rz: -2 }], cues: [[5200, C.sfx('heart')], [6400, C.cls('flicker')]],   // 시작은 기울이지 않음: 무대 바닥 그림(r3Back)과 첫 화면이 딱 겹치게
    subs: [['윤 진사', '머슴 놈과 달아나겠다는 게냐!'], ['연화', '아버님의 딸로 갇혀 사느니, 차라리…'], ['', '(댕기를 움켜쥔 손. 젖은 우물돌. 끊어지는 두레박 줄.)']], voice: [[0, 'true-2-1'], [1, 'true-2-2'], [2, 'true-2-3']] },
  { dur: 8000, bg: '#1d140c', layers: [r3Paper('<small>「붉은 댕기」 마지막 장</small><br><br>아버지는 딸을 밀지 않았다. 붙잡으려 했다.<br>멀리서 그것을 본 순이는 아씨가 떠밀렸다 믿었고,<br>그 밤, 쪽지 한 장만 남기고 뒷담을 넘어 사라졌다.<br><br>어멈은 모든 것을 가슴에 묻었다.<br>그리고 늙어서, 동화 한 편을 남겼다.')],
    cam: [{ z: 0, rz: -2 }, { z: 200, rz: 1 }],
    subs: [['연화', '순이야, 미안해하지 마라. 네 잘못이 아니다.']], voice: [[0, 'true-3-1']] },
  { dur: 6500, tint: 'rgba(10,15,40,.35)', layers: [...r3Room(), r3Ghost()], cam: [{ z: -80 }, { z: 200 }], cues: [[4800, fadeOut('r3yh')]],
    subs: [['윤 진사', '(병풍 뒤에서, 처음으로) …연화야.'], ['연화', '…안녕히 계셔요, 아버님.']], voice: [[0, 'true-4-1'], [1, 'true-4-2']] },
  { dur: 6000, out: 'white', amb: 'room', tint: 'rgba(10,20,50,.5)',
    layers: [r3Well()],
    cam: [{ z: 0 }, { z: 220 }],
    subs: [['', '(뒷담 밖, 빗속에 오래 서 있던 그림자 하나.)'], ['연화', '…기다렸소?']], voice: [[0, 'true-5-1'], [1, 'true-5-2']] },
  { dur: 7500, amb: 'room', bg: '#2a1d12', tint: 'rgba(255,220,160,.08)',
    layers: [r3Morning('end-true')], cam: [{ z: -80, y: 40 }, { z: 160, y: 210 }],   // 이 그림은 책이 더 아래 → 더 내려가야 새 마지막 장이 자막에 안 가림
    subs: [['', '(눈을 뜨니 아침이었다. 비가 그쳐 있었다.)'], ['', '(찢겨 나갔던 자리엔, 못 보던 마지막 장이 끼워져 있었다.)'], ['헌책방 주인', '할머니가 그러셨소. 언젠가 누가 이 책을 끝내 줄 거라고. …어멈이 하지 못한 말을.']], voice: [[0, 'true-6-1'], [1, 'true-6-2'], [2, 'true-6-3']] },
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
    cues: [[0, () => r3RainSound(false)], [0, r3RainIn], [200, (w, F) => r3Whisper(F.querySelector('.r3-rain'))], [3200, C.sfx('heart')], [6000, r3RainDim], [6200, C.sfx('heart')]],   // 뒤가 까매지고(5초) 끝무렵 글자도 어둠에 묻힘
    subs: [['???', '너도 알아내지 못했구나.'], ['???', '우리랑 같이 여기 있자.'], ['???', '다음 사람은… 알아낼 수 있을까.']], voice: [[0, 'fail-1-1'], [1, 'fail-1-2'], [2, 'fail-1-3']] },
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
  locked: '문 하나 열지 못했구려. 그 아씨는 아직 문밖에 서 있을 게요.',
  open: '하인들 말까지는 들었구려. 누가 거짓을 말했는지는 끝내 가리지 못했지만.',
  truth: '그 집의 진실 가까이까지는 갔구려. 찢긴 장은 아직 우물 속에 있소.',
  page: '찢긴 장까지는 찾았구려. 그런데 그 빈칸은… 끝내 채우지 못했소.',
  page2: '아씨의 이름까지 불러 주었구려. 그 밤 아씨가 누구에게 가던 길이었는지만 남았는데.',
};
let r3Stage = 'locked';
const r3FailSubs = () => [['헌책방 주인', '이번에도 끝을 맺지 못했구려…'], ['헌책방 주인', R3_FAIL_AT[r3Stage] || R3_FAIL_AT.locked], ['헌책방 주인', '다음 손님은…\n부디 진실을 밝혀낼 수 있기를.']];

// 게임(iframe)이 클리어 직전에 어느 결말인지 알려 줌 → 탈출 영상이 그 결말로 나옴
let r3Ending = 'normal';
// 게임에서 힌트를 받을 때마다 로비 상단 힌트 횟수 +1 (로비 flow.js 의 window.G 를 그대로 씀 → 점수·기록에도 반영)
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return;
  if (e.data.type === 'r3-ending') r3Ending = e.data.ending;
  if (e.data.type === 'r3-stage' && R3_FAIL_AT[e.data.stage]) r3Stage = e.data.stage;   // 'done'(결말)은 실패 결말이 없어 그대로 둠
  if (e.data.type === 'r3-hint' && G && !G.done) { G.hints++; $('hintCnt').textContent = G.hints; }
  // 게스트가 로그인 안내에 막힌 동안 시계를 멈춤 (가입하는 사이 시간이 다 되지 않게): G.end 가 있으면 로비 시계가 그때에 멈춤 (flow.js clock)
  if (e.data.type === 'r3-wall' && G && !G.done) {
    if (e.data.on) G.end ??= performance.now();
    else if (G.end) { G.t0 += performance.now() - G.end; G.end = null; }
  }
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
  morning: { layers: () => [r3Morning('end-true')], cam: r3Cam([{ z: -80, y: 40 }, { z: 60, y: 120 }]) },
};
// 후일담 단추 소리: 한지 넘기는 녹음 (rooms/room3/sfx/paper1.mp3). 로비 master 로 → 로비 소리 설정을 따름. 못 받으면 로비 기본 소리
let r3PaperBuf;
function r3PaperSound(fallback) {
  (r3PaperBuf ??= fetch('rooms/room3/sfx/paper1.mp3').then((r) => r.arrayBuffer()).then((b) => audio().decodeAudioData(b)).catch(() => null)).then((buf) => {
    if (!buf) return fallback();
    const s = audio().createBufferSource(), g = audio().createGain(); s.buffer = buf; g.gain.value = 0.5; s.connect(g).connect(master); s.start();
  });
}
// 선택지 단추를 띄우고 고른 번호를 돌려줌
function r3EpiAsk(texts) {
  film.el.insertAdjacentHTML('beforeend', `<div class="r3-epi-ask">${texts.map((t, i) => `<button class="btn-sub" data-i="${i}">${esc(t)}</button>`).join('')}</div>`);
  const box = film.el.lastElementChild; raf2().then(() => box.classList.add('go'));
  return new Promise((res) => box.querySelectorAll('button').forEach((b) => (b.onclick = () => { r3PaperSound(SFX.click); box.remove(); res(+b.dataset.i); })));
}
// 서버 AI 가 이 단계 대사·선택지를 씀 (키가 없거나 실패·지연되면 null → 대본 그대로)
async function r3EpiAI(st, picked, prev) {
  try {
    const r = await fetch('/ai/r3-epilogue', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ step: st.step, kind: st.kind, picked, prev, hints: G?.hints }), signal: AbortSignal.timeout(21000) });   // 서버가 AI 12초 + 목소리 만들기 7초까지 기다림
    return r.ok ? await r.json() : null;
  } catch { return null; }
}
async function r3Epilogue() {
  if (busy) return; busy = true; r3PaperSound(SFX.select); fxOpen();
  L().insertAdjacentHTML('beforeend', FILM_HTML); film.el = L().lastElementChild; film.el.querySelector('.skip').remove(); film.skip = false; r3Talk();
  await raf2(); film.el.classList.add('on');
  let st = epiNew(), shown = null, picked = '', prev = [];
  // 후일담 녹음: 대본 글 → 파일 이름 (voice-script.md 의 epi-<단계>-<줄> 과 같은 번호 매김)
  const epiVoice = Object.fromEntries([
    ...EPI_STEPS.flatMap((s) => [...(s.lines || []), ...Object.values(s.first || {}).flat()].map(([, t], i) => [t, `epi-${s.id}-${i + 1}`])),
    ...Object.entries(EPI_ENDS).flatMap(([k, e]) => e.lines.map(([, t], i) => [t, `epi-end-${k}-${i + 1}`])),
  ].filter(([, n]) => n in R3_VOICE));
  r3VoiceLoad(Object.values(epiVoice));
  for (;;) {
    const base = epiView(st), ai = base.done ? null : r3EpiAI(st, picked, prev);   // 장면을 바꾸는 동안 함께 기다림
    if (base.scene !== shown) {   // 장면이 바뀔 때만 암전 → 새 장면
      if (shown) await transOut('fade');
      const sc = R3_EPI_SCENE[base.scene], layers = sc.layers();
      setupScene({ dur: 14000, amb: 'room', bg: r3Back({ bg: '#1d140c', layers, cam: sc.cam }), tint: 'rgba(255,200,140,.06)', layers, cam: sc.cam });
      await transIn('fade'); shown = base.scene;
    }
    const got = await ai, v = epiUseAI(st, base, got);
    // AI 대사가 쓰였으면 서버가 같은 목소리로 읽어 보낸 소리(줄마다 mp3 base64 또는 null)를 미리 풀어 둠. 대본으로 돌아갔으면 녹음을 씀
    const made = await Promise.all(v.lines === got?.lines && Array.isArray(got.voice) ? v.lines.map((_, k) => typeof got.voice[k] === 'string'
      ? audio().decodeAudioData(Uint8Array.from(atob(got.voice[k]), (c) => c.charCodeAt(0)).buffer).catch(() => null) : null) : []);
    for (const [k, [who, text]] of v.lines.entries()) {
      if (k === v.reveal) film.el.classList.add('r3-revealed');
      const el = film.el, gone = () => !el.isConnected;
      if (made[k]) { r3VoicePlay(made[k], gone); await say(who, r3Pad(text, made[k].duration)); continue; }
      const vn = epiVoice[text];   // 녹음은 대본 글과 똑같을 때만 (AI 가 바꿔 쓴 줄엔 안 맞음)
      const at = performance.now();   // 늦게 받아지면(0.3초 넘게) 그 줄은 소리 없이: 자막은 녹음 길이 + 0.3초만 붙잡아 둠
      if (vn) r3VoiceBuf[vn].then((buf) => buf && el.isConnected && performance.now() - at < 300 && r3VoicePlay(buf, gone));
      await say(who, vn ? r3Pad(text, R3_VOICE[vn]) : text);
    }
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
// 목소리 있는 자막: 녹음만큼 붙잡아 두고(r3Pad), 원래 있던 효과 cue 는 자막과의 간격 그대로 뒤로 밀고, 그 자막이 뜨는 시각에 목소리 cue.
// 장면 길이(dur)도 늘어난 자막만큼 늘림 (카메라가 dur 동안 움직임). 영상 첫 장면에서 파일을 미리 받음 (이어 하기로 결말부터 봐도)
for (const f of [R3_CLEAR, R3_TRUE, R3_FAIL]) (f[0].cues ||= []).unshift([0, r3Talk]);
for (const f of [R3_INTRO, R3_CLEAR, R3_TRUE, R3_FAIL]) {
  const names = f.flatMap((s) => (s.voice || []).map(([, n]) => n));
  (f[0].cues ||= []).unshift([0, () => r3VoiceLoad(names)]);
  for (const s of f) {
    if (!s.voice) continue;
    const old = s.subs.map((_, i) => r3SubAt(s, i));
    s.voice.forEach(([i, n, len = R3_VOICE[n]]) => { s.subs[i] = [s.subs[i][0], r3Pad(s.subs[i][1], len)]; });
    const now = s.subs.map((_, i) => r3SubAt(s, i));
    s.cues = (s.cues || []).map(([t, fn]) => { const k = old.findLastIndex((a) => a <= t); return [k < 0 ? t : t + now[k] - old[k], fn]; });
    s.voice.forEach(([i, n]) => s.cues.push([now[i], r3Voice(n, s.subs[i][1])]));
    s.dur = Math.max(s.dur || 6000, r3SubAt(s, s.subs.length) - (s.in === 'cut' ? 0 : 1100));
  }
}
// 카메라는 암전이 다 끝난 뒤에 멈추게 1.5초 더 길게: 멈추는 순간 크롬이 큰 그림을 다시 그려, 아직 밝을 때 멈추면 번쩍임
[R3_INTRO, R3_CLEAR, R3_TRUE, R3_FAIL].flat().filter((s) => s.layers.flat().some((l) => l.r3back)).forEach((s) => {
  s.cam = r3Cam(s.cam); (s.cues ||= []).push([0, (w) => w.getAnimations()[0]?.effect.updateTiming({ duration: s.dur + 3000 })]);
});
[R3_INTRO, R3_CLEAR, R3_TRUE, R3_FAIL].flat().forEach((s) => { s.bg = r3Back(s); });   // 큰 그림 장면의 무대 바닥에 같은 그림 (r3Back)
defineRoom(3, { noEscaped: true, failEnd: r3FailEnd, afterResult: r3AfterResult, story: { intro: R3_INTRO, get clear() { return r3Ending === 'true' ? R3_TRUE : R3_CLEAR; }, get fail() { R3_FAIL[R3_FAIL.length - 1].subs = r3FailSubs(); return R3_FAIL; } } });
