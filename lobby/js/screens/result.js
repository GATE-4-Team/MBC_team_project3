/* 5. 탈출 / 실패 처리 → 결과 화면 */

/* ==========================================================
   5. 탈출 연출 → 결과/랭킹
   ========================================================== */
async function clearRoom(ending) {   // ending: 게임이 알려 준 결말 id (테스트 클리어·데모 퍼즐은 없음)
  if (G.done || busy) return; busy = true;
  G.done = true; clearInterval(G.tick); endRun();
  const time = Math.round((performance.now() - G.t0) / 1000);
  // 점수 = 1000 + 난이도×50 − 600×(걸린 시간÷방 기준 시간) − 유료 힌트×방별 감점 (최저 100). 방 config.js 의 score: { base: 기준 초, hint: 힌트당 감점 }
  const r = ROOMS[G.i], sc = r.score || {}, paid = G.hints - (G.freeHints || 0);
  const score = Math.max(100, Math.round(1000 + r.level * 50 - 600 * time / scoreBase(r) - paid * (sc.hint ?? 100)));
  const prevBest = scored(myRecords()).filter((x) => x.room === G.i).sort((a, b) => b.score - a.score)[0];
  saveRecord({ room: G.i, time, hints: G.hints, free: G.freeHints || 0, score, at: Date.now(), v: SCORE_V });
  chatEvent('clear', G.i, time);

  fxOpen();
  const scenes = r.story[ending] || r.story.clear || [];   // 결말 id 와 이름이 같은 장면이 있으면 그것을 (1번 방 clear_defend 등), 없으면 공통 clear
  const story = settings.anim !== 'short' && scenes.length > 0;   // 탈출 장면이 없는 방은 '간단히'와 같은 철창·문 연출
  if (story) {
    // 🎬 진실: 내가 왜 갇혔는지 스토리 영상 → 빛 속으로 탈출
    await playFilm(scenes, { title: ['EPILOGUE', '나는 왜 갇혔을까', ROOMS[G.i].title] });
    if (!ROOMS[G.i].noEscaped) { add(`<div class="light"></div>`); add(`<div class="rays"></div>`); }   // noEscaped 방은 빛 번쩍임 없이 영상 끝 → 결과 화면
  } else {
    add(`<div class="light"></div>`); add(`<div class="rays"></div>`);
    const dl = add(`<div class="door l"></div>`), dr = add(`<div class="door r"></div>`);
    const bars = add(`<div class="bars go">${'<div class="bar"></div>'.repeat(11)}</div>`);
    bars.querySelectorAll('.bar').forEach((b, i) => b.style.transitionDelay = `${(10 - i) * 0.03}s`);
    add(`<div class="caption" style="z-index:25">잠금 해제</div>`);
    SFX.unlock(); await wait(500);
    bars.classList.remove('go'); bars.classList.add('lift'); SFX.clang();
    await wait(900);
    dl.classList.add('go'); dr.classList.add('go'); SFX.whoosh();
    await wait(700);
  }
  if (!ROOMS[G.i].noEscaped) {   // 방이 원하면 ESCAPED! 장면 없이 바로 결과 화면
    const t = add(`<div class="escaped"><h2 class="serif">ESCAPED!</h2><p>${esc(ROOMS[G.i].title)} 탈출 성공 · ${fmt(time)}</p></div>`);
    await raf2(); t.classList.add('go'); FX.start(null); FX.burst(); SFX.fanfare();
    await wait(2000);
    add(`<div class="caption" style="z-index:25;color:#2a1d0a;text-shadow:none">원래 세계로 돌아갑니다…</div>`);
    await wait(700);
    const fl = add(`<div class="flash"></div>`); await raf2(); fl.classList.add('go');
    await wait(800);
  }
  showResult({ room: G.i, time, score, hints: G.hints, free: G.freeHints || 0, newBest: !prevBest || score > prevBest.score });
  show('scr-result'); await wait(200); fxClose(); busy = false;
}
