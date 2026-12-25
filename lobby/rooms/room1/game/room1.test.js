/* 1번 방 점수·정답·저장 점검 (화면·AI 는 부르지 않음):  node lobby/rooms/room1/game/room1.test.js */
const assert = require('assert');

// 브라우저 흉내: 저장소와 1초 시계만 있으면 됨. 화면 요소는 없는 셈
const box = {};
let tick = null, modals = [];
Object.assign(global, {
  window: global, parent: global, addEventListener() {},
  document: { getElementById: () => null },
  setInterval: (f) => { tick = f; return 1; }, clearInterval: () => { tick = null; },
  ROOM1_ITEMS: {}, ZDAudio: { FX: { alarm() {} } },
  ZDUI: { say() {}, closeModal() {}, openModal: (title) => modals.push(title) },
});
Object.defineProperty(global, 'localStorage', { configurable: true, value: { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = String(v); }, removeItem: (k) => { delete box[k]; } } });
require('./core/score.js');
require('./data/scenes.js');
const { calculate } = global.Room1Score, D = global.ROOM1_SCENES;

/* ---------- 점수 ---------- */
{ const at = (...a) => { const r = calculate(...a); return [r.score, r.stars]; };
  assert.deepStrictEqual(at(0), [1000, 3]);
  assert.deepStrictEqual(at(5400), [1000, 3]);            // 90분까지는 안 깎임
  assert.deepStrictEqual(at(5459), [1000, 2]);            // 1분을 채워야 10점
  assert.deepStrictEqual(at(5460), [990, 2]);
  assert.deepStrictEqual(at(5400, 1), [900, 2]);
  assert.deepStrictEqual(at(5460, 1), [890, 1]);
  assert.deepStrictEqual(at(999999, 99), [100, 1]);       // 최저 100점
  const all = { southDiaryRead: true, underBedDiaryRead: true, westPlantInspected: true, northClockChecked: true, f2LightsSolved: true, southMatInspected: true };
  const two = calculate(5400, 1, { southDiaryRead: true, southMatInspected: true, alertLevel: 1 });
  assert.deepStrictEqual([two.subCount, two.subBonus, two.score], [2, 40, 940]);
  assert.strictEqual(calculate(5400, 3, { ...all, alertLevel: 1 }).subBonus, 100);   // 조사 보너스는 100점까지
  assert.strictEqual(calculate(5400, 3, { ...all, alertLevel: 0 }).score, 850);      // 무실수는 따로 50점
  assert.strictEqual(calculate(60, 0, { ...all, alertLevel: 0 }).score, 1000);       // 보너스가 있어도 1000점까지
  assert.strictEqual(calculate(60, 0, { ...all, alertLevel: 0 }).title, '고스트 해커');
  assert.strictEqual(calculate(60, 1, { ...all, alertLevel: 0 }).title, '완벽주의 프로파일러');
  assert.deepStrictEqual([calculate(2700).title, calculate(2701).title, calculate(2700, 1).title], ['속전속결 탈출러', '사건 추적자', '사건 추적자']);
}

