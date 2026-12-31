/* 게임 흐름: 로그인 → 입장 연출 → 게임 → 탈출·실패 연출 → 결과
   영상·효과음·입장 연출(playFilm, SFX, add, fxOpen, wait, raf2, esc, fmt, ROOMS …)은 lobby/js, lobby/rooms 의 파일이 만든 공통 이름을 그대로 씀
   window.G(지금 하는 판)와 window.busy(연출 중)는 3번 방 story.js 도 읽고 고치므로 window 에 둠 */
import { followName, forgetName, myRecords, partsOf, saveEnding, saveRecord, scored, scoreOf, scoreV, sumOf } from './records.js';
import { linking } from './screens/GameLink.jsx';
import { wantIntro } from './screens/Intro.jsx';
import { closeModal, get, set, show } from './store.js';

window.G = null;
window.busy = false;

const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

// 플레이 기록 (관리자 화면용, 회원만): 시작·1분마다·끝날 때. 2번 방은 게임이 스스로 알림
let logAt = 0;
function logPlay(result = 'playing', score = null) {
  if (!get().account || G.i === 1) return;
  logAt = performance.now();
  fetch('/api/play', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ room: G.i + 1, run: G.run, seconds: Math.max(0, Math.round((now() - G.t0) / 1000)), result, score }) }).catch(() => {});
}

/* ---------- 로그인 ---------- */
export function login(nick, account = null, silent = false) {
  if (!silent) { audio(); SFX.select(); }
  if (account) followName(account);
  set({ user: nick, account, saves: {} }); show('scr-select');
  if (account) loadSaves(account);
}
// 게스트가 방 안에서 바로 회원가입·로그인함 (Game.jsx): 화면과 하던 판은 그대로 두고 회원으로만 바꾼 뒤 게임에 알림
export function joinInRoom(account) {
  SFX.select(); closeModal(); followName(account);
  set({ user: account.nickname, account, saves: {} }); loadSaves(account); openRun();
  gameFrame()?.postMessage({ type: 'room-login' }, '*');
}
/* 회원정보(Profile.jsx): 잘 되면 아무것도 안 돌려주고, 안 되면 까닭을 돌려줌 */
async function ask(url, body) {
  try {
    const res = await post(url, body), got = await res.json().catch(() => ({}));
    return res.ok ? got : { error: got.error || '요청을 처리하지 못했어요.' };
  } catch { return { error: '서버에 연결할 수 없어요. 서버가 켜져 있는지 확인해 주세요.' }; }
}
export async function saveProfile(patch) {   // { nickname } 또는 { photo }
  const { error, user: account } = await ask('/api/auth/profile', patch);
  if (error) return error;
  const old = followName(account);
  if (old) ROOMS.forEach((_, i) => {   // 이 탭에서 하던 판도 이어 하게
    try { const v = JSON.parse(sessionStorage.getItem(runKey(i))); if (v?.who === old) sessionStorage.setItem(runKey(i), JSON.stringify({ ...v, who: account.nickname })); } catch {}
  });
  set({ user: account.nickname, account });
}
export const changePassword = async (d) => (await ask('/api/auth/password', d)).error;
export async function withdraw(password) {
  const { error } = await ask('/api/auth/withdraw', { password });
  if (error) return error;
  forgetName(get().account); closeModal(); logout();
}
async function loadSaves(account) {   // 계정 중간 저장이 있으면 카드에 [하던 곳에서 이어 하기]
  try {
    const j = await (await fetch('/api/save')).json();
    if (j.ok && get().account?.id === account.id) set({ saves: Object.fromEntries(Object.entries(j.saves).map(([room, v]) => [room - 1, v])) });
  } catch {}
}
export async function restoreSession() {
  try {
    const res = await fetch('/api/auth/me');
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok && data.user) return login(data.user.nickname, data.user, true);
  } catch { /* 서버 미연결 시 기본 로그인 화면 표시 */ }
  set({ intro: !linking() && wantIntro() });   // 게임이 연 로그인 화면이면 인트로 영상 없이 바로
  show('scr-auth');
}
export function logout() {
  SFX.click();
  fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
  set({ user: null, account: null, saves: {} }); show('scr-auth');
}

