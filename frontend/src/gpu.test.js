import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanGpu } from './gpu.js';

test('그래픽카드 이름만 남김', () => {
  const cases = {
    'ANGLE (Intel, Intel(R) UHD Graphics (0x00009BCA) Direct3D11 vs_5_0 ps_5_0, D3D11)': 'Intel(R) UHD Graphics',
    'ANGLE (NVIDIA, NVIDIA GeForce RTX 2060 (0x00001F08) Direct3D11 vs_5_0 ps_5_0, D3D11)': 'NVIDIA GeForce RTX 2060',
    'ANGLE (NVIDIA, NVIDIA GeForce GTX 980 Direct3D11 vs_5_0 ps_5_0), or similar': 'NVIDIA GeForce GTX 980',
    'ANGLE (NVIDIA Corporation, NVIDIA GeForce RTX 3060/PCIe/SSE2, OpenGL 4.5.0)': 'NVIDIA GeForce RTX 3060',
    'ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)': 'Apple M1',
    'Adreno (TM) 640': 'Adreno (TM) 640',
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)': null,
    'WebKit WebGL': null,
    '': null,
  };
  for (const [raw, name] of Object.entries(cases)) assert.equal(cleanGpu(raw), name, raw);
  assert.equal(cleanGpu(null), null);
});
