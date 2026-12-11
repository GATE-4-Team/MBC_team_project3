/* 3번 방 입장 연출 ('간단히' 설정일 때) — 끝나면 공통 철창 연출로 이어짐 */
defineRoom(3, {
  async enter(r) {
    add(`<div class="fill r3-night"></div>`);
    add(`<div class="r3-book"><div class="r3-pg"></div><div class="r3-pg"></div><div class="r3-pg"></div></div>`);
    add(`<div class="caption">📜 책장이 저절로 넘어간다…<small>${esc(r.title)}</small></div>`);
    SFX.whisper(); r3WhisperLoad();   // 곧 이어질 글자비 속삭임을 미리 받음 (story.js)
    await wait(2100);
    const ink = add(`<div class="r3-ink">거기, 누구 있소?</div>`); await raf2(); ink.classList.add('go'); SFX.heart(); shake();
    await wait(1100);
    ink.classList.remove('go');   // 이어지는 글자 비와 겹치지 않게 흐려지며 사라짐
  },

  // 공통 "🔒 갇혔다!" 대신: 문구가 세로로 한 글자씩 흘러내리는 동안 뒤가 서서히 까매지고, 끝무렵엔 글자도 함께 어두워져 온통 까매짐 → 그 어둠이 걷히며 게임 화면
  async lockIn() {
    // 0번은 노이즈와 함께 붉게 물드는 문구. 나머지는 게임 속 대사
    const LINES = ['나는 누구지? 당신은 누구야? 왜 여기에 있어?', '어디 계세요 아씨! 아씨!! 어디 계셔요?!', '내가.. 아니야 내가... 내가.. 아니야...!',
      '거기 누구 있소? 내 방에서 인기척이 나는구려.', '어찌 당신이 안에 있고, 내가 밖에 있는 걸까.', '우물가엔… 이상하게 발이 떨어지지 않소.',
      '아무것도 없었소. 정말이오. 아무것도.', '아무도 내 이름을 부르지 않았소.'];
    // 로비 위(body)에 깔아 둠: fxClose 가 연출층을 지워도 게임 화면 위에서 계속 내림
    const cv = r3Rain(document.body, LINES), DUR = 5000;
    await raf2(); cv.classList.add('go'); r3Whisper(cv);   // 녹음한 속삭임을 글자비가 끝날 때까지 (story.js)
    await wait(DUR - 3000); cv.classList.add('dim');   // 뒤가 거의 까매질 즈음 글자비도 같이 어두워짐 (3초)
    await wait(2100); SFX.heart();
    await wait(900);   // 이때 화면은 글자까지 완전히 까맣고, 곧 게임 화면이 그 아래에 깔림
    setTimeout(() => { cv.classList.add('out'); setTimeout(() => cv.remove(), 2400); }, 700);
  },
});

// 글자비: 문구가 세로로 한 글자씩 흘러내림 (입장 lockIn, 실패 결말 영상 story.js 가 함께 씀)
// LINES[0] 은 붉은 노이즈 문구. parent 에서 지워질 때까지 계속 내림. 'go'(뒤가 까매짐)·'dim'(글자도 어둠에)·'out' 클래스는 부르는 쪽이 붙임
function r3Rain(parent, LINES) {
  const cv = parent.appendChild(Object.assign(document.createElement('canvas'), { className: 'r3-rain' })), g = cv.getContext('2d');
  const W = innerWidth, H = innerHeight, S = 28, GAP = Math.round(S * 1.25), dpr = devicePixelRatio || 1;
  cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);   // 고해상도 화면에서도 글자가 또렷하게 (창 크기를 바꾸면 늘어나기만 함, 몇 초 연출이라 둠)
  const NOISE = 0, pickLine = () => (Math.random() < 0.3 ? NOISE : 1 + (Math.random() * (LINES.length - 1) | 0));
  const cols = Array.from({ length: Math.ceil(W / GAP) }, () => ({ y: -Math.random() * H * 1.2, v: S * (0.12 + Math.random() * 0.2), row: -1, li: pickLine(), k: 0 }));
  g.font = `700 ${S - 6}px "Noto Serif KR", "Batang", serif`; g.textAlign = 'center'; g.textBaseline = 'top';
  const jit = () => (Math.random() - 0.5) * 5;
  // 움직임 줄이기 설정: 글자가 흘러내리지 않고 제자리에 한 번 적힌 채로 어두워짐
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    g.fillStyle = 'rgba(214,196,160,.6)';
    cols.forEach((c, i) => [...LINES[c.li === NOISE ? 1 : c.li]].forEach((ch, k) => g.fillText(ch, i * GAP + GAP / 2, (k + i % 6) * S)));
  } else requestAnimationFrame(function step() {
    cols.forEach((c, i) => {
      const x = i * GAP + GAP / 2, noisy = c.li === NOISE;
      c.y += c.v;
      const row = Math.floor(c.y / S);
      if (noisy && c.row >= 0 && Math.random() < 0.35) {   // 노이즈: 지나온 자리에 붉은 긁힘
        g.fillStyle = `rgba(220,38,38,${0.25 + Math.random() * 0.4})`;
        g.fillRect(x - S / 2 + Math.random() * S * 0.6, (c.row - Math.random() * 6) * S + Math.random() * S, 4 + Math.random() * S * 0.8, 1 + Math.random() * 2);
      }
      if (row === c.row || row < 0) return;
      const text = LINES[c.li] + '　 ';   // 문구 사이 빈칸
      if (c.row >= 0 && c.ch.trim()) {   // 지나간 글자는 먹빛(노이즈 문구는 붉게, 겹쳐 떨리며)으로 남음
        if (noisy) {
          g.fillStyle = 'rgba(127,29,29,.55)'; g.fillText(c.ch, x + jit() * 1.6, c.row * S + jit());
          g.fillStyle = '#dc2626'; g.fillText(c.ch, x + jit() * 0.4, c.row * S);
        } else { g.fillStyle = Math.random() < 0.06 ? '#b91c1c' : 'rgba(214,196,160,.75)'; g.fillText(c.ch, x, c.row * S); }
      }
      c.row = row; c.ch = text[c.k++ % text.length];
      if (c.ch.trim()) { g.fillStyle = noisy ? '#fecaca' : '#fff4e0'; g.fillText(c.ch, x + (noisy ? jit() : 0), row * S); }   // 떨어지는 맨 앞 글자는 밝게
      if (c.y > H) { c.y = -Math.random() * H * 0.3; c.row = -1; c.v = Math.min(c.v * 1.2, S * 0.8); c.li = pickLine(); c.k = 0; }   // 다시 위에서 새 문구, 점점 빠르게
    });
    if (cv.isConnected) requestAnimationFrame(step);   // 지워질 때까지 멈추지 않음
  });
  return cv;
}