/* ---------- 방 입장: 스토리 영상(또는 간단 연출) → 갇힘 → 게임 시작 ---------- */
// 휴대폰(터치)에서 방에 들어갈 때 전체 화면 + 가로 고정을 시도 (안드로이드 크롬 등). 안 되는 기기(아이폰 등)는 세로일 때 #rotateHint 안내가 덮음
// 누른 순간(사용자 동작) 안에서 불러야 해서 enterRoom 첫머리, 연출(await)보다 먼저
export const touch = () => matchMedia('(pointer: coarse)').matches;
async function turn(way) {   // 방향 고정은 전체 화면에서만 됨
  if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
  await screen.orientation?.lock?.(way);
}
function landscape() { if (touch()) turn('landscape').catch(() => {}); }
// 휴대폰을 세로로 들고 있으면 가로가 될 때까지 기다림 (그동안 #rotateHint 안내가 덮음. 조건은 responsive.css 의 #rotateHint 와 같게)
function turned() {
  const upright = matchMedia('(orientation: portrait) and (max-width: 760px) and (pointer: coarse)');
  return new Promise((go) => {
    const check = () => { if (upright.matches) return; upright.removeEventListener('change', check); go(); };
    upright.addEventListener('change', check); check();
  });
}
// 방에서 로비로 나올 때: 휴대폰은 세로로 고정 (전체 화면을 풀면 고정도 풀려서 그대로 둠). 태블릿이나 고정이 안 되는 기기는 가로 고정·전체 화면을 풂 (고정이 안 되는 휴대폰은 #uprightHint 안내가 덮음)
export function toLobby() {
  show('scr-select');
  if (touch() && Math.min(screen.width, screen.height) <= 760 && screen.orientation?.lock) turn('portrait').catch(unlock);
  else unlock();
}
function unlock() {
  if (!document.fullscreenElement) return;
  try { screen.orientation?.unlock?.(); } catch {}
  document.exitFullscreen?.().catch(() => {});
}
// 로비 로고: 새로고침한 것처럼 로비를 처음부터 다시 떠오르게 하고 중간 저장도 다시 받음 (진짜 새로고침은 게스트를 로그인 화면으로 보내므로 안 씀)
export async function reloadLobby() {
  if (busy) return;
  SFX.click(); closeModal(); document.querySelector('#scr-select').scrollTop = 0;
  show(null); await raf2(); show('scr-select');
  if (get().account) loadSaves(get().account);
}
export async function enterRoom(i) {
  if (busy) return; window.busy = true; closeModal(); landscape();
  const r = ROOMS[i]; SFX.select();
  document.body.classList.add('entering'); await turned();   // 영상보다 먼저 가로로
  fxOpen();
  const run = savedRun(i);   // 하다 나간 판이 있으면 입장 연출 없이 그 자리로
  if (!run && settings.anim !== 'short' && r.story.intro.length) {   // '스토리 안보기'이거나 입장 장면이 없는 방(story.js 의 intro 가 빈 배열)은 바로 게임으로
    await playFilm(r.story.intro, { title: [`ROOM ${i + 1}`, r.title, r.subtitle || '그날, 나는 아무것도 몰랐다.'], keep: true });   // 부제는 방 config 의 subtitle (없으면 공통 문구)
    if (r.lockIn) await r.lockIn(r);   // 방마다 갇히는 연출을 따로 둘 수 있음
  }
  startGame(i, run);
  show('scr-game'); document.body.classList.remove('entering'); await wait(250); fxClose(); window.busy = false;
}

/* 하던 판 이어 하기: 다른 페이지로 갔다 와도 같은 판 번호·쓴 시간·힌트로 다시 엶.
   ① 이 탭의 자동 저장(sessionStorage, 탭을 닫으면 사라짐) ② 없으면 계정의 [중간 저장](서버 game_saves, 같은 계정이면 어디서든)
   iframe 게임은 주소의 ?run= 으로 자기 저장을 찾음. 중간 저장에 든 게임 상태는 sessionStorage 'esc_game_<run>' 으로 건네줌 */
