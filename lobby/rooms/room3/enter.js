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
  },
});
