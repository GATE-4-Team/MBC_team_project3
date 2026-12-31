let _cutBgm = null;
let _cutBgmKey = null;
let _pendingCutKey = null;
let _cutGen = 0;
const _activeCutAudios = new Set();

const CUT_BGM_CANDIDATES = (key) => [
  `/rooms/room1/game/audio/bgm_${key}.mp3`,
  `rooms/room1/game/audio/bgm_${key}.mp3`,
  `./rooms/room1/game/audio/bgm_${key}.mp3`,
  `../rooms/room1/game/audio/bgm_${key}.mp3`,
  `game/audio/bgm_${key}.mp3`,
  `audio/bgm_${key}.mp3`,
];

const stopAllCutAudios = () => {
  _activeCutAudios.forEach((a) => {
    try {
      a.pause();
      a.currentTime = 0;
      a.src = '';
      a.remove();
    } catch (e) {}
  });
  _activeCutAudios.clear();
};

const stopCutBgm = (opts = {}) => {
  _cutGen += 1;
  _pendingCutKey = null;
  _cutBgmKey = null;
  _cutBgm = null;
  stopAllCutAudios();
  document.querySelectorAll('audio[data-zd-cut-bgm="1"]').forEach((el) => {
    try { el.pause(); el.src = ''; el.remove(); } catch (e) {}
  });
  if (!opts.keepGameOwner) {
    window.__ZD_CUTSCENE_ACTIVE__ = false;
    if (window.__ZD_ACTIVE_BGM_OWNER__ === 'story') {
      window.__ZD_ACTIVE_BGM_OWNER__ = null;
    }
  }
};

const playFallbackAudio = (key, urls, gen, idx = 0) => {
  if (gen !== _cutGen || idx >= urls.length) return;
  stopAllCutAudios();

  const audio = new Audio(urls[idx]);
  audio.loop = true;
  audio.volume = 0.35;
  audio.dataset.zdCutBgm = '1';
  audio.style.display = 'none';
  document.body.appendChild(audio);

  _cutBgm = audio;
  _cutBgmKey = key;
  _activeCutAudios.add(audio);

  audio.addEventListener(
    'error',
    () => {
      _activeCutAudios.delete(audio);
      if (gen === _cutGen && _cutBgm === audio) {
        playFallbackAudio(key, urls, gen, idx + 1);
      }
    },
    { once: true }
  );

  audio.play()
    .then(() => {
      if (gen !== _cutGen) {
        try { audio.pause(); audio.src = ''; audio.remove(); } catch (e) {}
      }
    })
    .catch(() => {
      if (gen === _cutGen) _pendingCutKey = key;
    });
};

let _cutBgmAutoStopTimer = null;

const playCutBgm = (name, autoStopMs = 0) => {
  if (!name) return;
  if (_cutBgmAutoStopTimer) {
    clearTimeout(_cutBgmAutoStopTimer);
    _cutBgmAutoStopTimer = null;
  }
  window.__ZD_CUTSCENE_ACTIVE__ = true;
  window.__ZD_ACTIVE_BGM_OWNER__ = 'story';
  try { window.ZDAudio?.stopBgm?.(0); } catch (e) {}
  stopCutBgm({ keepGameOwner: true });
  window.__ZD_CUTSCENE_ACTIVE__ = true;
  window.__ZD_ACTIVE_BGM_OWNER__ = 'story';
  const gen = _cutGen;
  _cutBgmKey = name;
  playFallbackAudio(name, CUT_BGM_CANDIDATES(name), gen);

  if (autoStopMs > 0) {
    _cutBgmAutoStopTimer = setTimeout(() => {
      if (_cutBgmKey === name) stopCutBgm();
    }, autoStopMs);
  }
};

