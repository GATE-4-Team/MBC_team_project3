/* 프로필 사진에서 보여 줄 정사각형 (Profile.jsx). w·h: 사진 크기, z: 확대(1 = 꽉 차는 가장 작은 크기), x·y: 가운데에 올 사진 속 자리. 사진 밖으로는 못 나감 */
export const MAX = 4;
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
export function crop(w, h, { z, x, y }) {
  z = clamp(z, 1, MAX);
  const side = Math.min(w, h) / z, r = side / 2;
  return { z, side, x: clamp(x, r, w - r), y: clamp(y, r, h - r) };
}
