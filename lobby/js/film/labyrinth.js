/* 실패 엔딩: 끝없는 미궁 */

/* ---------- 실패 엔딩: 끝없는 미궁 ---------- */
async function labyrinth(why) {
  film.skip = false;
  L().insertAdjacentHTML('beforeend', FILM_HTML); const F = (film.el = L().lastElementChild);
  F.querySelector('.skip').remove();
  const S = 700, N = 16, Dp = S * N, W = 1000, H = 900;
  const lay = [
    { x: 0, y: H / 2, z: -Dp / 2, w: W, h: Dp, rot: 'rotateX(90deg)', style: `background:repeating-linear-gradient(180deg,#2a2018 0 ${S - 60}px,#120d09 ${S - 60}px ${S}px)` },
    { x: 0, y: -H / 2, z: -Dp / 2, w: W, h: Dp, rot: 'rotateX(-90deg)', style: `background:repeating-linear-gradient(180deg,#140f0b 0 ${S - 60}px,#060403 ${S - 60}px ${S}px)` },
    { x: -W / 2, y: 0, z: -Dp / 2, w: Dp, h: H, rot: 'rotateY(90deg)', style: `background:repeating-linear-gradient(90deg,#2c231b 0 180px,#4a3520 180px 420px,#2c231b 420px ${S}px)` },
    { x: W / 2, y: 0, z: -Dp / 2, w: Dp, h: H, rot: 'rotateY(-90deg)', style: `background:repeating-linear-gradient(90deg,#2c231b 0 280px,#4a3520 280px 520px,#2c231b 520px ${S}px)` },
  ];
  for (let k = 0; k < N; k++) {
    lay.push({ x: 0, y: 0, z: -S * k, w: W, h: H, style: 'border:46px solid #1a130e;box-shadow:inset 0 0 80px #000' });
    lay.push(E('🕯️', 0, -H / 2 + 110, -S * k - 350, 46));
  }
  const w = F.querySelector('.world'); w.innerHTML = lay.map(layerHTML).join('');
  w.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(0,0,${S}px)` }], { duration: 2600, iterations: Infinity });
  F.querySelector('.tint').style.background = 'radial-gradient(ellipse at center,transparent 12%,rgba(0,0,0,.92) 62%)';
  const stop = ambience('drone');
  await raf2(); F.classList.add('on');
  F.insertAdjacentHTML('beforeend', `<div class="maze-end"><div><h2 class="serif">영원히 갇혔다</h2><p>— 미궁 속으로 —</p>
    <div class="ractions"><button class="btn-sub" data-c="select">방 선택</button><button class="btn-main" data-c="retry">다시 도전</button></div></div></div>`);
  const end = F.lastElementChild;
  await transIn('fade');
  await say('', why === 'giveup' ? '(포기한 순간, 문은 영원히 닫혔다.)' : why === 'lose' ? '(탈출에 실패했다.)' : '(시간이 다 되었다.)');
  await say('', '(걷고, 또 걸었다.)');
  await say('', '(하지만 출구는… 어디에도 없었다.)');
  F.querySelector('.sub').innerHTML = ''; SFX.boom();
  end.classList.add('go');
  const choice = await new Promise((res) => end.querySelectorAll('button').forEach((b) => (b.onclick = () => res(b.dataset.c))));
  stop?.(); return choice;
}

/* 실패 장면이 없는 방(story.js 의 fail 이 빈 배열): 미궁 통로 없이 '영원히 갇혔다'와 [방 선택]·[다시 도전]만 */
async function failCard(why) {
  film.skip = false;
  L().insertAdjacentHTML('beforeend', FILM_HTML); const F = (film.el = L().lastElementChild);
  F.querySelector('.skip').remove();
  await raf2(); F.classList.add('on');
  F.insertAdjacentHTML('beforeend', `<div class="maze-end"><div><h2 class="serif">영원히 갇혔다</h2><p>${why === 'giveup' ? '포기한 순간, 문은 영원히 닫혔다.' : why === 'lose' ? '탈출에 실패했다.' : '시간이 다 되었다.'}</p>
    <div class="ractions"><button class="btn-sub" data-c="select">방 선택</button><button class="btn-main" data-c="retry">다시 도전</button></div></div></div>`);
  const end = F.lastElementChild; await raf2(); end.classList.add('go');
  return new Promise((res) => end.querySelectorAll('button').forEach((b) => (b.onclick = () => res(b.dataset.c))));
}