const _unlockCutBgm = () => {
  if (window.__ZD_ENDING_BGM_HOLD__ === false && String(_cutBgmKey || '').startsWith('ending')) {
    _pendingCutKey = null;
    return;
  }
  if (window.__ZD_ACTIVE_BGM_OWNER__ !== 'story' && !window.__ZD_CUTSCENE_ACTIVE__) {
    _pendingCutKey = null;
    return;
  }
  try { window.ZDAudio?.stopBgm?.(0); } catch (e) {}
  const key = _pendingCutKey || _cutBgmKey;
  if (!key) return;
  if (_cutBgm && _cutBgm.paused && _activeCutAudios.has(_cutBgm)) {
    _cutBgm.play().then(() => { _pendingCutKey = null; }).catch(() => {});
  } else if (!_cutBgm || _cutBgm.paused) {
    playFallbackAudio(key, CUT_BGM_CANDIDATES(key), _cutGen);
  }
};
window.addEventListener('pointerdown', _unlockCutBgm, { passive: true });
window.addEventListener('keydown', _unlockCutBgm, { passive: true });

window.stopRoom1CutBgm = stopCutBgm;
window.stopRoom1IntroBgm = () => {
  if (_cutBgmKey === 'intro' || _pendingCutKey === 'intro') {
    stopCutBgm();
  }
};

// 1) 페이지 이탈/숨김 시 즉시 정지
const stopAllRoom1Audio = () => {
  stopCutBgm();
  try { window.ZDAudio?.setGamePhase?.('off'); } catch (e) {}
};
window.addEventListener('pagehide', stopAllRoom1Audio);
window.addEventListener('beforeunload', stopAllRoom1Audio);
window.addEventListener('popstate', stopAllRoom1Audio);
window.addEventListener('hashchange', stopAllRoom1Audio);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAllRoom1Audio();
});

// 2) '건너뛰기'나 'skip' 클릭 시 즉시 정지
document.addEventListener('click', (e) => {
  const btn = e.target?.closest?.('button, a, [role="button"]');
  const text = (btn?.textContent || e.target?.textContent || '').trim().toLowerCase();
  if (text.includes('건너뛰기') || text.includes('skip')) {
    stopCutBgm();
  }
}, true);

// 3) 게임 본편으로 완전히 넘어갔을 때만 정지 (엔딩 컷신 중에는 유지)
let _wasInCutscene = false;

const _cutBgmWatcher = setInterval(() => {
  const st = window.ZD?.state || window.ZDState?.state;
  const cutsceneActive = Boolean(
    document.querySelector(
      '.story-overlay, .cutscene-overlay, #storyOverlay, #cutsceneOverlay, [data-cutscene="1"]'
    )
  );
  const inGameDom = Boolean(
    document.getElementById('viewport') ||
    document.getElementById('policeTimer') ||
    document.querySelector('.game-hud, .room-hud, #gameRoot, #gameContainer') ||
    (st && !st.cleared && !st.gameOver && (st.scene || st.elapsedSec > 0))
  );

  if (cutsceneActive) {
    _wasInCutscene = true;
    return;
  }

  if (inGameDom && !st?.cleared && !window.__ZD_ENDING_BGM_HOLD__ && !window.__ZD_GIVEUP_MODAL_OPEN__) {
  const desiredPhase = st?.pursuitActive ? 'timer' : 'main';
  const wasStory =
    _wasInCutscene ||
    window.__ZD_CUTSCENE_ACTIVE__ ||
    window.__ZD_ACTIVE_BGM_OWNER__ === 'story';

  _wasInCutscene = false;
  window.__ZD_CUTSCENE_ACTIVE__ = false;
  window.__ZD_ACTIVE_BGM_OWNER__ = 'game';

  if (wasStory) {
    stopCutBgm({ keepGameOwner: true });
    try {
      window.ZDAudio?.setGamePhase?.(desiredPhase);
    } catch (e) {}
  }
  return;
}

  if (_wasInCutscene && !window.__ZD_ENDING_BGM_HOLD__) {
    _wasInCutscene = false;
    stopCutBgm();
  }
}, 250);

/* 1번 방 스토리 영상 — 프로토콜: 제로-데이 */