/* ---------- 시드마다: 화면에 보이는 단서로 정답이 풀림 ---------- */
const answers = (s) => ({ tablet: s.tabletPinText, attic: s.atticPinText, tape: `${s.tapeSpeed}|${s.tapeFreq}`, dial: s.dialText, vault: s.vaultPinText, otp: s.otpText, passcode: s.passcodeText });
D.SEEDS.forEach((s, n) => {
  assert.strictEqual(s.id, n);
  for (const [key, text] of Object.entries(answers(s))) {
    assert.ok(D.verify(n, key, text), `시드 ${n} ${key}`);
    assert.ok(D.verify(n, key, `  ${text.toLowerCase()} `), `시드 ${n} ${key}: 앞뒤 빈칸·소문자`);
    for (const wrong of ['', null, undefined, `${text}1`]) assert.ok(!D.verify(n, key, wrong), `시드 ${n} ${key}: ${wrong}`);
    assert.ok(!D.verify((n + 1) % D.SEEDS.length, key, text), `시드 ${n} ${key}: 다른 시드에선 틀림`);
  }
  // 태블릿 번호 = 영수증 시각 + 시차 + 벽시계 보정
  const [h, m] = s.receipt1Time.split(':').map(Number), fix = Number(s.clockOffsetText.match(/보정: \+(\d+)분/)[1]);
  const t = (h + s.tzOffset) * 60 + m + fix;
  assert.strictEqual(String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0'), s.tabletPinText, `시드 ${n} 태블릿`);
  assert.strictEqual(s.hopDigits.join(''), s.vaultPinText, `시드 ${n} 금고`);
  assert.deepStrictEqual([...s.ventOrderText.matchAll(/\(([A-Z]{2})\)/g)].map((x) => x[1]), s.ventOrder, `시드 ${n} 배전함 나사`);
  // 5×5 마방진: 힌트의 숫자를 빈칸에 차례로 넣으면 1~25 가 한 번씩, 가로·세로·대각선 합이 모두 65
  const hints = s.magicHint.split(' / ').map((row) => (row.split(':')[1].match(/\d+/g) || []).map(Number));
  const grid = [0, 1, 2, 3, 4].map((r) => s.magicGrid.slice(r * 5, r * 5 + 5).map((c) => (c.locked ? c.val : hints[r].shift())));
  assert.ok(hints.every((row) => !row.length), `시드 ${n} 남는 힌트 없음`);
  assert.deepStrictEqual(grid.flat().sort((a, b) => a - b), Array.from({ length: 25 }, (_, i) => i + 1), `시드 ${n} 마방진 숫자`);
  const five = [0, 1, 2, 3, 4], sum = (cells) => cells.reduce((a, b) => a + b, 0);
  const lines = [...grid, ...five.map((c) => grid.map((row) => row[c])), five.map((i) => grid[i][i]), five.map((i) => grid[i][4 - i])];
  lines.forEach((line, i) => assert.strictEqual(sum(line), 65, `시드 ${n} 마방진 ${i}번째 줄`));
});
assert.ok(D.verify(0, 'tape', '1.5X | 104.70') && D.verify(0, 'dial', '14-28-9'));   // 0 을 더 붙이거나 빼도 같은 값
assert.strictEqual(D.getSeed(99), D.SEEDS[0]);   // 없는 시드는 첫 시드

/* ---------- 고르는 문제: 정답이 꼭 하나 ---------- */
D.financeHops.forEach((hop, i) => {   // 프록시 아님 + 50ms 미만 + 빈 서명(0x00) 아님
  const ok = hop.options.filter(({ amount }) => !amount.includes('PROXY') && Number(amount.match(/Ping: (\d+)ms/)[1]) < 50 && !amount.endsWith('SIG-0x00'));
  assert.deepStrictEqual(ok.map((o) => o.acc), [hop.answerAcc], `${i + 1}차 노드`);
});
D.packetDefenseStages.forEach((st) => assert.strictEqual(st.options.filter((o) => o.safe).length, 1, st.title));

/* ---------- 장면: 누를 자리가 그림 안에 있고, 이어진 장면이 실제로 있음 ---------- */
Object.values(D.floors).forEach((f) => f.order.forEach((k) => assert.ok(D.scenes[k], k)));
for (const [k, sc] of Object.entries(D.scenes)) {
  assert.ok(D.floors[sc.floor], k);
  if (sc.isSingleView) assert.ok(D.scenes[sc.backScene], `${k} 돌아갈 곳`);
  assert.strictEqual(new Set(sc.hotspots.map((p) => p.id)).size, sc.hotspots.length, `${k} 겹치는 id`);
  sc.hotspots.forEach((p) => assert.ok(p.x >= 0 && p.y >= 0 && p.w > 0 && p.h > 0 && p.x + p.w <= 100 && p.y + p.h <= 100, `${k} ${p.id}`));
}

/* ---------- 상태: 저장·이어 하기 ---------- */
function boot() {   // 페이지를 새로 연 것처럼 (저장소는 그대로)
  delete require.cache[require.resolve('./core/state.js')];
  require('./core/state.js');
  return global.ZDState;
}
const KEY = boot().SAVE_KEY, clear = () => { for (const k in box) delete box[k]; modals = []; };
{ clear();
  const a = boot(); assert.strictEqual(a.loadProgress(), false);   // 저장 없음
  Object.assign(a.state, { items: ['uv_light'], selectedItem: 'uv_light', elapsedSec: 77, seedId: 2, paused: true });
  a.state.consumedItems.add('battery'); a.saveProgress();
  const b = boot(); assert.strictEqual(b.loadProgress(), true);
  assert.deepStrictEqual([b.state.items, b.state.selectedItem, b.state.elapsedSec, b.state.seedId], [['uv_light'], 'uv_light', 77, 2]);
  assert.ok(b.state.consumedItems instanceof Set && b.state.consumedItems.has('battery'));
  assert.strictEqual(b.state.paused, false);   // 멈춤은 저장하지 않음
  // 저장을 손으로 고치면 받지 않음
  const env = JSON.parse(box[KEY]); env.payload = env.payload.replace('"elapsedSec":77', '"elapsedSec":1'); box[KEY] = JSON.stringify(env);
  const c = boot(); assert.strictEqual(c.loadProgress(), false); assert.strictEqual(c.state.elapsedSec, 0);
}
{ clear();   // 깨진 저장: 멈추지 않고 새로 시작
  const warn = console.warn; console.warn = () => {};
  for (const bad of ['글자', 'null', '{}', '{"payload":3}', '{"payload":"null"}', '{"payload":"{"}']) { box[KEY] = bad; assert.strictEqual(boot().loadProgress(), false, bad); }
  console.warn = warn;
}
{ clear();   // 모양이 틀린 칸은 기본값으로 고침
  box[KEY] = JSON.stringify({ payload: JSON.stringify({
    seedId: 99, items: ['fuse_chip_a'], selectedItem: 'ghost', breakers: [true], dialValues: null, jugs: 'x', magicGrid: [], notes: 3,
    patchVeilValues: { ir: 'abc', emi: '33' }, restoredEvidence: { film_reel: 1 }, zeroChatLog: [{ role: 'user', text: '안녕' }, { role: 'evil', text: 'x' }, null],
  }) });
  const { state: s, loadProgress } = boot(); assert.strictEqual(loadProgress(), true);
  assert.strictEqual(s.seedId, 0); assert.strictEqual(s.selectedItem, null);   // 갖고 있지 않은 물건은 고를 수 없음
  assert.deepStrictEqual([s.breakers, s.dialValues, s.jugs, s.notes], [[false, false, false, false], [0, 0, 0], [16, 0, 0, 0], []]);
  assert.deepStrictEqual(s.magicGrid, D.SEEDS[0].magicGrid);
  assert.deepStrictEqual(s.patchVeilValues, { ir: 10, emi: 33, mag: 80 });
  assert.deepStrictEqual(s.restoredEvidence, { crumpled_alibi: false, patch_sheet: false, film_reel: true, zero_discard_order: false, kernel_patch_note: false });
  assert.deepStrictEqual(s.zeroChatLog, [{ role: 'user', text: '안녕' }]);
}

/* ---------- 상태: 실수·시계·단서 ---------- */
{ clear();
  const z = boot(), s = z.state;
  z.registerMistake(); assert.deepStrictEqual([s.alertLevel, s.timeLeft], [1, z.PURSUIT_DURATION_SEC]);   // 추격 전엔 시간이 안 깎임
  s.pursuitActive = true; z.registerMistake(); assert.strictEqual(s.timeLeft, z.PURSUIT_DURATION_SEC - z.WRONG_TIME_PENALTY_SEC);
  s.timeLeft = 10; z.registerMistake(); assert.strictEqual(s.timeLeft, 0);   // 0 아래로는 안 내려감
  z.registerMistake(); assert.ok(!s.gameOver && box[KEY]);
  z.registerMistake(); assert.ok(s.gameOver && !box[KEY]); assert.match(modals.join(), /영구 락다운/);   // LV.5: 끝나고 저장도 지움
  z.registerMistake(); z.saveProgress(); assert.strictEqual(s.alertLevel, z.MAX_ALERT_LEVEL); assert.ok(!box[KEY]); assert.strictEqual(modals.length, 1);
}
{ clear();
  const { state: s } = boot();
  tick(); tick(); assert.strictEqual(s.elapsedSec, 2);
  s.paused = true; tick(); assert.strictEqual(s.elapsedSec, 2);
  Object.assign(s, { paused: false, pursuitActive: true, timeLeft: 2 });
  tick(); assert.deepStrictEqual([s.timeLeft, s.elapsedSec, s.gameOver], [1, 2, false]);   // 추격 중엔 남은 시간이 줄어듦
  tick(); assert.ok(s.gameOver); assert.strictEqual(tick, null); assert.match(modals.join(), /자동 파기/);
}
{ clear();
  const z = boot(), s = z.state;
  z.addNote('k', '제목', '내용'); z.addNote('k', '또', '또'); assert.deepStrictEqual(s.notes, [{ key: 'k', title: '제목', detail: '내용' }]);
  assert.strictEqual(z.isNoteUsed('없는 단서'), false);
  s.restoredEvidence.film_reel = true; assert.ok(!z.isNoteUsed('clue_f2_timeline'));   // 물증 둘이 다 있어야 다 쓴 단서
  s.restoredEvidence.patch_sheet = true; assert.ok(z.isNoteUsed('clue_f2_timeline'));
  s.booksInstalled = [1, 2, 3, 4]; assert.ok(!z.isNoteUsed('clue_west_plant'));
  s.booksInstalled = [5, 4, 3, 2]; assert.ok(z.isNoteUsed('clue_west_plant'));
}

/* ---------- 물건: 표와 조합, 그림 파일 ---------- */
require('./data/items.js');
{ const fs = require('fs'), path = require('path'), I = global.ROOM1_ITEMS;
  const there = (f) => fs.existsSync(path.join(__dirname, f));
  for (const [id, it] of Object.entries(I)) {
    assert.strictEqual(it.id, id); assert.ok(it.name && it.icon && it.desc, id);
    assert.ok(['tool', 'evidence'].includes(it.category), id); assert.ok(there(it.image), `${id} ${it.image}`);
  }
  for (const [k, sc] of Object.entries(D.scenes)) for (const f of [sc.image, sc.chargedImage].filter(Boolean)) assert.ok(there(f), `${k} ${f}`);
  assert.deepStrictEqual(Object.keys(I).filter((id) => I[id].category === 'evidence').sort(), [...boot().EVIDENCE_IDS].sort());
  const parts = global.ROOM1_RECIPES.flatMap(({ a, b, result }) => { assert.ok(I[result] && !I[result].combinable, result); return [a, b]; });
  assert.strictEqual(new Set(parts).size, parts.length);   // 한 재료는 한 조합에만
  assert.deepStrictEqual(Object.keys(I).filter((id) => I[id].combinable).sort(), [...parts].sort());   // 조합할 수 있다는 물건은 모두 짝이 있음
}

/* ---------- AI ZERO: 서버가 안 될 때의 대답 ---------- */
require('./core/zero_ai.js');
const Zero = global.ZeroAI, secrets = (s) => [s.tabletPinText, s.atticPinText, s.vaultPinText, s.otpText, s.passcodeText, s.dialText, s.tapeFreq, s.f1SubCircuitText];
const noSecret = (text, s) => secrets(s).forEach((x) => assert.ok(!text.includes(x), `시드 ${s.id}: 정답 ${x} 이(가) 드러남`));
D.SEEDS.forEach((seed) => {
  clear();
  const z = boot(), s = z.state, say = (q) => { const t = Zero.getLocalFallbackReply(q); noSecret(t, seed); return t; };
  s.seedId = seed.id;
  // 진행한 만큼 다음 할 일이 바뀜
  const steps = [[null, /결제 흔적/], ['tabletUnlocked', /광원/], ['uvBoardScanned', /높은 곳/], ['atticUnlocked', /수식/], ['f2RelayAligned', /릴레이의 잠금/], ['f1SubBreakerSolved', /서재/],
    ['vaultUnlocked', /해치/], ['b1Unlocked', /심층 코어/], ['deepCoreReassembled', /복구 코드/], ['emergencyOtpIssued', /아날로그 기록/]];
  for (const [flag, re] of steps) { if (flag) s[flag] = true; assert.match(say('다음은?'), re, String(flag)); }
  s.restoredEvidence.film_reel = true; assert.match(say('다음은?'), /무결성/);
  s.snifferDone = true; assert.match(say('다음은?'), /전력 복구/);
  // 타임라인: 찾은 시각 단서만큼만 말함
  assert.match(say('🕵️ 단서 타임라인 분석'), /영수증부터/);
  z.addNote('clue_receipt_time', 't', 'd'); assert.ok(say('시간').includes(seed.receipt1Time));
  z.addNote('clue_audit_time', 't', 'd'); assert.ok(say('시간').includes(seed.intrusionTime));
});
{ clear();
  const { state: s } = boot(), say = Zero.getLocalFallbackReply;
  assert.strictEqual(say('🔧 단서 복원 위치').split(' / ').length, 5);
  s.restoredEvidence.film_reel = true; assert.doesNotMatch(say('어디서 복원해?'), /필름 릴/);
  // 탈출 방법: 코드기 → 증거 → 전력 → 문
  assert.match(say('🚪 탈출 방법'), /탈출 코드기/); s.snifferDone = true; assert.match(say('탈출 방법'), /핵심 증거가 남아/);
  for (const id in s.restoredEvidence) s.restoredEvidence[id] = true;
  assert.match(say('복원 위치'), /모두 완료/);
  assert.match(say('탈출 방법'), /전력을 복구/); s.powerRestored = true; assert.match(say('탈출 방법'), /최종 패스워드/);
  // 비상 OTP: 추격 전 → 발급 → 필름 → 입력
  assert.match(say('🚨 1F PC 동결 해제법'), /동결 상태가 아닙니다/);
  Object.assign(s, { pursuitActive: true }); s.restoredEvidence.film_reel = false;
  assert.match(say('OTP'), /먼저 발급/); s.emergencyOtpIssued = true; assert.match(say('otp'), /필름 릴/); s.restoredEvidence.film_reel = true; assert.match(say('otp'), /3단계 검증/);
  assert.match(say('🤖 넌 누구야?'), /\[ZERO\]/);
  s.alertLevel = 2; assert.doesNotMatch(say('otp'), /^\[경고/); s.alertLevel = 3; assert.match(say('otp'), /^\[경고/);
}

/* ---------- 심문: 진술 성향 → 결말, 실수, 로비에 알리는 점수 ---------- */
let body = null;   // 지금 떠 있는 창. 단추는 그려진 글(data-opt, data-ev)에서 찾음
function fakeBody(html) {
  const one = {}, many = {};
  return { innerHTML: html, one, many,
    querySelector: (sel) => (one[sel] ??= {}),
    querySelectorAll(sel) { const key = sel.slice(1, -1); return (many[key] = [...this.innerHTML.matchAll(new RegExp(`${key}="([^"]+)"`, 'g'))].map((m) => ({ dataset: { [key.slice(5)]: m[1] } }))); } };
}
global.ZDUI.openModal = (title, html, render) => { modals.push(title); body = fakeBody(html); render?.(body); };
Object.assign(global.ZDAudio.FX, { click() {}, error() {}, success() {} });
require('./puzzles/interrogation.js');
function court(o = {}) {   // 물증 다섯을 모두 찾아 복원하고 심문실에 앉음
  clear();
  const z = boot(), s = z.state;
  Object.assign(s, { items: [...z.EVIDENCE_IDS], alertLevel: 1 }, o);
  for (const id of z.EVIDENCE_IDS) s.restoredEvidence[id] = true;
  global.ZD = { ...z, hasEverObtained: (id) => s.items.includes(id) || s.consumedItems.has(id) };
  global.ZDInterrogation.openPoliceInterrogation();
  return { z, s };
}
const press = (key, value) => body.many[`data-${key}`].find((b) => b.dataset[key] === String(value)).onclick();
const submit = () => body.one['#policeAnswerBtn'].onclick(), feedback = () => body.one['#policeFeedback'].innerHTML;
const answer = (stance, ev) => { press('opt', stance === 'defend' ? 0 : 1); press('ev', ev); submit(); };
const d = 'defend', a = 'accuse';
for (const [stances, ending, stance] of [[[d, d, d, d, d], 'clear_defend', 'defend'], [[a, d, d, d, d], 'clear_defend', 'defend'], [[a, a, a, a, d], 'clear_accuse', 'accuse'],
  [[d, d, d, a, a], 'clear_neutral', 'neutral'], [[a, d, a, d, a], 'clear_neutral', 'neutral']]) {
  // 추격 전 5000초 + 추격 중 쓴 460초 = 5460초, 힌트 6번(유료 1번) → 1000 - 10 - 100
  const { z, s } = court({ elapsedSec: 5000, pursuitActive: true, timeLeft: 260, hintsUsed: 6 }), at = stances.join();
  stances.forEach((x, i) => answer(x, z.EVIDENCE_IDS[i]));
  assert.ok(s.cleared, at); assert.strictEqual(s.endingStance, stance, at); assert.strictEqual(s.policeMistakes, 0);
  for (let i = 0; i < 5 && !body.one['#trueEndLobbyBtn']; i++) body.one['#nextCutsceneBtn'].onclick();   // 컷신을 끝까지 넘김
  assert.match(body.innerHTML, /890 \/ 1000 PT/); assert.match(body.innerHTML, /RANK A/); assert.match(body.innerHTML, /91:00/);
  const sent = []; global.parent = { postMessage: (m) => sent.push(m) };
  body.one['#trueEndLobbyBtn'].onclick(); global.parent = global;
  assert.deepStrictEqual(sent, [{ type: 'escape-clear', roomId: 1, endingId: ending, score: 890 }], at);
  assert.ok(!box[z.SAVE_KEY], '끝난 판의 저장은 지움'); assert.strictEqual(JSON.parse(box.room1_custom_scores).length, 1);
}
{ const { z, s } = court(), [first, second] = z.EVIDENCE_IDS;
  submit(); assert.match(feedback(), /모두 선택/);
  s.restoredEvidence[first] = false; answer(d, first); assert.match(feedback(), /복원되지 않았습니다/);   // 복원 안 한 단서: 실수로 세지 않음
  assert.deepStrictEqual([s.policeRound, s.policeMistakes], [0, 0]);
  s.restoredEvidence[first] = true; answer(d, first); assert.strictEqual(s.policeRound, 1);
  answer(d, first); assert.match(feedback(), /이미 제출한/); assert.deepStrictEqual([s.policeRound, s.policeMistakes], [1, 0]);
  answer(d, z.EVIDENCE_IDS[4]); assert.match(feedback(), /실수 1\/3/); assert.strictEqual(s.policeRound, 1);
  answer(d, second); assert.strictEqual(s.policeRound, 2);
  answer(d, z.EVIDENCE_IDS[4]); assert.ok(!s.gameOver);
  answer(d, z.EVIDENCE_IDS[4]); assert.ok(s.gameOver && !s.cleared); assert.match(modals.join(), /공범 의심 구속/); assert.ok(!box[z.SAVE_KEY]);   // 세 번째 실수
}

/* ---------- AI ZERO: 서버에 보내는 말 (보내는 함수는 가짜) ---------- */
(async () => {
  clear();
  const { state: s } = boot(), real = global.fetch, sent = [];
  const context = { sceneBadge: '1F · 남쪽 출입구', inventoryNames: '없음', noteTitles: '없음', maxAlertLevel: 5 };
  let reply = () => ({ ok: true, json: async () => ({ reply: ' 알겠습니다. ' }) });
  global.fetch = async (url, o) => { sent.push([url, JSON.parse(o.body)]); return reply(); };
  const ask = () => Zero.ask('다음은?', s, context);
  const goal = async () => { await ask(); return sent.at(-1)[1].systemPrompt; };
  try {
    global.location = { protocol: 'file:' };
    assert.match(await ask(), /결제 흔적/); assert.strictEqual(sent.length, 0);   // 파일로 연 게임은 서버를 부르지 않음
    global.location = { protocol: 'http:' };
    s.zeroChatLog = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? 'zero' : 'user', text: `말${i}` }));
    assert.strictEqual(await ask(), '알겠습니다.');
    assert.strictEqual(sent[0][0], '/ai/zero-chat');
    assert.deepStrictEqual(sent[0][1].messages.map((m) => m.content), [2, 3, 4, 5, 6, 7, 8, 9].map((i) => `말${i}`));   // 최근 8마디만
    assert.deepStrictEqual(sent[0][1].messages.slice(0, 2).map((m) => m.role), ['user', 'assistant']);
    // 지시문: 진행에 맞는 목표, 물증 수, 남은 시간. 정답은 넣지 않음
    assert.match(await goal(), /발견 수: 0\/5/);
    s.vaultUnlocked = true; assert.match(await goal(), /B1으로 진입하라/);
    Object.assign(s, { items: ['film_reel'], pursuitActive: true, timeLeft: 125, doorOpened: true }); s.consumedItems.add('patch_sheet');
    const text = await goal();
    assert.match(text, /경찰서 심문에 응해/); assert.match(text, /발견 수: 2\/5/); assert.match(text, /2분 5초/); assert.match(text, /긴급 태도 반전/);
    for (const seed of D.SEEDS) { s.seedId = seed.id; noSecret(await goal(), seed); }
    // 빈 대답·오류·연결 실패면 준비된 대답
    for (const bad of [() => ({ ok: true, json: async () => ({ reply: null }) }), () => ({ ok: true, json: async () => ({ reply: '  ' }) }), () => ({ ok: false, status: 500 }), () => { throw new Error('끊김'); }]) {
      reply = bad; assert.match(await ask(), /결제 흔적/);
    }
  } finally { global.fetch = real; delete global.location; }
  console.log('room1 OK');
})();
