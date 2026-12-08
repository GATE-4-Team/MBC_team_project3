/* 2번 방 입장 연출 ('간단히' 설정일 때) — 끝나면 공통 철창 연출로 이어짐 */
defineRoom(2, {
  async enter(r) {
    add(`<div class="fill win-sky"></div>`); add(`<div class="mount back"></div>`); add(`<div class="mount"></div>`); add(`<div class="cabin">🛖</div>`);
    add(`<div class="caption">❄️ 눈보라가 몰아치는 산장…<small>${esc(r.title)}</small></div>`);
    FX.start('snow', 2); SFX.wind();
    for (let i = 3; i <= 14; i++) { await wait(140); FX.rate(i); }
    const wo = add(`<div class="whiteout"></div>`); await raf2(); wo.classList.add('go'); SFX.wind();
    await wait(1100);
  },
});