const fullImg = (name, fallback, filter = 'none') => {
  const paths = [
    `../rooms/room1/game/images/${name}.png`,
    `../rooms/room1/game/images/${name}.jpg`,
    `rooms/room1/game/images/${name}.png`,
    `rooms/room1/game/images/${name}.jpg`,
    `game/images/${name}.png`,
    `game/images/${name}.jpg`,
    `../rooms/room1/game/images/${fallback}.png`,
    `../rooms/room1/game/images/${fallback}.jpg`,
    `game/images/${fallback}.jpg`,
  ];
  const onErr = `const p=${JSON.stringify(paths)};let i=(+this.dataset.i||0)+1;if(i<p.length){this.dataset.i=i;this.src=p[i];}`;
  // z좌표를 0으로 맞추고 width/height를 100%로 꽉 채웁니다.
  return D(0, 0, 0, 1280, 720, 'overflow:hidden;background:#090d16', {
    html: `<img src="${paths[0]}" data-i="0" onerror='${onErr}' style="width:100%;height:100%;object-fit:cover;display:block;filter:${filter}">`
  });
};

const bigSub = (speaker, htmlText, accent = '#38bdf8') =>
  D(0, 230, 0, 1040, 188, 'pointer-events:none;box-sizing:border-box', {
    html: `
      <div style="
        position:fixed;
        left:50%;
        bottom:24px;
        transform:translateX(-50%);
        width:min(92vw,1040px);
        min-height:112px;
        background:rgba(2,6,23,0.92);
        backdrop-filter:blur(8px);
        border:1px solid rgba(148,163,184,0.35);
        border-left:5px solid ${accent};
        border-radius:10px;
        box-shadow:0 12px 32px rgba(0,0,0,0.75);
        padding:12px 22px;
        box-sizing:border-box;
        text-align:left;
        display:flex;
        flex-direction:column;
        justify-content:center;
        overflow:visible;
        z-index:20005;
      ">
        ${speaker ? `<div style="font-family:'IBM Plex Mono',monospace;font-size:13px;font-weight:700;color:${accent};letter-spacing:0.06em;margin-bottom:4px;white-space:nowrap">${speaker}</div>` : ''}
        <div style="font-size:15.5px;font-weight:400;line-height:1.45;color:#f1f5f9;word-break:keep-all;overflow-wrap:anywhere">${htmlText}</div>
      </div>
    `
  });

const centerCard = (html) =>
  D(0, 0, 0, 1280, 720, 'pointer-events:none;box-sizing:border-box', {
    html: `
      <div style="
        position:fixed;
        left:50%;
        top:42%;
        transform:translate(-50%, -50%);
        width:min(88vw, 820px);
        max-height:52vh;
        overflow-y:auto;
        background:rgba(2,6,23,0.9);
        backdrop-filter:blur(10px);
        border:1px solid rgba(56,189,248,0.45);
        border-radius:12px;
        box-shadow:0 18px 44px rgba(0,0,0,0.85);
        padding:20px 28px;
        box-sizing:border-box;
        display:flex;
        flex-direction:column;
        justify-content:center;
        z-index:20004;
      ">
        ${html}
      </div>
    `
  });

