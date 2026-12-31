/* 휴대폰·태블릿에서 창이 뒤로 내려가면(홈 화면, 다른 앱·탭, 화면 꺼짐) 로비와 방 게임의 소리를 모두 멈추고, 돌아오면 이어서 냄. 컴퓨터는 그대로
   방 게임(iframe)마다 소리를 따로 내므로, 소리를 내는 브라우저 기능을 지켜보다 한꺼번에 멈춤 → 방 코드는 고칠 것이 없음. 방 창은 Game.jsx 가 watchSound 로 알려 줌
   shortcut: 다른 사이트에서 불러온 창(2번 방 웹 플레이)은 못 멈춤, 그 게임이 모바일을 지원하면 게임 쪽에서 */
window.watchSound = (() => {
  if (!matchMedia('(pointer: coarse)').matches && !/Android|iPhone|iPad/i.test(navigator.userAgent)) return () => {};   // 펜이 있는 갤럭시는 손가락 화면(coarse)이 아니라고 답해서 기종도 봄
  const played = new Set(), contexts = new Set(), later = new Set();   // later: 돌아오면 다시 낼 것
  const PLAY = Symbol('play'), PAUSE = Symbol('pause'), RESUME = Symbol('resume');   // 원래 기능

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      played.forEach((m) => { if (!m.paused && !m.ended) { m[PAUSE](); later.add(m); } });
      played.clear();
      contexts.forEach((c) => { if (c.state === 'running') { c.suspend().catch(() => {}); later.add(c); } });
    } else {
      later.forEach((x) => {
        if (x[RESUME]) x[RESUME]().catch(() => {});
        else if (x.ownerDocument.defaultView) { played.add(x); x[PLAY]().catch(() => {}); }   // 그사이 닫힌 방의 소리는 빼고
      });
      later.clear();
    }
  });

  return (w) => {
    try { if (!w || w.soundWatched) return; w.soundWatched = true; } catch { return; }   // 다른 사이트 창은 들여다볼 수 없음
    const M = w.HTMLMediaElement.prototype, C = w.AudioContext?.prototype;
    M[PLAY] = M.play; M[PAUSE] = M.pause;
    M.play = function () {
      if (document.hidden) { later.add(this); return Promise.resolve(); }
      played.forEach((m) => { if (m.paused || m.ended) played.delete(m); });
      played.add(this); return this[PLAY]();
    };
    M.pause = function () { later.delete(this); this[PAUSE](); };
    if (!C) return;
    const gain = C.createGain; C[RESUME] = C.resume;
    C.resume = function () { if (!document.hidden) return this[RESUME](); later.add(this); return Promise.resolve(); };
    C.createGain = function () { contexts.add(this); return gain.call(this); };   // 어느 방이든 소리마다 거치는 곳
    // 내려가 있는 동안 낸 짧은 효과음은 버림 (안 그러면 쌓였다가 돌아왔을 때 한꺼번에 터짐). 되풀이하는 소리는 그대로 둬 돌아오면 들림
    const S = w.AudioScheduledSourceNode.prototype, N = w.AudioBufferSourceNode.prototype, stop = S.stop, start = N.start;
    S.stop = function (...a) { if (document.hidden) this.disconnect(); return stop.apply(this, a); };
    N.start = function (...a) { if (document.hidden && !this.loop) this.disconnect(); return start.apply(this, a); };
  };
})();
watchSound(window);
