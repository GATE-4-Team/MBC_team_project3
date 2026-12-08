/* 배경: 떠오르는 불씨 */

/* ---------- 배경: 떠오르는 불씨 ---------- */
(() => {
  const c = $('bgc'), g = c.getContext('2d'); let W, H; const ps = [];
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; size(); addEventListener('resize', size);
  // 금빛 먼지가 느리게 떠오르고, 일곱에 하나쯤은 붉은 불씨 (조선 괴담풍으로 차분하게)
  for (let i = 0; i < 46; i++) ps.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 1.6 + 0.4, v: Math.random() * 0.3 + 0.08, p: Math.random() * 6, red: Math.random() < 0.14 });
  (function loop() {
    g.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y -= p.v; p.p += 0.012; p.x += Math.sin(p.p) * 0.2; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      const a = 0.28 + Math.sin(p.p * 2) * 0.2;
      g.fillStyle = p.red ? `rgba(210,58,36,${a + 0.15})` : `rgba(236,${205 + Math.sin(p.p) * 15},150,${a})`;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    requestAnimationFrame(loop);
  })();
})();
