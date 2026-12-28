/* =========================================================
   🔊 Web Audio API 효과음(FX) 및 BGM 크로스페이드 모듈 (core/audio.js)
   ========================================================= */
window.ZDAudio = (() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let actx = null;
  let ambInterval = null;

  const BGM_PATHS = {
    main: 'audio/bgm_main.mp3',
    intro: 'audio/bgm_intro.mp3',     // 컷신 처음
    timer: 'audio/bgm_timer.mp3',     // 타이머 흐른 후
    ending1: 'audio/bgm_ending1.mp3', // 엔딩 A
    ending2: 'audio/bgm_ending2.mp3', // 엔딩 B
    ending3: 'audio/bgm_ending3.mp3', // 엔딩 C
    ending4: 'audio/bgm_ending4.mp3', // 배드 엔딩
  };

  const BGM_VOLUMES = {
    main: 0.28,
    intro: 0.30,
    timer: 0.32,
    ending1: 0.35,
    ending2: 0.35,
    ending3: 0.35,
    ending4: 0.35,
  };

  const bgmTracks = {};
  let currentBgmKey = null;
  let manualBgmKey = null; // 엔딩/컷신 등 강제 지정용
  let isStoppedManually = false;

  function getTrack(key) {
    if (!BGM_PATHS[key]) return null;
    if (!bgmTracks[key]) {
      const a = new Audio(BGM_PATHS[key]);
      a.loop = true;
      a.preload = 'auto';
      a.volume = 0;
      bgmTracks[key] = a;
    }
    return bgmTracks[key];
  }

  function clearFadeTimer(audio) {
    if (audio && audio._fadeTimer) {
      clearInterval(audio._fadeTimer);
      audio._fadeTimer = null;
    }
  }

  function hardStopTrack(audio, resetTime = false) {
    if (!audio) return;
    clearFadeTimer(audio);
    audio.volume = 0;
    audio.pause();
    if (resetTime) {
      try {
        audio.currentTime = 0;
      } catch (e) {}
    }
  }

  function fadeVolume(audio, targetVol, durationMs = 1200, pauseAfter = false, resetTimeAfter = false) {
    if (!audio) return;
    clearFadeTimer(audio);

    if (durationMs <= 0) {
      audio.volume = Math.max(0, Math.min(1, targetVol));
      if (pauseAfter && targetVol === 0) {
        hardStopTrack(audio, resetTimeAfter);
      }
      return;
    }

    const startVol = audio.volume;
    const diff = targetVol - startVol;
    if (Math.abs(diff) < 0.005) {
      audio.volume = targetVol;
      if (pauseAfter && targetVol === 0) {
        hardStopTrack(audio, resetTimeAfter);
      }
      return;
    }

    const steps = 24;
    const stepMs = Math.max(16, Math.floor(durationMs / steps));
    let count = 0;

    audio._fadeTimer = setInterval(() => {
      count++;
      const ratio = count / steps;
      audio.volume = Math.max(0, Math.min(1, startVol + diff * ratio));
      if (count >= steps) {
        clearFadeTimer(audio);
        audio.volume = targetVol;
        if (pauseAfter && targetVol === 0) {
          hardStopTrack(audio, resetTimeAfter);
        }
      }
    }, stepMs);
  }

  function playBgm(key, fadeMs = 1400) {
    const ZD = window.ZD;
    const muted = ZD && ZD.state && ZD.state.muted;
    const paused = ZD && ZD.state && ZD.state.paused;

    if (!key || !BGM_PATHS[key]) return;

    // 1) 요청된 트랙 외의 모든 트랙을 반드시 페이드아웃 및 정지 (겹침 원천 차단)
    Object.entries(bgmTracks).forEach(([k, track]) => {
      if (k !== key) {
        fadeVolume(track, 0, Math.min(fadeMs, 400), true, k === 'intro');
      }
    });

    if (currentBgmKey === key) {
      const cur = getTrack(key);
      if (cur && !muted && !paused) {
        if (cur.paused) {
          cur.play().catch(() => {});
        }
        fadeVolume(cur, BGM_VOLUMES[key] ?? 0.3, 600);
      }
      return;
    }

    currentBgmKey = key;
    const next = getTrack(key);
    if (!next) return;

    if (muted || paused) {
      next.volume = 0;
      return;
    }

    clearFadeTimer(next);
    if (next.paused) {
      next.volume = 0;
      next.play().catch(() => {});
    }
    fadeVolume(next, BGM_VOLUMES[key] ?? 0.3, fadeMs);
  }

  function setBgm(key) {
    isStoppedManually = false;
    manualBgmKey = key;
    playBgm(key, 800);
  }

  function clearManualBgm() {
    const prevManual = manualBgmKey;
    manualBgmKey = null;
    isStoppedManually = false;

    // 컷신(intro)에서 빠져나올 때는 즉시 정지하고 다음 곡으로 전환
    if (prevManual === 'intro' && bgmTracks.intro) {
      hardStopTrack(bgmTracks.intro, true);
      if (currentBgmKey === 'intro') currentBgmKey = null;
    }

    syncBgmByState();
  }

  function stopBgm(fadeMs = 0) {
    isStoppedManually = true;
    manualBgmKey = null;
    currentBgmKey = null;
    Object.values(bgmTracks).forEach((a) => {
      if (fadeMs <= 0) {
        hardStopTrack(a, true);
      } else {
        fadeVolume(a, 0, fadeMs, true, true);
      }
    });
  }

  function ensureContext() {
    if (!actx) actx = new AudioCtx();
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }

  function playTone(freq, type = 'sine', duration = 0.12, vol = 0.1, endFreq = null) {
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

  /* 게임 상태에 따라 자동으로 BGM 선택·전환 */
  function syncBgmByState() {
    if (isStoppedManually) return;
    const ZD = window.ZD;
    if (!ZD || !ZD.state) return;
    const st = ZD.state;

    if (st.muted || st.paused) {
      Object.values(bgmTracks).forEach((track) => {
        if (!track.paused) fadeVolume(track, 0, 350, true);
      });
      return;
    }

    let desired = manualBgmKey;
    if (!desired) {
      if (st.cleared || st.gameOver) return;
      else if (st.pursuitActive) desired = 'timer';
      else desired = 'main';
    }

    playBgm(desired, 1000);
  }

  function startAmbienceLoop() {
    if (ambInterval) return;
    syncBgmByState();
    ambInterval = setInterval(syncBgmByState, 500);
  }

  /* 첫 사용자 입력 시 오디오 컨텍스트 및 BGM 자동 활성화 */
  const bootAudio = () => {
    try {
      ensureContext();
      if (!isStoppedManually) {
        startAmbienceLoop();
      }
    } catch (e) {}
    window.removeEventListener('pointerdown', bootAudio);
    window.removeEventListener('keydown', bootAudio);
  };
  window.addEventListener('pointerdown', bootAudio, { once: true });
  window.addEventListener('keydown', bootAudio, { once: true });

  const FX = {
    click: () => playTone(320, 'sine', 0.04, 0.045),
    playClick: () => playTone(320, 'sine', 0.04, 0.045),
    tick: () => playTone(480, 'triangle', 0.025, 0.03),
    pickup: () => playTone(220, 'sine', 0.06, 0.06, 150),
    combine: () => {
      playTone(330, 'triangle', 0.1, 0.09);
      setTimeout(() => playTone(493.88, 'triangle', 0.1, 0.09), 80);
      setTimeout(() => playTone(659.25, 'sine', 0.22, 0.1), 160);
    },
    paper: () => playTone(920, 'triangle', 0.06, 0.04, 420),
    unlockHeavy: () => {
      playTone(130.81, 'triangle', 0.18, 0.14, 98);
      setTimeout(() => playTone(164.81, 'sine', 0.28, 0.12), 110);
    },
    success: () => {
      playTone(440, 'triangle', 0.09, 0.16);
      setTimeout(() => playTone(554.37, 'triangle', 0.09, 0.16), 80);
      setTimeout(() => playTone(659.25, 'sine', 0.22, 0.18), 160);
    },
    error: () => {
      playTone(175, 'triangle', 0.22, 0.12);
      setTimeout(() => playTone(145, 'triangle', 0.25, 0.12), 120);
      if (window.ZD) window.ZD.triggerShake(false);
    },
    alarm: () => {
      playTone(880, 'triangle', 0.16, 0.14);
      setTimeout(() => playTone(580, 'triangle', 0.22, 0.14), 160);
      setTimeout(() => playTone(880, 'triangle', 0.24, 0.14), 330);
      if (window.ZD) window.ZD.triggerShake(true);
    },
  };

  return { playTone, FX, setBgm, clearManualBgm, stopBgm, stopDrone: stopBgm };
})();