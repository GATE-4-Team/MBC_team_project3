import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitOf } from './fit.js';

test('로비 배율: 화면에 비례해 커지고 작아지며, 작은 화면은 원래 배치', () => {
  assert.equal(fitOf(1560, 950), 1);
  assert.equal(fitOf(3120, 1900), 2);
  assert.equal(fitOf(2560, 950), 1);      // 옆으로 넓은 화면: 높이에 맞춤
  assert.equal(fitOf(1560, 2000), 1);     // 위아래로 긴 화면: 너비에 맞춤
  for (const [w, h] of [[390, 844], [812, 375], [1000, 900], [1400, 500]]) assert.equal(fitOf(w, h), 0);
});
