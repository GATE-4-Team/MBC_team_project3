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

console.log('room1 OK');
