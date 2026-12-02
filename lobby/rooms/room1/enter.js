/* 1번 방 입장 연출 ('간단히' 설정일 때) — 끝나면 공통 철창 연출로 이어짐 */
defineRoom(1, {
  async enter(r) {
    add(`<div class="fill sum-sky"></div>`); add(`<div class="sun"></div>`); add(`<div class="sea"></div>`); add(`<div class="sand"></div>`);
    add(`<div class="palm" style="left:4%">🌴</div>`); add(`<div class="palm" style="right:6%;font-size:110px">⛱️</div>`);
    add(`<div class="caption" style="color:#fff">☀️ 뜨거운 여름 해변으로…<small>${esc(r.title)}</small></div>`);
    FX.start('sparkle'); SFX.whoosh();
    await wait(2000);
    const fl = add(`<div class="flood"></div>`); await raf2(); fl.classList.add('go'); SFX.wave();
    await wait(1100);
  },
});
