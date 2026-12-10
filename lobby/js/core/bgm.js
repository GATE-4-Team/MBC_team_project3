/* 로비 배경음 (audio/the-unseen-room.mp3): 방 선택 화면(#scr-select)에서만 되풀이해 틂
   방에 들어가는 연출(#fx.on)이 시작되거나 다른 화면으로 가면 줄여 멈추고, 로비로 돌아오면 이어서 틂.
   크기 = 설정의 '배경음 볼륨'(settings.bgm, 기본 0.5). 효과음 켜기·볼륨과는 따로 */
const bgm = Object.assign(new Audio('audio/the-unseen-room.mp3'), { loop: true, preload: 'auto', volume: 0 });
let bgmFade = null;
function bgmUpdate() {
  const on = $('scr-select').classList.contains('active') && !$('fx').classList.contains('on') && settings.bgm > 0;
  const to = on ? settings.bgm : 0;
  if (on && bgm.paused) bgm.play().catch(() => {});   // 첫 클릭 전이면 브라우저가 막음 → 아래 pointerdown 에서 다시
  clearInterval(bgmFade);
  bgmFade = setInterval(() => {   // 0.8초에 걸쳐 바꿈
    const d = to - bgm.volume;
    bgm.volume = Math.abs(d) <= 0.05 ? to : bgm.volume + Math.sign(d) * 0.05;
    if (bgm.volume === to) { clearInterval(bgmFade); if (!to) bgm.pause(); }
  }, 40);
}
new MutationObserver(bgmUpdate).observe($('scr-select'), { attributes: true, attributeFilter: ['class'] });
new MutationObserver(bgmUpdate).observe($('fx'), { attributes: true, attributeFilter: ['class'] });
['input', 'change'].forEach((t) => document.addEventListener(t, bgmUpdate));   // 설정 창의 배경음 볼륨
document.addEventListener('pointerdown', () => { if (bgm.paused) bgmUpdate(); });
bgmUpdate();   // 로그인이 이어져 바로 로비로 왔을 때 (브라우저가 막으면 첫 클릭 때 다시)
