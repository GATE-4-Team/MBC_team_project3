import test from 'node:test';
import assert from 'node:assert/strict';
import { DIZZY, SIZE, bubble, panel, ratio, shake, spot } from './botPlace.js';

test('안내 AI 자리: 어디에 놓아도 얼굴과 대화창이 화면 안에 있고 서로 겹치지 않음', () => {
  for (const win of [{ w: 1440, h: 810 }, { w: 768, h: 1024 }, { w: 390, h: 844 }, { w: 320, h: 640 }, { w: 812, h: 375 }]) {
    for (const saved of [null, ...[0, .3, .5, .8, 1].flatMap((x) => [0, .3, .5, .8, 1].map((y) => ({ x, y })))]) {
      const f = spot(saved, win), p = panel(f, win), at = JSON.stringify({ win, saved, f, p });
      assert.ok(f.x >= 10 && f.y >= 10 && f.x + SIZE <= win.w - 10 && f.y + SIZE <= win.h - 10, at);   // 10: 통통 튀는 폭
      assert.ok(p.left >= 0 && p.top >= 0 && p.left + p.width <= win.w && p.top + p.height <= win.h, at);
      assert.ok(bubble(f, win).style.maxWidth >= 110, at);   // 말풍선이 두세 줄로 들어갈 너비
      assert.ok(p.width >= 290 && p.height >= 260, at);
      assert.ok(p.left + p.width <= f.x || p.left >= f.x + SIZE || p.top + p.height <= f.y || p.top >= f.y + SIZE, at);
    }
  }
  const win = { w: 1000, h: 700 }, f = { x: 200, y: 300 }, back = spot(ratio(f, win), win);
  assert.ok(Math.abs(back.x - 200) < .01 && Math.abs(back.y - 300) < .01);
});

test('안내 AI 돌리기·흔들기: 두 바퀴 남짓 돌리거나 여러 번 흔들면 어지럽고, 한 바퀴·곧은 끌기·한 번 왕복·쉬엄쉬엄은 아님', () => {
  const run = (at, n, dt = 16) => { let s; for (let k = 0; k <= n; k++) s = shake(s, ...at(k), k * dt); return s.turns; };
  const circle = (r, step) => (k) => [500 + r * Math.cos(k * step), 400 + r * Math.sin(k * step)];
  const swing = (k) => [500 + 90 * Math.sin(k * .3), 400 + 6 * Math.cos(k * .3)];   // 한 번 왕복 = 21걸음
  for (const [r, step] of [[30, .3], [120, .15], [60, -.3], [50, 1.2]]) {   // 작게, 크게, 반대로, 아주 빨리
    const loop = 2 * Math.PI / Math.abs(step);
    assert.ok(run(circle(r, step), Math.ceil(loop * 2.6)) >= DIZZY, `${r} ${step}`);
    assert.ok(run(circle(r, step), Math.floor(loop)) < DIZZY);
  }
  assert.ok(run(swing, 21 * 4) >= DIZZY);
  assert.ok(run(swing, 21) < DIZZY);
  assert.equal(run((k) => [k * 12, k * 7], 200), 0);
  assert.ok(run(circle(60, .3), 60, 700) < DIZZY);
});
