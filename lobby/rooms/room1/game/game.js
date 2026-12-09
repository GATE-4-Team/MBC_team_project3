/* 프로토콜 제로-데이 : 친구 오피스텔 갇힘 + 의문의 단서 탐색 + 경찰서 멀티 엔딩 */
(function () {
  const ITEMS = window.ROOM1_ITEMS;
  const RECIPES = window.ROOM1_RECIPES;
  const SCENES_DATA = window.ROOM1_SCENES;
  const $ = (id) => document.getElementById(id);

  const INV_PAGE_SIZE = 7;
  const MAX_ALERT_LEVEL = 3;
  const PURSUIT_DURATION_SEC = 720; // 12분 타이머
  const WRONG_TIME_PENALTY_SEC = 120;
  const LOCKED_CLUE_MSG = '아직 관련 단서를 찾지 못한 것 같아… 집 안을 더 조사해 보자.';
  const EVIDENCE_IDS = ['crumpled_alibi', 'patch_sheet', 'film_reel', 'zero_discard_order'];
  const MUTE_KEY = 'protocol_zeroday_muted';
  const SAVE_KEY = 'protocol_zeroday_v16_seeded';

  const initialSeedId = Math.floor(Math.random() * SCENES_DATA.SEEDS.length);
  const getCurSeed = () => SCENES_DATA.getSeed(state.seedId);

  /* 게임 전체 진행 상태 */
  const state = {
    seedId: initialSeedId,
    scene: 'f1_south',
    uvOn: false,
    paused: false,
    muted: localStorage.getItem(MUTE_KEY) === '1',
    items: [],
    consumedItems: new Set(),
    selectedItem: null,
    invTab: 'tool', // 'tool' | 'evidence'
    invPage: 0,
    notes: [],

    /* 도입부: 충전기 찾기 & AI ZERO 활성화 */
    zeroAwakened: false,

    /* 시간 & 보안 경계 레벨 시스템 */
    elapsedSec: 0,
    pursuitActive: false,
    timeLeft: PURSUIT_DURATION_SEC,
    alertLevel: 0,
    hintsLeft: 3,
    gameOver: false,

    /* 1F 진행 */
    memoOrder: [2, 0, 3, 1],
    memoSolved: false,
    clockInspected: false,
    posterInspected: false,
    tabletUnlocked: false,
    rgbBiosUnlocked: false,
    deskSafeOpened: false,
    uvBoardScanned: false,
    ladderPlaced: false,
    atticUnlocked: false,
    booksOrder: SCENES_DATA.booksInitial.map((b) => ({ ...b })),
    vaultUnlocked: false,

    /* AI 파트너 ZERO & 워크스테이션 PC */
    zeroChatLog: [
      {
        role: 'zero',
        text: '충전 단말기 연결 감지 — 오피스텔 전담 AI [ZERO] 가 활성화되었습니다.\n현재 부재중인 거주자 김재윤 님의 비상 프로토콜에 따라 주 출입 보안문이 락다운 상태입니다. 외부로 나가시려면 집 내부의 보안 해제 코드를 확보해 락다운을 해제하셔야 합니다.',
      },
    ],
    zeroRootUnlocked: false,
    financeHopChoices: [null, null, null, null],
    financeTraced: false,
    phantomHijacked: false,
    emergencyOtpIssued: false,
    pcLockdownBypassed: false,
    packetStage: 0,
    snifferDone: false,

    /* 1F 금고실 & B1 진행 */
    vaultKeyUsed: false,
    vaultBioOpened: false,
    hatchBoltLoosened: false,
    b1Unlocked: false,

    /* 2F 다락방 진행 */
    tapeSpeed: '1.0x',
    tapeFreq: '98.5',
    tapeRestored: false,
    dialValues: [0, 0, 0],
    cabinetOpened: false,
    corkboardInspected: false,
    uvChalkScanned: false,
    atticDialOpened: false,
    ventScrewsUnscrewed: [],
    ventOpened: false,

    /* B1 서버실 (4탱크 12L/7L/5L/3L -> 10L 목표) & 심층 코어 5x5 마방진(합계 65) */
    jugs: [12, 0, 0, 0],
    coolantSet: false,
    wiringFixed: false,
    leverUp: false,
    coreUsbInserted: false,
    deepCoreUnlocked: false,
    magicGrid: SCENES_DATA.getSeed(initialSeedId).magicGrid.map((c) => ({ ...c })),
    deepCoreReassembled: false,

    /* 1F 남쪽 탈출구 & 경찰서 멀티 엔딩 심문 */
    breakers: [false, false, false, false],
    powerRestored: false,
    doorOpened: false,
    policeRound: 0,
    policeMistakes: 0,
    endingStance: null, // 'defend' | 'accuse'
    cleared: false,
  };

  /* ---------- 단서 등록 & 퍼즐 완료 시 '사용 완료' 자동 판정 ---------- */
  function addNote(key, title, detail) {
    if (state.notes.some((n) => n.key === key)) return;
    state.notes.push({ key, title, detail });
    $('noteCnt').textContent = state.notes.length;
  }

  function isNoteUsed(key) {
    switch (key) {
      case 'clue_board_time':
      case 'clue_receipt_time':
      case 'clue_mug_timezone':
        return state.tabletUnlocked;
      case 'clue_optical_note':
        return state.rgbBiosUnlocked;
      case 'clue_uv_attic':
        return state.atticUnlocked;
      case 'clue_uv_bookshelf':
        return state.vaultUnlocked;
      case 'clue_freq_board':
        return state.tapeRestored;
      case 'clue_tape_dial':
        return state.cabinetOpened;
      case 'clue_uv_circuit':
        return state.atticDialOpened;
      case 'clue_poster_note':
      case 'clue_badge_screw':
        return state.ventOpened;
      case 'clue_node_ping':
      case 'clue_node_region':
      case 'clue_node_sig':
        return state.financeTraced;
      case 'clue_vault_pin':
        return state.vaultBioOpened;
      case 'clue_b1_blueprint':
        return state.leverUp;
      case 'clue_emergency_otp':
        return state.pcLockdownBypassed;
      case 'clue_patch_breaker':
        return state.powerRestored;
      case 'clue_final_passcode':
        return state.doorOpened;
      default:
        return false;
    }
  }

  /* ---------- 모달 & '?' 퍼즐 도움말 토글 헬퍼 ---------- */
  function openModal(title, html, onMount, helpText = '') {
    const titleEl = $('modalTitle');
    if (helpText) {
      titleEl.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%">
          <span>${title}</span>
          <button type="button" id="modalHelpToggleBtn" class="btn-ghost" style="padding:2px 9px;font-size:12px;border-radius:999px;border-color:#38bdf8;color:#38bdf8" title="퍼즐 규칙 보기">?</button>
        </div>
      `;
      $('modalBody').innerHTML = `
        <div id="modalHelpBox" class="hidden" style="background:rgba(56,189,248,0.12);border:1px solid #38bdf8;border-radius:8px;padding:8px 11px;margin-bottom:10px;font-size:12.5px;color:#e0f2fe;line-height:1.45">
          💡 ${helpText}
        </div>
        ${html}
      `;
    } else {
      titleEl.textContent = title;
      $('modalBody').innerHTML = html;
    }

    $('modalBackdrop').classList.remove('hidden');

    const helpBtn = $('modalTitle').querySelector('#modalHelpToggleBtn');
    const helpBox = $('modalBody').querySelector('#modalHelpBox');
    if (helpBtn && helpBox) {
      helpBtn.onclick = (e) => {
        e.stopPropagation();
        FX.click();
        helpBox.classList.toggle('hidden');
      };
    }

    if (onMount) onMount($('modalBody'));
  }

  function closeModal() {
    $('modalBackdrop').classList.add('hidden');
  }

  /* ---------- 효과음 & 타이머 ---------- */
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let actx = null;
  function playTone(freq, type = 'sine', duration = 0.12, vol = 0.12) {
    if (state.muted) return;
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
    if (state.muted || state.paused || state.gameOver || state.cleared || !actx) return;
    if (state.pursuitActive) {
      const isCritical = state.timeLeft <= 60;
      playTone(isCritical ? 73.42 : 65.41, 'sine', 0.38, isCritical ? 0.08 : 0.055);
      setTimeout(() => playTone(isCritical ? 110.0 : 98.0, 'triangle', 0.11, isCritical ? 0.055 : 0.035), isCritical ? 160 : 250);
    } else {
      playTone(55.0, 'sine', 0.55, 0.03);
    }
  }, 1600);

  function triggerBadEnding(reasonTitle, reasonDesc) {
    if (state.gameOver || state.cleared) return;
    state.gameOver = true;
    state.paused = false;
    $('pauseOverlay')?.classList.add('hidden');
    localStorage.removeItem(SAVE_KEY);
    FX.alarm();
    closeModal();
    say(`🚨 [BAD ENDING: ${reasonTitle}] ${reasonDesc}`, 'SYSTEM');
    openModal(`🚨 BAD ENDING — ${reasonTitle}`, `
      <div class="card-box" style="border-color:var(--danger)">
        <h3 style="color:var(--danger)">탈출 및 소명 실패: ${reasonTitle}</h3>
        <p>${reasonDesc}</p>
        <button class="btn-primary" id="retryBadEndBtn" style="width:100%;margin-top:12px">↺ 처음부터 다시 플레이</button>
      </div>
    `, (body) => {
      body.querySelector('#retryBadEndBtn').onclick = () => location.reload();
    });
    setTimeout(() => {
      window.parent.postMessage({ type: 'escape-fail', reason: reasonTitle }, '*');
    }, 2000);
  }

  const FX = {
    click: () => playTone(680, 'sine', 0.045, 0.07),
    tick: () => playTone(1150, 'triangle', 0.025, 0.06), // 다이얼/스위치 조작음
    unlockHeavy: () => { // 금고·문 개방 중후한 효과음
      playTone(130.81, 'triangle', 0.18, 0.16);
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
      triggerShake(false);
      state.alertLevel++;
      if (state.pursuitActive) {
        state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY_SEC);
      }
      renderTimer();
      if (state.alertLevel >= MAX_ALERT_LEVEL) {
        triggerBadEnding(
          '보안 시스템 영구 락다운',
          '과도한 오답 시도로 오피스텔 방어 프로토콜이 영구 잠금 모드로 전환되어 영영 갇히게 되었습니다.'
        );
      }
    },
    alarm: () => {
      playTone(880, 'sawtooth', 0.16, 0.17);
      setTimeout(() => playTone(580, 'sawtooth', 0.22, 0.17), 160);
      setTimeout(() => playTone(880, 'sawtooth', 0.24, 0.17), 330);
      triggerShake(true);
    },
  };

  function showMissingClue(msgEl) {
    playTone(220, 'sine', 0.14, 0.08);
    if (msgEl) {
      msgEl.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
    }
    say(LOCKED_CLUE_MSG);
  }

  function triggerShake(isRedAlert = false) {
    const vp = $('viewport');
    vp.classList.remove('shake-effect', 'glitch-flash');
    void vp.offsetWidth;
    vp.classList.add('shake-effect');
    if (isRedAlert) vp.classList.add('glitch-flash');
    setTimeout(() => vp.classList.remove('shake-effect', 'glitch-flash'), 450);
  }

  function showPursuitBanner() {
    const old = document.getElementById('pursuitAlertBanner');
    if (old) old.remove();
    const banner = document.createElement('div');
    banner.id = 'pursuitAlertBanner';
    banner.className = 'pursuit-alert-banner';
    banner.innerHTML = `
      <div class="pa-title">🚨 SECURITY ALERT // AUTO-PURGE PROTOCOL</div>
      <div class="pa-desc">비인가 코어 접근 감지! 12분 후 전체 데이터 파기 &amp; 1F PC 세션 동결! 2F 라디오 수신기에서 비상 OTP를 확보하세요!</div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 3800);
  }

  function renderTimer() {
    const el = $('policeTimer');
    if (!el) return;
    if (!state.pursuitActive) {
      const m = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
      const s = String(state.elapsedSec % 60).padStart(2, '0');
      el.textContent = `🔍 경과 ${m}:${s} | ⚠️ 경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL}`;
      el.classList.toggle('urgent', state.alertLevel >= 2);
    } else {
      const m = String(Math.floor(state.timeLeft / 60)).padStart(2, '0');
      const s = String(state.timeLeft % 60).padStart(2, '0');
      el.textContent = `🚨 파기 카운트다운: ${m}:${s} | ⚠️ LV.${state.alertLevel}/${MAX_ALERT_LEVEL}`;
      el.classList.add('urgent');
    }
  }

  setInterval(() => {
    if (state.paused || state.cleared || state.gameOver || state.doorOpened) return;
    if (!state.pursuitActive) {
      state.elapsedSec++;
      renderTimer();
    } else if (state.timeLeft > 0) {
      state.timeLeft--;
      renderTimer();
      if (state.timeLeft === 0) {
        triggerBadEnding(
          '보안 시스템 자동 파기 및 영구 봉쇄',
          '제한 시간이 초과되어 오피스텔 서버 데이터가 전소되고 모든 출입문이 영구 봉쇄되었습니다.'
        );
      }
    }
  }, 1000);

  function computeSaveSig(payloadStr) {
    let h = 0x811c9dc5;
    const salted = `ZD_SAVE_GUARD_${payloadStr}`;
    for (let i = 0; i < salted.length; i++) {
      h ^= salted.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36);
  }

  function saveProgress() {
    if (state.gameOver || state.cleared) return;
    try {
      const { paused, muted, ...rest } = state;
      const serializable = { ...rest, consumedItems: Array.from(state.consumedItems) };
      const payload = JSON.stringify(serializable);
      localStorage.setItem(SAVE_KEY, JSON.stringify({ payload, sig: computeSaveSig(payload) }));
    } catch (e) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed.payload || parsed.sig !== computeSaveSig(parsed.payload)) {
        localStorage.removeItem(SAVE_KEY);
        return false;
      }
      const saved = JSON.parse(parsed.payload);
      if (saved.cleared || saved.gameOver || (saved.pursuitActive && saved.timeLeft <= 0)) return false;
      Object.assign(state, saved, {
        paused: false,
        muted: localStorage.getItem(MUTE_KEY) === '1',
        consumedItems: new Set(saved.consumedItems || []),
      });
      $('noteCnt').textContent = state.notes.length;
      renderTimer();
      return true;
    } catch (e) { return false; }
  }

  /* ---------- 일시중지 / 이어서 하기 / 처음부터 다시 시작 / 효과음 토글 ---------- */
  let confirmRestartPending = false;

  function updateHintBtnUI() {
    const btn = $('hintBtn');
    if (!btn) return;
    btn.textContent = state.hintsLeft > 0
      ? `💡 힌트 (${state.hintsLeft}/3)`
      : '💡 힌트 (0/3 · 패널티)';
  }

  function updateSoundBtnUI() {
    const btn = $('toggleSoundBtn');
    if (btn) btn.textContent = state.muted ? '🔇 효과음: OFF' : '🔊 효과음: ON';
  }

  function pauseGame(isResumePrompt = false) {
    if (state.gameOver || state.cleared) return;
    saveProgress();
    state.paused = true;
    confirmRestartPending = false;

    const sc = SCENES_DATA.scenes[state.scene];
    const evCount = EVIDENCE_IDS.filter((id) => hasEverObtained(id)).length;
    const m = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
    const s = String(state.elapsedSec % 60).padStart(2, '0');

    const titleEl = $('pauseTitle');
    const summaryEl = $('pauseSummary');
    const restartBtn = $('restartGameBtn');

    if (titleEl) {
      titleEl.textContent = isResumePrompt ? '이전 진행 기록 발견' : '게임 일시중지';
    }
    if (summaryEl) {
      summaryEl.innerHTML = `
        <div style="color:#f8fafc;font-weight:700;margin-bottom:4px">📍 현재 위치: ${sc ? sc.badge : '1F'}</div>
        <div class="mono" style="font-size:12px;color:#38bdf8">⏱️ 경과 ${m}:${s} · 📁 발견한 단서 ${evCount}/4 · ⚠️ 경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL}</div>
      `;
    }
    if (restartBtn) {
      restartBtn.textContent = '🔄 처음부터 다시 시작';
    }

    updateSoundBtnUI();
    $('pauseOverlay')?.classList.remove('hidden');
  }

  function resumeGame() {
    state.paused = false;
    confirmRestartPending = false;
    $('pauseOverlay')?.classList.add('hidden');
    FX.click();
  }

  function restartGame() {
    const restartBtn = $('restartGameBtn');
    if (!confirmRestartPending) {
      confirmRestartPending = true;
      FX.click();
      if (restartBtn) restartBtn.textContent = '⚠️ 정말 초기화할까요? (한 번 더 클릭)';
      return;
    }
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  }

  function toggleMute() {
    state.muted = !state.muted;
    localStorage.setItem(MUTE_KEY, state.muted ? '1' : '0');
    updateSoundBtnUI();
    if (!state.muted) FX.click();
  }

  /* 이미지 로드 캐시 */
  const imgCache = {};
  function loadBg(el, src, fallbackClass) {
    el.className = el.className.replace(/\bfallback-\S+/g, '').trim();
    if (!src) {
      el.style.backgroundImage = '';
      if (fallbackClass) el.classList.add(fallbackClass);
      return;
    }
    if (imgCache[src] === true) {
      el.style.backgroundImage = `url("${src}")`;
      return;
    }
    if (imgCache[src] === false) {
      el.style.backgroundImage = '';
      if (fallbackClass) el.classList.add(fallbackClass);
      return;
    }
    const img = new Image();
    img.onload = () => {
      imgCache[src] = true;
      const sc = SCENES_DATA.scenes[state.scene];
      if (sc && (sc.image === src || sc.uvImage === src || (state.scene === 'f1_west' && src === 'images/f1_west_open.png'))) {
        el.style.backgroundImage = `url("${src}")`;
        el.className = el.className.replace(/\bfallback-\S+/g, '').trim();
      }
    };
    img.onerror = () => {
      imgCache[src] = false;
      el.style.backgroundImage = '';
      if (fallbackClass) el.classList.add(fallbackClass);
    };
    img.src = src;
    if (fallbackClass) el.classList.add(fallbackClass);
  }

  function renderItemGraphic(it, isPreview) {
    const cls = isPreview ? 'big-emoji' : 'slot-emoji';
    if (!it.image || imgCache[it.image] === false) {
      return `<span class="${cls}">${it.icon}</span>`;
    }
    return `<img src="${it.image}" alt="${it.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'" /><span class="${cls}" style="display:none">${it.icon}</span>`;
  }

  function say(text, speaker = '나') {
    $('speakerName').textContent = speaker;
    $('dialogueLine').textContent = text;
  }

  function hasItem(id) {
    return state.items.includes(id);
  }

  function hasEverObtained(id) {
    return hasItem(id) || state.consumedItems.has(id);
  }

  function getFilteredItems() {
    if (state.invTab === 'evidence') {
      return state.items.filter((id) => ITEMS[id] && ITEMS[id].category === 'evidence');
    }
    return state.items.filter((id) => ITEMS[id] && ITEMS[id].category !== 'evidence');
  }

  function addItem(id) {
    if (!hasEverObtained(id)) {
      state.items.push(id);
      const isEv = ITEMS[id] && ITEMS[id].category === 'evidence';
      state.invTab = isEv ? 'evidence' : 'tool';
      const list = getFilteredItems();
      state.invPage = Math.max(0, Math.floor((list.length - 1) / INV_PAGE_SIZE));
    }
    renderInventory();
    updateStage();
  }

  function removeItem(id) {
    state.items = state.items.filter((x) => x !== id);
    state.consumedItems.add(id);
    if (state.selectedItem === id) state.selectedItem = null;
    const list = getFilteredItems();
    const maxPage = Math.max(0, Math.ceil(list.length / INV_PAGE_SIZE) - 1);
    if (state.invPage > maxPage) state.invPage = maxPage;
  }

  function cleanupUsedItems() {
    if (state.financeTraced && hasItem('shredded_memo')) removeItem('shredded_memo');
    if (state.financeTraced && hasItem('cipher_table')) removeItem('cipher_table');
    if (state.rgbBiosUnlocked && hasItem('research_note')) removeItem('research_note');
    if (state.tabletUnlocked && hasItem('mug')) removeItem('mug');
    if (state.vaultUnlocked && hasItem('bios_dongle')) removeItem('bios_dongle');
    if (state.ladderPlaced && hasItem('folding_ladder')) removeItem('folding_ladder');
    if (state.ventOpened && hasItem('screwdriver')) removeItem('screwdriver');
    if (state.coreUsbInserted && hasItem('core_usb')) removeItem('core_usb');
    if (state.tapeRestored && hasItem('freq_memo')) removeItem('freq_memo');
    if (state.tapeRestored && hasItem('glasses')) removeItem('glasses');
    if (state.vaultKeyUsed && hasItem('override_key')) removeItem('override_key');
    if (state.wiringFixed && hasItem('jumper_cable')) removeItem('jumper_cable');
    if (state.b1Unlocked && hasItem('b1_keycard')) removeItem('b1_keycard');
    if (state.b1Unlocked && hasItem('spanner')) removeItem('spanner');
    if (state.tabletUnlocked && hasItem('receipts')) removeItem('receipts');
    if (state.tabletUnlocked && hasItem('audit_notice')) removeItem('audit_notice');
    if (state.financeTraced && hasItem('contract_copy')) removeItem('contract_copy');
    if (state.snifferDone && hasItem('raw_hash_log')) removeItem('raw_hash_log');
    if (state.deepCoreReassembled) {
      if (hasItem('cassette_tape')) removeItem('cassette_tape');
      if (hasItem('damaged_badge')) removeItem('damaged_badge');
    }
  }

  function updateStage() {
    const b = $('stageBadge');
    if (!state.zeroAwakened) b.textContent = '프롤로그: 휴대폰 충전기 찾기';
    else if (state.pursuitActive) b.textContent = '4~6막: 🚨 자동 파기 카운트다운 & 탈출';
    else if (state.vaultUnlocked || state.b1Unlocked) b.textContent = '3막: 비밀 금고실 & 지하 서버실';
    else if (state.atticUnlocked) b.textContent = '2막: 2층 다락방 & 의문의 흔적';
    else b.textContent = '1막: 오피스텔 락다운 해제 탐색';
  }

  /* ---------- 씬 전환 & UI 렌더링 ---------- */
  function goScene(name, customLine) {
    const sc = SCENES_DATA.scenes[name];
    if (!sc) return;
    if (sc.floor === 'f2' && !state.atticUnlocked) {
      say('2층 다락방 해치가 잠겨 있다. 1F 남쪽 천장 해치에 사다리를 설치하고 4자리 자물쇠를 열어야 해.');
      return;
    }
    if (sc.floor === 'b1' && !state.b1Unlocked) {
      say('B1 지하 비밀 서버실 해치가 잠겨 있다. 1F 비밀 개인금고실 바닥 해치의 볼트를 풀고 B1 마스터 키카드를 태그해야 해.');
      return;
    }
    if (name === 'f1_vault' && !state.vaultUnlocked) {
      say('1F 비밀 개인금고실 문이 잠겨 있다. 서쪽 슬라이딩 책장의 열쇠 문양을 올바르게 맞춰야 해.');
      return;
    }
    if (name === 'b1_core' && !state.deepCoreUnlocked) {
      say('GATE-4-Tech 심층 코어 격리실 문이 잠겨 있다. 먼저 B1 정면 메인 콘솔에 해독된 코어 USB를 삽입해야 해.');
      return;
    }

    state.scene = name;
    $('sceneBadge').textContent = sc.badge;

    const overlay = $('doorLockOverlay');
    if (overlay) overlay.classList.add('hidden');

    const bgSrc = (name === 'f1_west' && state.vaultUnlocked)
      ? 'images/f1_west_open.png'
      : sc.image;
    loadBg($('sceneBg'), bgSrc, sc.fallback);

    renderTopHUD();
    renderNavigation();
    renderUV();
    renderHotspots();
    renderInventory();
    saveProgress();
    say(customLine || sc.introLine);
  }

  function renderTopHUD() {
    const widget = $('zeroWidget');
    if (widget) {
      widget.classList.toggle('hidden', !state.zeroAwakened);
    }
    renderZeroChat();
  }

  function renderNavigation() {
    const sc = SCENES_DATA.scenes[state.scene];
    const isSingle = Boolean(sc.isSingleView);
    $('navLeft').classList.toggle('hidden', isSingle);
    $('navRight').classList.toggle('hidden', isSingle);
    $('navBack').classList.toggle('hidden', !isSingle);
    if (isSingle) $('navBack').textContent = sc.backLabel || '↩ 나가기';
  }

  function renderUV() {
    const active = hasItem('uv_light') && state.uvOn;
    $('viewport').classList.toggle('uv-active', active);
    $('uvLayer').classList.toggle('hidden', !active);

    if (!active) return;
    const sc = SCENES_DATA.scenes[state.scene];
    loadBg($('uvBg'), sc.uvImage, '');

    if (state.scene === 'f1_north') {
      $('uvClues').innerHTML = state.uvBoardScanned
        ? `
          <div class="uv-mark" style="left:16%;top:12%">
            <div class="uv-tag">UV FLUORESCENT INK · 1F CORK BOARD</div>
            <div class="uv-code">• 2F 다락방 천장 해치 4자리 자물쇠 번호: <b>${getCurSeed().atticPinText}</b></div>
            <div style="font-size:12px;margin-top:4px;color:#e9d5ff">• 서재 책장 잠금 힌트: 책등 황금 열쇠 그림을 1번→5번 순으로 연결할 것!</div>
          </div>
        `
        : `
          <div class="uv-mark" style="left:16%;top:12%;opacity:0.45">
            <div class="uv-tag">UV SCANNING...</div>
            <div style="font-size:12px">코르크 보드 위를 손전등으로 비춰보세요.</div>
          </div>
        `;
    } else if (state.scene === 'f2_west') {
      $('uvClues').innerHTML = state.uvChalkScanned
        ? `
          <div class="uv-mark" style="left:56%;top:20%">
            <div class="uv-tag">UV FLUORESCENT INK · 2F WHITEBOARD</div>
            <div class="uv-code">좌측 선반 7×5 회로 금고 배선도: <b>좌상단 [⚡IN] 에서 우하단 [OUT] 까지 끊김 없이 연결!</b></div>
          </div>
        `
        : `
          <div class="uv-mark" style="left:56%;top:20%;opacity:0.45">
            <div class="uv-tag">UV SCANNING...</div>
            <div style="font-size:12px">우측 화이트보드 위를 손전등으로 비춰보세요.</div>
          </div>
        `;
    } else {
      $('uvClues').innerHTML = `
        <div class="uv-mark" style="left:6%;bottom:90px;opacity:0.75">
          <div class="uv-tag">UV SCAN · ${sc.badge}</div>
          <div style="font-size:12px">숨겨진 형광 반응 스캔 중… (특이 반응 없음)</div>
        </div>
      `;
    }
  }

  function toggleUV() {
    if (!hasItem('uv_light')) return;
    FX.click();
    state.uvOn = !state.uvOn;
    renderUV();
    renderInventory();
    if (state.uvOn) {
      if (state.scene !== 'f1_north' && state.scene !== 'f2_west') {
        say('UV 손전등 장착됨 — 마우스로 주변을 비춰 숨겨진 형광 흔적을 찾아보자.');
      }
    } else {
      say('UV 손전등을 껐다.');
    }
  }

  const USELESS_HOTSPOTS = new Set(['b1_cables']);

  function renderHotspots() {
    const box = $('hotspots');
    box.innerHTML = '';
    const sc = SCENES_DATA.scenes[state.scene];
    const list = [...sc.hotspots];

    if (state.scene === 'f1_west' && state.vaultUnlocked) {
      list.push({ id: 'go_vault', icon: '🔐', label: '1F 비밀 개인금고실 들어가기', x: 39, y: 36, w: 18, h: 24, portal: true });
    }
    if (state.scene === 'b1_front' && state.deepCoreUnlocked) {
      list.push({ id: 'go_deep_core', icon: '🧬', label: '심층 코어 격리실 진입', x: 41, y: 22, w: 18, h: 16, portal: true });
    }

    for (const h of list) {
      if (USELESS_HOTSPOTS.has(h.id)) continue;

      const btn = document.createElement('button');

      const isFloorPortal =
        h.id === 'f1_attic_hatch' ||
        h.id === 'f2_down_hatch' ||
        (h.id === 'vault_hatch' && (state.hatchBoltLoosened || state.b1Unlocked)) ||
        h.id === 'b1_up_ladder';

      const isPortal = Boolean(h.portal || isFloorPortal);
      btn.className = 'hotspot' + (isPortal ? ' portal' : '') + (isSolved(h.id) ? ' solved' : '');
      btn.style.left = h.x + '%';
      btn.style.top = h.y + '%';
      btn.style.width = h.w + '%';
      btn.style.height = h.h + '%';

      let icon = h.icon;
      let labelText = h.label;
      if (h.id === 'f1_attic_hatch') {
        if (state.atticUnlocked) {
          icon = '🪜';
          labelText = '2F 다락방으로 올라가기';
        } else if (state.ladderPlaced) {
          icon = '🪜';
          labelText = '2F 다락방 해치 (비밀번호 입력)';
        } else {
          icon = '🔒';
          labelText = '천장 2F 다락방 해치';
        }
      } else if (h.id === 'vault_hatch') {
        if (state.b1Unlocked) {
          icon = '🕳️';
          labelText = 'B1 지하 비밀 서버실로 내려가기';
        } else if (state.hatchBoltLoosened) {
          icon = '💳';
          labelText = 'B1 지하 해치 (키카드 인증)';
        }
      } else if (h.id === 'f2_cassette' && state.pursuitActive && !state.emergencyOtpIssued) {
        icon = '🚨';
        labelText = '우측 라디오 수신기 (긴급 비상 OTP 발급)';
      }

      btn.dataset.label = labelText;
      btn.innerHTML = `<span class="hs-icon">${icon}</span><span class="hs-label">${labelText}</span>`;
      btn.onclick = () => {
        onHotspot(h.id);
      };
      box.appendChild(btn);
    }
  }

  function isSolved(id) {
    return (
      (id === 'f1_charger' && state.zeroAwakened) ||
      (id === 'f1_trash' && state.memoSolved) ||
      (id === 'f1_drawer' && hasEverObtained('battery')) ||
      (id === 'f1_note_book' && hasEverObtained('research_note')) ||
      (id === 'f1_rgb_pc' && state.rgbBiosUnlocked) ||
      (id === 'f1_board' && state.clockInspected) ||
      (id === 'f1_desk_safe' && state.deskSafeOpened) ||
      (id === 'f1_tablet' && state.tabletUnlocked && state.financeTraced && state.snifferDone) ||
      (id === 'f1_receipts' && hasEverObtained('receipts')) ||
      (id === 'f1_floor_papers' && hasEverObtained('crumpled_alibi')) ||
      (id === 'f1_mug' && hasEverObtained('mug')) ||
      (id === 'f1_glasses' && hasEverObtained('glasses')) ||
      (id === 'f1_worldmap' && hasEverObtained('audit_notice')) ||
      (id === 'f1_poster' && state.posterInspected) ||
      (id === 'f1_crevice' && hasEverObtained('screwdriver')) ||
      (id === 'f1_bookshelf' && state.vaultUnlocked) ||
      (id === 'f1_south_shelf' && hasEverObtained('folding_ladder')) ||
      (id === 'vault_locker' && hasEverObtained('encrypted_usb')) ||
      (id === 'vault_film_reel' && hasEverObtained('film_reel')) ||
      (id === 'vault_bio_safe' && state.vaultBioOpened) ||
      (id === 'vault_hatch' && state.b1Unlocked) ||
      (id === 'f2_antenna' && hasEverObtained('freq_memo')) ||
      (id === 'f2_mattress' && hasEverObtained('cipher_table')) ||
      (id === 'f2_cassette' && state.tapeRestored && (!state.pursuitActive || state.emergencyOtpIssued)) ||
      (id === 'f2_archives' && hasEverObtained('damaged_badge')) ||
      (id === 'f2_corkboard' && state.corkboardInspected) ||
      (id === 'f2_spanner_table' && hasEverObtained('spanner')) ||
      (id === 'f2_cabinet' && state.cabinetOpened) ||
      (id === 'f2_pcb_shelf' && hasEverObtained('jumper_cable')) ||
      (id === 'f2_circuit_safe' && state.atticDialOpened) ||
      (id === 'f2_chalkboard' && state.uvChalkScanned) ||
      (id === 'f2_vent' && state.ventOpened) ||
      (id === 'b1_valve' && state.coolantSet) ||
      (id === 'b1_wiring' && state.wiringFixed) ||
      (id === 'b1_lever' && state.leverUp) ||
      (id === 'b1_terminal' && state.coreUsbInserted) ||
      (id === 'core_holo_panel' && state.deepCoreReassembled) ||
      (id === 'f1_breaker' && state.powerRestored)
    );
  }

  /* ---------- 2탭 분리형 7슬롯 아이콘 인벤토리 독 ---------- */
  function renderInventory() {
    const grid = $('invGrid');
    const evCount = EVIDENCE_IDS.filter((id) => hasEverObtained(id)).length;
    const evBadge = $('evBadgeCnt');
    if (evBadge) evBadge.textContent = `${evCount}/4`;

    const tabToolsBtn = $('invTabTools');
    const tabEvBtn = $('invTabEvidence');
    if (tabToolsBtn && tabEvBtn) {
      tabToolsBtn.className = state.invTab === 'tool' ? 'btn-primary' : 'btn-ghost';
      tabEvBtn.className = state.invTab === 'evidence' ? 'btn-primary' : 'btn-ghost';
    }

    const activeList = getFilteredItems();
    const totalPages = Math.max(1, Math.ceil(activeList.length / INV_PAGE_SIZE));
    if (state.invPage >= totalPages) state.invPage = totalPages - 1;

    $('invPrevBtn').disabled = state.invPage <= 0;
    $('invNextBtn').disabled = state.invPage >= totalPages - 1;

    const start = state.invPage * INV_PAGE_SIZE;
    grid.innerHTML = '';

    for (let i = 0; i < INV_PAGE_SIZE; i++) {
      const id = activeList[start + i];
      const slot = document.createElement('button');
      if (!id) {
        slot.className = 'inv-slot empty';
        slot.disabled = true;
        grid.appendChild(slot);
        continue;
      }

      const it = ITEMS[id];
      const isActive = state.selectedItem === id;
      const isUvOn = id === 'uv_light' && state.uvOn;
      const isEvidence = it.category === 'evidence';
      slot.className = 'inv-slot filled' + (isActive ? ' active' : '') + (isUvOn ? ' uv-equipped' : '');
      if (isEvidence) slot.style.borderColor = '#f59e0b';

      let badgeHtml = '';
      if (it.combinable) badgeHtml = '<span class="slot-badge">조합</span>';
      else if (isUvOn) badgeHtml = '<span class="slot-badge" style="background:#c084fc">ON</span>';
      else if (isEvidence) badgeHtml = '<span class="slot-badge" style="background:#d97706">단서</span>';

      slot.innerHTML = renderItemGraphic(it, false) + badgeHtml;
      slot.setAttribute('aria-label', it.name);

      slot.onmouseenter = () => {
        $('invHoverName').textContent = it.combinable ? `${it.name} (클릭하여 조합)` : (id === 'uv_light' ? `${it.name} (클릭해 켜기/끄기)` : it.name);
        $('invHoverName').classList.remove('hidden');
      };
      slot.onmouseleave = () => {
        $('invHoverName').classList.add('hidden');
      };
      slot.onclick = () => onInventorySlotClick(id);
      grid.appendChild(slot);
    }
  }

  if ($('invTabTools')) {
    $('invTabTools').onclick = () => {
      FX.click();
      state.invTab = 'tool';
      state.invPage = 0;
      renderInventory();
    };
  }
  if ($('invTabEvidence')) {
    $('invTabEvidence').onclick = () => {
      FX.click();
      state.invTab = 'evidence';
      state.invPage = 0;
      renderInventory();
    };
  }

  $('invPrevBtn').onclick = () => {
    if (state.invPage > 0) { state.invPage--; renderInventory(); }
  };
  $('invNextBtn').onclick = () => {
    const list = getFilteredItems();
    const maxPage = Math.max(0, Math.ceil(list.length / INV_PAGE_SIZE) - 1);
    if (state.invPage < maxPage) { state.invPage++; renderInventory(); }
  };

  /* ---------- 4대 핵심 단서 전용 문서 뷰어 ---------- */
  function openEvidenceDetailModal(id) {
    const it = ITEMS[id];
    if (!it) return;

    const views = {
      crumpled_alibi: `
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:18px;border-radius:6px;border:1px solid #94a3b8;font-family:'IBM Plex Mono',monospace;font-size:12.5px;box-shadow:0 10px 25px rgba(0,0,0,0.7)">
          <div style="display:flex;justify-content:space-between;border-bottom:2px dashed #475569;padding-bottom:6px;margin-bottom:10px">
            <b>🚕 K-MOBILITY CALL LOG</b>
            <span style="color:#dc2626;font-weight:800">GPS VERIFIED</span>
          </div>
          <div style="line-height:1.8">
            <div>• 탑승자: <b>김재윤</b> (등록 단말기 인증)</div>
            <div>• 호출 및 주행 시각: <b style="color:#0284c7">05:25:12 KST</b></div>
            <div>• 실시간 GPS 좌표: <b>강변북로 성수대교 북단 방면 (오피스텔 반경 12.4km 외곽)</b></div>
            <div>• 비고: 사건 발생 시각(05:29) 기준 오피스텔 현장 부재 증빙</div>
          </div>
        </div>
      `,
      patch_sheet: `
        <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px;font-family:'IBM Plex Mono',monospace;font-size:12.5px;color:#e2e8f0">
          <div style="color:#38bdf8;border-bottom:1px solid #1e293b;padding-bottom:6px;margin-bottom:10px;display:flex;justify-content:space-between">
            <span>📋 B1 HARDWARE PATCH &amp; AUDIT SHEET</span>
            <span>REV.0529</span>
          </div>
          <div style="line-height:1.8">
            <div>• [05:29:00 ~ 05:30:00] B1 폐쇄망 콘솔 물리 입력 로그: <b style="color:#4ade80">0건 (NO LOCAL INPUT)</b></div>
            <div>• 외부 원격 세션 트리거: <b style="color:#fbbf24">AUTO-RELAY ENABLED</b></div>
            <div style="margin-top:8px;padding-top:8px;border-top:1px dashed #334155;color:#93c5fd">
              • 1F 남쪽 투명 차단기함 4채널 배열:<br>
              <b style="font-size:14px;color:#fbbf24">[ SW1: ON / SW2: OFF / SW3: ON / SW4: ON ]</b>
            </div>
          </div>
        </div>
      `,
      film_reel: `
        <div style="background:#09090b;border-top:8px dashed #3f3f46;border-bottom:8px dashed #3f3f46;padding:18px 16px;border-radius:6px;box-shadow:0 10px 28px rgba(0,0,0,0.85)">
          <div style="background:#18181b;border:1px solid #3f3f46;padding:14px;border-radius:4px">
            <div class="mono" style="font-size:11px;color:#a1a1aa;margin-bottom:6px">35MM ANALOG SECURITY BACKUP · FRAME #0529</div>
            <p class="mono" style="font-size:14px;color:#38bdf8;margin-bottom:4px">• 외부 원격 접속 시각: <b>05:29:44 KST</b></p>
            <p class="mono" style="font-size:14px;color:#fbbf24;margin-bottom:4px">• 경유 발신 노드: <b>EXT-NODE-04 (역침입 감지 백업)</b></p>
            <p style="font-size:12.5px;color:#cbd5e1;margin:6px 0 0">외부에서 자택 서버로 유입된 패킷이 아날로그 필름에 백업되어 있다.</p>
          </div>
        </div>
      `,
      zero_discard_order: `
        <div style="background:linear-gradient(180deg,#fefce8 0%,#fef3c7 100%);color:#1e293b;padding:18px;border-radius:6px;border:1.5px solid #d97706;box-shadow:0 10px 25px rgba(0,0,0,0.7)">
          <div class="mono" style="display:flex;justify-content:space-between;border-bottom:2px solid #78350f;padding-bottom:6px;margin-bottom:10px;font-size:11.5px;color:#92400e">
            <b>📄 CORE ACCESS DIRECTIVE // CLASSIFIED</b>
            <span>SIGN: K.J.Y</span>
          </div>
          <div style="font-size:13px;line-height:1.7">
            <div>• <b>대상 시스템:</b> 국가 기간망 코어 인증 게이트웨이</div>
            <div>• <b>기재 내용:</b> 관리자 권한 토큰 탈취 및 해시 데이터 추출 프로토콜 명세</div>
            <div style="margin-top:8px;padding:8px;background:rgba(180,83,9,0.1);border-radius:4px;font-size:12px;color:#78350f">
              ※ 해커의 침투 시나리오를 역추적하기 위해 작성된 분석 자료인지, 실제 범행 계획서인지는 해석에 따라 달라진다.
            </div>
          </div>
        </div>
      `
    };

    openModal(`📁 의문의 핵심 단서 — ${it.name}`, `
      ${views[id] || ''}
      <p class="muted" style="font-size:12.5px;margin:10px 0 0">${it.desc}</p>
    `);
  }

  function onInventorySlotClick(id) {
    state.selectedItem = id;
    renderInventory();

    if (id === 'uv_light') {
      toggleUV();
      return;
    }

    const it = ITEMS[id];
    if (it.category === 'evidence') {
      openEvidenceDetailModal(id);
      return;
    }
    if (it.combinable) {
      openCombineModal(id);
      return;
    }

    openModal(`아이템 상세 조사 — ${it.name}`, `
      <div class="combine-preview">
        ${renderItemGraphic(it, true)}
        <h3>${it.icon} ${it.name}</h3>
        <p>${it.desc}</p>
      </div>
    `);
  }

  /* ---------- 아이템 조합 모달 ---------- */
  function openCombineModal(slot1Id) {
    let slot2Id = null;

    const findRecipe = (a, b) => {
      if (!a || !b) return null;
      return RECIPES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a)) || null;
    };

    const render = (body) => {
      const it1 = ITEMS[slot1Id];
      const it2 = slot2Id ? ITEMS[slot2Id] : null;
      const recipe = findRecipe(slot1Id, slot2Id);
      const resItem = recipe ? ITEMS[recipe.result] : null;
      const candidates = state.items.filter((x) => x !== slot1Id && ITEMS[x] && ITEMS[x].category !== 'evidence');

      body.innerHTML = `
        <div class="combine-wrap">
          <div class="combine-main">
            <div class="combine-preview">
              ${renderItemGraphic(it1, true)}
              <h3>${it1.name}</h3>
              <p>${it1.desc}</p>
            </div>
            <div class="combine-workbench">
              <div class="combine-circles">
                <div class="combine-col">
                  <div>
                    <div class="circle-slot filled">${renderItemGraphic(it1, false)}</div>
                    <div class="circle-cap">슬롯 1</div>
                  </div>
                  <div>
                    <div class="circle-slot${it2 ? ' filled' : ''}">${it2 ? renderItemGraphic(it2, false) : ''}</div>
                    <div class="circle-cap">슬롯 2</div>
                  </div>
                </div>
                <div class="combine-arrow">➔</div>
                <div>
                  <div class="circle-slot${resItem ? ' result-ready' : ''}">${resItem ? renderItemGraphic(resItem, false) : ''}</div>
                  <div class="circle-cap">조합 결과</div>
                </div>
              </div>
              <button class="btn-primary" id="doCombineBtn" style="width:100%" ${recipe ? '' : 'disabled'}>조합하기</button>
              <div id="combineMsg" style="font-size:12.5px;text-align:center">
                ${it2 && !recipe ? '<span style="color:var(--danger)">이 두 아이템은 조합할 수 없습니다.</span>' : (resItem ? `<span style="color:var(--ok)">✨ ${resItem.name} 제작 가능!</span>` : '<span class="muted">아래 인벤토리에서 슬롯 2에 넣을 아이템을 선택하세요.</span>')}
              </div>
            </div>
          </div>

          <div class="combine-tray">
            <div class="combine-tray-title">보유 중인 다른 도구를 클릭해 슬롯 2에 장착</div>
            ${candidates.length
              ? candidates.map((cid) => {
                  const c = ITEMS[cid];
                  return `<button class="inv-slot filled${slot2Id === cid ? ' active' : ''}" data-cid="${cid}" title="${c.name}">
                    ${renderItemGraphic(c, false)}
                  </button>`;
                }).join('')
              : '<span class="muted">조합할 다른 도구가 아직 없습니다.</span>'}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-cid]').forEach((btn) => {
        btn.onclick = () => {
          const cid = btn.dataset.cid;
          slot2Id = slot2Id === cid ? null : cid;
          render(body);
        };
      });

      const combineBtn = body.querySelector('#doCombineBtn');
      if (combineBtn && recipe) {
        combineBtn.onclick = () => {
          FX.success();
          removeItem(recipe.a);
          removeItem(recipe.b);
          addItem(recipe.result);
          state.selectedItem = recipe.result;
          renderTopHUD();
          renderInventory();
          saveProgress();
          closeModal();
          say(recipe.message);
        };
      }
    };

    openModal('아이템 상세 조사 및 조합', '', render, '슬롯 1의 아이템과 결합할 재료를 하단 트레이에서 고른 뒤 조합하기를 누르세요.');
  }

  /* =========================================================
     🎙️ AI ZERO (오피스텔 보안 비서 & 탈출 안내)
     ========================================================= */
  function pushZeroMessage(role, text) {
    state.zeroChatLog.push({ role, text });
    renderZeroChat();
    const panel = $('zeroChatPanel');
    if (role === 'zero' && panel && panel.classList.contains('hidden')) {
      $('zeroUnreadDot')?.classList.remove('hidden');
    }
  }

  function getZeroReply(rawText) {
    const q = rawText.trim().toLowerCase();

    if (q.includes('뭘 할 수') || q.includes('뭐 할 수') || q.includes('역할') || q.includes('누구') || q.includes('소개')) {
      return '저는 거주자 김재윤 님의 오피스텔 전담 AI [ZERO] 입니다.\n1) 현재 봉쇄된 출입 보안 시스템 해제 절차 안내\n2) 집 내부 각 층(1F·2F·B1) 시설 및 보안 장치 가이드\n3) 막힌 단서와 다음 탐색 위치 브리핑을 도와드릴 수 있습니다.';
    }
    if (q.includes('왜 잠') || q.includes('갇혔') || q.includes('탈출') || q.includes('나가는')) {
      return '거주자 김재윤 님이 부재중일 때 보안 프로토콜이 가동되어 주 출입문이 자동 봉쇄되었습니다. 외부로 나가려면 B1 지하 코어에서 원본 해시 로그를 추출한 뒤, 1F 워크스테이션 PC에서 락다운 해제 패스코드를 발급받아야 합니다.';
    }
    if (q.includes('김재윤') || q.includes('재윤') || q.includes('어디')) {
      return '거주자 김재윤 님은 오늘 새벽 05:15경 외출한 이후 현재까지 복귀하지 않았습니다. 개인 보안 구역과 지하 서버실 권한은 관리자 인증 없이는 열리지 않습니다.';
    }
    if (q.includes('증거') || q.includes('단서') || q.includes('수상') || q.includes('이상')) {
      return '집 내부 곳곳에 거주자가 남긴 기록과 백업 매체(택시 호출 내역서, 물리적 패치 로그 시트, 원형 보안 필름 릴, 코어 접근 지시서)가 보관되어 있습니다. 보안 해제 단서를 찾는 과정에서 함께 확인하실 수 있습니다.';
    }
    if (q.includes('다락방') || q.includes('사다리') || q.includes('천장') || q.includes('해치')) {
      return state.atticUnlocked
        ? '2F 다락방 해치는 이미 열려 있습니다! 사다리를 타고 올라가 무선 장비와 배전함을 조사하세요.'
        : '1F 남쪽 우측 책장 옆 틈새에서 [접이식 나무 사다리]를 찾아 설치한 뒤, 1F 북쪽 보드에 UV 손전등을 비춰 알아낸 4자리 자물쇠 번호를 입력하세요.';
    }
    if (q.includes('pc') || q.includes('로그인') || q.includes('시계') || q.includes('영수증') || q.includes('머그')) {
      return '1F 동쪽 테이블 영수증의 단말기 결제 시각에 머그컵 바닥의 타임존 보정(+3시간)과 1F 북쪽 코르크 보드의 시계 오차(+15분)를 합산해 4자리 시각(HHMM)으로 로그인하세요.';
    }
    if (q.includes('책장') || q.includes('금고') || q.includes('열쇠')) {
      return '1F 서쪽 슬라이딩 책장은 1F 북쪽 보드에서 UV로 확인한 황금 열쇠 문양 규칙대로 책등을 배열한 뒤, 1F 북쪽 RGB 본체에서 얻은 하드웨어 보안 키로 해제합니다.';
    }
    if (q.includes('otp') || q.includes('파기') || q.includes('동결') || q.includes('라디오')) {
      return state.pursuitActive
        ? '🚨 지금 즉시 2F 다락방 서쪽 [라디오 수신기]로 올라가 비상 복구 OTP 6자리를 발급받은 뒤, 1F PC [탈출 코드기]에 입력하세요!'
        : '2F 북쪽 대형 수식 화이트보드를 [도수 안경]으로 판독한 배속과 주파수를 2F 서쪽 라디오 수신기에 맞추면 녹음 신호를 복조할 수 있습니다.';
    }
    if (q.includes('마방진') || q.includes('코어') || q.includes('65')) {
      return 'B1 심층 코어 5×5 마방진은 1부터 25까지 숫자를 중복 없이 한 번씩만 배치해 가로 5줄과 세로 5줄의 합이 모두 65가 되도록 맞추면 됩니다.';
    }

    // 키워드가 없으면 현재 진행 단계에 맞춰 안내
    if (!state.tabletUnlocked) return '먼저 1F 동쪽 테이블의 영수증·머그컵과 1F 북쪽 보드 시계 메모를 조합해 1F 북쪽 워크스테이션 PC에 로그인해 보세요.';
    if (!state.uvBoardScanned) return '책상 서랍 건전지와 파형 자물쇠 칸의 UV 손전등을 조합해 1F 북쪽 코르크 보드를 비춰보세요.';
    if (!state.atticUnlocked) return '1F 남쪽 책장 옆에서 사다리를 찾아 천장 해치를 열고 2F 다락방으로 올라갈 차례입니다.';
    if (!state.b1Unlocked) return '2F 다락방에서 확보한 스패너와 B1 마스터 키카드로 1F 개인금고실 바닥 해치를 열어 B1 서버실로 내려가세요.';
    if (!state.deepCoreReassembled) return 'B1 서버실 제어 장치를 모두 맞춘 뒤 해독된 코어 USB를 꽂아 심층 코어 5×5 마방진을 안정화하세요.';
    if (!state.emergencyOtpIssued) return '🚨 2F 다락방 서쪽 라디오 수신기에서 비상 복구 OTP 6자리를 빨리 발급받으세요!';
    if (!state.snifferDone) return '1F 북쪽 PC [탈출 코드기]에 비상 OTP를 입력하고 무결성 검증 채널을 통과해 최종 패스코드를 뽑아내세요.';
    return '모든 보안 해제 절차가 완료되었습니다! 1F 남쪽 차단기함을 복구하고 주 출입 보안문으로 나가세요.';
  }

  function renderZeroChat() {
    const msgBox = $('zeroChatMessages');
    const evBar = $('zeroEvidenceBar');
    const chipBox = $('zeroQuickChips');
    if (!msgBox) return;

    const evCount = EVIDENCE_IDS.filter((id) => hasEverObtained(id)).length;
    if (evBar) {
      evBar.innerHTML = `<span>📁 발견한 의문의 단서: <b style="color:#4ade80">${evCount}/4</b></span><span>📍 ${SCENES_DATA.scenes[state.scene]?.badge || '1F'}</span>`;
    }

    msgBox.innerHTML = state.zeroChatLog.map((m) => `
      <div class="zero-msg ${m.role === 'user' ? 'user' : 'zero'}">${m.text}</div>
    `).join('');
    msgBox.scrollTop = msgBox.scrollHeight;

    if (chipBox) {
      const chips = state.pursuitActive
        ? ['🚨 1F PC 동결 해제법', '🚪 탈출 방법', '📋 현재 목표 안내']
        : ['📋 현재 목표 안내', '🤖 넌 누구야?', '🪜 다락방 여는 법', '🖥️ PC 로그인 힌트'];
      chipBox.innerHTML = chips.map((label) => `<button type="button" class="zero-chip" data-q="${label}">${label}</button>`).join('');
      chipBox.querySelectorAll('.zero-chip').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const q = btn.dataset.q;
          pushZeroMessage('user', q);
          setTimeout(() => pushZeroMessage('zero', getZeroReply(q)), 180);
        };
      });
    }
  }

  function toggleZeroChat(forceOpen) {
    const panel = $('zeroChatPanel');
    if (!panel) return;
    if (!state.zeroAwakened) {
      say('폰 배터리가 완전히 방전됐다… 먼저 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾아보자.');
      return;
    }
    const willOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !willOpen);
    if (willOpen) {
      $('zeroUnreadDot')?.classList.add('hidden');
      renderZeroChat();
      $('zeroChatInput')?.focus();
    }
  }

  /* =========================================================
     🔌 도입 이벤트: 1F 동쪽 테이블 충전기 & AI ZERO 발견
     ========================================================= */
  function openChargerAndZero() {
    if (!state.zeroAwakened) {
      FX.success();
      state.zeroAwakened = true;
      updateStage();
      renderTopHUD();
      renderHotspots();
      saveProgress();
      openModal('🔌 책상 위 충전 케이블 & 스마트 홈 허브', `
        <div class="card-box" style="border-color:var(--cyan)">
          <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">SMART-HOME CORE // AI ZERO ACTIVATED</div>
          <h3>키보드 옆 충전기에 휴대폰을 꽂자 책상 위 AI 스피커가 켜졌다!</h3>
          <p style="background:#020617;border-left:3px solid #38bdf8;padding:10px 12px;border-radius:6px;margin:10px 0;color:#e0f2fe">
            <b>🎙️ AI ZERO:</b> "충전 단말기 연결을 감지했습니다. 오피스텔 전담 AI <b>ZERO</b>입니다.<br>
            현재 거주자 김재윤 님의 부재중 보안 프로토콜에 따라 <b>주 출입 보안문이 락다운 상태</b>입니다. 외부로 나가시려면 집 내부의 보안 시스템을 해제하셔야 합니다."
          </p>
          <p class="muted" style="font-size:12.5px;margin:0">
            뭐야, 문이 잠겨서 갇혔다고?! 우측 하단 <b>[🎙️ AI ZERO]</b> 위젯을 열어 대화하거나 집 안을 둘러보며 문을 열 방법을 찾아보자!
          </p>
        </div>
      `, null, '이제 우측 하단 AI ZERO 버튼이 활성화되었습니다. 집 내부를 탐색해 보안 시스템을 해제하세요.');
      toggleZeroChat(true);
      say('충전기를 찾으려다 AI ZERO가 켜졌다… 문이 잠겨 갇혔다니, 이제 집 안을 뒤져서 보안 시스템을 풀 방법을 찾아보자!');
      return;
    }

    openModal('🔌 책상 위 충전 케이블 & AI ZERO 허브', `
      <div class="card-box">
        <h3>휴대폰 충전 중 (배터리 38%)</h3>
        <p class="muted" style="margin:0">통신망 차단 구역이라 외부 전화는 걸리지 않는다. 우측 하단 <b>[🎙️ AI ZERO]</b> 창을 통해 보안 해제 가이드를 받을 수 있다.</p>
      </div>
    `);
  }

  /* =========================================================
     🖥️ 1F 북쪽 트리플 모니터 (워크스테이션 PC)
     ========================================================= */
  function openWorkstationPC() {
    if (!state.tabletUnlocked) {
      const canSolve = state.clockInspected && hasEverObtained('receipts') && hasEverObtained('mug');

      openModal('🖥️ 트리플 모니터 — 워크스테이션 PC 잠금', `
        <div style="background:#020617;border:2px solid #334155;border-radius:10px;padding:20px;box-shadow:inset 0 0 30px rgba(56,189,248,0.12)">
          <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">ZERO-DAY WORKSTATION OS // AUTHENTICATION REQUIRED</div>
          <h3 style="margin-bottom:12px">워크스테이션 터미널 로그인</h3>
          <div style="display:flex;gap:8px">
            <input class="inp mono" id="tabPinInp" maxlength="4" placeholder="4자리 시각 (HHMM)" inputmode="numeric" style="flex:1;letter-spacing:4px;text-align:center;font-size:18px" />
            <button class="btn-primary" id="tabPinBtn">로그인</button>
          </div>
          <div id="tabPinMsg"></div>
        </div>
      `, (body) => {
        const submit = () => {
          const msg = body.querySelector('#tabPinMsg');
          if (!canSolve) {
            showMissingClue(msg);
            return;
          }
          if (SCENES_DATA.verify(state.seedId, 'tablet', body.querySelector('#tabPinInp').value)) {
            FX.success();
            state.tabletUnlocked = true;
            cleanupUsedItems();
            renderHotspots();
            renderInventory();
            saveProgress();
            openWorkstationPC();
            say('워크스테이션 PC에 로그인했다! 이제 PC 내부의 네트워크 노드 추적기와 탈출 코드기를 사용할 수 있어.');
          } else {
            FX.error();
            msg.innerHTML = `<div class="err-msg">❌ 로그인 코드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
          }
        };
        body.querySelector('#tabPinBtn').onclick = submit;
        body.querySelector('#tabPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      }, '기준 결제 시각에 단말기 타임존 오차와 로컬 시스템 시계 오차를 모두 보정한 4자리 시각(HHMM)을 계산해 입력하세요.');
      return;
    }

    let pcTab = state.deepCoreReassembled && !state.snifferDone ? 'sniffer' : 'tracker';

    const render = (body) => {
      body.innerHTML = `
        <div style="background:#020617;border:3px solid #334155;border-radius:10px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,0.8)">
          <div class="mono" style="background:#0f172a;border-bottom:1px solid #1e293b;padding:6px 12px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8">
            <span style="color:#38bdf8;font-weight:700">● ZERO-DAY OS v4.2 [ROOT@KIM-WS]</span>
            <span>IP: 10.24.0.19 · ${state.pursuitActive ? '<b style="color:#ef4444">⚠️ AUTO-PURGE ACTIVE</b>' : '<span style="color:#22c55e">SECURE LINK</span>'}</span>
          </div>

          <div style="display:grid;grid-template-columns:155px 1fr;min-height:230px">
            <div style="background:#070d19;border-right:1px solid #1e293b;padding:10px 8px;display:flex;flex-direction:column;gap:8px">
              <button id="pcTabTracker" style="text-align:left;padding:10px 9px;border-radius:7px;border:1px solid ${pcTab === 'tracker' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'tracker' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
                🌐 노드 추적기<br><span class="mono" style="font-size:10px;color:${state.financeTraced ? '#4ade80' : '#94a3b8'}">${state.financeTraced ? '[추적 완료]' : '[대기 중]'}</span>
              </button>
              <button id="pcTabSniffer" style="text-align:left;padding:10px 9px;border-radius:7px;border:1px solid ${pcTab === 'sniffer' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'sniffer' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
                📡 탈출 코드기<br><span class="mono" style="font-size:10px;color:${state.snifferDone ? '#4ade80' : '#94a3b8'}">${state.snifferDone ? '[발급 완료]' : '[코어 로그 필요]'}</span>
              </button>
              <div class="mono" style="margin-top:auto;padding:8px;background:#020617;border:1px solid #1e293b;border-radius:6px;font-size:10px;color:#64748b;line-height:1.45">
                CPU: 42%<br>MEM: 12.8/32GB<br>NET: ENCRYPTED
              </div>
            </div>

            <div id="pcContent" style="padding:14px;background:radial-gradient(circle at top right, rgba(56,189,248,0.06), transparent 65%)"></div>
          </div>
        </div>
      `;

      const content = body.querySelector('#pcContent');

      if (pcTab === 'tracker') {
        const canTrace = state.memoSolved && hasEverObtained('contract_copy') && hasEverObtained('cipher_table');
        if (state.financeTraced) {
          content.innerHTML = `
            <div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:14px">
              <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">TRACE_COMPLETE // 4-HOP VERIFIED</div>
              <h3 style="color:var(--ok);margin-bottom:8px">✅ 정상 승인 노드 4단계 추적 완료</h3>
              <p class="mono" style="font-size:17px;color:var(--cyan);margin:0">금고 2차 보안 PIN: <b>${getCurSeed().vaultPinText}</b></p>
            </div>
          `;
        } else {
          const curStep = state.financeHopChoices.findIndex((x) => x === null);
          const hop = SCENES_DATA.financeHops[curStep];
          content.innerHTML = `
            <div>
              <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:4px">HOP_SCANNER // STEP ${curStep + 1} OF 4</div>
              <h3 style="margin-bottom:8px">${hop.inAmount}</h3>
              <div style="display:flex;flex-direction:column;gap:7px">
                ${hop.options.map((opt) => `
                  <button class="btn-ghost" data-acc="${opt.acc}" style="text-align:left;padding:9px 10px;font-size:12px">
                    <b class="mono" style="color:var(--cyan)">[${opt.acc}]</b><br><span class="mono" style="font-size:11px;color:#cbd5e1">${opt.amount}</span>
                  </button>
                `).join('')}
              </div>
              <div id="hopMsg" style="margin-top:8px"></div>
            </div>
          `;
          content.querySelectorAll('[data-acc]').forEach((btn) => {
            btn.onclick = () => {
              const msg = content.querySelector('#hopMsg');
              if (!canTrace) {
                showMissingClue(msg);
                return;
              }
              if (btn.dataset.acc === hop.answerAcc) {
                FX.success();
                state.financeHopChoices[curStep] = hop.digit;
                if (curStep === 3) {
                  state.financeTraced = true;
                  addNote('clue_vault_pin', '1F 개인금고실 디지털 금고 2차 PIN', `네트워크 노드 4단계 추적 완료 → 금고 2차 보안 PIN: [ ${getCurSeed().vaultPinText} ]`);
cleanupUsedItems();
renderHotspots();
renderInventory();
say(`4단계 정상 노드 추적을 완료해 금고 PIN [${getCurSeed().vaultPinText}] 를 추출했다!`);
                }
                saveProgress();
                render(body);
              } else {
                FX.error();
                msg.innerHTML = `<div class="err-msg">❌ 위조 또는 만료된 노드입니다! 단서 노트의 3가지 판별 조건을 대조하세요. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
              }
            };
          });
        }
      } else {
        if (state.snifferDone) {
          content.innerHTML = `
            <div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:14px">
              <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">OVERRIDE_TOKEN_GENERATED</div>
              <h3 style="color:var(--ok);margin-bottom:8px">✅ 보안 락다운 해제 코드 발급 완료</h3>
              <p class="mono" style="font-size:17px;color:var(--amber);margin:0">주 출입 보안문 패스코드: <b>${getCurSeed().passcodeText}</b></p>
            </div>
          `;
        } else if (!state.deepCoreReassembled) {
          content.innerHTML = `
            <div>
              <h3 style="margin-bottom:6px">📡 락다운 해제 코드 발급기</h3>
              <p class="err-msg">🔒 B1 심층 코어 격리실에서 코어 주파수 균형을 맞춰 추출한 <b>[원본 서버 해시 로그]</b>가 필요합니다.</p>
            </div>
          `;
        } else if (!state.pcLockdownBypassed) {
          content.innerHTML = `
            <div style="border:1px solid var(--danger);background:rgba(239,68,68,0.08);border-radius:8px;padding:12px">
              <h3 style="color:var(--danger);margin-bottom:6px">🚨 보안 방어 시스템 원격 세션 동결!</h3>
              <p style="font-size:12.5px;margin-bottom:8px"><b>2F 다락방 서쪽 라디오 수신기</b>에서 발급한 비상 복구 OTP 6자리를 입력하세요.</p>
              <div style="display:flex;gap:8px">
                <input class="inp mono" id="otpInp" maxlength="6" placeholder="OTP 6자리" inputmode="numeric" style="flex:1" />
                <button class="btn-primary" id="otpUnlockBtn">복구</button>
              </div>
              <div id="otpMsg" style="margin-top:8px"></div>
            </div>
          `;
          content.querySelector('#otpUnlockBtn').onclick = () => {
            const msg = content.querySelector('#otpMsg');
            if (!state.emergencyOtpIssued) {
              showMissingClue(msg);
              return;
            }
            if (SCENES_DATA.verify(state.seedId, 'otp', content.querySelector('#otpInp').value)) {
              FX.success();
              state.pcLockdownBypassed = true;
              saveProgress();
              render(body);
              say('비상 복구 OTP 인증 성공! 이제 3단계 보안 검증 채널을 통과해 출입문 패스코드를 추출하자!');
            } else {
              FX.error();
              msg.innerHTML = `<div class="err-msg">❌ OTP 6자리가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
            }
          };
        } else {
          const st = SCENES_DATA.packetDefenseStages[state.packetStage];
          const stageHints = [
            '🚨 위조 해시 패킷입니다! 확보한 원본 서버 해시 로그의 암호화 규격과 일치하는 채널을 선택하세요.',
            '🚨 시각 불일치 패킷입니다! 원형 보안 필름 릴에 기록된 실제 외부 접속 시각(KST) 기준 체인을 선택하세요.',
            '🚨 함정 회선입니다! 주 출입 보안문 락다운을 직접 해제하는 직통 회선을 선택하세요.'
          ];
          content.innerHTML = `
            <div>
              <h3 style="color:var(--cyan);margin-bottom:4px">🛡️ ${st.title} (${state.packetStage + 1}/3)</h3>
              <p class="muted" style="font-size:12px;margin-bottom:8px">💡 ${st.cluePrompt}</p>
              <div style="display:flex;flex-direction:column;gap:6px">
                ${st.options.map((opt) => `
                  <button class="btn-ghost" data-pkt="${opt.id}" style="text-align:left;padding:8px 10px;font-size:12px">
                    ${opt.label}
                  </button>
                `).join('')}
              </div>
              <div id="pktMsg" style="margin-top:8px"></div>
            </div>
          `;
          content.querySelectorAll('[data-pkt]').forEach((btn) => {
            btn.onclick = () => {
              const picked = st.options.find((o) => o.id === btn.dataset.pkt);
              if (picked && picked.safe) {
                FX.success();
                state.packetStage++;
                if (state.packetStage >= SCENES_DATA.packetDefenseStages.length) {
                  state.snifferDone = true;
                  addNote('clue_final_passcode', '주 출입 보안문 최종 탈출 패스코드', `보안 채널 무결성 인증 완료 → 주 출입 보안문 키패드 코드: [ ${getCurSeed().passcodeText} ]`);
cleanupUsedItems();
renderHotspots();
renderInventory();
say(`보안 락다운 해제 패스코드 [${getCurSeed().passcodeText}] 를 확보했다! 이제 1F 남쪽 출입구로 가서 이 집에서 나가자!`);
                }
                saveProgress();
                render(body);
              } else {
                const failReason = stageHints[state.packetStage] || '🚨 함정 패킷입니다!';
                FX.error();
                content.querySelector('#pktMsg').innerHTML = `<div class="err-msg">${failReason} (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
              }
            };
          });
        }
      }

      body.querySelector('#pcTabTracker').onclick = () => { FX.click(); pcTab = 'tracker'; render(body); };
      body.querySelector('#pcTabSniffer').onclick = () => { FX.click(); pcTab = 'sniffer'; render(body); };
    };

    openModal('🖥️ 1F 워크스테이션 PC — 시스템 터미널', '', render, '네트워크 노드 추적기: 수집한 3가지 라우팅·리전·서명 조건을 모두 만족하는 노드를 고르세요. / 탈출 코드기: 비상 OTP 인증 후 무결성 검증 채널 3단계를 통과하세요.');
  }

  /* ---------- 핫스팟 분기 ---------- */
  function onHotspot(id) {
    if (state.gameOver || state.paused) return;
    FX.click();

    if (!state.zeroAwakened && id !== 'f1_charger') {
      if (id === 'f1_exit_door') {
        say('어? 현관문이 굳게 잠겨서 안 열리네… 우선 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾아보자!');
      } else {
        say('재윤이 집 물건이니까 함부로 건드리지 말자… 우선 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾자.');
      }
      return;
    }

    switch (id) {
      case 'f1_charger':       return openChargerAndZero();
      case 'f1_trash':         return openTrashPuzzle();
      case 'f1_drawer':        return openDeskDrawer();
      case 'f1_note_book':     return takeResearchNote();
      case 'f1_rgb_pc':        return openRgbPc();
      case 'f1_board':         return openBoardClock();
      case 'f1_tablet':        return openWorkstationPC();
      case 'f1_desk_safe':     return openDeskSafe();

      case 'f1_receipts':      return openReceipts();
      case 'f1_floor_papers':  return takeFloorPapers();
      case 'f1_mug':           return openMug();
      case 'f1_glasses':       return takeGlasses();
      case 'f1_worldmap':      return openWorldMap();

      case 'f1_poster':        return openPoster();
      case 'f1_crevice':       return takeScrewdriver();
      case 'f1_bookshelf':     return openBookshelf();
      case 'go_vault':         return goScene('f1_vault');

      case 'f1_attic_hatch':     return openSouthAtticHatch();
      case 'f1_south_sofa':      return openSouthSofa();
      case 'f1_south_blueprint': return openSouthBlueprint();
      case 'f1_south_shelf':     return openSouthShelf();
      case 'f1_south_binder':    return openSouthBinder();
      case 'f1_breaker':         return openSouthBreaker();
      case 'f1_exit_door':       return openSouthExit();

      case 'vault_locker':     return openVaultLocker();
      case 'vault_film_reel':  return takeFilmReel();
      case 'vault_bio_safe':   return openVaultBioSafe();
      case 'vault_hatch':      return openVaultHatch();

      case 'f2_antenna':       return openAtticAntenna();
      case 'f2_mattress':      return takeCipherTable();
      case 'f2_cassette':      return openCassette();
      case 'f2_archives':      return openArchives();
      case 'f2_corkboard':     return openCorkboard();
      case 'f2_spanner_table': return takeSpanner();
      case 'f2_cabinet':       return openCabinet();
      case 'f2_pcb_shelf':     return takeJumperCable();
      case 'f2_circuit_safe':  return openAtticDialSafe();
      case 'f2_chalkboard':    return openChalkboard();
      case 'f2_vent':          return openAtticVent();
      case 'f2_down_hatch':    return goScene('f1_south', '사다리를 타고 1층 남쪽으로 내려왔다.');

      case 'b1_up_ladder':     return goScene('f1_vault', '후면 제어실 천장 사다리를 타고 1F 비밀 개인금고실로 올라왔다.');
      case 'b1_valve':         return openB1Valve();
      case 'b1_wiring':        return openB1Wiring();
      case 'b1_lever':         return openB1Lever();
      case 'b1_cables':        return openB1Cables();
      case 'b1_terminal':      return openB1Terminal();
      case 'go_deep_core':     return goScene('b1_core', 'GATE-4-Tech 심층 코어 격리실에 진입했다!');
      case 'core_holo_panel':  return openDeepCoreConsole();
      case 'core_rack_left':   return say('좌측 보조 백업 서버 랙: 외부 네트워크와 분리된 고성능 암호 연산 모듈이 돌아가고 있다.');
      case 'core_rack_right':  return say('우측 광통신 중계 서버 랙: 출입문 락다운 해제 프로토콜 회선이 대기 중이다. 중앙 콘솔에서 5×5 코어 마방진 균형을 맞추자.');
    }
  }

  /* =========================================================
     1F 메인 오피스텔 상호작용
     ========================================================= */
  function openTrashPuzzle() {
    if (state.memoSolved) {
      say('철망 쓰레기통은 비어 있다. 이미 파쇄 메모를 복원해 챙겼다.');
      return;
    }
    let sel = null;

    const tearShapes = [
      { clip: 'polygon(0% 2%, 97% 0%, 100% 94%, 93% 100%, 4% 96%, 0% 88%)', rot: '-1.2deg' },
      { clip: 'polygon(3% 0%, 100% 3%, 96% 97%, 2% 100%, 0% 52%)', rot: '1.1deg' },
      { clip: 'polygon(0% 4%, 96% 0%, 100% 96%, 5% 98%, 0% 91%)', rot: '0.8deg' },
      { clip: 'polygon(2% 0%, 100% 2%, 98% 95%, 88% 100%, 0% 97%)', rot: '-1.0deg' }
    ];

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box" style="background:#090d16;border-color:#334155;padding:16px">
          <div style="text-align:center;font-size:12.5px;color:#94a3b8;margin-bottom:12px">
            찢어진 종이 조각 4개를 차례로 클릭하거나 드래그해 문맥이 자연스럽게 이어지도록 배열하세요.
          </div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;background:radial-gradient(circle,#1e293b 0%,#0b1120 100%);padding:16px;border-radius:10px;border:1px solid #1e293b">
            ${state.memoOrder.map((pid, idx) => {
              const p = SCENES_DATA.memoPieces[pid];
              const shape = tearShapes[pid];
              const isSel = sel === idx;
              return `
                <button class="memo-piece" draggable="true" data-idx="${idx}" style="
                  position:relative;
                  min-height:86px;
                  padding:14px 16px;
                  background:linear-gradient(135deg, #f8f5ec 0%, #e7dec8 100%);
                  color:#1e293b;
                  border:none;
                  clip-path:${shape.clip};
                  transform:${isSel ? 'scale(1.04) rotate(0deg)' : `rotate(${shape.rot})`};
                  box-shadow:${isSel ? '0 0 0 3px #38bdf8, 0 10px 20px rgba(0,0,0,0.6)' : '0 6px 14px rgba(0,0,0,0.55)'};
                  font-family:'IBM Plex Mono', 'Noto Sans KR', monospace;
                  font-size:13px;
                  font-weight:700;
                  line-height:1.5;
                  text-align:left;
                  cursor:pointer;
                  transition:transform 0.16s ease, box-shadow 0.16s ease;
                ">
                  <div style="font-size:10px;color:#64748b;letter-spacing:1px;margin-bottom:4px;border-bottom:1px dashed #94a3b8;padding-bottom:2px">
                    SHREDDED DOC #0${idx + 1}
                  </div>
                  <div style="color:#0f172a">${p.text}</div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;

      const swap = (a, b) => {
        [state.memoOrder[a], state.memoOrder[b]] = [state.memoOrder[b], state.memoOrder[a]];
        sel = null;
        if (state.memoOrder.every((v, i) => v === i)) {
          FX.success();
          state.memoSolved = true;
          addItem('shredded_memo');
          addNote('clue_node_ping', '노드 판별 조건 ① (응답 지연 Ping)', '복원된 파쇄 메모: 응답 지연(Ping) 수치가 50ms 미만인 고속 중계 노드만 통과시킬 것.');
          renderHotspots();
          saveProgress();
          closeModal();
          say('파쇄 메모를 복원했다! Ping 이 50ms 미만인 고속 노드만 통과시키라는 힌트가 단서 노트에 기록됐어.');
          return;
        }
        render(body);
      };
      let dragIdx = null;
      body.querySelectorAll('.memo-piece').forEach((el) => {
        const idx = Number(el.dataset.idx);
        el.onclick = () => {
          FX.click();
          if (sel === null) { sel = idx; render(body); }
          else if (sel === idx) { sel = null; render(body); }
          else swap(sel, idx);
        };
        el.ondragstart = () => { dragIdx = idx; };
        el.ondragover = (e) => e.preventDefault();
        el.ondrop = (e) => { e.preventDefault(); if (dragIdx !== null && dragIdx !== idx) swap(dragIdx, idx); };
      });
    };
    openModal('🗑️ 철망 쓰레기통 — 파쇄 메모 복원', '', render, '찢어진 문서 조각 4개를 좌상단→우상단→좌하단→우하단 순서로 문장이 자연스럽게 이어지게 배열하세요.');
  }

  function openDeskDrawer() {
    if (hasEverObtained('battery')) {
      say('서랍 안은 비어 있다. 이미 [🔋 건전지] 를 챙겼다.');
      return;
    }
    FX.success();
    addItem('battery');
    renderHotspots();
    saveProgress();
    say('책상 상단 서랍에서 [🔋 건전지] 를 찾았다!');
  }

  function takeResearchNote() {
    if (!hasEverObtained('research_note')) {
      FX.success();
      addItem('research_note');
      addNote('clue_optical_note', 'RGB 본체 7×5 광학 인터록 규칙', '거울(／, ＼)을 회전시켜 좌상단(▶) 레이저가 6개의 코어(💎)를 모두 관통해 우하단 수신기(🎯)에 닿게 할 것.');
      renderHotspots();
      saveProgress();
    }
    openModal('📖 책상 위 광학 회로 노트', `
      <div style="background:linear-gradient(180deg,#fefce8 0%,#fef9c3 100%);color:#1e293b;padding:18px 20px;border-radius:6px;border-left:10px solid #b45309;box-shadow:0 10px 24px rgba(0,0,0,0.7)">
        <div class="mono" style="font-size:11px;color:#92400e;border-bottom:1.5px dashed #d97706;padding-bottom:5px;margin-bottom:10px;display:flex;justify-content:space-between">
          <span>LAB NOTEBOOK // OPTIC-INTERLOCK</span>
          <span>7×5 MATRIX</span>
        </div>
        <h3 style="color:#78350f;margin-bottom:8px;font-size:15px">🔦 RGB 본체 7×5 광학 인터록 안내</h3>
        <div style="background:#0f172a;color:#38bdf8;padding:10px 12px;border-radius:6px;margin-bottom:10px;font-family:'IBM Plex Mono',monospace;font-size:12px;text-align:center">
          [▶ 발사기] ──▶ (╱ · ╲ 거울 반사) ──▶ [💎×6 관통] ──▶ [🎯 수신기]
        </div>
        <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.65;color:#1e293b;font-weight:600">
          <li>거울 타일(<b>╱</b> 또는 <b>╲</b>)을 클릭해 각도를 회전시키세요.</li>
          <li>레이저가 기판 전체를 S자로 순회하며 <b>6개의 코어(💎)</b>를 모두 관통한 뒤 우하단 <b>수신기(🎯)</b>에 도달해야 합니다.</li>
        </ul>
      </div>
    `);
    say('책상 위 노트를 조사해 [📖 광학 회로 노트] 를 챙겼다!');
  }

  /* 7열 × 5행 (35칸) S자 왕복 광학 레이저 거울 반사 퍼즐 (코어 6개) */
  function openRgbPc() {
    if (state.rgbBiosUnlocked) {
      say('RGB 수랭식 본체의 광학 보안 잠금은 이미 해제했다.');
      return;
    }
    const canSolve = hasEverObtained('research_note');
    const ROWS = 5;
    const COLS = 7;

    const grid = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => ({ r, c, type: 'empty', dir: '/' }))
    );

    grid[0][3] = { r: 0, c: 3, type: 'node' };
    grid[1][6] = { r: 1, c: 6, type: 'node' };
    grid[2][4] = { r: 2, c: 4, type: 'node' };
    grid[3][1] = { r: 3, c: 1, type: 'node' };
    grid[4][3] = { r: 4, c: 3, type: 'node' };
    grid[3][4] = { r: 3, c: 4, type: 'node' };

    grid[0][6] = { r: 0, c: 6, type: 'mirror', dir: '/' };
    grid[2][6] = { r: 2, c: 6, type: 'mirror', dir: '\\' };
    grid[2][1] = { r: 2, c: 1, type: 'mirror', dir: '\\' };
    grid[4][1] = { r: 4, c: 1, type: 'mirror', dir: '/' };
    grid[4][4] = { r: 4, c: 4, type: 'mirror', dir: '\\' };
    grid[1][4] = { r: 1, c: 4, type: 'mirror', dir: '\\' };
    grid[1][5] = { r: 1, c: 5, type: 'mirror', dir: '/' };
    grid[4][5] = { r: 4, c: 5, type: 'mirror', dir: '/' };

    grid[1][0] = { r: 1, c: 0, type: 'mirror', dir: '\\' };
    grid[1][1] = { r: 1, c: 1, type: 'mirror', dir: '/' };
    grid[3][6] = { r: 3, c: 6, type: 'mirror', dir: '/' };

    const traceLaser = () => {
      let r = 0, c = 0, dr = 0, dc = 1;
      const visited = new Set();
      const hitNodes = new Set();
      const points = [[0.5, 0.5]];
      let reachedGoal = false;

      for (let step = 0; step < 80; step++) {
        visited.add(`${r},${c}`);
        const cell = grid[r][c];
        if (cell.type === 'node') hitNodes.add(`${r},${c}`);
        if (cell.type === 'mirror') {
          if (cell.dir === '/') [dr, dc] = [-dc, -dr];
          else [dr, dc] = [dc, dr];
        }
        if (r === ROWS - 1 && c === COLS - 1) {
          reachedGoal = true;
          break;
        }
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
          points.push([c + 0.5 + dc * 0.48, r + 0.5 + dr * 0.48]);
          break;
        }
        r = nr;
        c = nc;
        points.push([c + 0.5, r + 0.5]);
      }
      return { visited, hitNodes, reachedGoal, points };
    };

    const render = (body) => {
      const { visited, hitNodes, reachedGoal, points } = traceLaser();
      const solved = reachedGoal && hitNodes.size === 6;
      const svgPts = points.map(([x, y]) => `${(x / COLS) * 700},${(y / ROWS) * 500}`).join(' ');

      body.innerHTML = `
        <div class="card-box" style="background:#060a14;border-color:#1e293b;padding:16px">
          <div style="position:relative;max-width:460px;margin:4px auto 12px;background:#020617;padding:10px;border-radius:10px;border:1.5px solid #1e293b;box-shadow:inset 0 0 24px rgba(0,0,0,0.9)">
            <svg viewBox="0 0 700 500" style="position:absolute;inset:10px;width:calc(100% - 20px);height:calc(100% - 20px);pointer-events:none;z-index:2">
              <polyline points="${svgPts}" fill="none" stroke="${solved ? 'rgba(34,197,94,0.35)' : 'rgba(56,189,248,0.32)'}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" />
              <polyline points="${svgPts}" fill="none" stroke="${solved ? '#4ade80' : '#38bdf8'}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
              <polyline points="${svgPts}" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>

            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:5px;position:relative;z-index:3">
              ${grid.flat().map((cell) => {
                const key = `${cell.r},${cell.c}`;
                const isLit = visited.has(key);
                const isStart = cell.r === 0 && cell.c === 0;
                const isEnd = cell.r === ROWS - 1 && cell.c === COLS - 1;
                const isHit = hitNodes.has(key);

                let inner = '';
                if (cell.type === 'mirror') {
                  const deg = cell.dir === '/' ? -45 : 45;
                  inner = `<div style="width:34px;height:6px;border-radius:3px;background:linear-gradient(90deg,#f59e0b,#fef08a,#d97706);box-shadow:0 0 10px rgba(251,191,36,0.85);transform:rotate(${deg}deg);transition:transform 0.15s ease"></div>`;
                } else if (cell.type === 'node') {
                  inner = `<div style="width:24px;height:24px;transform:rotate(45deg);border-radius:4px;border:2px solid ${isHit ? '#4ade80' : '#38bdf8'};background:${isHit ? 'radial-gradient(circle,#bbf7d0,#22c55e)' : 'rgba(15,23,42,0.9)'};box-shadow:${isHit ? '0 0 14px #22c55e' : 'none'}"></div>`;
                } else if (isStart) {
                  inner = `<span style="font-size:15px;color:#38bdf8;text-shadow:0 0 8px #38bdf8">▶</span>`;
                } else if (isEnd) {
                  inner = `<div style="width:24px;height:24px;border-radius:50%;border:2.5px solid ${reachedGoal ? '#4ade80' : '#ef4444'};background:${reachedGoal ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.18)'};box-shadow:0 0 10px ${reachedGoal ? '#22c55e' : '#ef4444'}"></div>`;
                }

                return `<button data-rc="${key}" style="height:46px;border-radius:6px;border:1px solid ${isLit ? 'rgba(56,189,248,0.45)' : '#1e293b'};background:${cell.type === 'mirror' ? 'rgba(30,41,59,0.55)' : 'rgba(15,23,42,0.35)'};display:flex;align-items:center;justify-content:center;cursor:${cell.type === 'mirror' ? 'pointer' : 'default'}">
                  ${inner}
                </button>`;
              }).join('')}
            </div>
          </div>

          <div class="mono" style="text-align:center;font-size:13px;color:${solved ? 'var(--ok)' : 'var(--amber)'}">
            코어 충전: ${hitNodes.size} / 6 &nbsp;|&nbsp; 수신기 도달: ${reachedGoal ? '성공!' : '대기 중'}
          </div>
          <button class="btn-primary" id="laserUnlockBtn" style="width:100%;margin-top:10px">🔑 광학 잠금 해제 및 보안 키 추출</button>
          <div id="biosMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-rc]').forEach((btn) => {
        btn.onclick = () => {
          const [rr, cc] = btn.dataset.rc.split(',').map(Number);
          if (grid[rr][cc].type === 'mirror') {
            FX.click();
            grid[rr][cc].dir = grid[rr][cc].dir === '/' ? '\\' : '/';
            render(body);
          }
        };
      });

      body.querySelector('#laserUnlockBtn').onclick = () => {
        const msg = body.querySelector('#biosMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (solved) {
          FX.success();
          state.rgbBiosUnlocked = true;
          addItem('bios_dongle');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('레이저가 6개의 코어를 모두 관통하며 본체 트레이가 열렸다! [🔑 RGB 본체 하드웨어 보안 키] 를 획득했어.');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 레이저가 6개의 코어를 모두 지나 수신기에 닿아야 합니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🖲️ 우측 RGB 본체 — 7×5 광학 레이저 반사 (코어 6개)', '', render, '거울 반사판을 클릭해 각도를 회전시켜 좌상단 발사기의 레이저가 다이아몬드 코어 6개를 모두 관통해 우하단 수신기에 도달하게 만드세요.');
  }

  function openBoardClock() {
    state.clockInspected = true;
    addNote('clue_board_time', '로컬 시스템 시계 오차 (+15분)', '붉은 실 코르크 보드 포스트잇: "이 방의 로컬 시스템 시계는 표준시보다 항상 +15분 빠르게 설정됨"');
    renderHotspots();
    saveProgress();
    openModal('🗓️ 붉은 실 코르크 보드', `
      <div style="
        background:radial-gradient(circle at top left, #5c3a21 0%, #3b2313 100%);
        border:6px solid #29170b;
        border-radius:10px;
        padding:18px;
        box-shadow:inset 0 0 28px rgba(0,0,0,0.85);
        display:flex;flex-direction:column;gap:14px
      ">
        <div style="
          position:relative;
          background:linear-gradient(135deg, #fef08a 0%, #fde047 100%);
          color:#1e293b;
          padding:16px 18px;
          border-radius:3px;
          box-shadow:0 8px 18px rgba(0,0,0,0.65);
          transform:rotate(-0.8deg)
        ">
          <div style="position:absolute;top:8px;left:50%;transform:translateX(-50%);width:12px;height:12px;border-radius:50%;background:#dc2626;box-shadow:0 2px 4px rgba(0,0,0,0.6)"></div>
          <div class="mono" style="font-size:10.5px;font-weight:800;color:#854d0e;margin-top:6px;margin-bottom:4px">
            📌 POST-IT NOTE // CLOCK CALIBRATION
          </div>
          <div style="font-size:14.5px;font-weight:700;line-height:1.55">
            "이 방의 로컬 시스템 시계 오차: <span style="background:rgba(220,38,38,0.16);color:#b91c1c;padding:1px 6px;border-radius:4px">+15분</span>"
          </div>
        </div>

        <div style="
          background:rgba(15,23,42,0.88);
          border:1.5px dashed ${state.uvBoardScanned ? '#a855f7' : '#64748b'};
          border-radius:8px;
          padding:12px 14px;
          font-size:13px;
          color:${state.uvBoardScanned ? '#e9d5ff' : '#cbd5e1'}
        ">
          <div style="font-weight:700;color:${state.uvBoardScanned ? '#c084fc' : '#38bdf8'};margin-bottom:4px">
            🔍 특수 잉크 반응 구역
          </div>
          <div>${state.uvBoardScanned ? '🟣 UV 반전 완료: 단서 노트에 형광 정보 기록됨' : '특수 자외선(UV) 손전등을 비추면 숨겨진 형광 잉크가 보일 것 같다.'}</div>
        </div>
      </div>
    `);
  }

  function openDeskSafe() {
    if (state.deskSafeOpened) {
      say('하단 파형 자물쇠 칸은 이미 열려 있다. 안에서 [🔦 방전된 UV 손전등] 을 챙겼다.');
      return;
    }
    const canSolve = state.tabletUnlocked;

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <canvas id="waveCanvas" width="420" height="120" style="width:100%;background:#020617;border:1px solid #1e293b;border-radius:6px;margin:4px 0 10px"></canvas>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div>
              <label class="muted" style="font-size:12px">주파수 대역: <b id="freqVal" class="mono">5</b> Hz</label>
              <input type="range" id="waveFreq" min="1" max="10" value="5" style="width:100%" />
            </div>
            <div>
              <label class="muted" style="font-size:12px">위상 시프트: <b id="phaseVal" class="mono">1</b></label>
              <input type="range" id="wavePhase" min="0" max="6" value="1" style="width:100%" />
            </div>
          </div>
          <div id="syncMeter" class="mono" style="text-align:center;margin-top:8px;color:var(--amber)">신호 일치율: 계산 중...</div>
          <button class="btn-primary" id="s1Btn" style="width:100%;margin-top:10px">🔓 파형 동기화 및 서랍 개방</button>
          <div id="s1Msg"></div>
        </div>
      `;

      const cvs = body.querySelector('#waveCanvas');
      const ctx = cvs.getContext('2d');
      const fInp = body.querySelector('#waveFreq');
      const pInp = body.querySelector('#wavePhase');
      const TARGET_F = 7;
      const TARGET_P = 4;

      const draw = () => {
        const uf = Number(fInp.value);
        const up = Number(pInp.value);
        body.querySelector('#freqVal').textContent = uf;
        body.querySelector('#phaseVal').textContent = up;

        ctx.clearRect(0, 0, cvs.width, cvs.height);
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.lineWidth = 2.5;
        for (let x = 0; x < cvs.width; x++) {
          const y = 60 + Math.sin((x / cvs.width) * Math.PI * 2 * TARGET_F + TARGET_P) * 40;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        for (let x = 0; x < cvs.width; x++) {
          const y = 60 + Math.sin((x / cvs.width) * Math.PI * 2 * uf + up) * 40;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();

        const diff = Math.abs(TARGET_F - uf) + Math.abs(TARGET_P - up);
        const pct = Math.max(0, 100 - diff * 14);
        const meter = body.querySelector('#syncMeter');
        meter.textContent = pct === 100 ? '✨ 신호 일치율: 100% (동기화 완료!)' : `신호 일치율: ${pct}%`;
        meter.style.color = pct === 100 ? 'var(--ok)' : 'var(--amber)';
      };

      fInp.oninput = () => { FX.click(); draw(); };
      pInp.oninput = () => { FX.click(); draw(); };
      draw();

      body.querySelector('#s1Btn').onclick = () => {
        const msg = body.querySelector('#s1Msg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (Number(fInp.value) === TARGET_F && Number(pInp.value) === TARGET_P) {
          FX.success();
          state.deskSafeOpened = true;
          addItem('uv_dead');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('파형 동기화 성공! 하단 서랍이 열리며 [🔦 방전된 UV 손전등] 을 획득했다. 건전지와 조합해 보자!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 두 파형이 겹치도록 주파수와 위상을 100% 일치시키세요. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🔒 책상 하단 파형 자물쇠 칸', '', render, '오실로스코프 화면의 붉은색 기준 파형과 시안색 변조 파형이 완전히 하나로 겹치도록 슬라이더를 조절하세요.');
  }

  /* =========================================================
     1F 동쪽 / 서쪽 상호작용
     ========================================================= */
  function openReceipts() {
    if (!hasEverObtained('receipts')) {
      FX.success();
      addItem('receipts');
      addNote('clue_receipt_time', '영수증 단말기 결제 시각', `영수증 1: [${getCurSeed().receipt1Time}] 강남역 카페 / 영수증 2: [${getCurSeed().receipt2Time}] 홍대입구 카페 (단말기 기준 시각)`);
      renderHotspots();
      saveProgress();
    }
    openModal('🧾 원형 테이블 메모 & 구겨진 영수증 2장', `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 14px;border-radius:4px;box-shadow:0 8px 20px rgba(0,0,0,0.6);font-family:'IBM Plex Mono',monospace;font-size:12px">
          <div style="text-align:center;font-weight:800;font-size:13px;border-bottom:1.5px dashed #64748b;padding-bottom:6px;margin-bottom:8px">
            [POS RECEIPT #01]<br>강남역 2번출구 카페
          </div>
          <div>결제시각: <b style="color:#dc2626;font-size:14px">${getCurSeed().receipt1Time}:09</b></div>
          <div>단말기기준: LOCAL-POS</div>
          <div>승인금액: 4,500 KRW</div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #64748b;text-align:center;letter-spacing:3px;font-size:10px;color:#475569">
            |||| ||| || |||| | |||
          </div>
        </div>

        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 14px;border-radius:4px;box-shadow:0 8px 20px rgba(0,0,0,0.6);font-family:'IBM Plex Mono',monospace;font-size:12px">
          <div style="text-align:center;font-weight:800;font-size:13px;border-bottom:1.5px dashed #64748b;padding-bottom:6px;margin-bottom:8px">
            [POS RECEIPT #02]<br>홍대입구역 9번출구 카페
          </div>
          <div>결제시각: <b style="color:#dc2626;font-size:14px">${getCurSeed().receipt2Time}:42</b></div>
          <div>단말기기준: LOCAL-POS</div>
          <div>승인금액: 5,200 KRW</div>
          <div style="margin-top:10px;padding-top:6px;border-top:1px dashed #64748b;text-align:center;letter-spacing:3px;font-size:10px;color:#475569">
            || |||| | ||| |||| ||
          </div>
        </div>
      </div>
    `);
    say('단말기 시각이 해외 기준으로 찍혀 있어! [🧾 구겨진 영수증 2장] 을 챙겼다.');
  }

  function takeFloorPapers() {
    if (!hasEverObtained('crumpled_alibi')) {
      FX.success();
      addItem('crumpled_alibi');
      renderHotspots();
      saveProgress();
    }
    openEvidenceDetailModal('crumpled_alibi');
    say('의자 옆 바닥에서 [🗞️ 구겨진 택시 호출 내역서] 를 찾았다! 새벽 05:25 강변북로 이동 기록인데… 재윤이 대체 어디를 다녀온 거지?');
  }

  function openMug() {
    if (!hasEverObtained('mug')) {
      FX.success();
      addItem('mug');
      addNote('clue_mug_timezone', '단말기 타임존 보정 (+3시간)', 'GHT 머그컵 바닥 각인: [단말기 타임존: UTC-3] → 한국 표준시 복원 시 +3시간 보정 필요.');
      renderHotspots();
      saveProgress();
    }
    openModal('☕ GHT 머그컵 — 바닥 각인 조사', `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:8px 0">
        <div style="
          width:170px;height:170px;border-radius:50%;
          background:radial-gradient(circle at 35% 35%, #334155 0%, #1e293b 58%, #0f172a 100%);
          border:6px solid #64748b;
          box-shadow:0 12px 26px rgba(0,0,0,0.8), inset 0 4px 12px rgba(0,0,0,0.85);
          display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px
        ">
          <div class="mono" style="font-size:10px;letter-spacing:2px;color:#94a3b8;margin-bottom:4px">CERAMIC BASE</div>
          <div class="mono" style="font-size:18px;font-weight:800;color:#f8fafc;letter-spacing:2px">GHT · K.J.Y</div>
          <div style="width:70%;height:1px;background:#475569;margin:7px 0"></div>
          <div class="mono" style="font-size:12px;font-weight:800;color:#38bdf8">TZ: UTC-3</div>
          <div style="font-size:11px;color:#fbbf24;font-weight:700;margin-top:2px">KST 보정 (+3시간)</div>
        </div>

        <div style="width:100%;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.35);border-radius:8px;padding:10px 14px;font-size:13px;color:#e0f2fe;text-align:center">
          머그컵 바닥에 <b>[단말기 타임존: UTC-3 → +3시간 보정]</b> 이라고 레이저 각인되어 있습니다.
        </div>
      </div>
    `);
    say('머그컵 바닥에 [단말기 타임존: UTC-3 (+3시간 보정)] 이라고 적혀 있어!');
  }

  function takeGlasses() {
    if (hasEverObtained('glasses')) {
      say('테이블 위 도수 안경은 이미 챙겼다.');
      return;
    }
    FX.success();
    addItem('glasses');
    renderHotspots();
    saveProgress();
    say('원형 테이블 위에 놓여 있던 [👓 도수 안경] 을 챙겼다!');
  }

  function openWorldMap() {
    if (!hasEverObtained('audit_notice')) {
      FX.success();
      addItem('audit_notice');
    }
    renderHotspots();
    saveProgress();
    openModal('✉️ 보안감사팀 긴급 출석 요구서', `
      <div style="position:relative;background:linear-gradient(180deg,#fefce8 0%,#fef3c7 100%);color:#1e293b;padding:20px;border-radius:6px;border:1px solid #d97706;box-shadow:0 10px 25px rgba(0,0,0,0.65)">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1e293b;padding-bottom:8px;margin-bottom:12px">
          <span style="font-weight:800;font-size:15px">📋 정보보안감사팀 긴급 소명 출석 통지</span>
          <span class="mono" style="font-size:11px;color:#b45309">DOC-2026-0529</span>
        </div>
        <div class="mono" style="font-size:13px;line-height:1.8">
          <div>• 피감사 대상자: <b>김재윤</b> (코어 인프라 엔지니어)</div>
          <div>• 비인가 코어 접근 의심 시각: <b style="color:#dc2626">05:29 KST</b></div>
          <div>• 조치 사항: 정식 조사 이관 전 1차 내부 감사 출석 요망</div>
        </div>
        <div style="position:absolute;right:20px;bottom:16px;border:2.5px solid #dc2626;color:#dc2626;padding:4px 10px;border-radius:6px;font-weight:800;font-size:12px;transform:rotate(-8deg);opacity:0.85">
          보안감사팀장 인
        </div>
      </div>
    `);
    say('사물함 틈에서 [✉️ 보안감사팀 출석 요구서] 를 발견했다! 05:29 KST 비인가 코어 접근 건이라니… 재윤이 무슨 일에 얽힌 거지?');
  }

  function openPoster() {
    state.posterInspected = true;
    addNote('clue_poster_note', '영화 포스터 뒷면 Memo', '포스터 모서리 메모: "2F 작업대 보안 배전함은 4점 특수 나사로 고정되어 있다. 정밀 일자 드라이버로 모서리 마모 순서대로 풀 것."');
    renderHotspots();
    saveProgress();
    openModal('🎬 벽면 영화 포스터 액자', `
      <div style="background:linear-gradient(180deg,#291d14 0%,#1a120b 100%);border:6px solid #4a321f;border-radius:8px;padding:18px;box-shadow:inset 0 0 24px rgba(0,0,0,0.9)">
        <div class="mono" style="font-size:11px;color:#a8a29e;margin-bottom:10px;display:flex;justify-content:space-between">
          <span>FRAME BACKING · 「BLADE RUNNER SOUS」</span>
          <span>REAR PANEL</span>
        </div>
        <div style="position:relative;background:#f8fafc;color:#0f172a;padding:16px 18px;border-radius:2px;box-shadow:0 6px 16px rgba(0,0,0,0.65);transform:rotate(0.8deg)">
          <div style="position:absolute;top:-8px;right:24px;width:64px;height:16px;background:rgba(56,189,248,0.45);transform:rotate(12deg)"></div>
          <div class="mono" style="font-size:11px;color:#64748b;margin-bottom:6px">HIDDEN NOTE // 2F WORKBENCH</div>
          <p style="font-size:14px;font-weight:700;line-height:1.6;margin:0">
            "2F 작업대 보안 배전함은 <span style="color:#dc2626">4점 특수 나사</span>로 고정되어 있다.<br>
            <span style="color:#0284c7">정밀 일자 드라이버</span>로 모서리 마모 순서대로 풀 것."
          </p>
        </div>
      </div>
    `);
  }

  function takeScrewdriver() {
    if (hasEverObtained('screwdriver')) {
      say('책장 틈새는 비어 있다. 이미 [🪛 일자 드라이버] 를 회수했다.');
      return;
    }
    FX.success();
    addItem('screwdriver');
    renderHotspots();
    saveProgress();
    say('책장 틈새에 끼어 있던 [🪛 일자 드라이버] 를 꺼냈다!');
  }

  function openBookshelf() {
    let selBookIdx = null;

    if (state.vaultUnlocked) {
      goScene('f1_vault');
      return;
    }

    const bookSlices = {
      1: { left: 6.8,  width: 17.3 },
      2: { left: 24.1, width: 17.3 },
      3: { left: 41.4, width: 17.3 },
      4: { left: 58.7, width: 17.3 },
      5: { left: 76.0, width: 17.2 }
    };

    const render = (body) => {
      const canSolve = state.uvBoardScanned && hasEverObtained('bios_dongle');
      const isAligned = state.booksOrder.every((b, i) => b.idx === i + 1);

      body.innerHTML = `
        <div class="card-box" style="background:#0a0e1a; border-color:#2a3e5c; padding:18px; border-radius:12px;">
          <div style="text-align:center; font-size:13px; color:#94a3b8; margin-bottom:12px;">
            ${isAligned
              ? '<span style="color:#f59e0b; font-weight:bold; text-shadow:0 0 8px rgba(245,158,11,0.5);">✨ 책등의 황금 열쇠가 완성되었습니다! 슬라이딩 레일을 해제하세요.</span>'
              : '책들을 클릭해 자리를 바꾸어, 책등의 황금 열쇠 문양이 이어지도록 맞추세요.'}
          </div>

          <div style="
            background: linear-gradient(180deg, #1b1109 0%, #110a05 100%);
            border: 3px solid #4a2d16;
            border-bottom: 6px solid #36200f;
            border-radius: 12px;
            padding: 22px 24px 12px;
            box-shadow: inset 0 10px 30px rgba(0,0,0,0.9), 0 15px 30px rgba(0,0,0,0.5);
          ">
            <div style="
              display: grid;
              grid-template-columns: repeat(5, 1fr);
              gap: 4px;
              max-width: 440px;
              margin: 0 auto;
              align-items: end;
            ">
              ${state.booksOrder.map((bk, idx) => {
                const isSel = selBookIdx === idx;
                const sl = bookSlices[bk.idx];
                const imgWidthPct = (100 / sl.width) * 100;
                const imgLeftPct = -(sl.left / sl.width) * 100;

                return `
                  <button draggable="true" data-bidx="${idx}" style="
                    position: relative;
                    aspect-ratio: 1 / 3.45;
                    width: 100%;
                    padding: 0;
                    overflow: hidden;
                    border: ${isSel ? '2px solid #38bdf8' : (isAligned ? '1.5px solid #f59e0b' : '1px solid rgba(0,0,0,0.65)')};
                    border-radius: 5px 5px 2px 2px;
                    background: #140d08;
                    box-shadow: ${isSel
                      ? '0 0 20px rgba(56,189,248,0.85), 0 -8px 15px rgba(0,0,0,0.6)'
                      : (isAligned ? '0 0 14px rgba(245,158,11,0.5)' : '2px 4px 10px rgba(0,0,0,0.75)')};
                    transform: ${isSel ? 'translateY(-14px)' : 'none'};
                    transition: transform 0.2s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.2s ease, border-color 0.2s ease;
                    cursor: pointer;
                    outline: none;
                  ">
                    <img src="images/books_puzzle.jpg" alt="${bk.title}" style="
                      position: absolute;
                      width: ${imgWidthPct}%;
                      height: 123%;
                      max-width: none;
                      left: ${imgLeftPct}%;
                      top: -14.2%;
                      pointer-events: none;
                      display: block;
                    " />
                    ${isSel ? '<div style="position:absolute; inset:0; background:rgba(56,189,248,0.16); pointer-events:none;"></div>' : ''}
                  </button>
                `;
              }).join('')}
            </div>

            <div style="
              height: 12px;
              margin-top: 4px;
              border-radius: 4px;
              background: linear-gradient(180deg, #623a1a, #361f0d);
              border-top: 1.5px solid #824e24;
              box-shadow: 0 4px 12px rgba(0,0,0,0.8);
            "></div>
          </div>

          <button class="btn-primary" id="checkBooksBtn" style="
            width: 100%;
            margin-top: 16px;
            height: 44px;
            font-size: 14px;
            font-weight: bold;
          ">🔓 슬라이딩 레일 잠금 해제</button>
          <div id="booksMsg" style="margin-top:8px; text-align:center;"></div>
        </div>
      `;

      let dragBookIdx = null;
      const swapBooks = (a, b) => {
        if (a === null || b === null || a === b) return;
        [state.booksOrder[a], state.booksOrder[b]] = [state.booksOrder[b], state.booksOrder[a]];
        selBookIdx = null;
        render(body);
      };

      body.querySelectorAll('[data-bidx]').forEach((el) => {
        const idx = Number(el.dataset.bidx);
        el.onclick = () => {
          FX.click();
          if (selBookIdx === null) {
            selBookIdx = idx;
            render(body);
          } else if (selBookIdx === idx) {
            selBookIdx = null;
            render(body);
          } else {
            swapBooks(selBookIdx, idx);
          }
        };
        el.ondragstart = (e) => {
          dragBookIdx = idx;
          if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
        };
        el.ondragover = (e) => {
          e.preventDefault();
        };
        el.ondrop = (e) => {
          e.preventDefault();
          if (dragBookIdx !== null && dragBookIdx !== idx) {
            FX.click();
            swapBooks(dragBookIdx, idx);
          }
          dragBookIdx = null;
        };
      });

      body.querySelector('#checkBooksBtn').onclick = () => {
        const msg = body.querySelector('#booksMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        const ok = state.booksOrder.every((b, i) => b.idx === i + 1);
        if (ok) {
          FX.success();
          state.vaultUnlocked = true;
          loadBg($('sceneBg'), 'images/f1_west_open.png', SCENES_DATA.scenes.f1_west.fallback);
          cleanupUsedItems();
          updateStage();
          renderNavigation();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('철커덕— 책장이 옆으로 밀리며 숨겨진 비밀 개인금고실 통로가 나타났다! 재윤이 집에 이런 방이 있었다니…');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 황금 열쇠 문양이 아직 완성되지 않았습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };

    openModal('📚 서쪽 — 슬라이딩 책장 문양 퍼즐', '', render, '책들을 클릭해 자리를 바꾸어 책등의 황금 열쇠 문양이 하나로 이어지도록 완성한 뒤, RGB 본체 보안 키로 잠금을 해제하세요.');
  }

  /* =========================================================
     1F 남쪽 사다리 발견 + 천장 해치 4자리 자물쇠 + 최종 탈출구
     ========================================================= */
  function openSouthShelf() {
    if (hasEverObtained('folding_ladder')) {
      say('책장 옆 틈새 보관함은 비어 있다. 이미 [🪜 접이식 나무 사다리] 를 챙겼다.');
      return;
    }
    FX.success();
    addItem('folding_ladder');
    renderHotspots();
    saveProgress();
    say('우측 대형 책장 옆 틈새에서 [🪜 접이식 나무 사다리] 를 발견했다! 이제 천장의 2F 다락방 해치에 닿을 수 있겠어.');
  }

  function openSouthBinder() {
    openModal('🗂️ 우측 책장 위 서버 백업 인덱스 바인더', `
      <div style="position:relative;background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 18px 16px 28px;border-radius:6px;box-shadow:0 8px 20px rgba(0,0,0,0.65)">
        <div style="position:absolute;left:10px;top:16px;bottom:16px;display:flex;flex-direction:column;justify-content:space-between">
          <span style="width:9px;height:9px;border-radius:50%;background:#1e293b;box-shadow:inset 0 1px 2px #000"></span>
          <span style="width:9px;height:9px;border-radius:50%;background:#1e293b;box-shadow:inset 0 1px 2px #000"></span>
          <span style="width:9px;height:9px;border-radius:50%;background:#1e293b;box-shadow:inset 0 1px 2px #000"></span>
        </div>
        <div class="mono" style="font-size:10.5px;color:#64748b;border-bottom:1px solid #cbd5e1;padding-bottom:4px;margin-bottom:6px">
          ARCHIVE BINDER INDEX // SERVER BACKUP LOG
        </div>
        <div style="font-size:13.5px;font-weight:700;line-height:1.6">
          핵심 서버 백업 자료는 <span style="color:#0284c7">1F 서쪽 슬라이딩 책장</span> 뒤<br>
          <span style="color:#b45309">[비밀 개인금고실]</span> 로 이관됨.
        </div>
      </div>
    `);
    say('책장 위 바인더에서 핵심 백업 자료가 1F 서쪽 비밀 개인금고실로 이관되었다는 기록을 확인했다.');
  }

  function openSouthAtticHatch() {
    if (state.atticUnlocked) {
      goScene('f2_south', '사다리를 타고 2층 다락방으로 올라왔다.');
      return;
    }

    if (!state.ladderPlaced) {
      if (hasItem('folding_ladder')) {
        FX.success();
        state.ladderPlaced = true;
        cleanupUsedItems();
        renderHotspots();
        renderInventory();
        saveProgress();
        say('철컥— [🪜 접이식 나무 사다리] 를 천장 해치 아래에 단단히 설치했다! 이제 해치에 걸린 4자리 자물쇠를 풀어보자.');
        openSouthAtticHatch();
        return;
      }
      openModal('🔒 1F 남쪽 천장 — 2F 다락방 해치', `
        <div class="card-box">
          <h3>손이 닿지 않는 천장 다락방 해치</h3>
          <p class="muted">천장 높은 곳에 4자리 숫자 자물쇠가 걸린 다락방 해치가 보이지만, 올라갈 사다리가 없어 손이 닿지 않습니다.</p>
        </div>
      `);
      say('천장 다락방 해치가 너무 높아서 손이 닿지 않아… 1층에서 사다리를 먼저 찾아보자.');
      return;
    }

    const canSolve = state.uvBoardScanned;
    openModal('🪜 2F 다락방 천장 해치 — 4자리 숫자 자물쇠', `
      <div class="card-box">
        <div style="display:flex;gap:8px;margin-top:4px">
          <input class="inp mono" id="atticPinInp" maxlength="4" placeholder="4자리 숫자" inputmode="numeric" />
          <button class="btn-primary" id="atticPinBtn">자물쇠 해제</button>
        </div>
        <div id="atticPinMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      const submit = () => {
        const msg = body.querySelector('#atticPinMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (SCENES_DATA.verify(state.seedId, 'attic', body.querySelector('#atticPinInp').value)) {
          FX.success();
          state.atticUnlocked = true;
          updateStage();
          renderNavigation();
          renderHotspots();
          saveProgress();
          closeModal();
          say('찰칵— 4자리 자물쇠가 풀리며 2층 다락방 해치가 열렸다! 사다리를 클릭해 올라가자.');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 자물쇠 번호가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
      body.querySelector('#atticPinBtn').onclick = submit;
      body.querySelector('#atticPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }, '1F 북쪽 코르크 보드에 특수 자외선(UV) 조명을 비춰 드러난 4자리 자물쇠 번호를 입력하세요.');
  }

  function openSouthSofa() {
    openModal('🛋️ 좌측 가죽 소파 쿠션 틈새', `
      <div style="padding:12px;display:flex;justify-content:center">
        <div style="position:relative;max-width:440px;width:100%;background:linear-gradient(135deg,#fef08a 0%,#fde047 100%);color:#1e293b;padding:24px 22px 20px;border-radius:3px;box-shadow:0 12px 28px rgba(0,0,0,0.75);transform:rotate(-1deg)">
          <div style="position:absolute;top:-10px;left:50%;transform:translateX(-50%) rotate(2deg);width:96px;height:20px;background:rgba(255,255,255,0.55);border-left:1px dashed rgba(0,0,0,0.15);border-right:1px dashed rgba(0,0,0,0.15)"></div>
          <div class="mono" style="font-size:11px;font-weight:800;color:#854d0e;letter-spacing:1px;margin-bottom:8px;border-bottom:1.5px solid rgba(133,77,14,0.3);padding-bottom:4px">
            ⚠️ EMERGENCY LOCKDOWN PROTOCOL
          </div>
          <div style="font-size:14.5px;font-weight:700;line-height:1.7;color:#0f172a">
            1) 보안문 좌측 <span style="background:rgba(239,68,68,0.18);padding:1px 5px;border-radius:3px;color:#b91c1c">투명 차단기함</span> 전력 복구<br>
            2) 우측 디지털 키패드에 <span style="background:rgba(2,132,199,0.18);padding:1px 5px;border-radius:3px;color:#0369a1">최종 오버라이드 코드</span> 입력
          </div>
        </div>
      </div>
    `);
    say('가죽 소파 쿠션 틈새에서 보안문 락다운 해제 절차 메모를 확인했다!');
  }

  function openSouthBlueprint() {
    openModal('📄 문 좌측 벽면 배선 설계도 메모', `
      <div style="background:radial-gradient(circle at top left,#172554 0%,#0f172a 100%);background-image:linear-gradient(rgba(56,189,248,0.12) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,0.12) 1px,transparent 1px);background-size:18px 18px;border:2px solid #0284c7;border-radius:8px;padding:18px;box-shadow:inset 0 0 24px rgba(2,132,199,0.25)">
        <div class="mono" style="display:flex;justify-content:space-between;font-size:10.5px;color:#38bdf8;border-bottom:1px solid rgba(56,189,248,0.35);padding-bottom:6px;margin-bottom:12px">
          <span>BLUEPRINT // LOCKDOWN-FIREWALL-01</span>
          <span>SCALE 1:1 · REV.4</span>
        </div>
        <h3 style="color:#e0f2fe;margin-bottom:8px;font-size:15px">📐 LOCKDOWN 방화벽 회로도</h3>
        <p style="color:#bae6fd;font-size:13.5px;line-height:1.65;margin:0">
          주 출입 보안문 좌측의 <b style="color:#fbbf24">투명 차단기함(4채널 릴레이)</b>은<br>
          B1 서버실의 <b style="color:#38bdf8">[물리적 패치 로그 시트]</b>에 기록된 ON/OFF 배열과 일치해야 전력이 인가됩니다.
        </p>
      </div>
    `);
    say('벽면에 테이프로 붙어 있는 배선 설계도를 확인했다.');
  }

  function openSouthBreaker() {
    if (state.powerRestored) {
      say('투명 차단기함 전력이 복구되어 주 출입 보안문 키패드가 활성화되어 있다.');
      return;
    }
    const canSolve = hasEverObtained('patch_sheet');
    const render = (body) => {
      body.innerHTML = `
        <div class="breakers">
          ${state.breakers.map((on, i) => `
            <button class="breaker${on ? ' on' : ''}" data-i="${i}">
              <span>SW-${i + 1}</span>
              <b>${on ? 'ON' : 'OFF'}</b>
            </button>
          `).join('')}
        </div>
        <button class="btn-primary" id="brkApplyBtn" style="width:100%">차단기 전원 인가</button><div id="brkErr" style="margin-top:8px"></div>
      `;
      body.querySelectorAll('.breaker').forEach((b) => {
        b.onclick = () => { FX.click(); const i = Number(b.dataset.i); state.breakers[i] = !state.breakers[i]; render(body); };
      });
      body.querySelector('#brkApplyBtn').onclick = () => {
        const msg = body.querySelector('#brkErr');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (SCENES_DATA.verify(state.seedId, 'breaker', state.breakers.map((b) => (b ? 1 : 0)).join(','))) {
          FX.success();
          state.powerRestored = true;
          loadBg($('sceneBg'), 'images/f1_south.jpg', SCENES_DATA.scenes.f1_south.fallback);
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('투명 차단기함 전력이 정상 복구되었다! 이제 주 출입 보안문 디지털 키패드에 최종 패스코드를 입력하자!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 전력이 차단되었습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('⚡ 1F 남쪽 — 보안문 좌측 투명 차단기함', '', render, 'B1 서버실 배선 패널에서 회수한 [물리적 패치 로그 시트] 의 스위치 명세대로 4채널 차단기를 맞추세요.');
  }

  function openSouthExit() {
    if (!hasEverObtained('crumpled_alibi')) {
      FX.alarm();
      goScene(
        'f1_east',
        '⚠️ 잠깐! 아까 1F 동쪽 테이블 옆 바닥에 떨어져 있던 [🗞️ 구겨진 택시 호출 내역서] 를 확인하고 챙겨가자!'
      );
      return;
    }

    const canSolve = state.powerRestored && state.snifferDone && state.deepCoreReassembled;
    openModal('🚪 주 출입 보안문 — 최종 탈출 인증', `
      <div class="card-box">
        <div style="display:flex;gap:8px;margin-top:4px">
          <input class="inp mono" id="exitPassInp" placeholder="최종 탈출 패스코드" style="text-transform:uppercase;flex:1" />
          <button class="btn-primary" id="exitPassBtn">비상 탈출구 개방</button>
        </div>
        <div id="exitPassMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      const submit = () => {
        const msg = body.querySelector('#exitPassMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        const v = body.querySelector('#exitPassInp').value.trim().toUpperCase();
        if (SCENES_DATA.verify(state.seedId, 'passcode', v)) {
          FX.success();
          state.doorOpened = true;
          closeModal();
          say('철커덕— 보안문이 열렸다! 그런데 문 밖 복도에 경찰들이 압수수색 영장을 들고 서 있다…?!');
          setTimeout(() => openPoliceInterrogation(), 650);
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 패스코드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
      body.querySelector('#exitPassBtn').onclick = submit;
      body.querySelector('#exitPassInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }, '투명 차단기함 전력을 복구한 뒤, 워크스테이션 PC [탈출 코드기] 에서 얻은 최종 오버라이드 패스코드를 입력하세요.');
  }

  /* =========================================================
     🚓 탈출 직후 경찰 조우 → 서울지방경찰청 사이버수사대 멀티 엔딩 심문
     ========================================================= */
  function openPoliceInterrogation() {
    const rounds = [
      {
        title: '1단계 심문 — 시간대 모순 추궁',
        detective: '형사: "김재윤 씨 오피스텔에서 나오시다 마주쳤군요. 놀라셨겠지만 사실 김재윤 씨는 오늘 새벽 발생한 국가 기간망 해킹 사건의 유력 용의자입니다. 어젯밤 행적을 아십니까?"',
        options: [
          {
            stance: 'defend',
            text: '"재윤이는 그 시각 오피스텔에 없었습니다. 05:25에 강변북로를 이동 중이던 택시 호출 내역서가 있습니다."',
            requiredEvidence: 'crumpled_alibi',
            reply: '형사: "…단말기 타임존 오차에 GPS 호출 로그까지 일치하는군. 05:25에 오피스텔에서 12km 떨어진 곳에 있었다는 알리바이는 확인됐습니다."',
          },
          {
            stance: 'accuse',
            text: '"솔직히 집 안이 너무 수상했습니다. 05:25까지 밖에 있다가 사건 직전 급히 복귀하려던 것 같은 이동 기록이 있었습니다."',
            requiredEvidence: 'crumpled_alibi',
            reply: '형사: "05:25 강변북로 GPS 기록이라… 범행 직전까지 외부에서 동선을 숨기려 했던 정황으로 기록하겠습니다."',
          },
        ],
      },
      {
        title: '2단계 심문 — 지하 비밀 서버실의 정체',
        detective: '형사: "압수수색 결과 오피스텔 지하에 외부 인터넷이 차단된 비밀 서버실이 발견됐습니다. 집주인인 김재윤 씨가 직접 콘솔을 조작해 해킹한 것 아닙니까?"',
        options: [
          {
            stance: 'defend',
            text: '"재윤이가 직접 만진 게 아닙니다. 사건 시각(05:29) 지하 서버실 물리 콘솔 입력 기록이 0건이라는 로그 시트가 있습니다."',
            requiredEvidence: 'patch_sheet',
            reply: '형사: "하드웨어 패치 로그 시트상 05:29 물리 콘솔 직접 입력이 0건이라니… 그렇다면 현장에서 직접 조작한 건 아니겠군요."',
          },
          {
            stance: 'accuse',
            text: '"일반 오피스텔 지하에 그런 비밀 서버실을 숨겨둔 것 자체가 비정상입니다. 원격 자동화 패치 로그 시트까지 직접 구축해 뒀더군요."',
            requiredEvidence: 'patch_sheet',
            reply: '형사: "사전에 물리 입력 없이 자동 실행되도록 패치 시트까지 설계해 뒀다는 말씀이군요. 계획범죄의 중요한 정황입니다."',
          },
        ],
      },
      {
        title: '3단계 심문 — 외부 원격 접속 흔적 해석',
        detective: '형사: "그렇다면 새벽 05:29:44에 이 집 서버를 거쳐 기간망 코어에 침투한 원격 접속 흔적은 어떻게 설명하시겠습니까?"',
        options: [
          {
            stance: 'defend',
            text: '"오히려 외부 노드(EXT-NODE-04)가 재윤이 집 서버로 침입해 온 백업 필름이 있습니다. 재윤이도 공격을 추적하던 중이었습니다!"',
            requiredEvidence: 'film_reel',
            reply: '형사: "아날로그 백업 필름에 외부 발신 노드의 역침입 타임스탬프가 선명하군요… 잠깐, 이 패턴은 본청 사이버수사대 비밀 공조 코드와 일치합니다!"',
          },
          {
            stance: 'accuse',
            text: '"재윤이가 외부 경유 노드(EXT-NODE-04)를 거쳐 자택 서버로 우회 접속한 아날로그 보안 필름 백업 기록을 찾았습니다."',
            requiredEvidence: 'film_reel',
            reply: '형사: "추적을 피하려고 외부 우회 노드를 거쳐 자기 집 서버를 경유했단 말입니까… 결정적인 물증입니다."',
          },
        ],
      },
      {
        title: '4단계 심문 — 코어 접근 지시서의 최종 판단',
        detective: '형사: "마지막으로 확인하겠습니다. 2층 다락방 금고에서 나온 [비인가 코어 접근 지시서]는 무엇입니까? 친구분인 김재윤 씨를 어떻게 보십니까?"',
        options: [
          {
            stance: 'defend',
            text: '"그건 범인의 침투 수법을 역추적하려고 재윤이가 확보해 둔 분석 문서입니다! 재윤이는 범죄자가 아닙니다!"',
            requiredEvidence: 'zero_discard_order',
            reply: '형사: "…방금 본청 특수수사팀에서 회신이 왔습니다. 김재윤 씨는 해킹 조직을 쫓던 비공식 화이트 해커 공조원이 맞았습니다!"',
          },
          {
            stance: 'accuse',
            text: '"저도 처음엔 평범한 친구인 줄 알았지만, 코어 관리자 권한 탈취와 데이터 유출 절차가 적힌 서명 문서를 보고 확신했습니다. 수사에 협조하겠습니다."',
            requiredEvidence: 'zero_discard_order',
            reply: '형사: "서명 필적과 해시 키가 범행 로그와 100% 일치합니다. 제보해 주신 결정적 증거 덕분에 주범 김재윤의 체포 영장을 즉시 발부하겠습니다!"',
          },
        ],
      },
    ];

    const availableItems = EVIDENCE_IDS.filter((id) => hasEverObtained(id));

    let chosenOptIdx = null;
    let chosenItemId = null;

    const render = (body) => {
      const r = rounds[state.policeRound];
      const collectedEvNames = [
        { id: 'crumpled_alibi', label: '① 택시 호출 내역서' },
        { id: 'patch_sheet', label: '② 패치 로그 시트' },
        { id: 'film_reel', label: '③ 보안 필름 릴' },
        { id: 'zero_discard_order', label: '④ 코어 접근 지시서' },
      ].map((ev) => `<span style="color:${hasEverObtained(ev.id) ? '#4ade80' : '#64748b'}">${hasEverObtained(ev.id) ? '✅' : '⬜'} ${ev.label}</span>`).join(' · ');

      const stanceLabel = state.endingStance === 'defend'
        ? '<span style="color:#38bdf8">🛡️ 현재 진술 노선: 김재윤 옹호</span>'
        : (state.endingStance === 'accuse'
            ? '<span style="color:#fbbf24">⚖️ 현재 진술 노선: 김재윤 혐의 제보</span>'
            : '<span style="color:#94a3b8">진술 노선 미정 (일관성 유지 필수)</span>');

      body.innerHTML = `
        <div style="background:#020617;border:1px solid #1e293b;border-radius:8px;padding:7px 10px;margin-bottom:8px;font-size:11.5px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between">
          <span>${stanceLabel}</span>
          <span>${collectedEvNames}</span>
        </div>
        <div class="card-box" style="border-color:var(--cyan)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <h3 style="margin:0;color:var(--cyan)">(${state.policeRound + 1} / 4단계) ${r.title}</h3>
            <span class="mono" style="font-size:12px;color:${state.policeMistakes >= 2 ? 'var(--danger)' : 'var(--amber)'}">실수: ${state.policeMistakes} / 3회</span>
          </div>
          <p style="background:#020617;border-left:3px solid #ef4444;padding:9px 12px;border-radius:6px;font-size:13.5px;line-height:1.55;word-break:keep-all;margin:8px 0">
            ${r.detective}
          </p>

          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
            ${r.options.map((opt, idx) => `
              <button class="btn-ghost" data-opt="${idx}" style="width:100%;text-align:left;padding:10px 12px;font-size:12.5px;line-height:1.5;white-space:normal;word-break:keep-all;height:auto;border-color:${chosenOptIdx === idx ? '#38bdf8' : '#334155'};background:${chosenOptIdx === idx ? 'rgba(56,189,248,0.16)' : '#0f172a'}">
                ${opt.text}
              </button>
            `).join('')}
          </div>

          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px">
            ${availableItems.map((id) => {
              const it = ITEMS[id];
              return `<button class="btn-ghost" data-ev="${id}" style="text-align:left;padding:8px 10px;font-size:12px;line-height:1.4;white-space:normal;word-break:keep-all;height:auto;border-color:${chosenItemId === id ? '#22c55e' : '#f59e0b'};background:${chosenItemId === id ? 'rgba(34,197,94,0.16)' : '#0f172a'}">
                ${it.icon} ${it.name} <span style="color:#fbbf24">[핵심단서]</span>
              </button>`;
            }).join('')}
          </div>

          <div id="selectedEvPreview" style="margin-top:8px;padding:8px 10px;border-radius:6px;background:#020617;border:1px dashed #334155;font-size:12px;color:#cbd5e1">
            ${chosenItemId ? `📌 <b>선택된 단서 요약:</b> ${ITEMS[chosenItemId].desc}` : '💡 위에서 진술을 뒷받침할 핵심 단서를 선택하면 상세 내용이 표시됩니다.'}
          </div>

          <button class="btn-primary" id="policeAnswerBtn" style="width:100%;margin-top:12px">⚖️ 진술 및 단서 제출</button>
          <div id="policeFeedback" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-opt]').forEach((b) => {
        b.onclick = () => { FX.click(); chosenOptIdx = Number(b.dataset.opt); render(body); };
      });
      body.querySelectorAll('[data-ev]').forEach((b) => {
        b.onclick = () => { FX.click(); chosenItemId = b.dataset.ev; render(body); };
      });

      body.querySelector('#policeAnswerBtn').onclick = () => {
        const fb = body.querySelector('#policeFeedback');
        if (chosenOptIdx === null || !chosenItemId) {
          fb.innerHTML = `<div class="err-msg">❌ 진술 내용과 제출할 물리 단서를 모두 선택하세요.</div>`;
          return;
        }
        const optObj = r.options[chosenOptIdx];

        // 1) 진술 일관성 체크 (옹호 <-> 의심 번복 방지)
        if (state.endingStance && state.endingStance !== optObj.stance) {
          FX.alarm();
          state.policeMistakes++;
          if (state.policeMistakes >= 3) {
            triggerBadEnding(
              '진술 번복으로 인한 신빙성 상실',
              '친구를 옹호했다가 의심하는 등 진술을 계속 번복하여 공범으로 구속되었습니다.'
            );
            return;
          }
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="err-msg">🚨 형사: "방금 전까지는 다른 입장으로 말씀하시더니 왜 갑자기 말을 바꾸십니까?" (실수 ${state.policeMistakes}/3)</div>`;
          return;
        }

        // 2) 단서 매칭 체크
        if (chosenItemId !== optObj.requiredEvidence) {
          FX.alarm();
          state.policeMistakes++;
          if (state.policeMistakes >= 3) {
            triggerBadEnding(
              '물증 제시 실패 (공범 의심 구속)',
              '진술을 뒷받침하는 핵심 물리 단서를 제시하지 못해 혐의를 벗지 못했습니다.'
            );
            return;
          }
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="err-msg">🚨 형사: "방금 하신 주장을 뒷받침하려면 그 물건이 아니라 다른 단서가 필요할 텐데요?" (실수 ${state.policeMistakes}/3)</div>`;
          return;
        }

        FX.success();
        if (!state.endingStance) state.endingStance = optObj.stance;
        state.policeRound++;
        chosenOptIdx = null;
        chosenItemId = null;

        if (state.policeRound >= rounds.length) {
          state.cleared = true;
          localStorage.removeItem(SAVE_KEY);
          closeModal();

          if (state.endingStance === 'defend') {
            say('재윤이가 사실 거대 해킹 조직을 쫓던 화이트 해커 공조원이었다니… 끝까지 믿어주길 잘했어!');
            openModal('🛡️ ENDING A — 화이트 해커의 비밀 & 누명 벗기기 성공', `
              <div class="card-box" style="border-color:var(--ok)">
                <h3 style="color:var(--ok)">🎉 엔딩 A: 비밀 수사 협조자 김재윤의 무죄 입증!</h3>
                <p>${optObj.reply}</p>
                <p style="margin-top:8px">
                  알고 보니 김재윤은 국가 기간망을 노리던 해외 해킹 조직을 역추적하기 위해 사이버수사대와 비공식 공조 중이던 <b>화이트 해커</b>였습니다.<br>
                  당신이 끝까지 친구를 믿고 찾아낸 알리바이와 역침입 백업 필름 덕분에 재윤이는 누명을 벗고 진짜 해킹 조직을 일망타진할 수 있게 되었습니다!
                </p>
                <button class="btn-primary" id="trueEndReloadBtn" style="width:100%;margin-top:12px">↺ 다른 엔딩 보러 가기 (처음부터)</button>
              </div>
            `, (endBody) => {
              endBody.querySelector('#trueEndReloadBtn').onclick = () => location.reload();
            });
          } else {
            say('설마 가장 친한 친구가 대형 해킹 사건의 진범이었을 줄이야… 씁쓸하지만 옳은 선택을 했어.');
            openModal('⚖️ ENDING B — 가면 뒤의 진범 검거 & 참고인 석방', `
              <div class="card-box" style="border-color:var(--amber)">
                <h3 style="color:var(--amber)">🔍 엔딩 B: 해킹 주범 김재윤 검거 완료!</h3>
                <p>${optObj.reply}</p>
                <p style="margin-top:8px">
                  평범한 엔지니어인 줄 알았던 김재윤은 치밀하게 지하 비밀 서버실을 구축해 기간망 코어 데이터를 유출하려던 <b>사건의 진범</b>이었습니다.<br>
                  당신이 오피스텔에서 확보해 제출한 결정적 물증 덕분에 경찰은 즉시 체포 영장을 집행했고, 당신은 수사에 결정적 공헌을 한 참고인으로 무혐의 석방되었습니다.
                </p>
                <button class="btn-primary" id="trueEndReloadBtn" style="width:100%;margin-top:12px">↺ 다른 엔딩 보러 가기 (처음부터)</button>
              </div>
            `, (endBody) => {
              endBody.querySelector('#trueEndReloadBtn').onclick = () => location.reload();
            });
          }

          setTimeout(() => {
            window.parent.postMessage({ type: 'escape-clear', ending: state.endingStance }, '*');
          }, 1500);
        } else {
          say(optObj.reply);
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="ok-msg">✅ ${optObj.reply}</div>`;
        }
      };
    };

    openModal('🚓 서울지방경찰청 사이버수사대 — 심문실', '', render, '같은 노선(옹호 또는 제보)을 일관되게 유지하면서, 해당 진술을 뒷받침하는 핵심 단서 1개를 선택해 제출하세요.');
  }

  /* =========================================================
     1F 비밀 개인금고실 상호작용
     ========================================================= */
  function openVaultLocker() {
    if (hasEverObtained('encrypted_usb') && hasEverObtained('contract_copy')) {
      say('선반 중앙 보안 보관함은 비어 있다. 이미 [💾 암호화 USB] 와 [📑 기밀 계약서 사본] 을 챙겼다.');
      return;
    }
    FX.success();
    addItem('encrypted_usb');
    addItem('contract_copy');
    addNote('clue_node_region', '노드 판별 조건 ② (계약된 리전 대역)', '기밀 계약서 사본: 정식 계약된 리전은 KR-SEOUL 및 JP-TOKYO 뿐이며, PROXY-ANON 은 위조 우회 패킷이다.');
    renderHotspots();
    saveProgress();
    say('3단 철제 선반의 보안 상자에서 [💾 암호화 USB 드라이브] 와 [📑 기밀 계약서 사본] 을 획득했다!');
  }

  function takeFilmReel() {
    if (!hasEverObtained('film_reel')) {
      FX.success();
      addItem('film_reel');
      renderHotspots();
      saveProgress();
    }
    openModal('🎞️ 선반 우측 원형 보안 필름 릴', `
      <div style="background:#09090b;border-top:8px dashed #3f3f46;border-bottom:8px dashed #3f3f46;padding:18px 16px;border-radius:6px;box-shadow:0 10px 28px rgba(0,0,0,0.85)">
        <div style="background:#18181b;border:1px solid #3f3f46;padding:14px;border-radius:4px">
          <div class="mono" style="font-size:11px;color:#a1a1aa;margin-bottom:6px">35MM ANALOG SECURITY BACKUP · FRAME #0529</div>
          <p class="mono" style="font-size:14px;color:#38bdf8;margin-bottom:4px">• 외부 원격 접속 시각: <b>05:29:44 KST</b></p>
          <p class="mono" style="font-size:14px;color:#fbbf24">• 경유 발신 노드: <b>EXT-NODE-04</b></p>
        </div>
      </div>
    `);
    say('선반 우측에서 [🎞️ 원형 보안 필름 릴] 을 회수했다! 05:29:44에 외부 노드가 접속한 필름인데… [📁 의문의 단서] 탭에 보관됐어.');
  }

  function openVaultBioSafe() {
    if (state.vaultBioOpened) {
      say('좌측 디지털 금고는 이미 열려 있다. 안에서 [🗝️ 복호화 동글] 을 챙겼다.');
      return;
    }

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <p>1단계 물리 오버라이드 키: ${state.vaultKeyUsed
            ? '<b style="color:var(--ok)">✅ 인증 완료</b>'
            : (hasItem('override_key')
                ? '<button class="btn-ghost" id="insertOverKeyBtn">🔐 오버라이드 키 꽂기</button>'
                : '<span class="muted">미인증 (오버라이드 키 필요)</span>')}</p>
          <div style="display:flex;gap:8px;margin-top:10px">
            <input class="inp mono" id="vaultPinInp" maxlength="4" placeholder="4자리 PIN" inputmode="numeric" />
            <button class="btn-primary" id="vaultPinBtn">금고 개방</button>
          </div>
          <div id="vaultPinMsg" style="margin-top:8px"></div>
        </div>
      `;

      const kBtn = body.querySelector('#insertOverKeyBtn');
      if (kBtn) {
        kBtn.onclick = () => {
          FX.success();
          state.vaultKeyUsed = true;
          cleanupUsedItems();
          renderInventory();
          saveProgress();
          render(body);
          say('1차 물리 오버라이드 키가 인식되었다! 이제 2차 4자리 보안 PIN을 입력하자.');
        };
      }

      body.querySelector('#vaultPinBtn').onclick = () => {
        const msg = body.querySelector('#vaultPinMsg');
        if (!state.vaultKeyUsed) {
          msg.innerHTML = `<div class="err-msg">🔒 먼저 1단계 물리 오버라이드 키를 꽂아야 합니다.</div>`;
          return;
        }
        if (!state.financeTraced && !state.notes.some((n) => n.key === 'clue_vault_pin')) {
          showMissingClue(msg);
          return;
        }
        if (SCENES_DATA.verify(state.seedId, 'vault', body.querySelector('#vaultPinInp').value)) {
          FX.success();
          state.vaultBioOpened = true;
          addItem('decrypt_dongle');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('이중 보안 디지털 금고가 열리며 [🗝️ 복호화 동글] 을 획득했다! 인벤토리에서 암호화 USB와 조합해 해독된 코어 USB를 만들자!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 2차 보안 PIN이 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🔐 좌측 디지털 금고', '', render, '2F 회로 금고에서 얻은 오버라이드 키를 먼저 꽂은 뒤, 1F PC [네트워크 노드 추적기] 완료 후 추출된 4자리 PIN을 입력하세요.');
  }

  function openVaultHatch() {
    if (state.b1Unlocked) {
      goScene('b1_back', '사다리를 타고 B1 지하 비밀 서버실 제어실로 내려왔다.');
      return;
    }
    if (!state.hatchBoltLoosened) {
      if (hasItem('spanner')) {
        FX.success();
        state.hatchBoltLoosened = true;
        saveProgress();
        say('끼이익— [🔧 철제 스패너] 로 해치 쇠고리에 고착된 육각 볼트를 풀었다! 이제 마스터 키카드를 태그하자.');
        return;
      }
      say('지하 해치 쇠고리가 녹슨 육각 볼트로 단단히 고정되어 있다. 먼저 [🔧 철제 스패너] 로 볼트를 풀어야 해.');
      return;
    }
    if (hasItem('b1_keycard')) {
      FX.success();
      state.b1Unlocked = true;
      cleanupUsedItems();
      updateStage();
      renderNavigation();
      renderHotspots();
      renderInventory();
      saveProgress();
      say('삐빅— 마스터 키카드가 인식되며 B1 지하 비밀 서버실로 내려가는 해치가 열렸다! 다시 클릭해 내려가자.');
      return;
    }
    say('볼트는 풀렸지만 전자 잠금장치에 전용 [💳 B1 비밀 서버실 마스터 키카드] 를 태그해야 한다.');
  }

  /* =========================================================
     2F 다락방 상호작용
     ========================================================= */
  function openAtticAntenna() {
    if (!hasItem('glasses') && !hasEverObtained('freq_memo')) {
      openModal('📐 2F 북쪽 — 대형 수식 화이트보드', `
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#f1f5f9 100%);color:#0f172a;border:6px solid #64748b;border-radius:8px;padding:18px 20px;box-shadow:inset 0 2px 10px rgba(0,0,0,0.12),0 10px 24px rgba(0,0,0,0.75)">
          <div class="mono" style="font-size:10.5px;color:#64748b;border-bottom:1.5px solid #cbd5e1;padding-bottom:5px;margin-bottom:10px">
            WHITEBOARD // SIGNAL DEMODULATION
          </div>
          <p class="mono" style="filter:blur(2.5px);user-select:none;font-size:16px;color:#1e293b;margin:8px 0">
            f(x) = 1/8 ... Δ = 11/√3 ... 1.5x / 104.7 MHz
          </p>
          <div style="background:#fef2f2;border:1px solid #ef4444;border-radius:6px;padding:8px 10px;font-size:12.5px;color:#991b1b;font-weight:700">
            👓 보드 구석의 핵심 주석이 너무 작고 흐릿해 맨눈으로는 읽히지 않는다… 도수 안경이 필요하다.
          </div>
        </div>
      `);
      say('화이트보드 구석의 핵심 수식이 너무 작고 흐릿해… [👓 도수 안경] 이 있으면 읽을 수 있을 텐데.');
      return;
    }

    if (!hasEverObtained('freq_memo')) {
      FX.success();
      addItem('freq_memo');
      addNote('clue_freq_board', '무전 수신기 복조 수치 (1.5x / 104.7 MHz)', '도수 안경으로 해독한 화이트보드 주석: 복조 배속 = 1.5x / 수신 주파수 = 104.7 MHz');
      renderHotspots();
      saveProgress();
    }
    openModal('📐 2F 북쪽 — 대형 수식 화이트보드 (도수 안경 해독)', `
      <div style="background:linear-gradient(180deg,#f8fafc 0%,#f1f5f9 100%);color:#0f172a;border:6px solid #64748b;border-radius:8px;padding:18px 20px;box-shadow:inset 0 2px 10px rgba(0,0,0,0.12),0 10px 24px rgba(0,0,0,0.75)">
        <div class="mono" style="font-size:10.5px;color:#64748b;border-bottom:1.5px solid #cbd5e1;padding-bottom:5px;margin-bottom:10px;display:flex;justify-content:space-between">
          <span>WHITEBOARD // SIGNAL DEMODULATION</span>
          <span>👓 OPTIC FOCUS OK</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div style="background:#eff6ff;border:1.5px solid #2563eb;border-radius:6px;padding:12px;text-align:center">
            <div style="font-size:11.5px;color:#1e40af;font-weight:700;margin-bottom:4px">변조 무전 복조 배속</div>
            <div class="mono" style="font-size:22px;font-weight:800;color:#1d4ed8">1.5x</div>
          </div>
          <div style="background:#fef2f2;border:1.5px solid #dc2626;border-radius:6px;padding:12px;text-align:center">
            <div style="font-size:11.5px;color:#991b1b;font-weight:700;margin-bottom:4px">수신 대역폭 주파수</div>
            <div class="mono" style="font-size:22px;font-weight:800;color:#b91c1c">104.7 MHz</div>
          </div>
        </div>
      </div>
    `);
    say('도수 안경을 쓰고 보드 구석의 미세 수식을 읽어 [📻 수식 화이트보드 주파수 메모] 를 확보했다!');
  }

  function takeCipherTable() {
    if (!hasEverObtained('cipher_table')) {
      FX.success();
      addItem('cipher_table');
      addNote('clue_node_sig', '노드 판별 조건 ③ (유효 서명 접두사)', '중계 노드 무결성 검증표: 유효 서명 접두사는 SIG-0x9A 또는 SIG-0x4F 뿐이며, SIG-0x00 은 만료된 더미 키다.');
      renderHotspots();
      saveProgress();
    }
    openModal('🛏️ 매트리스 베개 밑 — 중계 노드 무결성 검증표', `
      <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,0.75)">
        <div class="mono" style="font-size:11px;color:#38bdf8;border-bottom:1px solid #1e293b;padding-bottom:6px;margin-bottom:10px">
          🔐 CRYPTO-KEY SIGNATURE TABLE // NODE VALIDATION
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div style="background:rgba(34,197,94,0.1);border:1px solid #22c55e;border-radius:6px;padding:10px">
            <div style="font-size:11px;color:#4ade80;font-weight:700;margin-bottom:4px">✅ 유효 서명 접두사 (ALLOW)</div>
            <div class="mono" style="font-size:13.5px;color:#f8fafc;font-weight:700">SIG-0x9A / SIG-0x4F</div>
          </div>
          <div style="background:rgba(239,68,68,0.1);border:1px solid #ef4444;border-radius:6px;padding:10px">
            <div style="font-size:11px;color:#f87171;font-weight:700;margin-bottom:4px">⛔ 만료 더미 키 (BLOCK)</div>
            <div class="mono" style="font-size:13.5px;color:#fca5a5;font-weight:700">SIG-0x00</div>
          </div>
        </div>
      </div>
    `);
    say('매트리스 베개 밑을 들춰 [📊 중계 노드 무결성 검증표] 를 찾아냈다! 워크스테이션 PC 노드 추적기에서 정상 노드를 가려낼 핵심 단서야.');
  }

  function openCassette() {
    if (state.pursuitActive && state.deepCoreReassembled) {
      if (!state.emergencyOtpIssued) {
        FX.success();
        state.emergencyOtpIssued = true;
        addNote('clue_emergency_otp', '1F PC 세션 복구 비상 OTP (6자리)', `2F 비상 백업 라우터 발급 OTP: [ ${getCurSeed().otpText} ] (1F 워크스테이션 PC 탈출 코드기에 입력)`);
        renderHotspots();
        saveProgress();
      }
      openModal('🚨 우측 라디오 수신기 — 비상 백업 라우터', `
        <div style="background:#090d16;border:2px solid #22c55e;border-radius:10px;padding:18px;text-align:center">
          <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">EMERGENCY BACKUP ROUTER // OTP ISSUED</div>
          <h3 style="color:var(--ok);margin-bottom:6px">📡 비상 백업 복구 OTP 발급 완료</h3>
          <p class="mono" style="font-size:26px;color:var(--amber);letter-spacing:4px;margin:8px 0"><b>${getCurSeed().otpText}</b></p>
          <p class="muted" style="font-size:12.5px;margin:0">이 6자리 코드를 1F 워크스테이션 PC [탈출 코드기]에 입력해 원격 동결을 해제하세요.</p>
        </div>
      `);
      say(`비상 백업 라우터에서 6자리 복구 OTP [${getCurSeed().otpText}] 을 발급받았다! 어서 1F 북쪽 워크스테이션 PC로 돌아가자!`);
      return;
    }

    if (state.tapeRestored) {
  say(`복조된 무전 녹음 음성: "…다락방 로터리 다이얼 공구함 번호는 ${getCurSeed().dialText} 로 변경 완료했다…"`);
  return;
    }
    const canSolve = hasEverObtained('freq_memo');

    const render = (body) => {
      const initVal = Math.min(108, Math.max(88, parseFloat(state.tapeFreq) || 98.5));
      const initPct = ((initVal - 88) / 20) * 100;

      body.innerHTML = `
        <div style="background:linear-gradient(180deg,#1e293b 0%,#0f172a 100%);border:3px solid #475569;border-radius:10px;padding:16px;box-shadow:inset 0 2px 8px rgba(255,255,255,0.08),0 10px 24px rgba(0,0,0,0.8)">
          <div style="position:relative;background:#02120a;border:2px solid #334155;border-radius:6px;padding:12px 14px;margin-bottom:14px;box-shadow:inset 0 0 18px rgba(16,185,129,0.2)">
            <div class="mono" style="display:flex;justify-content:space-between;font-size:10px;color:#34d399;margin-bottom:6px">
              <span>FM BAND</span>
              <span>88 ··· 92 ··· 96 ··· 100 ··· 104 ··· 108 MHz</span>
              <span>STEREO</span>
            </div>
            <div style="position:relative;height:14px;background:repeating-linear-gradient(90deg,rgba(52,211,153,0.45) 0 1px,transparent 1px 8px);border-top:1px solid #065f46;border-bottom:1px solid #065f46">
              <div id="radioNeedle" style="position:absolute;top:-3px;bottom:-3px;left:${initPct}%;width:3px;background:#ef4444;box-shadow:0 0 8px #ef4444;transition:left 0.2s ease"></div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:130px 1fr;gap:10px;align-items:end">
            <div>
              <label class="muted" style="display:block;font-size:11.5px;margin-bottom:4px">복조 배속</label>
              <select class="inp mono" id="tapeSpdSel">
                ${['0.5x', '1.0x', '1.5x', '2.0x'].map((s) => `<option value="${s}" ${state.tapeSpeed === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="muted" style="display:block;font-size:11.5px;margin-bottom:4px">대역폭 주파수 (MHz)</label>
              <input class="inp mono" id="tapeFreqInp" value="${state.tapeFreq}" placeholder="예: 100.0" style="font-size:16px;font-weight:700;color:#34d399" />
            </div>
          </div>
          <button class="btn-primary" id="playTapeBtn" style="width:100%;margin-top:12px">▶ 무전 신호 복조</button>
          <div id="tapeMsg" style="margin-top:8px"></div>
        </div>
      `;

      const freqInp = body.querySelector('#tapeFreqInp');
      const needle = body.querySelector('#radioNeedle');
      freqInp.oninput = () => {
        const v = Math.min(108, Math.max(88, parseFloat(freqInp.value) || 98.5));
        needle.style.left = `${((v - 88) / 20) * 100}%`;
      };

      body.querySelector('#playTapeBtn').onclick = () => {
        state.tapeSpeed = body.querySelector('#tapeSpdSel').value;
        state.tapeFreq = freqInp.value.trim();
        const msg = body.querySelector('#tapeMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (SCENES_DATA.verify(state.seedId, 'tape', `${state.tapeSpeed}|${state.tapeFreq}`)) {
  FX.success();
  state.tapeRestored = true;
  addItem('cassette_tape');
  addNote('clue_tape_dial', '감청 무전 녹음 (공구함 다이얼 번호)', `복조된 무전 녹음: "2F 동쪽 로터리 다이얼 공구함 번호: [ ${getCurSeed().dialText} ]"`);
  cleanupUsedItems();
  renderHotspots();
  renderInventory();
  saveProgress();
  closeModal();
  say(`라디오 신호가 선명하게 복원되며 [📼 감청 무전 테이프] 를 확보했다! 다이얼 번호가 ${getCurSeed().dialText} 라고 말하고 있어!`);
} else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 치지직— 주파수가 어긋나 음성이 뭉개집니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('📻 우측 라디오 수신기 2대', '', render, '2F 북쪽 대형 수식 화이트보드에서 도수 안경으로 판독한 복조 배속과 대역폭 주파수(MHz)를 입력하세요.');
  }

  function openArchives() {
    if (!hasEverObtained('damaged_badge')) {
      FX.success();
      addItem('damaged_badge');
      addNote('clue_badge_screw', '2F 배전함 나사 해제 순서', `훼손된 출입증 마모 순서: [ ${getCurSeed().ventOrderText} ]`);
      renderHotspots();
      saveProgress();
    }
    openModal('📦 종이 아카이브 박스 4개', `
      <div style="background:linear-gradient(180deg,#d6c3a5 0%,#bfa682 100%);color:#1c1917;padding:16px;border-radius:6px;border:2px solid #8c7355;box-shadow:0 10px 24px rgba(0,0,0,0.75)">
        <div style="background:#fafaf9;border:1.5px solid #44403c;border-radius:4px;padding:14px 16px">
          <div class="mono" style="font-size:11px;font-weight:800;color:#57534e;border-bottom:2px solid #1c1917;padding-bottom:4px;margin-bottom:10px;display:flex;justify-content:space-between">
            <span>ARCHIVE BOX #04 · PROJECT NEBULA</span>
            <span>TIMELINE LOG</span>
          </div>
          <div class="mono" style="font-size:13px;line-height:1.85">
            <div><b style="color:#0369a1">05:10</b> — 암호화 USB 개인금고실 보관 완료</div>
            <div><b style="color:#15803d">05:15</b> — 김재윤 오피스텔 외부 외출</div>
            <div><b style="color:#b91c1c">05:29</b> — B1 코어 외부 노드 원격 접속 감지</div>
          </div>
        </div>
      </div>
    `);
    say('아카이브 박스 틈새에서 모서리 4곳 마모 순서가 표시된 [🪪 훼손된 출입증] 을 획득했다!');
  }

  function openCorkboard() {
    state.corkboardInspected = true;
    addNote('clue_b1_blueprint', 'B1 서버실 제어 규격 (10L / OR / UP)', 'B1 설계도 메모: 냉각수 유압 목표 = 10L / 3상 논리 = HIGH(+5V) 출력 게이트 연결 / 수동 레버 = UP');
    renderHotspots();
    saveProgress();
    openModal('📌 벽면 B1 설계도 메모', `
      <div style="background:radial-gradient(circle at top left,#172554 0%,#0f172a 100%);background-image:linear-gradient(rgba(56,189,248,0.12) 1px,transparent 1px),linear-gradient(90deg,rgba(56,189,248,0.12) 1px,transparent 1px);background-size:18px 18px;border:2px solid #0284c7;border-radius:8px;padding:18px;box-shadow:inset 0 0 24px rgba(2,132,199,0.25)">
        <div class="mono" style="display:flex;justify-content:space-between;font-size:10.5px;color:#38bdf8;border-bottom:1px solid rgba(56,189,248,0.35);padding-bottom:6px;margin-bottom:12px">
          <span>SUB-LEVEL B1 // PHYSICAL INTERLOCK SCHEMATIC</span>
          <span>DWG-B1-09</span>
        </div>
        <h3 style="color:#e0f2fe;margin-bottom:10px;font-size:15px">📐 B1 지하 비밀 서버실 물리 방화벽 해제 설계도</h3>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;color:#bae6fd;line-height:1.55">
          <div style="background:rgba(2,6,23,0.55);padding:8px 10px;border-left:3px solid #38bdf8;border-radius:4px">
            <b>1) 좌측 냉각수 유압 탱크(12L / 7L / 5L / 3L):</b> 계량 밸브에 정확히 <b style="color:#fbbf24">10L</b> 를 맞출 것
          </div>
          <div style="background:rgba(2,6,23,0.55);padding:8px 10px;border-left:3px solid #38bdf8;border-radius:4px">
            <b>2) 우측 3상 논리 회로 패널:</b> <b style="color:#4ade80">HIGH(+5V)</b> 출력을 내는 게이트와 MAIN CORE 사이에 점퍼 케이블 연결
          </div>
          <div style="background:rgba(2,6,23,0.55);padding:8px 10px;border-left:3px solid #38bdf8;border-radius:4px">
            <b>3) 최우측 수동 오버라이드 레버:</b> <b style="color:#f87171">UP</b> 위치로 당기기
          </div>
        </div>
      </div>
    `);
  }

  function takeSpanner() {
    if (hasEverObtained('spanner')) {
      say('낮은 테이블 위 공구들은 이미 확인했다. [🔧 철제 스패너] 를 챙겼다.');
      return;
    }
    FX.success();
    addItem('spanner');
    renderHotspots();
    saveProgress();
    say('우측 낮은 테이블 위에서 묵직한 [🔧 철제 스패너] 를 챙겼다!');
  }

  function openCabinet() {
    if (state.cabinetOpened) {
    openEvidenceDetailModal('zero_discard_order');
    say('잠긴 철제 공구함은 이미 열려 있다. 안에서 [📄 비인가 코어 접근 지시서] 를 회수했다.');
    return;
  }
    const canSolve = state.tapeRestored;

    const dialSvg = (val) => {
      const rotDeg = -(val / 40) * 360;
      const ticks = Array.from({ length: 40 }, (_, i) => {
        const deg = (i / 40) * 360;
        const isMajor = i % 5 === 0;
        return `
          <g transform="rotate(${deg} 60 60)">
            <line x1="60" y1="6" x2="60" y2="${isMajor ? 14 : 10}" stroke="${isMajor ? '#f8fafc' : '#64748b'}" stroke-width="${isMajor ? 1.8 : 1}" />
            ${isMajor ? `<text x="60" y="24" text-anchor="middle" fill="#cbd5e1" font-size="8.5" font-family="IBM Plex Mono, monospace" font-weight="bold">${String(i).padStart(2, '0')}</text>` : ''}
          </g>
        `;
      }).join('');

      return `
        <div style="position:relative;width:128px;height:128px;margin:0 auto">
          <div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);color:#ef4444;font-size:13px;z-index:5;text-shadow:0 0 6px rgba(239,68,68,0.8)">▼</div>
          <svg viewBox="0 0 120 120" width="128" height="128" style="display:block;filter:drop-shadow(0 6px 12px rgba(0,0,0,0.8))">
            <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#475569" stroke-width="3" />
            <g transform="rotate(${rotDeg} 60 60)" style="transition:transform 0.18s cubic-bezier(0.22,1,0.36,1)">
              ${ticks}
            </g>
            <circle cx="60" cy="60" r="26" fill="url(#knobMetal)" stroke="#94a3b8" stroke-width="2" />
            <circle cx="60" cy="60" r="19" fill="#020617" stroke="#334155" stroke-width="1.5" />
            <text x="60" y="65" text-anchor="middle" fill="#fbbf24" font-size="15" font-family="IBM Plex Mono, monospace" font-weight="800">${String(val).padStart(2, '0')}</text>
            <defs>
              <radialGradient id="knobMetal" cx="35%" cy="35%">
                <stop offset="0%" stop-color="#cbd5e1"/>
                <stop offset="60%" stop-color="#475569"/>
                <stop offset="100%" stop-color="#1e293b"/>
              </radialGradient>
            </defs>
          </svg>
        </div>
      `;
    };

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box" style="background:linear-gradient(180deg,#18202c 0%,#0b1018 100%);border:2px solid #334155;padding:16px">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:4px 0 14px">
            ${state.dialValues.map((val, idx) => `
              <div data-dial-wheel="${idx}" title="마우스 휠 스크롤 또는 하단 버튼으로 회전" style="background:rgba(2,6,23,0.65);border:1px solid #334155;border-radius:10px;padding:10px 6px;text-align:center;cursor:ns-resize">
                <div class="mono" style="font-size:11px;color:#94a3b8;margin-bottom:6px">DIAL #${idx + 1}</div>
                ${dialSvg(val)}
                <div style="display:flex;gap:3px;justify-content:center;margin-top:8px">
                  <button class="btn-ghost" data-dial="${idx}" data-delta="-5" style="padding:4px 6px;font-size:11px" title="반시계 5칸">↺5</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="-1" style="padding:4px 7px;font-size:11px" title="반시계 1칸">↺1</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="1" style="padding:4px 7px;font-size:11px" title="시계 1칸">↻1</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="5" style="padding:4px 6px;font-size:11px" title="시계 5칸">↻5</button>
                </div>
              </div>
            `).join('')}
          </div>
          <button class="btn-primary" id="cabCodeBtn" style="width:100%">🔓 로터리 걸쇠 해제</button>
          <div id="cabCodeMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-dial]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.dial);
          const delta = Number(btn.dataset.delta);
          state.dialValues[idx] = (state.dialValues[idx] + delta + 40) % 40;
          render(body);
        };
      });

      body.querySelectorAll('[data-dial-wheel]').forEach((box) => {
        box.addEventListener('wheel', (e) => {
          e.preventDefault();
          FX.click();
          const idx = Number(box.dataset.dialWheel);
          const delta = e.deltaY < 0 ? 1 : -1;
          state.dialValues[idx] = (state.dialValues[idx] + delta + 40) % 40;
          render(body);
        }, { passive: false });
      });

      body.querySelector('#cabCodeBtn').onclick = () => {
        const msg = body.querySelector('#cabCodeMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        const ok = SCENES_DATA.verify(state.seedId, 'dial', state.dialValues.join('-'));
        if (ok) {
          FX.success();
          state.cabinetOpened = true;
          addItem('zero_discard_order');
          renderHotspots();
          saveProgress();
          closeModal();
          say('철커덕— 로터리 다이얼이 풀리며 [📄 비인가 코어 접근 지시서] 를 획득했다! 코어 서버 권한 탈취 절차가 적혀 있어… [📁 의문의 단서] 탭에 보관됐어.');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 다이얼 눈금이 맞지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🧰 바닥 잠긴 철제 공구함 — 로터리 다이얼', '', render, '↺/↻ 회전 버튼으로 원형 금속 다이얼 3개를 돌려 상단 빨간 기준선(▼)에 감청 무전에서 복조된 3단 번호를 맞추세요.');
  }

  function takeJumperCable() {
    if (hasEverObtained('jumper_cable')) {
      say('선반 위 케이블 거치대는 비어 있다. 이미 [🔌 점퍼 케이블] 을 챙겼다.');
      return;
    }
    FX.success();
    addItem('jumper_cable');
    renderHotspots();
    saveProgress();
    say('좌측 선반에서 고전압 [🔌 점퍼 케이블] 을 챙겼다!');
  }

  function openChalkboard() {
    openModal('🧮 우측 벽면 화이트보드', state.uvChalkScanned ? `
      <div style="background:#090617;border:5px solid #475569;border-radius:8px;padding:20px;box-shadow:inset 0 0 36px rgba(168,85,247,0.45),0 10px 24px rgba(0,0,0,0.8)">
        <div class="mono" style="font-size:11px;color:#c084fc;margin-bottom:8px;letter-spacing:1px">
          🔦 UV-365NM FLUORESCENCE REVEALED
        </div>
        <h3 style="color:#e9d5ff;margin-bottom:8px;font-size:15px">7×5 회로 파이프 잠금장치 안내</h3>
        <p style="color:#d8b4fe;font-size:13.5px;line-height:1.65;margin:0;text-shadow:0 0 10px rgba(192,132,252,0.65)">
          좌상단 <b style="color:#38bdf8">[⚡ IN]</b> 부터 우하단 <b style="color:#4ade80">[OUT]</b> 까지 전선 타일을 회전시켜 끊김 없이 연결하세요.
        </p>
      </div>
    ` : `
      <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;border:5px solid #64748b;border-radius:8px;padding:18px;box-shadow:0 10px 24px rgba(0,0,0,0.75)">
        <h3 style="color:#1e293b;margin-bottom:6px;font-size:15px">7×5 회로 파이프 잠금장치 안내</h3>
        <p style="color:#475569;font-size:13.5px;margin:0">
          연결 배선도가 특수 형광 잉크로 그려져 있다. <b>UV 손전등</b>을 켠 상태로 비춰보면 보일 것 같다.
        </p>
      </div>
    `);
  }

  /* 7열 × 5행 (35칸) 대형 회로 파이프 연결 금고 */
  function openAtticDialSafe() {
    if (state.atticDialOpened) {
      say('선반 7×5 회로 잠금 금고는 이미 열려 있다. [🔐 금고 오버라이드 키] 를 챙겼다.');
      return;
    }
    const canSolve = state.uvChalkScanned;
    const ROWS = 5;
    const COLS = 7;

    const rawMap = [
      [[0,1,1,0], [0,0,1,1], [0,1,0,1], [0,1,1,0], [0,0,1,1], [0,1,0,1], [0,0,1,1]],
      [[1,1,0,0], [0,1,0,1], [0,0,1,1], [1,0,1,0], [1,1,0,0], [0,0,1,1], [1,0,1,0]],
      [[0,1,1,0], [0,0,1,1], [1,1,0,0], [0,1,0,1], [0,0,1,1], [1,0,1,0], [1,0,1,0]],
      [[1,0,1,0], [1,1,0,0], [0,1,0,1], [0,0,1,1], [1,0,1,0], [1,1,0,0], [1,0,0,1]],
      [[1,1,0,0], [0,1,0,1], [0,1,0,1], [1,0,0,1], [1,1,0,0], [0,1,0,1], [0,1,0,1]],
    ];

    const tiles = rawMap.flat().map((base, idx) => ({
      base,
      rot: (idx * 3 + 1) % 4,
    }));

    const getDirs = (t) => {
      const d = [...t.base];
      for (let i = 0; i < t.rot; i++) d.unshift(d.pop());
      return d;
    };

    const glyphFor = (d) => {
      const s = d.join('');
      if (s === '1010') return '┃';
      if (s === '0101') return '━';
      if (s === '0110') return '┏';
      if (s === '0011') return '┓';
      if (s === '1100') return '┗';
      if (s === '1001') return '┛';
      return '╋';
    };

    const traceCircuit = () => {
      const lit = new Set();
      const q = [[0, 0]];
      const opp = [2, 3, 0, 1];
      const dr = [-1, 0, 1, 0];
      const dc = [0, 1, 0, -1];
      while (q.length) {
        const [r, c] = q.shift();
        const key = `${r},${c}`;
        if (lit.has(key)) continue;
        lit.add(key);
        const dirs = getDirs(tiles[r * COLS + c]);
        for (let dir = 0; dir < 4; dir++) {
          if (!dirs[dir]) continue;
          const nr = r + dr[dir];
          const nc = c + dc[dir];
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          const nDirs = getDirs(tiles[nr * COLS + nc]);
          if (nDirs[opp[dir]]) q.push([nr, nc]);
        }
      }
      const endDirs = getDirs(tiles[ROWS * COLS - 1]);
      const connected = lit.has(`${ROWS - 1},${COLS - 1}`) && endDirs[1] === 1;
      return { lit, connected };
    };

    const render = (body) => {
      const { lit, connected } = traceCircuit();
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:440px;margin:6px auto 12px;background:#020617;padding:8px;border-radius:8px;border:1px solid #1e293b">
            ${tiles.map((t, idx) => {
              const r = Math.floor(idx / COLS);
              const c = idx % COLS;
              const isLit = lit.has(`${r},${c}`);
              const dirs = getDirs(t);
              return `<button data-pidx="${idx}" style="height:46px;border-radius:5px;border:1px solid ${isLit ? '#22c55e' : '#334155'};background:${isLit ? 'rgba(34,197,94,0.18)' : '#0f172a'};color:${isLit ? '#4ade80' : '#94a3b8'};font-size:22px;font-weight:bold;cursor:pointer;position:relative">
                ${idx === 0 ? '<span style="position:absolute;top:1px;left:2px;font-size:8px;color:#38bdf8">⚡IN</span>' : ''}
                ${idx === ROWS * COLS - 1 ? '<span style="position:absolute;bottom:1px;right:2px;font-size:8px;color:#fbbf24">OUT</span>' : ''}
                ${glyphFor(dirs)}
              </button>`;
            }).join('')}
          </div>
          <div class="mono" style="text-align:center;margin-bottom:10px;color:${connected ? 'var(--ok)' : 'var(--amber)'}">
            회로 통전 상태: ${connected ? '⚡ 전류 연결 완료!' : '단선됨'}
          </div>
          <button class="btn-primary" id="checkPatBtn" style="width:100%">🔓 회로 인증 및 금고 개방</button>
          <div id="dialMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-pidx]').forEach((el) => {
        el.onclick = () => {
          FX.click();
          const i = Number(el.dataset.pidx);
          tiles[i].rot = (tiles[i].rot + 1) % 4;
          render(body);
        };
      });

      body.querySelector('#checkPatBtn').onclick = () => {
        const msg = body.querySelector('#dialMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (connected) {
          FX.success();
          state.atticDialOpened = true;
          addItem('override_key');
          renderHotspots();
          saveProgress();
          closeModal();
          say('35칸 회로의 전류가 끝까지 통전되며 금고가 열렸다! [🔐 금고 오버라이드 키] 를 획득했어.');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 좌상단 전원(⚡IN)부터 우하단 출구(OUT)까지 전선이 끊기지 않게 이어야 합니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🎡 선반 7×5 회로 파이프 금고', '', render, '타일을 클릭해 90°씩 회전시켜 좌상단 [⚡IN] 부터 우하단 [OUT] 까지 전선이 끊기지 않게 연결하세요.');
  }

  function openAtticVent() {
    if (state.ventOpened) {
      say('작업대 배전함은 이미 열려 있다. 안쪽에서 [💳 B1 비밀 서버실 마스터 키카드] 를 챙겼다.');
      return;
    }

    const corners = [
      { id: 'TL', label: '좌상 (TL)', rot: '18deg' },
      { id: 'TR', label: '우상 (TR)', rot: '-32deg' },
      { id: 'BL', label: '좌하 (BL)', rot: '48deg' },
      { id: 'BR', label: '우하 (BR)', rot: '-14deg' },
    ];

    const render = (body) => {
      const hasDriver = hasItem('screwdriver');
      const hasOrderClue = state.posterInspected && hasEverObtained('damaged_badge');

      body.innerHTML = `
        <div class="card-box" style="background:#090d16;border-color:#334155;padding:16px">
          <div style="text-align:center;font-size:12.5px;color:#94a3b8;margin-bottom:12px">
            정밀 일자 드라이버로 배전함 네 모서리의 특수 나사 4개를 올바른 마모 순서대로 푸세요.
          </div>

          <div style="
            position:relative;
            background:linear-gradient(135deg, #273142 0%, #161d29 50%, #0f1520 100%);
            border:3px solid #475569;
            border-radius:10px;
            padding:22px;
            box-shadow:inset 0 2px 10px rgba(255,255,255,0.08), inset 0 -6px 18px rgba(0,0,0,0.85);
          ">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px 60px;align-items:center">
              ${corners.map((c) => {
                const done = state.ventScrewsUnscrewed.includes(c.id);
                return `
                  <button data-screw="${c.id}" ${done ? 'disabled' : ''} style="
                    display:flex;
                    flex-direction:column;
                    align-items:center;
                    gap:8px;
                    background:rgba(2,6,23,0.45);
                    border:1px solid ${done ? '#22c55e' : '#334155'};
                    border-radius:8px;
                    padding:14px 10px;
                    cursor:${done ? 'default' : 'pointer'};
                    transition:all 0.2s ease;
                  ">
                    <div style="
                      width:44px;
                      height:44px;
                      border-radius:50%;
                      background:${done
                        ? 'radial-gradient(circle, #020617 55%, #1e293b 100%)'
                        : 'radial-gradient(circle at 35% 35%, #cbd5e1 0%, #64748b 55%, #334155 100%)'};
                      border:2px solid ${done ? '#1e293b' : '#94a3b8'};
                      box-shadow:${done ? 'inset 0 4px 8px rgba(0,0,0,0.95)' : '0 4px 8px rgba(0,0,0,0.7), inset 0 1px 2px rgba(255,255,255,0.6)'};
                      display:flex;
                      align-items:center;
                      justify-content:center;
                      transform:${done ? 'rotate(180deg) scale(0.92)' : `rotate(${c.rot})`};
                      transition:transform 0.35s ease;
                    ">
                      ${done
                        ? '<span style="font-size:11px;color:#22c55e;font-weight:bold">OPEN</span>'
                        : '<div style="width:28px;height:5px;background:#0f172a;border-radius:2px;box-shadow:inset 0 1px 2px rgba(0,0,0,0.9)"></div>'}
                    </div>
                    <span class="mono" style="font-size:12px;font-weight:700;color:${done ? '#4ade80' : '#e2e8f0'}">
                      ${c.label}
                    </span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="mono" style="margin-top:16px;padding:6px;background:rgba(245,158,11,0.12);border:1px dashed rgba(245,158,11,0.45);border-radius:6px;text-align:center;font-size:11px;color:#fbbf24">
              ⚠️ MAGNETIC INTERLOCK PANEL · 해제 진행: ${state.ventScrewsUnscrewed.length} / 4
            </div>
          </div>

          <div id="ventMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-screw]').forEach((btn) => {
        btn.onclick = () => {
          const msg = body.querySelector('#ventMsg');
          if (!hasDriver) {
            msg.innerHTML = `<div class="err-msg">🔒 나사를 풀려면 [🪛 일자 드라이버] 가 필요합니다.</div>`;
            return;
          }
          if (!hasOrderClue) {
            showMissingClue(msg);
            return;
          }
          const picked = btn.dataset.screw;
          const expected = getCurSeed().ventOrder[state.ventScrewsUnscrewed.length];
          if (picked === expected) {
            FX.success();
            state.ventScrewsUnscrewed.push(picked);
            if (state.ventScrewsUnscrewed.length === 4) {
              state.ventOpened = true;
              addItem('b1_keycard');
              cleanupUsedItems();
              renderHotspots();
              renderInventory();
              saveProgress();
              closeModal();
              say('4개 모서리 나사를 순서대로 풀어 덮개를 열었다! 내부에서 [💳 B1 비밀 서버실 마스터 키카드] 를 회수했어.');
              return;
            }
            saveProgress();
            render(body);
          } else {
            FX.error();
            state.ventScrewsUnscrewed = [];
            render(body);
            body.querySelector('#ventMsg').innerHTML = `<div class="err-msg">❌ 나사 해제 순서가 틀려 잠금이 초기화되었습니다! (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
          }
        };
      });
    };
    openModal('🌬️ 좌측 작업대 보안 배전함 (4점 나사 패널)', '', render, '1F 서재 영화 포스터 메모와 2F 아카이브 박스에서 얻은 [훼손된 출입증]의 모서리 마모 순서대로 일자 나사 4개를 클릭하세요.');
  }

  /* =========================================================
     B1 지하 비밀 서버실 상호작용
     ========================================================= */
  function openB1Valve() {
    if (state.coolantSet) {
      say('냉각수 유압 계량 밸브는 이미 10L 로 정확히 고정되어 있다.');
      return;
    }
    const canSolve = state.corkboardInspected;
    const caps = [12, 7, 5, 3];
    const names = ['12L 주 탱크', '7L 보조 A', '5L 보조 B', '3L 계량 C'];
    let fromIdx = null;

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 12px">
            ${state.jugs.map((vol, i) => {
              const pct = Math.round((vol / caps[i]) * 100);
              const sel = fromIdx === i;
              return `<button class="btn-ghost" data-jug="${i}" style="padding:10px 6px;border-color:${sel ? '#38bdf8' : (vol === 10 ? '#22c55e' : '#334155')};background:${sel ? 'rgba(56,189,248,0.16)' : '#0f172a'}">
                <div style="font-size:11.5px;font-weight:700">${names[i]}</div>
                <div class="mono" style="font-size:17px;color:${vol === 10 ? 'var(--ok)' : 'var(--cyan)'};margin:4px 0">${vol} / ${caps[i]}L</div>
                <div style="height:6px;background:#1e293b;border-radius:3px;overflow:hidden">
                  <div style="width:${pct}%;height:100%;background:${vol === 10 ? '#22c55e' : '#38bdf8'}"></div>
                </div>
              </button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn-ghost" id="jugResetBtn">↺ 초기화</button>
            <button class="btn-primary" id="valveApplyBtn" style="flex:1">유압 밸브 잠금</button>
          </div>
          <div id="valveMsg" style="margin-top:8px"></div>
        </div>
      `;
      body.querySelectorAll('[data-jug]').forEach((b) => {
        b.onclick = () => {
          FX.click();
          const idx = Number(b.dataset.jug);
          if (fromIdx === null) {
            if (state.jugs[idx] > 0) fromIdx = idx;
          } else if (fromIdx === idx) {
            fromIdx = null;
          } else {
            const move = Math.min(state.jugs[fromIdx], caps[idx] - state.jugs[idx]);
            state.jugs[fromIdx] -= move;
            state.jugs[idx] += move;
            fromIdx = null;
          }
          render(body);
        };
      });
      body.querySelector('#jugResetBtn').onclick = () => { FX.click(); state.jugs = [12, 0, 0, 0]; fromIdx = null; render(body); };
      body.querySelector('#valveApplyBtn').onclick = () => {
        const msg = body.querySelector('#valveMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (state.jugs.includes(10)) {
          FX.success();
          state.coolantSet = true;
          renderHotspots();
          saveProgress();
          closeModal();
          say('냉각수 유압 계량 밸브에 정확히 10L 를 맞추어 1차 물리 인터록을 해제했다!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 어느 한 탱크에 2F 설계도의 목표 유량을 정확히 계량해야 합니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🌡️ B1 후면 제어실 — 냉각수 유압 밸브 (4탱크 계량)', '', render, '보낼 탱크와 받을 탱크를 순서대로 클릭해 물을 옮기면서, 2F 다락방 B1 설계도 메모에 적힌 목표 유량(L)을 어느 한 탱크에 정확히 맞추세요.');
  }

  function openB1Wiring() {
    if (state.wiringFixed) {
    openEvidenceDetailModal('patch_sheet');
    say('OR Gate(+5V) 배선이 이미 정상 연결되어 있다. [📋 물리적 패치 로그 시트] 도 회수했다.');
    return;
  }
  const canSolve = state.corkboardInspected;
    const render = (body) => {
      const hasCable = hasItem('jumper_cable');
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;font-size:12px">
            <div style="background:#020617;padding:8px;border-radius:6px;border:1px solid #334155">
              <b>[A] AND Gate</b><br><span class="mono">IN: 1, 0 ➔ OUT: 0V</span>
            </div>
            <div style="background:#020617;padding:8px;border-radius:6px;border:1px solid #334155">
              <b>[B] OR Gate</b><br><span class="mono">IN: 1, 0 ➔ OUT: +5V</span>
            </div>
            <div style="background:#020617;padding:8px;border-radius:6px;border:1px solid #334155">
              <b>[C] XOR Gate</b><br><span class="mono">IN: 1, 1 ➔ OUT: 0V</span>
            </div>
          </div>
          <div style="display:flex;gap:8px">
            <select class="inp" id="gateSel" style="flex:1">
              <option value="AND">[A] AND Gate (0V) ↔ MAIN CORE</option>
              <option value="OR">[B] OR Gate (+5V) ↔ MAIN CORE</option>
              <option value="XOR">[C] XOR Gate (0V) ↔ MAIN CORE</option>
            </select>
            <button class="btn-primary" id="wireBtn">🔌 케이블 연결</button>
          </div>
          <div id="wireMsg" style="margin-top:8px"></div>
        </div>
      `;
      body.querySelector('#wireBtn').onclick = () => {
        const msg = body.querySelector('#wireMsg');
        if (!hasCable) {
          msg.innerHTML = `<div class="err-msg">🔒 전력을 연결하려면 [🔌 점퍼 케이블] 이 필요합니다.</div>`;
          return;
        }
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (body.querySelector('#gateSel').value === 'OR') {
          FX.success();
          state.wiringFixed = true;
          addItem('patch_sheet');
          addNote('clue_patch_breaker', '1F 투명 차단기함 스위치 배열', '물리적 패치 로그 시트: 1F 남쪽 투명 차단기함 4채널 배열 = [ SW1: ON / SW2: OFF / SW3: ON / SW4: ON ]');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('OR Gate(+5V) 를 점퍼 케이블로 연결해 3상 전력을 복구했다! 패널 안쪽에서 [📋 물리적 패치 로그 시트] 도 회수했어!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 0V 출력 단자를 연결해 기동에 실패했습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('⚡ B1 후면 제어실 — 우측 3상 논리 회로 패널', '', render, '2F 다락방 B1 설계도 메모에 적힌 대로 HIGH(+5V) 출력을 내는 논리 게이트와 MAIN CORE 사이에 점퍼 케이블을 연결하세요.');
  }

  function openB1Lever() {
    if (!state.coolantSet || !state.wiringFixed) {
      say('안전 인터록이 걸려 수동 레버가 움직이지 않는다. 먼저 좌측 냉각수 유압 밸브(10L)와 우측 3상 배선 패널을 모두 완료하자.');
      return;
    }
    if (state.leverUp) {
      say('최우측 수동 오버라이드 레버가 UP 위치에 고정되어 B1 메인 서버 콘솔 전력이 활성화되어 있다.');
      return;
    }
    FX.success();
    state.leverUp = true;
    renderHotspots();
    saveProgress();
    say('철컥— 최우측 수동 오버라이드 레버를 UP 위치로 올렸다! 정면 메인 서버 콘솔의 홀로그램이 활성화되었다.');
  }

  function openB1Cables() {
    say('바닥의 굵은 광케이블 다발은 정면 홀로그램 메인 서버 콘솔과 심층 코어 격리실로 직결되어 있다.');
  }

  function openB1Terminal() {
    if (!state.leverUp) {
      say('메인 서버 콘솔의 홀로그램이 꺼져 있다. 먼저 후면 물리 제어실의 냉각수 밸브, 3상 배선, 수동 레버를 모두 가동하자.');
      return;
    }
    if (state.deepCoreUnlocked) {
      goScene('b1_core', 'GATE-4-Tech 심층 코어 격리실에 진입했다!');
      return;
    }
    if (hasItem('core_usb')) {
      FX.success();
      state.coreUsbInserted = true;
      state.deepCoreUnlocked = true;
      cleanupUsedItems();
      renderHotspots();
      renderInventory();
      saveProgress();
      say('위잉— [💿 해독된 코어 USB] 가 인식되며 정면 심층 코어 격리실 문이 개방되었다! 다시 클릭해 들어가자.');
      return;
    }
    say('홀로그램 메인 콘솔에 인증 키 슬롯이 점멸하고 있다. 1F 금고실의 암호화 USB와 복호화 동글을 조합한 [💿 해독된 코어 USB] 가 필요해.');
  }

  /* =========================================================
     🧬 B1 심층 코어 격리실 — 5×5 마방진(가로·세로 합 65) + 파기 카운트다운 발동
     ========================================================= */
  function openDeepCoreConsole() {
    if (state.deepCoreReassembled) {
      say('심층 코어 5×5 매트릭스는 이미 안정화되었고 [🧬 원본 서버 해시 로그] 를 추출했다.');
      return;
    }

    let selectedNum = null;
    let selectedCellIdx = null;

    const render = (body) => {
      const usedSet = new Set(state.magicGrid.map((c) => Number(c.val)).filter((v) => v > 0));
      const poolNums = Array.from({ length: 25 }, (_, i) => i + 1).filter((n) => !usedSet.has(n));
      if (selectedNum !== null && usedSet.has(selectedNum)) selectedNum = null;

      let guideText = '빈칸 또는 하단 숫자를 먼저 클릭해 배치하세요';
      if (selectedNum !== null) {
        guideText = `숫자 <b class="mono" style="color:#fbbf24">[ ${selectedNum} ]</b> 선택됨 — 넣을 칸을 클릭하세요`;
      } else if (selectedCellIdx !== null) {
        const curVal = state.magicGrid[selectedCellIdx].val;
        guideText = curVal > 0
          ? `칸 선택됨 (현재 <b class="mono" style="color:#38bdf8">${curVal}</b>) — 교체할 숫자를 누르거나 한 번 더 눌러 비우기`
          : '빈칸 선택됨 — 아래에서 넣을 숫자를 클릭하세요';
      }

      body.innerHTML = `
        <div class="card-box" style="background:#060a14;border-color:#38bdf8">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:360px;margin:6px auto">
            ${[0, 1, 2, 3, 4].map((r) =>
              [0, 1, 2, 3, 4].map((c) => {
                const idx = r * 5 + c;
                const cell = state.magicGrid[idx];
                if (cell.locked) {
                  return `<div class="mono" style="height:44px;border-radius:6px;background:#1e293b;border:1px solid #475569;display:flex;align-items:center;justify-content:center;font-weight:800;color:#94a3b8">${cell.val}</div>`;
                }
                const hasVal = cell.val > 0;
                const isCellSel = selectedCellIdx === idx;
                const borderCol = isCellSel ? '#fbbf24' : (hasVal ? '#38bdf8' : (selectedNum !== null ? '#0284c7' : '#1e293b'));
                const bgCol = isCellSel ? 'rgba(251,191,36,0.22)' : (hasVal ? 'rgba(56,189,248,0.16)' : '#090d16');
                return `<button type="button" class="mono" data-mg="${idx}" style="height:44px;border-radius:6px;background:${bgCol};border:1.5px solid ${borderCol};display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:${isCellSel ? '#fbbf24' : '#38bdf8'};cursor:pointer">${hasVal ? cell.val : ''}</button>`;
              }).join('')
            ).join('')}
          </div>

          <div style="max-width:360px;margin:12px auto 4px;padding:10px;background:#090d16;border:1px solid #1e293b;border-radius:8px">
            <div class="muted" style="font-size:11.5px;margin-bottom:8px;text-align:center">${guideText}</div>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;min-height:36px;align-items:center">
              ${poolNums.length
                ? poolNums.map((n) => `
                    <button type="button" class="mono" data-pool="${n}" style="width:42px;height:36px;border-radius:6px;border:1.5px solid ${selectedNum === n ? '#fbbf24' : (selectedCellIdx !== null ? '#38bdf8' : '#334155')};background:${selectedNum === n ? 'rgba(251,191,36,0.22)' : '#0f172a'};color:${selectedNum === n ? '#fbbf24' : '#f8fafc'};font-weight:800;font-size:14px;cursor:pointer">
                      ${n}
                    </button>
                  `).join('')
                : '<span class="mono" style="font-size:12px;color:#4ade80">✅ 모든 숫자 배치 완료</span>'}
            </div>
          </div>

          <div style="display:flex;gap:8px;margin-top:10px">
            <button type="button" class="btn-ghost" id="coreResetBtn">↺ 초기화</button>
            <button type="button" class="btn-primary" id="coreCheckBtn" style="flex:1">🧬 코어 매트릭스 안정화 및 해시 로그 추출</button>
          </div>
          <div id="coreMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-pool]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const n = Number(btn.dataset.pool);
          // 빈칸이 먼저 선택되어 있으면 즉시 배치
          if (selectedCellIdx !== null) {
            state.magicGrid[selectedCellIdx].val = n;
            selectedCellIdx = null;
            selectedNum = null;
          } else {
            selectedNum = selectedNum === n ? null : n;
          }
          render(body);
        };
      });

      body.querySelectorAll('[data-mg]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.mg);
          const cell = state.magicGrid[idx];

          // 1) 숫자가 먼저 선택되어 있으면 해당 칸에 즉시 배치
          if (selectedNum !== null) {
            cell.val = selectedNum;
            selectedNum = null;
            selectedCellIdx = null;
          }
          // 2) 이미 선택된 칸을 한 번 더 누르면 비우기(회수)
          else if (selectedCellIdx === idx) {
            if (cell.val > 0) cell.val = 0;
            selectedCellIdx = null;
          }
          // 3) 칸 먼저 선택 (숫자 고르기 대기)
          else {
            selectedCellIdx = idx;
          }
          render(body);
        };
      });

      body.querySelector('#coreResetBtn').onclick = () => {
        FX.click();
        selectedNum = null;
        selectedCellIdx = null;
        state.magicGrid.forEach((c) => {
          if (!c.locked) c.val = 0;
        });
        render(body);
      };

      body.querySelector('#coreCheckBtn').onclick = () => {
        const msg = body.querySelector('#coreMsg');
        const vals = state.magicGrid.map((c) => Number(c.val));
        const uniq = new Set(vals);
        if (vals.some((v) => v < 1 || v > 25) || uniq.size !== 25) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 남은 숫자를 모두 빈칸에 배치해 1~25가 중복 없이 채워져야 합니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
          return;
        }
        const rowSums = Array.from({ length: 5 }, (_, r) =>
          [0, 1, 2, 3, 4].reduce((acc, c) => acc + Number(state.magicGrid[r * 5 + c].val || 0), 0)
        );
        const colSums = Array.from({ length: 5 }, (_, c) =>
          [0, 1, 2, 3, 4].reduce((acc, r) => acc + Number(state.magicGrid[r * 5 + c].val || 0), 0)
        );
        const okRows = rowSums.every((s) => s === 65);
        const okCols = colSums.every((s) => s === 65);
        if (okRows && okCols) {
          FX.alarm();
          state.deepCoreReassembled = true;
          state.pursuitActive = true;
          state.phantomHijacked = true;
          addItem('raw_hash_log');
          cleanupUsedItems();
          updateStage();
          renderHotspots();
          renderInventory();
          renderTimer();
          saveProgress();
          closeModal();
          showPursuitBanner();
          pushZeroMessage(
            'zero',
            '🚨 [경고] 심층 코어 비인가 추출이 감지되어 오피스텔 자체 방어 프로토콜이 가동되었습니다!\n12분 후 전체 데이터 자동 파기 및 영구 봉쇄가 실행되며, 1F 워크스테이션 PC 세션이 원격 동결되었습니다.\n지금 즉시 2F 다락방 서쪽 [라디오 수신기]로 이동해 비상 복구 OTP 6자리를 발급받으세요!'
          );
          toggleZeroChat(true);
          say('🚨 [원본 서버 해시 로그] 를 추출하자마자 보안 방어 프로토콜이 가동돼 12분 파기 타이머와 1F PC 동결이 걸렸다! 2F 다락방 라디오 수신기로 가자!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 가로 5줄과 세로 5줄의 합이 모두 같은 값이 되어야 합니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🧬 심층 코어 홀로그램 콘솔 — 5×5 마방진 (합계 65)', '', render, '빈칸을 누른 뒤 하단 숫자를 클릭하거나, 숫자를 먼저 누른 뒤 빈칸을 클릭해 배치하세요. 가로·세로 5줄의 합이 각각 같아야 합니다.');
  }

  /* =========================================================
     📋 상단 HUD 버튼 (단서 노트 / 단계별 힌트 / 일시중지 / 좌우 화살표 / AI ZERO 채팅)
     ========================================================= */
  $('notesBtn').onclick = () => {
    FX.click();
    if (!state.notes.length) {
      openModal('📋 수집한 단서 노트', '<p class="muted">아직 기록된 조사 단서가 없습니다. 집 안의 메모, 보드, 영수증 등을 조사해 보세요.</p>');
      return;
    }
    openModal(`📋 수집한 단서 노트 (${state.notes.length}건)`, `
      <div style="display:flex;flex-direction:column;gap:8px">
        ${state.notes.map((n) => {
          const used = isNoteUsed(n.key);
          return `
            <div class="card-box" style="margin:0;opacity:${used ? '0.6' : '1'};border-color:${used ? '#334155' : 'rgba(56,189,248,0.45)'}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <b style="color:${used ? '#94a3b8' : '#38bdf8'}">${n.title}</b>
                <span class="mono" style="font-size:11px;color:${used ? '#4ade80' : '#fbbf24'}">${used ? '✅ 사용 완료' : '● 활성 단서'}</span>
              </div>
              <div style="font-size:12.5px;color:#e2e8f0">${n.detail}</div>
            </div>
          `;
        }).join('')}
      </div>
    `);
  };

  const revealedHintSteps = new Set();

  function getDirectHintStep() {
    const s = getCurSeed();
    if (!state.zeroAwakened) {
      return {
        key: 'step_charger',
        title: '프롤로그: 휴대폰 충전기 & AI ZERO 활성화',
        tip: `<b>1F 북쪽 워크스테이션</b> 책상 위 키보드 오른쪽에 있는 <b>[🔌 휴대폰 충전 케이블]</b>을 클릭하세요.`
      };
    }
    if (!state.tabletUnlocked) {
      return {
        key: 'step_pc_login',
        title: '1F 북쪽: 워크스테이션 PC 로그인',
        tip: `1F 동쪽 영수증(${s.receipt1Time}) + 머그컵(UTC-3 → +3시간) + 1F 북쪽 코르크 보드(+15분)를 합산한 4자리 시각 <b>[ ${s.tabletPinText} ]</b>를 입력하세요.`
      };
    }
    if (!hasItem('uv_light') && !state.uvBoardScanned) {
      return {
        key: 'step_uv_craft',
        title: '1F 북쪽: UV 자외선 손전등 제작',
        tip: `1F 북쪽 책상 상단 서랍에서 <b>[🔋 건전지]</b>를 꺼내고, 하단 파형 자물쇠 칸을 <b>주파수 7Hz / 위상 4</b>로 맞춰 연 뒤 인벤토리에서 두 아이템을 조합하세요.`
      };
    }
    if (!state.uvBoardScanned) {
      return {
        key: 'step_uv_board',
        title: '1F 북쪽: 코르크 보드 형광 잉크 스캔',
        tip: `인벤토리에서 <b>[🟣 UV 자외선 손전등]</b>을 클릭해 켠 상태로 <b>1F 북쪽 붉은 실 코르크 보드</b> 위를 마우스로 비추세요.`
      };
    }
    if (!state.atticUnlocked) {
      return {
        key: 'step_attic',
        title: '1F 남쪽: 2F 다락방 천장 해치 개방',
        tip: `1F 남쪽 우측 대형 책장 옆 틈새에서 <b>[🪜 접이식 나무 사다리]</b>를 얻어 천장 해치를 클릭해 설치한 뒤, 비밀번호 <b>[ ${s.atticPinText} ]</b>를 입력하세요.`
      };
    }
    if (!state.vaultUnlocked) {
      return {
        key: 'step_vault_door',
        title: '1F 북쪽·서쪽: 비밀 개인금고실 개방',
        tip: `1) 1F 북쪽 RGB 본체 거울을 회전시켜 레이저가 다이아몬드 코어 6개를 모두 관통해 우하단에 닿게 한 뒤 보안 키를 얻으세요.<br>2) 1F 서쪽 책장 책등의 황금 열쇠 그림이 <b>1→2→3→4→5</b> 순으로 이어지게 배열한 뒤 잠금을 해제하세요.`
      };
    }
    if (!state.b1Unlocked) {
      return {
        key: 'step_b1_hatch',
        title: '2F 다락방·1F 금고실: B1 지하 해치 개방',
        tip: `2F 다락방 동쪽 테이블에서 <b>[🔧 철제 스패너]</b>를 챙기고, 2F 남쪽 배전함 나사를 <b>${s.ventOrderText}</b> 순서로 풀어 <b>[💳 B1 마스터 키카드]</b>를 얻은 뒤 1F 금고실 바닥 해치를 여세요.`
      };
    }
    if (!state.deepCoreUnlocked) {
      return {
        key: 'step_b1_control',
        title: 'B1 서버실: 후면 제어실 가동 & 코어 USB 인증',
        tip: `1) B1 후면 제어실: 유압 밸브 4탱크로 <b>10L</b> 계량 → 3상 패널 <b>[B] OR Gate(+5V)</b>에 점퍼 케이블 연결 → 우측 레버 <b>UP</b>.<br>2) 2F 서쪽 7×5 회로 금고 키 + PC 노드 추적 PIN <b>[ ${s.vaultPinText} ]</b>로 1F 금고실 디지털 금고를 열어 <b>동글 + 암호화 USB</b>를 조합해 B1 정면 콘솔에 꽂으세요.`
      };
    }
    if (!state.deepCoreReassembled) {
      return {
        key: 'step_magic_square',
        title: 'B1 심층 코어: 5×5 마방진 (합계 65)',
        tip: `빈칸 10곳에 1~25 중 빠진 숫자를 넣어 가로·세로 합이 65가 되게 맞추세요.<br><b>정답 배치(위→아래, 왼→오 빈칸 순):</b><br>${s.magicHint}</b>`
      };
    }
    if (!state.emergencyOtpIssued) {
      return {
        key: 'step_otp',
        title: '긴급 복구: 2F 다락방 비상 OTP 발급',
        tip: `지금 즉시 <b>2F 다락방 서쪽 [라디오 수신기 2대]</b>로 이동해 클릭하면 비상 복구 OTP 6자리 <b>[ ${s.otpText} ]</b>이 발급됩니다.`
      };
    }
    if (!state.snifferDone) {
      return {
        key: 'step_sniffer',
        title: '1F 북쪽 PC: 탈출 코드기 인증',
        tip: `1F 북쪽 PC [탈출 코드기]에 OTP <b>[ ${s.otpText} ]</b>을 입력한 뒤, 보안 채널 3단계를 <b>[RAW-CORE-SHA256] → [KST-05:29:44-CHAIN] → [DOOR-OVERRIDE-DIRECT]</b> 순으로 선택하세요.`
      };
    }
    return {
      key: 'step_escape',
      title: '최종 탈출: 1F 남쪽 차단기함 & 보안문',
      tip: `1F 남쪽 투명 차단기함을 <b>[ ON / OFF / ON / ON ]</b>으로 맞춘 뒤, 주 출입 보안문에 패스코드 <b>[ ${s.passcodeText} ]</b>를 입력하세요.`
    };
  }

  $('hintBtn').onclick = () => {
    FX.click();
    const step = getDirectHintStep();

    // 이미 한 번 열람한 현재 단계 힌트는 횟수/패널티 없이 다시 보여줌
    if (revealedHintSteps.has(step.key)) {
      openModal(`💡 직통 힌트 (열람 완료) — ${step.title}`, `
        <div class="card-box" style="border-color:var(--cyan)">
          <p style="margin:0;line-height:1.65">${step.tip}</p>
        </div>
      `);
      return;
    }

    // 무료 힌트(3회)가 남아 있는 경우
    if (state.hintsLeft > 0) {
      openModal(`💡 직통 힌트 사용 확인 (남은 무료 횟수: ${state.hintsLeft}/3)`, `
        <div class="card-box">
          <p style="margin-bottom:10px">현재 막힌 구간의 <b>직접적인 해법과 정답</b>을 확인하시겠습니까?</p>
          <p class="muted" style="font-size:12.5px;margin-bottom:14px">• 무료 직통 힌트는 게임당 최대 <b>3회</b>까지 제공됩니다. (소진 후에는 경계 레벨 패널티 부과)</p>
          <button class="btn-primary" id="confirmFreeHintBtn" style="width:100%">💡 무료 힌트 1회 사용하여 확인 (${state.hintsLeft} → ${state.hintsLeft - 1})</button>
        </div>
      `, (body) => {
        body.querySelector('#confirmFreeHintBtn').onclick = () => {
          FX.success();
          state.hintsLeft--;
          revealedHintSteps.add(step.key);
          updateHintBtnUI();
          saveProgress();
          openModal(`💡 직통 힌트 (${state.hintsLeft}/3 남음) — ${step.title}`, `
            <div class="card-box" style="border-color:var(--cyan)">
              <p style="margin:0;line-height:1.65">${step.tip}</p>
            </div>
          `);
        };
      });
      return;
    }

    // 무료 힌트 소진 후 → 경계 레벨 +1 (파기 타이머 중에는 -120초) 패널티 강제 열람
    const wouldDie = state.alertLevel + 1 >= MAX_ALERT_LEVEL;
    openModal('⚠️ 무료 힌트 소진 — 강제 보안 우회 열람', `
      <div class="card-box" style="border-color:var(--danger)">
        <h3 style="color:var(--danger);margin-bottom:8px">무료 직통 힌트 3회를 모두 사용했습니다</h3>
        <p style="font-size:13px;line-height:1.6;margin-bottom:10px">
          강제로 직통 힌트를 열람하면 시스템에 침입 흔적이 남아 <b>경계 레벨이 +1 상승</b>합니다.
          ${state.pursuitActive ? '<br><span style="color:#fbbf24">• 파기 카운트다운 가동 중: 남은 시간 <b>2분(120초)</b> 추가 차감</span>' : ''}
        </p>
        ${wouldDie
          ? `<div class="err-msg">🚨 현재 경계 레벨이 <b>LV.${state.alertLevel}/${MAX_ALERT_LEVEL}</b>이므로, 지금 패널티를 받으면 즉시 영구 봉쇄됩니다! 상단 [🎙️ AI ZERO] 채팅의 간접 조언을 활용해 보세요.</div>`
          : `<button class="btn-primary" id="confirmPenaltyHintBtn" style="width:100%;background:#dc2626">⚠️ 경계 LV.${state.alertLevel} → LV.${state.alertLevel + 1} 감수하고 힌트 보기</button>`}
      </div>
    `, (body) => {
      const pBtn = body.querySelector('#confirmPenaltyHintBtn');
      if (pBtn) {
        pBtn.onclick = () => {
          FX.alarm();
          state.alertLevel++;
          if (state.pursuitActive) {
            state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY_SEC);
          }
          revealedHintSteps.add(step.key);
          renderTimer();
          updateHintBtnUI();
          saveProgress();
          openModal(`⚠️ 강제 열람 힌트 (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL}) — ${step.title}`, `
            <div class="card-box" style="border-color:var(--amber)">
              <p style="margin:0;line-height:1.65">${step.tip}</p>
            </div>
          `);
        };
      }
    });
  };

  $('navLeft').onclick = () => {
    FX.click();
    const sc = SCENES_DATA.scenes[state.scene];
    const order = SCENES_DATA.floors[sc.floor].order;
    const nextIdx = (order.indexOf(state.scene) - 1 + order.length) % order.length;
    goScene(order[nextIdx]);
  };

  $('navRight').onclick = () => {
    FX.click();
    const sc = SCENES_DATA.scenes[state.scene];
    const order = SCENES_DATA.floors[sc.floor].order;
    const nextIdx = (order.indexOf(state.scene) + 1) % order.length;
    goScene(order[nextIdx]);
  };

  $('navBack').onclick = () => {
    FX.click();
    const sc = SCENES_DATA.scenes[state.scene];
    if (sc && sc.backScene) goScene(sc.backScene);
  };

  $('modalClose').onclick = () => { FX.click(); closeModal(); };
  $('modalBackdrop').onclick = (e) => { if (e.target === $('modalBackdrop')) closeModal(); };

  $('pauseBtn').onclick = () => pauseGame(false);
  $('resumeGameBtn').onclick = resumeGame;
  $('toggleSoundBtn').onclick = toggleMute;
  $('restartGameBtn').onclick = restartGame;

  $('zeroFloatingBtn').onclick = () => { FX.click(); toggleZeroChat(); };
  $('zeroCloseBtn').onclick = () => { FX.click(); toggleZeroChat(false); };
  let isZeroThinking = false;
  $('zeroChatForm').onsubmit = async (e) => {
    e.preventDefault();
    if (isZeroThinking) return;

    const inp = $('zeroChatInput');
    const q = inp.value.trim();
    if (!q) return;

    inp.value = '';
    FX.click();
    pushZeroMessage('user', q);

    isZeroThinking = true;
    inp.disabled = true;
    inp.placeholder = 'AI ZERO가 응답을 생성하는 중...';

    const sc = SCENES_DATA.scenes[state.scene];
    const context = {
      sceneBadge: sc ? sc.badge : state.scene,
      inventoryNames: state.items.map((id) => ITEMS[id]?.name || id).join(', ') || '없음',
      noteTitles: state.notes.map((n) => n.title).join(', ') || '없음',
      maxAlertLevel: MAX_ALERT_LEVEL
    };

    const reply = window.ZeroAI
      ? await window.ZeroAI.ask(q, state, context, getZeroReply)
      : getZeroReply(q);

    isZeroThinking = false;
    inp.disabled = false;
    inp.placeholder = '제로에게 질문 입력... (예: 나 갇힌거야?, 힌트 줘)';
    inp.focus();
    pushZeroMessage('zero', reply);
  };

  function handleUvScanAt(clientX, clientY) {
    if (!state.uvOn) return;
    const rect = $('viewport').getBoundingClientRect();
    const relX = clientX - rect.left;
    const relY = clientY - rect.top;
    $('uvLayer').style.setProperty('--mx', `${relX}px`);
    $('uvLayer').style.setProperty('--my', `${relY}px`);

    const pctX = (relX / rect.width) * 100;
    const pctY = (relY / rect.height) * 100;

    // 1F 북쪽 코르크 보드 영역 (x: 16~48%, y: 7~51%) 직접 조사 판정
    if (state.scene === 'f1_north' && !state.uvBoardScanned) {
      if (pctX >= 16 && pctX <= 48 && pctY >= 7 && pctY <= 51) {
        FX.success();
        state.uvBoardScanned = true;
        addNote('clue_uv_attic', '2F 다락방 천장 해치 비밀번호', `1F 북쪽 보드 UV 형광 잉크: 2F 다락방 해치 4자리 자물쇠 번호 = [ ${getCurSeed().atticPinText} ]`);
        addNote('clue_uv_bookshelf', '1F 서재 슬라이딩 책장 배열 규칙', '1F 북쪽 보드 UV 형광 잉크: 책등의 황금 열쇠 그림을 1/5 → 5/5 순으로 연결할 것.');
        renderUV();
        saveProgress();
        say(`UV 손전등으로 코르크 보드를 비췄더니 2F 다락방 해치 번호 [${getCurSeed().atticPinText}] 와 서재 책장 열쇠 힌트가 나타났다!`);
      }
    }

    // 2F 서쪽 화이트보드 영역 (x: 91~100%, y: 19~65%) 직접 조사 판정
    if (state.scene === 'f2_west' && !state.uvChalkScanned) {
      if (pctX >= 91 && pctX <= 100 && pctY >= 19 && pctY <= 65) {
        FX.success();
        state.uvChalkScanned = true;
        addNote('clue_uv_circuit', '2F 서쪽 7×5 회로 금고 배선도', '2F 화이트보드 UV 스캔: 좌상단 [⚡IN] 부터 우하단 [OUT] 까지 전선 타일을 회전시켜 끊김 없이 연결.');
        renderUV();
        saveProgress();
        say('화이트보드에 UV를 비췄더니 좌측 선반 7×5 회로 금고의 배선도가 형광빛으로 떠올랐다!');
      }
    }
  }

  $('viewport').addEventListener('pointermove', (e) => handleUvScanAt(e.clientX, e.clientY));
  $('viewport').addEventListener('touchmove', (e) => {
    if (!state.uvOn || !e.touches.length) return;
    e.preventDefault();
    handleUvScanAt(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('modalBackdrop').classList.contains('hidden')) {
        closeModal();
      } else if (state.paused) {
        resumeGame();
      } else {
        pauseGame(false);
      }
    } else if (!state.paused && $('modalBackdrop').classList.contains('hidden') && document.activeElement?.tagName !== 'INPUT') {
      if (e.key === 'ArrowLeft') $('navLeft')?.click();
      if (e.key === 'ArrowRight') $('navRight')?.click();
    }
  });

  /* ---------- 게임 초기 부팅 ---------- */
  const hasSaved = loadProgress();
  updateStage();
  updateHintBtnUI();
  renderInventory();
  renderTimer();
  goScene(
    state.scene,
    hasSaved
      ? undefined
      : '재윤이 녀석, 약속 시간 지났는데 왜 안 오지… 폰 배터리까지 다 나갔네. 충전기부터 찾아보자.'
  );
  if (hasSaved) pauseGame(true);
})();