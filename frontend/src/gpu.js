/* 브라우저가 쓰는 그래픽카드 이름 (방 입장 전 권장 사양 안내, Select.jsx Spec). 못 읽으면 null */
// 'ANGLE (NVIDIA, NVIDIA GeForce RTX 2060 (0x00001F08) Direct3D11 vs_5_0 ps_5_0, D3D11)' → 'NVIDIA GeForce RTX 2060'
export function cleanGpu(raw) {
  const name = (raw || '').replace(/^ANGLE \([^,]*, /, '').replace(/^(ANGLE Metal Renderer: |Vulkan [\d.]+ \()/, '')
    .replace(/( \(0x| Direct3D|\/PCIe|, ).*$/i, '').trim();
  return /^$|^WebKit WebGL$|SwiftShader|Basic Render|llvmpipe/i.test(name) ? null : name;   // 이름을 숨기거나, 그래픽카드 없이 CPU 로 그리는 중
}
export function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl', { powerPreference: 'high-performance' });   // 그래픽카드가 2개면 성능 좋은 쪽을 부탁 (브라우저가 안 들어줄 수 있음)
    const name = cleanGpu(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();   // 열 때마다 쌓이지 않게 바로 돌려줌
    return name;
  } catch { return null; }
}