const runKey = (i) => `esc_run_${i}`;
const now = () => G.end ?? performance.now();   // 끝난 판은 끝난 때에 멈춤
const runData = () => ({ id: G.run, serverRun: G.serverRun, spent: now() - G.t0, hints: G.hints, freeHints: G.freeHints });
export function savedRun(i) {
  const { user, account, saves } = get();
  try { const v = JSON.parse(sessionStorage.getItem(runKey(i))); if (v && v.who === user) return v; } catch {}
  return (account && saves[i]) || null;
}
function saveRun() {
  try { sessionStorage.setItem(runKey(G.i), JSON.stringify({ who: get().user, ...runData() })); } catch {}
}
function endRun() {   // 탈출·실패로 판이 끝남 → 이 탭 자동 저장을 지움
  G.end = performance.now(); G.done = true;
  sessionStorage.removeItem(runKey(G.i));
}
function dropSave(i) {   // 계정 중간 저장도 지움
  const { [i]: _, ...saves } = get().saves; set({ saves });
  if (get().account) fetch(`/api/save?room=${i + 1}`, { method: 'DELETE' }).catch(() => {});
}
// 점수 서버에 판을 알림 (회원만, 2번 방은 따로 함). 게스트가 방 안에서 가입했을 때도 부름
async function openRun() {
  const g = G;
  if (!g || g.done || g.serverRun || g.i === 1 || !get().account) return;
  try {
    const res = await post('/api/scores/start', { room: g.i + 1 }), data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) g.serverRun = data.run;
  } catch {}
}
async function startGame(i, run) {
  window.G = { i, hints: run?.hints || 0, freeHints: run?.freeHints || 0, t0: performance.now() - (run?.spent || 0), done: false, run: run?.id || String(Date.now()), serverRun: run?.serverRun || null };
  if (run?.game) try { sessionStorage.setItem(`esc_game_${G.run}`, JSON.stringify(run.game)); } catch {}   // 중간 저장의 게임 상태를 iframe 에 건넴
  await openRun();
  set({ run: G }); logPlay();
}

/* ---------- 게임 화면 ---------- */
export const gameFrame = () => document.querySelector('#stage iframe.game')?.contentWindow;

