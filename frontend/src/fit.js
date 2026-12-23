/* 로비를 해상도와 상관없이 같은 모양으로: 기준 화면(1560×950, 보통 창으로 본 1920×1080 모니터)에 맞춰 통째로 키우거나 줄임 (css/select.css 의 .fit).
   0 = 좁거나 낮은 창(휴대폰 등): 줄이면 글자를 못 읽으므로 원래 크기와 responsive.css 를 씀 */
export function fitOf(w, h) {
  const z = Math.min(w / 1560, h / 950);
  return w > 1000 && z >= 0.6 ? z : 0;   // 1000: responsive.css 의 좁은 화면 기준과 같게
}
export function applyFit() {
  const z = fitOf(innerWidth, innerHeight), root = document.documentElement;
  root.classList.toggle('fit', z > 0); root.style.setProperty('--fit', z || 1);
}
