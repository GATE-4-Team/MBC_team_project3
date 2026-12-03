/* 3번 방 입장 연출 ('간단히' 설정일 때) — 끝나면 공통 철창 연출로 이어짐 */
defineRoom(3, {
  async enter(r) {
    add(`<div class="fill r3-night"></div>`);
    add(`<div class="r3-book"><div class="r3-pg"></div><div class="r3-pg"></div><div class="r3-pg"></div></div>`);
    add(`<div class="caption">📜 책장이 저절로 넘어간다…<small>${esc(r.title)}</small></div>`);
    SFX.whisper();
    await wait(2100);
    const ink = add(`<div class="r3-ink">거기, 누구 있소?</div>`); await raf2(); ink.classList.add('go'); SFX.heart(); shake();
    await wait(1100);
    ink.classList.remove('go');   // 이어지는 글자 비와 겹치지 않게 흐려지며 사라짐
  },

  // 공통 "🔒 갇혔다!" 대신: 한자·한글이 위에서 흘러내려 화면을 메움 → 암전 → 밝아지며 게임 시작
  async lockIn() {
    const cv = add(`<canvas class="r3-rain"></canvas>`), g = cv.getContext('2d');
    const W = cv.width = innerWidth, H = cv.height = innerHeight, S = 28, DUR = 4200;
    const CH = '連花紅綵井死月夜雨門鎖恨魂冥鬼影書冊頁墨血淚怨夢寒燈窓別堂永慕闇哭歸誰在何處'
      + '연화붉은댕기우물비밤문빗장거기누구있소순이아씨이름마지막장넘겨라돌아가오';
    const cols = Array.from({ length: Math.ceil(W / S) }, () => ({ y: -Math.random() * H * 1.2, v: S * (0.12 + Math.random() * 0.22), row: -1 }));
    g.font = `700 ${S - 6}px "Noto Serif KR", "Batang", serif`; g.textAlign = 'center'; g.textBaseline = 'top';
    await raf2(); cv.classList.add('go'); SFX.whisper();
    const t0 = performance.now();
    await new Promise((done) => requestAnimationFrame(function step(now) {
      cols.forEach((c, i) => {
        c.y += c.v;
        const row = Math.floor(c.y / S);
        if (row === c.row || row < 0) return;
        if (c.row >= 0) { g.fillStyle = Math.random() < 0.12 ? '#b91c1c' : 'rgba(214,196,160,.75)'; g.fillText(CH[c.ch], i * S + S / 2, c.row * S); }   // 지나간 글자는 먹빛으로 남음
        c.row = row; c.ch = Math.random() * CH.length | 0;
        g.fillStyle = '#fff4e0'; g.fillText(CH[c.ch], i * S + S / 2, row * S);   // 떨어지는 맨 앞 글자는 밝게
        if (c.y > H) { c.y = -Math.random() * H * 0.3; c.row = -1; c.v *= 1.25; }   // 다시 위에서, 점점 빠르게
      });
      if (now - t0 < DUR) requestAnimationFrame(step); else done();
    }));
    // 암전: 로비 위(body)에 깔아 두고, 게임 화면이 뜬 뒤 천천히 걷힘 (fxClose 가 연출층을 지워도 남음)
    SFX.heart();
    const dark = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'r3-dark' }));
    await raf2(); dark.classList.add('go'); await wait(1100);
    setTimeout(() => { dark.classList.add('out'); setTimeout(() => dark.remove(), 1800); }, 900);
  },
});
