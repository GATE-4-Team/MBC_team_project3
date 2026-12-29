/* 로비 카드의 입장 버튼(.swipe): 손잡이를 밀어서 입장. 모양은 lobby/css/select.css, 손잡이 자리는 CSS 변수 --x */
let grab = null;   // 지금 잡고 있는 버튼 { s, id, from, base, scale, x, moved, up }
const range = (s) => s.clientWidth - 48;   // 손잡이가 갈 수 있는 거리 (손잡이 40 + 양옆 4)

export function down(e) {
  const s = e.currentTarget;
  if (e.button || grab || s.classList.contains('run')) return;
  // scale: 로비가 통째로 확대·축소(--fit)돼도 손끝을 그대로 따라가게
  grab = { s, id: e.pointerId, from: e.clientX, base: parseFloat(getComputedStyle(s).getPropertyValue('--x')) || 0, scale: s.getBoundingClientRect().width / s.offsetWidth, x: 0 };
  s.setPointerCapture(e.pointerId); s.classList.add('hold');
}
export function move(e) {
  if (!grab || grab.up || e.pointerId !== grab.id) return;
  const { s } = grab, d = (e.clientX - grab.from) / grab.scale;
  if (!grab.moved && Math.abs(d) < 6) return;   // 이만큼은 클릭하다 흔들린 것으로 봄
  grab.moved = true; grab.x = Math.min(range(s), Math.max(0, grab.base + d));
  s.classList.add('drag'); s.style.setProperty('--x', `${grab.x}px`);
}
// 놓음(pointerup)·끊김(pointercancel): 60% 넘게 밀고 놓았으면 true, 아니면 제자리로
export function up(e) {
  if (!grab || grab.up || e.pointerId !== grab.id) return false;
  const { s, moved, x } = grab, ok = !!moved && e.type === 'pointerup' && x > range(s) * 0.6;
  grab.up = true; setTimeout(() => { grab = null; });   // 바로 뒤에 따라오는 click 까지는 dragged() 로 걸러야 함
  s.classList.remove('hold', 'drag'); if (!ok) s.style.removeProperty('--x');
  return ok;
}
export const dragged = () => !!grab?.moved;

// 손잡이를 끝까지 보내고 자물쇠를 엶. 돌려주는 함수를 부르면 처음 모습으로
const rest = (ms) => new Promise((r) => setTimeout(r, ms));   // CSS 전환 시간과 맞아야 해서 설정에 따라 줄어드는 wait 를 쓰지 않음
export async function run(s, quick) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  s.style.setProperty('--t', quick ? '.25s' : '.55s'); s.classList.add('run'); s.style.setProperty('--x', `${range(s)}px`);
  if (!calm) await rest(quick ? 250 : 550);
  s.classList.add('done'); if (!calm) await rest(250);
  return () => { s.classList.remove('run', 'done'); s.style.removeProperty('--x'); };
}
