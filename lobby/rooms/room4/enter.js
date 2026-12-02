/* 4번 방 입장 연출 ('간단히' 설정일 때) — 끝나면 공통 철창 연출로 이어짐 */
defineRoom(4, {
  async enter(r) {
    add(`<div class="fill cyb-bg"></div>`); add(`<div class="scanbar"></div>`); add(`<div class="scan"></div>`);
    const gl = add(`<div class="glitch">CONNECTING…</div>`);
    add(`<div class="caption" style="color:#86efac;font-family:monospace">&gt; 연구소 메인 시스템 접속 중_<small>${esc(r.title)}</small></div>`);
    FX.start('code'); SFX.whoosh();
    await wait(1900);
    gl.textContent = 'ACCESS DENIED'; gl.classList.add('go'); SFX.glitch(); shake();
    await wait(1000);
  },
});