defineRoom(1, { story: {
  /* ==================== 1. 입장 인트로 ==================== */
  intro: [
    {
      dur: 6000, amb: 'room',
      layers: [
        fullImg('cut_intro_request', 'f1_north'),
        bigSub(
          '김재윤 (친구)',
          '“오늘 내 새로운 작업실에서 보자. 혹시 내가 늦으면, 지문 등록해놨으니까 들어가서 기다려!”',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[100, () => playCutBgm('intro', 37500)]],
      subs: [],
    },
    {
      dur: 6200, in: 'cut',
      layers: [
        fullImg('cut_intro_alarm', 'f1_north'),
        bigSub(
          '나 (방문자)',
          '(약속 시간이 한참 지났는데 재윤이는 연락이 없다. 설상가상으로 내 휴대폰 배터리도 간당간당하다.)<br><span style="color:#fbbf24;font-size:20px">“재윤이 왜 이렇게 안 오지… 충전기 좀 써야겠는데?”</span>',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[1800, C.sfx('whisper')]],
      subs: [],
    },
    {
      dur: 5800, in: 'cut',
      layers: [
        fullImg('cut_intro_trapped', 'f1_south'),
        bigSub(
          '작업실 자동 보안 시스템',
          '관리자 김재윤 부재 시간 초과 — 비상 격리 프로토콜 [ZERO-DAY] 자동 가동. 주 출입 보안문과 외부 통신망이 즉시 봉쇄됩니다.<br><span style="color:#cbd5e1;font-size:19.5px">(철컥 소리와 함께 현관 보안문이 잠겼다!)</span>',
          '#f87171'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[200, C.sfx('boom')], [600, C.shake()], [800, C.tint('rgba(220,38,38,0.28)', 2600)]],
      subs: [],
    },
    {
      dur: 5400, in: 'cut',
      layers: [
        fullImg('cut_intro_trapped', 'f1_south', 'brightness(0.82) contrast(1.08)'),
        bigSub(
          '나 (방문자)',
          '뭐, 뭐야?! 안에서도 못 열어? 갑자기 왜 문이 잠기는 거지?!<br><span style="color:#cbd5e1;font-size:19.5px">(마침 휴대폰도 꺼져버렸다. 완전히 이 작업실 안에 갇혀버렸어…!)</span>',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [[400, C.sfx('whisper')]],
      subs: [],
    },
    {
      dur: 6400, in: 'fade', out: 'hold', amb: 'room',
      layers: [
        fullImg('f1_south', 'cut_intro_trapped', 'brightness(0.9)'),
        bigSub(
          '나 (방문자)',
          '우선 휴대폰 충전기부터 찾아야 해. 그리고 보안 시스템을 풀어야 작업실 밖으로 나갈 수 있는 것 같아.<br> 보안 시스템을 풀 방법을 찾으며 재윤이에게 연락할 방법을 찾아보자!',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 2-A. 엔딩 A (화이트 해커 & 무죄 입증) ==================== */
  clear_defend: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('f1_south', 'b1_front'),
        bigSub(
          '나 (방문자)',
          '(삐빅— 최종 오버라이드 코드 승인 완료.<br>전 구역 락다운이 해제되며 굳게 닫혀 있던 주 출입 보안문이 열렸다!)',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [
  [100, () => playCutBgm('ending1')],
  [500, C.sfx('unlock')],
],
      subs: [],
    },
    {
      dur: 6400,
      layers: [
        fullImg('cut_ending_a', 'cut_clear_dawn', 'brightness(0.75)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#38bdf8;font-size:16px;letter-spacing:.1em">[HAPPY! ENDING · WHITE HACKER CLEARED]</div>
            <div style="font-size:25px;font-weight:800;color:#4ade80;margin:8px 0">비밀 수사 협조자 김재윤의 무죄 입증</div>
            <div style="font-size:15px;color:#94a3b8;margin-bottom:10px">KEY EVIDENCE VERIFIED · 5 / 5 EXHIBITS</div>
            <div style="font-size:18.5px">“끝까지 친구를 믿고 제시한 알리바이와 증거들을 통해<br>김재윤이 해킹 조직을 역추적하던 화이트 해커였음이 밝혀졌다.”</div>
          </div>
        `),
        bigSub(
          '사이버수사대 형사',
          '“본청 특수수사팀과 대조가 끝났습니다. 김재윤 씨는 비공식 공조원이 맞았습니다. 결정적 물증을 지켜주셔서 감사합니다.”',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
    {
      dur: 5600, out: 'white', fx: 'sparkle',
      layers: [
        fullImg('cut_ending_a', 'cut_clear_dawn', 'brightness(1.0)'),
        bigSub(
          '나 (방문자)',
          '(차가운 새벽 공기가 밀려 들어왔다. 경찰서에서 모든 진실을 소명한 뒤, 나와 재윤이는 함께 무사히 풀려났다.)',
          '#4ade80'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 2-B. 엔딩 B (가면 뒤의 진범 검거) ==================== */
  clear_accuse: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('f1_south', 'b1_front'),
        bigSub(
          '나 (방문자)',
          '(삐빅— 최종 오버라이드 코드 승인 완료.<br>전 구역 락다운이 해제되며 굳게 닫혀 있던 주 출입 보안문이 열렸다!)',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [
  [100, () => playCutBgm('ending2')],
  [500, C.sfx('unlock')],
],
      subs: [],
    },
    {
      dur: 6400,
      layers: [
        fullImg('cut_ending_b', 'cut_clear_dawn', 'brightness(0.7)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#fbbf24;font-size:16px;letter-spacing:.1em">[HAPPY? ENDING · CULPRIT APPREHENDED]</div>
            <div style="font-size:25px;font-weight:800;color:#fbbf24;margin:8px 0">기간망 해킹 주범 김재윤 검거 완료</div>
            <div style="font-size:15px;color:#94a3b8;margin-bottom:10px">KEY EVIDENCE VERIFIED · 5 / 5 EXHIBITS</div>
            <div style="font-size:18.5px">“작업실에서 발견한 증거들을 제출하여<br>치밀하게 범행을 설계한 진범을 검거하고 참고인으로 석방되었다.”</div>
          </div>
        `),
        bigSub(
          '사이버수사대 형사',
          '“제보해 주신 물증 덕분에 주범 김재윤의 체포 영장이 즉시 발부됐습니다. 수사에 협조해 주셔서 감사합니다.”',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
    {
      dur: 5600, out: 'white',
      layers: [
        fullImg('cut_ending_b', 'cut_clear_dawn', 'brightness(0.95)'),
        bigSub(
          '나 (방문자)',
          '(가장 믿었던 친구가 사건의 배후였다는 씁쓸한 진실을 뒤로한 채, 나는 경찰서 심문실에서 모든 진술을 마치고 무사히 풀려났다.)',
          '#fbbf24'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],

  /* ==================== 2-C. 엔딩 C (회색지대의 진실) ==================== */
  clear_neutral: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('f1_south', 'b1_front'),
        bigSub(
          '나 (방문자)',
          '(삐빅— 최종 오버라이드 코드 승인 완료.<br>전 구역 락다운이 해제되며 주 출입 보안문이 열렸다!)',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [
  [100, () => playCutBgm('ending3')],
  [500, C.sfx('unlock')],
],
      subs: [],
    },
    {
      dur: 6400, out: 'white',
      layers: [
        fullImg('cut_ending_c', 'cut_clear_dawn', 'brightness(0.7)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#38bdf8;font-size:16px;letter-spacing:.1em">[NORMAL ENDING · CLASSIFIED CASE]</div>
            <div style="font-size:25px;font-weight:800;color:#38bdf8;margin:8px 0">회색지대의 진실 · 기밀 수사 전환</div>
            <div style="font-size:15px;color:#94a3b8;margin-bottom:10px">KEY EVIDENCE VERIFIED · 5 / 5 EXHIBITS</div>
            <div style="font-size:18.5px">“핵심 물증을 모두 입증해 무혐의로 석방되었으나,<br>엇갈린 진술 속에 김재윤의 진짜 정체는 기밀 파일로 봉인되었다.”</div>
          </div>
        `),
        bigSub(
          '사이버수사대 형사',
          '“제출하신 물증은 모두 진본으로 확인됐습니다. 본 사건은 국가 안보 기밀 수사로 전환되어 자세한 사항은 말씀드릴 수 없습니다. 협조 감사합니다.”',
          '#38bdf8'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
      cues: [
  [300, C.sfx('whisper')]
],
    },
  ],

  /* ==================== 3. 배드 엔딩 ==================== */
  fail: [
    {
      dur: 5400, amb: 'room',
      layers: [
        fullImg('cut_intro_trapped', 'f1_south', 'brightness(0.65) saturate(1.3)'),
        bigSub(
          'AI ZERO · 비상 격리 프로토콜',
          '보안 임계치 초과 및 락다운 해제 실패. 전 구역 물리 차단막을 영구 봉쇄하고 외부 수사기관에 공범 신병을 인계합니다.<br><span style="color:#fca5a5;font-size:19.5px">(마침 들이닥친 경찰에 의해 현행범으로 잡혀버렸다...)</span>',
          '#ef4444'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      cues: [
  [100, () => playCutBgm('ending4')],
  [200, C.sfx('boom')],
  [500, C.shake()],
  [600, C.tint('rgba(220,38,38,0.35)', 3000)],
],
      subs: [],
    },
    {
      dur: 5600, out: 'hold',
      layers: [
        fullImg('cut_ending_bad', 'cut_intro_trapped', 'brightness(0.7)'),
        centerCard(`
          <div style="font-family:monospace;color:#e2e8f0;line-height:1.6;text-align:left">
            <div style="color:#ef4444;font-size:16px;letter-spacing:.1em">[BAD ENDING · PROTOCOL LOCKDOWN]</div>
            <div style="font-size:25px;font-weight:800;color:#fca5a5;margin:8px 0">탈출 실패 및 사건 연루 구속</div>
            <div style="font-size:18.5px;color:#cbd5e1">“탈출에 실패하여 사건의 공범으로 구속되었다.”</div>
          </div>
        `),
        bigSub(
          '나 (방문자)',
          '(차가운 수갑이 손목에 채워졌다. 재윤이가 남긴 진실은 어둠 속으로 영원히 묻혀버렸다…)',
          '#ef4444'
        ),
      ],
      cam: [{ z: 0 }, { z: 0 }],
      subs: [],
    },
  ],
},
// 게임 포기
failEnd(why) {
  window.__ZD_GIVEUP_MODAL_OPEN__ = true;
  window.__ZD_CUTSCENE_ACTIVE__ = true;
  window.__ZD_ACTIVE_BGM_OWNER__ = 'story';
  stopCutBgm({ keepGameOwner: true });
  try { window.ZDAudio?.stopBgm?.(0); } catch (e) {}

  return new Promise((resolve) => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.72);';
    el.innerHTML = `
      <div style="background:#0f172a;border:1px solid #38bdf8;border-radius:14px;padding:24px 28px;text-align:center;color:#f8fafc;max-width:320px;width:90%;box-shadow:0 12px 32px rgba(0,0,0,0.6);">
        <h3 style="margin:0 0 20px;font-size:18px;">다시 도전하시겠습니까?</h3>
        <div style="display:flex;gap:10px;justify-content:center;">
          <button data-c="select" style="flex:1;padding:10px 0;border-radius:8px;border:1px solid #475569;background:#1e293b;color:#e2e8f0;font-weight:700;cursor:pointer;">방 선택</button>
          <button data-c="retry" style="flex:1;padding:10px 0;border-radius:8px;border:none;background:#0284c7;color:#fff;font-weight:700;cursor:pointer;">다시 하기</button>
        </div>
      </div>`;
    document.body.appendChild(el);
   el.querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
          const choice = b.dataset.c;
          window.__ZD_GIVEUP_MODAL_OPEN__ = false;
          stopCutBgm();
          try { window.ZDAudio?.stopBgm?.(0); } catch (e) {}
          if (choice === 'select') {
            try { window.ZDAudio?.setGamePhase?.('off'); } catch (e) {}
          }
          el.remove();
          resolve(choice);
        };
      });
  });
}
});

window.playRoom1EndingStory = (endingKey, onDone) => {
  const bgmKey =
    endingKey === 'clear_defend' ? 'ending1' :
    endingKey === 'clear_accuse' ? 'ending2' : 'ending3';

  let finished = false;
  const finishOnce = () => {
    if (finished) return;
    finished = true;
    if (typeof onDone === 'function') onDone();
  };

  playCutBgm(bgmKey);
  window.__ZD_ENDING_BGM_HOLD__ = true;

  const runner =
    window.ZDStory?.play ||
    window.playStory ||
    window.playCutscene;

  if (typeof runner === 'function') {
    try {
      const ret = runner(1, endingKey, finishOnce);
      if (ret === false) {
        finished = false;
        stopCutBgm();
        return false;
      }
      return true;
    } catch (e) {
      finished = false;
      stopCutBgm();
      return false;
    }
  }

  stopCutBgm();
  return false;
};

window.addEventListener('message', (e) => {
  if (e.data?.type === 'room1-stop-ending-bgm' || e.data?.type === 'to-lobby') {
    window.__ZD_ENDING_BGM_HOLD__ = false;
    stopCutBgm();
  }
});