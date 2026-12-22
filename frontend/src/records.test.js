// 점수·별점·기록 점검:  frontend 폴더에서 npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

const box = {};
globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
const R = await import('./records.js');
const room = { level: 2, score: { base: 1200, hint: 50 } };

test('점수: 빠를수록 높고, 유료 힌트만큼 깎이고, 100점 아래로는 안 내려감', () => {
  assert.equal(R.scoreOf(room, 0, 0, 6000), 1100);
  assert.equal(R.scoreOf(room, 600, 2, 6000), 700);
  assert.equal(R.scoreOf(room, 99999, 0, 6000), 100);
  assert.equal(R.scoreOf({ level: 4 }, 3000, 1, 6000), 800);   // score 를 안 적은 방: 공통 제한 시간, 힌트당 100점
});

test('별점', () => {
  assert.deepEqual([[400, 0], [400, 1], [800, 0], [801, 0]].map(([t, paid]) => R.starsOf(room, t, paid, 6000)), [3, 2, 2, 1]);
});

test('닉네임을 바꾸면 기록과 본 결말이 새 이름으로 따라감', () => {
  assert.equal(R.followName({ id: 7, nickname: '옛이름' }), null);
  R.saveRecord('옛이름', { room: 0, score: 500 }); R.saveEnding('옛이름', 2, 'true'); R.saveEnding('새이름', 2, 'fail'); R.saveRecord('남', { room: 0, score: 1 });
  assert.equal(R.followName({ id: 7, nickname: '새이름' }), '옛이름');
  assert.equal(R.myRecords('새이름').length, 1); assert.equal(R.myRecords('옛이름').length, 0); assert.equal(R.myRecords('남').length, 1);
  assert.deepEqual(R.seenEndings('새이름', 2), ['fail', 'true']); assert.deepEqual(R.seenEndings('옛이름', 2), []);
  assert.equal(R.followName({ id: 7, nickname: '새이름' }), null);
  R.forgetName({ id: 7, nickname: '새이름' });   // 탈퇴
  assert.equal(R.myRecords('새이름').length, 0); assert.deepEqual(R.seenEndings('새이름', 2), []); assert.equal(R.myRecords('남').length, 1);
});

test('기록: 방별 최고 점수만 더하고, 예전 공식(v 없음) 기록은 점수에서 뺌', () => {
  const at = Date.now();
  for (const r of [{ room: 0, score: 500, v: 2, at }, { room: 0, score: 700, v: 2, at }, { room: 1, score: 300, v: 2, at }, { room: 2, score: 9999, at }, { room: 3, score: 100, v: 2, at: at - 10 * 864e5 }]) R.saveRecord('가람', r);
  assert.equal(R.myTotal('가람', 7), 1000);
  assert.equal(R.myTotal('가람', 30), 1100);
  assert.equal(R.myTotal('나래', 7), 0);
  const rows = R.board('가람', 'week');
  assert.equal(rows.length, 13); assert.ok(rows.every((r, i) => r.rank === i + 1) && rows.filter((r) => r.me).length === 1);
});

test('본 결말: 같은 결말은 한 번만, 이상한 값은 버림', () => {
  for (const id of ['true', 'true', '', null, 'x'.repeat(81), 'fail']) R.saveEnding('가람', 2, id);
  assert.deepEqual(R.seenEndings('가람', 2), ['true', 'fail']);
  assert.deepEqual(R.seenEndings('나래', 2), []);
});
