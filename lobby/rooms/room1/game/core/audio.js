/* =========================================================
   🔊 Web Audio API 효과음(FX) 및 연속 앰비언스 모듈 (core/audio.js)
   ========================================================= */
window.ZDAudio = (() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let actx = null;
  let ambInterval = null;
  let droneOsc = null;
  let droneGain = null;

  function ensureContext() {
    if (!actx) actx = new AudioCtx();
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }

  function playTone(freq, type = 'sine', duration = 0.12, vol = 0.12, endFreq = null) {
    const ZD = window.ZD;
    if (ZD && ZD.state && ZD.state.muted) return;
    try {
      const ctx = ensureContext();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {}
  }

  /* 연속 저음 드론(배경음) 시작/정지 — 끊김 없는 은은한 긴장감 */
  function startDrone() {
    if (droneOsc) return;
    try {
      const ctx = ensureContext();
      droneOsc = ctx.createOscillator();
      droneGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      droneOsc.type = 'triangle';
      droneOsc.frequency.setValueAtTime(55.0, ctx.currentTime); // 낮은 A1 음
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, ctx.currentTime);

      droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
      droneGain.gain.linearRampToValueAtTime(0.028, ctx.currentTime + 1.2);

      droneOsc.connect(filter);
      filter.connect(droneGain);
      droneGain.connect(ctx.destination);
      droneOsc.start();
    } catch (e) {}
  }

  function stopDrone() {
    if (!droneOsc) return;
    try {
      const ctx = actx;
      if (ctx && droneGain) {
        droneGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
      }
      const oldOsc = droneOsc;
      setTimeout(() => {
        try { oldOsc.stop(); oldOsc.disconnect(); } catch (e) {}
      }, 400);
    } catch (e) {}
    droneOsc = null;
    droneGain = null;
  }

  /* 자동 파기 카운트다운 중 심장 박동 펄스 */
  function startAmbienceLoop() {
    if (ambInterval) return;
    ambInterval = setInterval(() => {
      const ZD = window.ZD;
      if (!ZD || !ZD.state || !actx) return;
      const st = ZD.state;

      if (st.muted || st.paused || st.gameOver || st.cleared) {
        stopDrone();
        return;
      }

      if (st.pursuitActive) {
        stopDrone();
        const isCritical = st.timeLeft <= 60;
        playTone(isCritical ? 73.42 : 65.41, 'sine', 0.36, isCritical ? 0.085 : 0.06, 48);
        setTimeout(() => {
          playTone(isCritical ? 110.0 : 98.0, 'triangle', 0.11, isCritical ? 0.055 : 0.038);
        }, isCritical ? 160 : 250);
      } else {
        startDrone();
      }
    }, 1000);
  }

  /* 첫 사용자 입력 시 오디오 컨텍스트 및 앰비언스 자동 활성화 */
  const bootAudio = () => {
    try {
      ensureContext();
      startAmbienceLoop();
    } catch (e) {}
    window.removeEventListener('pointerdown', bootAudio);
    window.removeEventListener('keydown', bootAudio);
  };
  window.addEventListener('pointerdown', bootAudio, { once: true });
  window.addEventListener('keydown', bootAudio, { once: true });

  const FX = {
    click: () => playTone(680, 'sine', 0.045, 0.07),
    tick: () => playTone(1150, 'triangle', 0.025, 0.06),
    /* 추가된 전용 상호작용 효과음 */
    pickup: () => {
      playTone(440, 'sine', 0.08, 0.1, 660);
      setTimeout(() => playTone(880, 'triangle', 0.14, 0.09), 70);
    },
    combine: () => {
      playTone(330, 'triangle', 0.1, 0.1);
      setTimeout(() => playTone(493.88, 'triangle', 0.1, 0.1), 80);
      setTimeout(() => playTone(659.25, 'sine', 0.22, 0.12), 160);
    },
    paper: () => playTone(920, 'triangle', 0.06, 0.045, 420),
    unlockHeavy: () => {
      playTone(130.81, 'triangle', 0.18, 0.16, 98);
      setTimeout(() => playTone(164.81, 'sine', 0.28, 0.14), 110);
    },
    success: () => {
      playTone(523.25, 'triangle', 0.11, 0.12);
      setTimeout(() => playTone(659.25, 'triangle', 0.11, 0.12), 95);
      setTimeout(() => playTone(783.99, 'triangle', 0.22, 0.14), 190);
    },
    error: () => {
      playTone(175, 'sawtooth', 0.22, 0.14);
      setTimeout(() => playTone(145, 'sawtooth', 0.25, 0.14), 120);
      if (window.ZD) window.ZD.triggerShake(false);
    },
    alarm: () => {
      playTone(880, 'sawtooth', 0.16, 0.17);
      setTimeout(() => playTone(580, 'sawtooth', 0.22, 0.17), 160);
      setTimeout(() => playTone(880, 'sawtooth', 0.24, 0.17), 330);
      if (window.ZD) window.ZD.triggerShake(true);
    },
  };

  return { playTone, FX, stopDrone };
})();