// 상단 시계. 게임이 제 시계를 알려 오면(room-time, 1·4번 방) 그 시계를 그대로 보여 줌: 게임 안 벌칙으로 줄어든 시간까지 맞음. up = 제한 없이 흐르는 경과 시간
export function clock(G) {
  const r = ROOMS[G.i], gt = G.gameTime, at = G.end ?? performance.now();
  const left = Math.max(0, (r.time || TIME_LIMIT) - (at - G.t0) / 1000);   // 방마다 제한 시간을 따로 둘 수 있음 (초)
  return {
    text: gt ? fmt(gt.left ?? gt.up) : r.gameClock ? '--:--' : fmt(left),   // 게임 시계를 쓰는 방은 첫 알림 전 로비 시계를 잠깐 보이지 않게
    warn: gt ? gt.left != null && gt.left < 60 : left < 60,
    up: !!gt && gt.left == null,   // 방 CSS 가 '경과'/'남은 시간' 이름표를 바꿀 수 있게
    wait: !gt && !!r.gameClock,
    over: gt ? gt.left === 0 && at - gt.zeroAt > 90000 : left <= 0,   // 게임 시계가 0이 되면 게임이 결말 뒤 escape-fail 을 보냄 → 이건 그게 안 올 때의 안전장치
  };
}
export function tick() {   // 0.25초마다 (Game.jsx)
  if (!G || G.done) return;
  if (performance.now() - logAt > 60000) logPlay();
  saveRun();   // 페이지를 떠나 있는 동안엔 시간이 흐르지 않음 (마지막으로 저장된 쓴 시간에서 이어 감)
  if (clock(G).over) failRoom();
}
// 로비로: 하던 판은 이 탭 자동 저장에 남아 카드에서 [하던 곳에서 이어 하기]
export function goHome() {
  if (!G || busy) return;
  SFX.click(); saveRun(); logPlay(); window.G = null; set({ run: null }); toLobby();
}
// 중간 저장 (회원 계정만): 로비 판 정보 + 게임(iframe) 상태를 서버에. 같은 계정이면 다른 기기·나중에도 카드에서 이어 함
export async function saveToAccount() {
  const i = G.i, data = { ...runData(), game: await askGameState() };
  try {
    if (!(await post('/api/save', { room: i + 1, data })).ok) return false;
  } catch { return false; }
  set({ saves: { ...get().saves, [i]: data } });
  return true;
}
// 게임(iframe)에 지금 상태를 물음: { type: 'save-request' } → { type: 'save-state', data }. 답이 없으면 null (로비 정보만 저장)
function askGameState() {
  const f = gameFrame(); if (!f) return null;
  return new Promise((done) => {
    const on = (e) => { if (e.source === f && e.data?.type === 'save-state') { off(); done(e.data.data ?? null); } };
    const off = () => { removeEventListener('message', on); clearTimeout(t); };
    const t = setTimeout(() => { off(); done(null); }, 1500);
    addEventListener('message', on); f.postMessage({ type: 'save-request' }, '*');
  });
}
// 팀원 게임(iframe)이 보내는 신호. 어떤 결말을 봤는지도 기록 ([?] 안내 창의 결말 공개용): room-ending 의 id, 1번 방은 escape-fail 의 reason, 탈출은 'clear'
export function onGameMessage(e) {
  const d = e.data; if (!d || !G || G.done) return;
  // 진짜 게임 iframe에서 온 신호가 아니면(콘솔에서 친 window.postMessage 등) 전부 무시!
  if (e.source !== gameFrame()) return;

  const ending = (id) => saveEnding(get().user, G.i, id);
  if (d.type === 'escape-clear') {
    const end = d.ending || d.endingId || 'clear';
    // 여기서는 ending(end)를 바로 부르지 않고, clearRoom() 안에서 서버 검증 성공 후에만 저장!
    clearRoom(end, Math.max(0, Math.floor(Number(d.wrong)) || 0));
  }
  else if (d.type === 'room-ending') ending(d.id);
  else if (d.type === 'escape-fail') { ending(d.reason); failRoom('lose'); }
  else if (d.type === 'room-hint') {
    G.hints++;
    if (d.free) G.freeHints++;
    // 유료 힌트일 때 서버에도 즉시 기록해서, 나중에 paid: 0 으로 속이지 못하게 함
    else if (get().account && G.i !== 1 && G.serverRun) {
      post('/api/scores/hint', { run: G.serverRun }).catch(() => {});
    }
  }
  else if (d.type === 'room-time') {
    const n = Number(d.left ?? d.up), was = G.gameTime;
    if (!Number.isFinite(n) || n < 0 || n > 36000) return;
    G.gameTime = d.left != null ? { left: Math.floor(n), zeroAt: n === 0 ? (was?.left === 0 ? was.zeroAt : performance.now()) : 0 } : { up: Math.floor(n) };
  }
}
// 탈출/실패 소식을 [전체] 채팅에 공지
const announce = (kind, time = '') => post('/chat/event', { kind, nick: get().user, room: G.i + 1, title: ROOMS[G.i].title, time }).catch(() => {});

/* ---------- 실패: 영원히 갇히는 스토리 → 끝없는 미궁 ---------- */
export async function failRoom(why = 'time') {
  if (!G || G.done || busy) return;
  window.busy = true; endRun(); dropSave(G.i); logPlay('fail'); SFX.boom();
  if (why !== 'lose') saveEnding(get().user, G.i, 'fail');   // 포기·시간 초과. 게임에서 진 결말은 게임이 알려 준 id 로 이미 기록
  announce('fail');
  fxOpen();
  const r = ROOMS[G.i], scenes = r.story.fail;
  if (settings.anim !== 'short' && scenes.length) await playFilm(scenes, { keep: !!r.failEnd });   // 자기 끝 화면이 있는 방은 마지막 장면을 남겨 둠
  const choice = r.failEnd ? await r.failEnd(why) : 'select';   // 별도의 room 화면 없다면 컷신 후 바로 로비로
  fxClose(); window.busy = false;
  if (choice === 'retry') enterRoom(G.i); else toLobby();
}

