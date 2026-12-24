/* 배경: 떠오르는 불씨 */

/* ---------- 배경: 떠오르는 불씨 ---------- */
(() => {
  const c = $('bgc'), g = c.getContext('2d'); let W, H; const ps = [];
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; size(); addEventListener('resize', size);
  // 금빛 불티가 떠오르고, 넷에 하나쯤은 붉은 불씨. 빛 번짐(shadowBlur)과 깜빡임으로 눈에 띄게 (카드 유리 뒤로 지나가면 흐리게 비침)
  const N = 84, spawn = (p, y) => Object.assign(p, { x: Math.random() * W, y, r: Math.random() * 2.4 + 1.2, v: Math.random() * 0.55 + 0.18, p: Math.random() * 6, red: Math.random() < 0.25, sw: Math.random() * 0.5 + 0.2 });
  for (let i = 0; i < N; i++) ps.push(spawn({}, Math.random() * H));
  (function loop() {
    if (document.body.classList.contains('calm')) { setTimeout(loop, 500); return; }   // 방이 무거운 화면(웹 게임)을 보여 주는 동안은 쉼
    g.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y -= p.v; p.p += 0.02; p.x += Math.sin(p.p) * p.sw; if (p.y < -20) spawn(p, H + 20);
      const fade = Math.min(1, p.y / (H * 0.25)), a = Math.max(0, (0.6 + Math.sin(p.p * 3) * 0.3) * fade);   // 위로 갈수록 사그라듦 + 깜빡임
      g.shadowBlur = p.r * 8; g.shadowColor = p.red ? 'rgba(255,80,40,.9)' : 'rgba(255,200,110,.9)';
      g.fillStyle = p.red ? `rgba(255,96,52,${a})` : `rgba(255,${210 + Math.sin(p.p) * 20},140,${a})`;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    requestAnimationFrame(loop);
  })();
})();
