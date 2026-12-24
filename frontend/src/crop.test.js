import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX, crop } from './crop.js';

test('프로필 사진 자르기: 어떻게 옮기고 키워도 사진 밖(빈 곳)이 안 보임', () => {
  assert.deepEqual(crop(400, 200, { z: 1, x: 200, y: 100 }), { z: 1, side: 200, x: 200, y: 100 });
  assert.deepEqual(crop(400, 200, { z: 2, x: 9999, y: -9999 }), { z: 2, side: 100, x: 350, y: 50 });
  for (const [w, h] of [[400, 200], [200, 400], [300, 300], [4000, 7]]) for (const z of [0, 1, 1.7, 99]) for (const x of [-50, 0, 120, 9999]) for (const y of [-50, 0, 120, 9999]) {
    const c = crop(w, h, { z, x, y }), r = c.side / 2, e = 1e-6;
    assert.ok(c.z >= 1 && c.z <= MAX && c.x - r >= -e && c.y - r >= -e && c.x + r <= w + e && c.y + r <= h + e, JSON.stringify({ w, h, z, x, y, c }));
  }
});
