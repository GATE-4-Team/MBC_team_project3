/* 3번 방 입장 연출 ('간단히' 설정일 때) — 끝나면 공통 철창 연출로 이어짐 */
defineRoom(3, {
  async enter(r) {
    add(`<div class="fill abr-sky"></div>`);
    [[12, 0], [30, 1.3], [58, 2.4], [72, .6]].forEach(([top, d]) => add(`<div class="cloud" style="top:${top}%;animation-delay:-${d}s"></div>`));
    add(`<div class="skyline">🗼🏛️🎡🕌🗽</div>`); add(`<div class="plane">✈️</div>`);
    add(`<div class="caption">✈️ 해외로 출국 중…<small>${esc(r.title)}</small></div>`);
    SFX.plane();
    await wait(2100);
    const st = add(`<div class="stamp">ENTRY<small>입국 · LOCKED IN</small></div>`); await raf2(); st.classList.add('go'); SFX.stamp(); shake();
    await wait(1000);
  },
});
