import test from 'node:test';
import assert from 'node:assert/strict';
import { down, dragged, move, up } from './swipe.js';

// 폭 292(테두리 뺀 안쪽 290) 버튼: 손잡이가 갈 수 있는 거리 242, 입장은 60%(145.2) 넘게
const swipe = (scale = 1) => {
  const css = {}, on = new Set();
  const s = { clientWidth: 290, offsetWidth: 292, getBoundingClientRect: () => ({ width: 292 * scale }), setPointerCapture() {}, on, css,
    classList: { add: (...c) => c.forEach((x) => on.add(x)), remove: (...c) => c.forEach((x) => on.delete(x)), contains: (c) => on.has(c) },
    style: { setProperty: (k, v) => { css[k] = v; }, removeProperty: (k) => { delete css[k]; } } };
  globalThis.getComputedStyle = () => ({ getPropertyValue: (k) => css[k] || '0px' });
  return s;
};
const ev = (s, x, type, id = 1) => ({ currentTarget: s, clientX: x, pointerId: id, button: 0, type });
const drag = async (s, dx, end = 'pointerup') => {
  down(ev(s, 100)); move(ev(s, 100 + dx)); const x = s.css['--x'], ok = up(ev(s, 100 + dx, end)), was = dragged();
  await new Promise((r) => setTimeout(r, 5)); assert.equal(dragged(), false); return { ok, was, x, left: s.css['--x'], on: [...s.on] };
};

test('입장 버튼 밀기: 60% 넘게 밀고 놓아야 입장, 아니면 제자리', async () => {
  assert.deepEqual(await drag(swipe(), 140), { ok: false, was: true, x: '140px', left: undefined, on: [] });
  assert.deepEqual(await drag(swipe(), 150), { ok: true, was: true, x: '150px', left: '150px', on: [] });
  assert.equal((await drag(swipe(), 999)).x, '242px');   // 끝을 넘지 않음
  assert.equal((await drag(swipe(), -80)).x, '0px');
  assert.equal((await drag(swipe(), 200, 'pointercancel')).ok, false);   // 화면 스크롤로 넘어감
  assert.deepEqual(await drag(swipe(), 4), { ok: false, was: false, x: undefined, left: undefined, on: [] });   // 클릭
  assert.equal((await drag(swipe(2), 200)).x, '100px');   // 로비가 2배로 확대돼 있으면 절반만
});
test('입장 버튼 밀기: 다른 손가락·입장 중인 버튼은 무시', async () => {
  const s = swipe(); down(ev(s, 100)); move(ev(s, 300, '', 2)); assert.equal(s.css['--x'], undefined); assert.equal(up(ev(s, 300, 'pointerup', 2)), false);
  up(ev(s, 100, 'pointerup')); await new Promise((r) => setTimeout(r, 5));
  s.on.add('run'); assert.equal((await drag(s, 200)).ok, false);
});
