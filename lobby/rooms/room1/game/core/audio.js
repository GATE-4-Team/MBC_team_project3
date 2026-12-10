/* =========================================================
   🔊 Web Audio API 효과음(FX) 및 저음 앰비언스 모듈 (core/audio.js)
   ========================================================= */
window.ZDAudio = (() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let actx = null;

  function playTone(freq, type = 'sine', duration = 0.12, vol = 0.12) {
    const ZD = window.ZD;
    if (ZD && ZD.state && ZD.state.muted) return;
    try {
      if (!actx) actx = new AudioCtx();
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, actx.currentTime);
      gain.gain.setValueAtTime(vol, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + duration);
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + duration);
    } catch (e) {}
  }

  /* 저음 앰비언스(BGM) — 자동 파기 카운트다운 발동 시 심장 박동 템포로 전환 */
  setInterval(() => {
    const ZD = window.ZD;
    if (!ZD || !ZD.state || !actx) return;
    const st = ZD.state;
    if (st.muted || st.paused || st.gameOver || st.cleared) return;
    if (st.pursuitActive) {
      const isCritical = st.timeLeft <= 60;
      playTone(isCritical ? 73.42 : 65.41, 'sine', 0.38, isCritical ? 0.08 : 0.055);
      setTimeout(() => playTone(isCritical ? 110.0 : 98.0, 'triangle', 0.11, isCritical ? 0.055 : 0.035), isCritical ? 160 : 250);
    } else {
      playTone(55.0, 'sine', 0.55, 0.03);
    }
  }, 1600);

  const FX = {
    click: () => playTone(680, 'sine', 0.045, 0.07),
    tick: () => playTone(1150, 'triangle', 0.025, 0.06),
    unlockHeavy: () => {
      playTone(130.81, 'triangle', 0.18, 0.16);
      setTimeout(() => playTone(164.81, 'sine', 0.28, 0.14), 110);
    },
    success: () => {
      playTone(523.25, 'triangle', 0.11, 0.12);
      setTimeout(() => playTone(659.25, 'triangle', 0.11, 0.12), 95);
      setTimeout(() => playTone(783.99, 'triangle', 0.22, 0.14), 190);
    },
    error: () => {
      const ZD = window.ZD;
      playTone(175, 'sawtooth', 0.22, 0.14);
      setTimeout(() => playTone(145, 'sawtooth', 0.25, 0.14), 120);
      if (!ZD) return;
      ZD.triggerShake(false);
      ZD.state.alertLevel++;
      if (ZD.state.pursuitActive) {
        ZD.state.timeLeft = Math.max(0, ZD.state.timeLeft - ZD.WRONG_TIME_PENALTY_SEC);
      }
      ZD.renderTimer();
      if (ZD.state.alertLevel >= ZD.MAX_ALERT_LEVEL) {
        ZD.triggerBadEnding(
          '보안 시스템 영구 락다운',
          '과도한 오답 시도로 오피스텔 방어 프로토콜이 영구 잠금 모드로 전환되어 영영 갇히게 되었습니다.'
        );
      }
    },
    alarm: () => {
      playTone(880, 'sawtooth', 0.16, 0.17);
      setTimeout(() => playTone(580, 'sawtooth', 0.22, 0.17), 160);
      setTimeout(() => playTone(880, 'sawtooth', 0.24, 0.17), 330);
      if (window.ZD) window.ZD.triggerShake(true);
    },
  };

  return { playTone, FX };
})();
