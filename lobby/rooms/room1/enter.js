/* 1번 방 입장 연출 ('간단히' 설정일 때) — 끝나면 공통 철창 연출로 이어짐 */
defineRoom(1, {
  async enter(r) {
    add(`<img src="../rooms/room1/game/images/cut_intro_trapped.png" onerror="this.onerror=null;this.src='../rooms/room1/game/images/cut_intro_trapped.jpg'" class="fill" style="object-fit:cover">`);
    add(`<div class="fill" style="background:radial-gradient(circle,transparent 40%,rgba(2,6,23,0.82) 100%)"></div>`);
    add(`<div class="caption" style="color:#e0f2fe">🔒 기다려도 오지 않는 재윤, 꺼져버린 휴대폰… 그 순간 오피스텔 보안문이 봉쇄되었다!<small>${esc(r.title)}</small></div>`);
    SFX.whoosh();
    await wait(2000);
    const fl = add(`<div class="flood" style="background:linear-gradient(180deg,rgba(220,38,38,0.35),rgba(2,6,23,0.95))"></div>`);
    await raf2(); fl.classList.add('go'); SFX.boom();
    await wait(1100);
  },
});