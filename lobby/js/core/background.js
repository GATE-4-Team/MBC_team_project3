/* 배경: 떠오르는 불씨 */

/* ---------- 배경: 떠오르는 불씨 ---------- */
(() => {
  const c = $('bgc'), g = c.getContext('2d'); let W, H; const ps = [];
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; }; size(); addEventListener('resize', size);
  for (let i = 0; i < 70; i++) ps.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2 + 0.5, v: Math.random() * 0.6 + 0.2, p: Math.random() * 6 });
  (function loop() {
    g.clearRect(0, 0, W, H);
    for (const p of ps) {
      p.y -= p.v; p.p += 0.02; p.x += Math.sin(p.p) * 0.3; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      g.fillStyle = `rgba(255,${150 + Math.sin(p.p) * 50},60,${0.35 + Math.sin(p.p * 2) * 0.25})`;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
    requestAnimationFrame(loop);
  })();
})();
