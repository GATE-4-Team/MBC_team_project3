/* 로비 배경음 (audio/the-unseen-room.mp3): 로그인 창이 나타난 때부터 방 선택 화면까지 되풀이해 틂
   인트로 영상(body.intro, 영상 소리가 잦아드는 intro-hand)이 나오거나, 방에 들어가는 연출(#fx.on)이 시작되거나 다른 화면으로 가면 줄여 멈추고, 돌아오면 이어서 틂.
   크기 = 설정의 '배경음 볼륨'(settings.bgm, 기본 0.5). 효과음 켜기·볼륨과는 따로 */
const bgm = Object.assign(new Audio('audio/the-unseen-room.mp3'), { loop: true, preload: 'auto', volume: 0 });
let bgmFade = null, bgmNow = 0;   // bgmNow: 지금 크기. 아이폰은 volume 을 못 바꿔 늘 1 이라 따로 셈 (안 그러면 끝내 멈추지 않음)
function bgmUpdate() {
  const login = $('scr-auth').classList.contains('active') && !document.body.matches('.intro, .intro-hand');
  const on = (login || $('scr-select').classList.contains('active')) && !$('fx').classList.contains('on') && settings.bgm > 0;
  const to = on ? settings.bgm : 0;
  if (on && bgm.paused) bgm.play().catch(() => {});   // 첫 클릭 전이면 브라우저가 막음 → 아래에서 다시
  clearInterval(bgmFade);
  bgmFade = setInterval(() => {   // 0.8초에 걸쳐 바꿈
    const d = to - bgmNow;
    bgm.volume = bgmNow = Math.abs(d) <= 0.05 ? to : bgmNow + Math.sign(d) * 0.05;
    if (bgmNow === to) { clearInterval(bgmFade); if (!to) bgm.pause(); }
  }, 40);
}
[document.body, $('scr-auth'), $('scr-select'), $('fx')].forEach((el) => new MutationObserver(bgmUpdate).observe(el, { attributes: true, attributeFilter: ['class'] }));
['input', 'change'].forEach((t) => document.addEventListener(t, bgmUpdate));   // 설정 창의 배경음 볼륨
['pointerdown', 'click', 'keydown'].forEach((t) => document.addEventListener(t, () => { if (bgm.paused) bgmUpdate(); }));   // click: 휴대폰은 손을 뗀 뒤에야 소리를 허락함
bgmUpdate();   // 이미 떠 있는 화면이면 바로 (브라우저가 막으면 첫 클릭 때 다시)
