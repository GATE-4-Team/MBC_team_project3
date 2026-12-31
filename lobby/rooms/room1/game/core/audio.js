/* =========================================================
   🔊 Web Audio API 효과음(FX) 및 BGM 크로스페이드 모듈 (core/audio.js)
   ========================================================= */
window.ZDAudio = (() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let actx = null;
  let ambInterval = null;

 const BASE_AUDIO_DIR = window.location.pathname.includes('/rooms/room1/game/')
  ? 'audio/'
  : window.location.pathname.includes('/rooms/room1/')
    ? 'game/audio/'
    : '/rooms/room1/game/audio/';

  const BGM_PATHS = {
    main: `${BASE_AUDIO_DIR}bgm_main.mp3`,
    intro: `${BASE_AUDIO_DIR}bgm_intro.mp3`,
    timer: `${BASE_AUDIO_DIR}bgm_timer.mp3`,
    ending1: `${BASE_AUDIO_DIR}bgm_ending1.mp3`,
    ending2: `${BASE_AUDIO_DIR}bgm_ending2.mp3`,
    ending3: `${BASE_AUDIO_DIR}bgm_ending3.mp3`,
    ending4: `${BASE_AUDIO_DIR}bgm_ending4.mp3`,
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
  let manualBgmKey = null;
  let isStoppedManually = false;

  function stopExternalCutBgm() {
    document.querySelectorAll('audio').forEach((el) => {
      try {
        const src = String(el.currentSrc || el.src || '');
        if (
          el.dataset?.zdCutBgm === '1' ||
          el.dataset?.zdEndingBgm === '1' ||
          src.includes('bgm_intro') ||
          src.includes('bgm_ending') ||
          src.includes('ending')
        ) {
          el.pause();
          el.currentTime = 0;
          if (el.dataset?.zdCutBgm === '1' || el.dataset?.zdEndingBgm === '1') {
            el.remove();
          }
        }
      } catch (e) {}
    });

    // 엔딩 BGM을 별도 전역 객체로 들고 있는 경우 대비
    if (typeof window.stopRoom1CutBgm === 'function') {
      try { window.stopRoom1CutBgm(); } catch (e) {}
    }

    [window.__ZD_ENDING_AUDIO__, window.room1EndingBgm, window.stopRoom1CutBgm].forEach((ref) => {
      try {
        if (ref && typeof ref.pause === 'function') {
          ref.pause();
          ref.currentTime = 0;
        }
      } catch (e) {}
    });
  }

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

  function stopAllExcept(keepKey) {
    Object.entries(bgmTracks).forEach(([k, track]) => {
      if (k !== keepKey) {
        hardStopTrack(track, true);
      }
    });
  }

  let _bgmSeq = 0;

  function stopAllDomAudioExcept(keepAudio) {
    document.querySelectorAll('audio').forEach((el) => {
      if (el === keepAudio) return;
      try {
        el.pause();
        el.currentTime = 0;
        if (el.dataset?.zdCutBgm === '1') el.remove();
      } catch (e) {}
    });
  }

  function playBgm(key, fadeMs = 800) {
    if (isStoryCutsceneLocked() && !(key && String(key).startsWith('ending'))) {
      return;
    }
    const ZD = window.ZD;
    const muted = Boolean(ZD && ZD.state && ZD.state.muted);
    const paused = Boolean(ZD && ZD.state && ZD.state.paused);

    if (!key || !BGM_PATHS[key]) return;

    const next = getTrack(key);
    if (!next) return;

    const alreadyPlayingSame =
      currentBgmKey === key &&
      !next.paused &&
      !next.ended &&
      next.currentTime > 0 &&
      !muted &&
      !paused;

    if (alreadyPlayingSame) {
      stopAllDomAudioExcept(next);
      const targetVol = BGM_VOLUMES[key] ?? 0.3;
      if (Math.abs(next.volume - targetVol) > 0.02) {
        fadeVolume(next, targetVol, Math.min(fadeMs, 200));
      }
      return;
    }

    const seq = ++_bgmSeq;
    stopAllExcept(key);
    stopAllDomAudioExcept(next);

    if (muted || paused) {
      hardStopTrack(next, false);
      currentBgmKey = key;
      return;
    }

    currentBgmKey = key;
    clearFadeTimer(next);
    next.volume = 0;
    next.play()
      .then(() => {
        if (seq !== _bgmSeq) {
          hardStopTrack(next, true);
        }
      })
      .catch((err) => {
        console.warn('[ZDAudio] BGM play failed:', key, next.src, err);
      });
    fadeVolume(next, BGM_VOLUMES[key] ?? 0.3, fadeMs);
  }

  function setBgm(key) {
    if ((key && String(key).startsWith('ending')) || key === 'intro') return;
    isStoppedManually = false;
    manualBgmKey = key;
    currentBgmKey = null;
    playBgm(key, 300);
  }

  function clearManualBgm() {
    const prev = manualBgmKey;
    manualBgmKey = null;
    isStoppedManually = false;
    if (prev && bgmTracks[prev]) {
      hardStopTrack(bgmTracks[prev], true);
    }
    if (currentBgmKey === prev) {
      currentBgmKey = null;
    }
    syncBgmByState();
  }

  function stopBgm(fadeMs = 0) {
    window.__ZD_ENDING_BGM_HOLD__ = false;
    _bgmSeq += 1;
    isStoppedManually = true;
    manualBgmKey = null;
    currentBgmKey = null;
    stopExternalCutBgm();
    stopAllDomAudioExcept(null);
    Object.values(bgmTracks).forEach((a) => {
      if (fadeMs <= 0) {
        hardStopTrack(a, true);
      } else {
        fadeVolume(a, 0, fadeMs, true, true);
      }
    });
  }

  function resumeBgm() {
    isStoppedManually = false;
    manualBgmKey = null;
    currentBgmKey = null;
    syncBgmByState();
  }

  function setGamePhase(phase) {
    if (phase === 'cutscene') {
      window.__ZD_ACTIVE_BGM_OWNER__ = 'story';
      window.__ZD_CUTSCENE_ACTIVE__ = true;
      stopBgm(0);
      return;
    }
    if (phase === 'off') {
      window.__ZD_ACTIVE_BGM_OWNER__ = null;
      window.__ZD_CUTSCENE_ACTIVE__ = false;
      stopBgm(0);
      return;
    }
    const targetKey = phase === 'timer' ? 'timer' : 'main';
    window.__ZD_ACTIVE_BGM_OWNER__ = 'game';
    window.__ZD_CUTSCENE_ACTIVE__ = false;
    stopExternalCutBgm();
    isStoppedManually = false;
    manualBgmKey = null;

    const existing = bgmTracks[targetKey];
    if (currentBgmKey === targetKey && existing && !existing.paused) {
      stopAllDomAudioExcept(existing);
      return;
    }
    playBgm(targetKey, 200);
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

  function isStoryCutsceneLocked() {
    return (
      window.__ZD_ACTIVE_BGM_OWNER__ === 'story' ||
      Boolean(window.__ZD_CUTSCENE_ACTIVE__) ||
      Boolean(window.__ZD_GIVEUP_MODAL_OPEN__)
    );
  }

  function syncBgmByState() {
    if (window.__ZD_ENDING_BGM_HOLD__) return;
    if (isStoryCutsceneLocked()) {
      Object.values(bgmTracks).forEach((track) => hardStopTrack(track, true));
      currentBgmKey = null;
      return;
    }
    if (isStoppedManually) return;

    const ZD = window.ZD;
    const st = (ZD && ZD.state) || window.ZDState?.state;

    if (st && (st.muted || st.paused)) {
      Object.values(bgmTracks).forEach((track) => hardStopTrack(track, false));
      return;
    }

    const cutsceneActive = Boolean(
      window.__ZD_CUTSCENE_ACTIVE__ ||
      document.querySelector('.story-overlay, .cutscene-overlay, #storyOverlay, #cutsceneOverlay')
    );
    const inGameDom = Boolean(
      document.getElementById('viewport') || document.getElementById('policeTimer')
    );

    if (cutsceneActive) {
      Object.values(bgmTracks).forEach((track) => hardStopTrack(track, true));
      currentBgmKey = null;
      return;
    }

    if (window.__ZD_GIVEUP_MODAL_OPEN__ || st?.gameOver || st?.cleared) {
      Object.values(bgmTracks).forEach((track) => hardStopTrack(track, true));
      currentBgmKey = null;
      return;
    }

    if (!inGameDom || st?.gameOver || st?.cleared) {
      Object.values(bgmTracks).forEach((track) => hardStopTrack(track, true));
      currentBgmKey = null;
      return;
    }

    const desired = st?.pursuitActive ? 'timer' : 'main';
    playBgm(desired, 500);
  }

  function startAmbienceLoop() {
    if (ambInterval) return;
    syncBgmByState();
    ambInterval = setInterval(syncBgmByState, 500);
  }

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

  const isPlaying = () =>
    Boolean(
      currentBgmKey &&
      bgmTracks[currentBgmKey] &&
      !bgmTracks[currentBgmKey].paused
    );

  return {
    playTone,
    FX,
    setBgm,
    clearManualBgm,
    stopBgm,
    stopDrone: stopBgm,
    setGamePhase,
    resumeBgm,
    isPlaying,
  };
})();