/* ---------- 탈출 연출 → 결과 ---------- */
export async function clearRoom(ending, wrong = 0) {   // ending: 게임이 알려 준 결말 id
  if (!G || G.done || busy) return; window.busy = true; endRun();
  const { user, account } = get(), r = ROOMS[G.i], { i: room, hints, freeHints: free } = G;
  let time = Math.round((G.end - G.t0) / 1000), parts = partsOf(r, { time, hints: hints - free, wrong, ending });
  let score = parts ? sumOf(parts) : scoreOf(r, time, hints - free, TIME_LIMIT);
  const best = Math.max(0, ...scored(myRecords(user)).filter((x) => x.room === room).map((x) => x.score));

  if (account && room !== 1) {
    try {
      const res = await post('/api/scores/clear', {
        run: G.serverRun,
        room: room + 1,
        paid: hints - free,
        ending: ending || 'clear',
        time,
        wrong,
        score,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status < 500) dropSave(room);   // 서버·DB 가 잠깐 멈춘 것이면 중간 저장은 남겨 그 자리부터 다시 할 수 있게
        alert(data.error || '클리어 기록을 저장하지 못했어요.');
        fxClose(); window.busy = false;
        return toLobby();
      }
      score = data.score;
      time = data.time;
    } catch {
      alert('서버와 연결할 수 없어 기록을 저장하지 못했어요.');
      fxClose(); window.busy = false;
      return toLobby();
    }
  }

  dropSave(room);
  saveEnding(user, room, ending);
  saveRecord(user, { room, time, hints, free, score, at: Date.now(), v: scoreV(room) });
  announce('clear', fmt(time)); logPlay('clear', score);

  fxOpen();
  const light = () => { add(`<div class="light"></div>`); add(`<div class="rays"></div>`); };
  const story = settings.anim !== 'short';   // '스토리 안보기'는 탈출 연출도 없이 바로 결과 화면
  const scenes = r.story[ending] || r.story.clear || [];   // 결말 id 와 이름이 같은 장면이 있으면 그것을 (1번 방 clear_defend 등), 없으면 공통 clear
  if (story && scenes.length) {
    // 🎬 진실: 내가 왜 갇혔는지 스토리 영상 → 빛 속으로 탈출
    await playFilm(scenes, { title: ['EPILOGUE', '나는 왜 갇혔을까', r.title] });
    if (!r.noEscaped) light();   // noEscaped 방은 빛 번쩍임 없이 영상 끝 → 결과 화면
  } else if (story) {   // 탈출 장면이 없는 방은 철창·문 연출
    light();
    const dl = add(`<div class="door l"></div>`), dr = add(`<div class="door r"></div>`);
    const bars = add(`<div class="bars go">${'<div class="bar"></div>'.repeat(11)}</div>`);
    bars.querySelectorAll('.bar').forEach((b, k) => b.style.transitionDelay = `${(10 - k) * 0.03}s`);
    add(`<div class="caption" style="z-index:25">잠금 해제</div>`);
    SFX.unlock(); await wait(500);
    bars.classList.remove('go'); bars.classList.add('lift'); SFX.clang();
    await wait(900);
    dl.classList.add('go'); dr.classList.add('go'); SFX.whoosh();
    await wait(700);
  }
  if (story && !r.noEscaped) {   // 방이 원하면 ESCAPED! 장면 없이 바로 결과 화면
    const t = add(`<div class="escaped"><h2 class="serif">ESCAPED!</h2><p>${esc(r.title)} 탈출 성공 · ${fmt(time)}</p></div>`);
    await raf2(); t.classList.add('go'); FX.start(null); FX.burst(); SFX.fanfare();
    await wait(2000);
    add(`<div class="caption" style="z-index:25;color:#2a1d0a;text-shadow:none">원래 세계로 돌아갑니다…</div>`);
    await wait(700);
    const fl = add(`<div class="flash"></div>`); await raf2(); fl.classList.add('go');
    await wait(800);
  }
  set({ result: { id: G.run, room, time, score, parts, hints, free, newBest: score > best } });
  show('scr-result'); await wait(200); fxClose(); window.busy = false;
}
