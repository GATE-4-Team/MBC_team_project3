/* 로비 안내 AI 의 자리 계산 (Bot.jsx). 화면 크기는 { w, h } */
export const SIZE = 42;   // 얼굴 지름 (bot.css 의 #botBtn 과 같게)
const EDGE = 12, GAP = 8;   // EDGE: 혼자 통통 튀어도(bot.css botHop, 10px) 화면 밖으로 안 나갈 여백
const clamp = (v, min, max) => Math.max(min, Math.min(v, max));

/* 얼굴 자리(px). saved 는 끌어 놓은 곳을 화면 비율(0~1)로 적은 것 → 창 크기가 달라져도 화면 밖으로 안 나감. 없으면 [채팅] 버튼 바로 위 */
export function spot(saved, { w, h }) {
  const x = saved ? saved.x * (w - SIZE) : w - 45 - SIZE, y = saved ? saved.y * (h - SIZE) : h - 88 - SIZE;
  return { x: clamp(x, EDGE, w - SIZE - EDGE), y: clamp(y, EDGE, h - SIZE - EDGE) };
}
export const ratio = ({ x, y }, { w, h }) => ({ x: clamp(x / (w - SIZE), 0, 1), y: clamp(y / (h - SIZE), 0, 1) });

/* 말풍선 자리: 얼굴 왼쪽, 얼굴이 화면 왼쪽 절반에 있으면 오른쪽 */
export function bubble({ x, y }, { w }) {
  const left = x + SIZE / 2 > w / 2, gap = GAP + 8;
  return { side: left ? 'left' : 'right', style: { top: y + SIZE / 2, maxWidth: (left ? x : w - x - SIZE) - gap - EDGE, ...(left ? { right: w - x + gap } : { left: x + SIZE + gap }) } };
}

/* 대화창 자리: 얼굴 위아래 중 넓은 쪽. 둘 다 좁으면(휴대폰 가로) 옆으로 */
export function panel({ x, y }, { w, h }) {
  const above = y - GAP - EDGE, below = h - y - SIZE - GAP - EDGE, room = Math.max(above, below);
  if (room >= 260) {
    const width = Math.min(350, w - 28), height = Math.min(500, room);
    return { width, height, left: clamp(x + SIZE - width, 14, w - width - 14), top: above >= below ? y - GAP - height : y + SIZE + GAP };
  }
  const left = x - GAP - EDGE, right = w - x - SIZE - GAP - EDGE, width = Math.min(350, Math.max(left, right)), height = Math.min(500, h - 2 * EDGE);
  return { width, height, left: left >= right ? x - GAP - width : x + SIZE + GAP, top: clamp(y + SIZE - height, EDGE, h - height - EDGE) };
}

/* 얼굴을 잡고 돌리거나 흔드는지: 가던 방향이 크게 꺾일 때마다 하나씩 셈 (한 바퀴에 세 번쯤, 좌우로 한 번 오가면 두 번). 0.6초 멈추면 처음부터 */
export const DIZZY = 6;   // 두 바퀴 또는 세 번 왕복쯤
export function shake(s, x, y, t) {
  if (!s || t - s.t > 600) return { x, y, t, turns: 0 };
  if (Math.hypot(x - s.x, y - s.y) < 8) return s;   // 손떨림
  const a = Math.atan2(y - s.y, x - s.x), was = s.a ?? a, turned = Math.abs(Math.atan2(Math.sin(a - was), Math.cos(a - was))) > 2;
  return { x, y, t, a: turned ? a : was, turns: s.turns + turned };
}
