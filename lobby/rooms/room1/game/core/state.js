/* =========================================================
   💾 게임 상태(state), 세이브/로드, 타이머, 단서 관리 모듈 (core/state.js)
   ========================================================= */
window.ZDState = (() => {
  const ITEMS = window.ROOM1_ITEMS;
  const SCENES_DATA = window.ROOM1_SCENES;
  const FX = window.ZDAudio.FX;
  const { say, openModal, closeModal } = window.ZDUI;
  const $ = (id) => document.getElementById(id);

  const INV_PAGE_SIZE = 7;
  const MAX_ALERT_LEVEL = 5;
  const PURSUIT_DURATION_SEC = 720;
  const WRONG_TIME_PENALTY_SEC = 60;
  const LOCKED_CLUE_MSG = '아직 관련 단서를 찾지 못한 것 같아… 집 안을 더 조사해 보자.';
  const EVIDENCE_IDS = [
  'crumpled_alibi',
  'patch_sheet',
  'film_reel',
  'zero_discard_order',
  'kernel_patch_note',
];
  const MUTE_KEY = 'protocol_zeroday_muted';
  const SAVE_KEY = 'protocol_zeroday_v17_extended';
  const MANUAL_SAVE_KEY = 'protocol_zeroday_manual_save_v1';

  const initialSeedId = Math.floor(Math.random() * SCENES_DATA.SEEDS.length);

  const state = {
    seedId: initialSeedId,
    scene: 'f1_south',
    uvOn: false,
    paused: false,
    muted: localStorage.getItem(MUTE_KEY) === '1',
    items: [],
    consumedItems: new Set(),
    selectedItem: null,
    invTab: 'tool',
    invPage: 0,
    notes: [],
    rgbMirrorGrid: null,
    atticPipeTiles: null,
    b1ActivePhases: [false, false, false],

    zeroAwakened: false,
    zeroAskCount: 0,
    zeroDailyQuota: { date: '', count: 0 },
    elapsedSec: 0,
    pursuitActive: false,
    timeLeft: PURSUIT_DURATION_SEC,
    alertLevel: 0,
    hintsLeft: 5,
    hintsUsed: 0,
    revealedHintSteps: [],
    revealedAnswerSteps: [],
    submittedByRound: {},
    patchVeilValues: { ir: 10, emi: 20, mag: 80 },
    gameOver: false,
    flags: {},

    f1SubBreakerSolved: false,
    f2RelayAligned: false,
    restoredEvidence: {
      crumpled_alibi: false,
      patch_sheet: false,
      film_reel: false,
      zero_discard_order: false,
      kernel_patch_note: false,
    },

    memoOrder: [2, 0, 3, 1],
    memoSolved: false,
    northBooksRead: false,
    f1VaultHintRead: false,
    blueprintInspected: false,
    posterInspected: false,
    westPlantInspected: false,
    southMatInspected: false,
    westPipeChecked: false,
    northClockChecked: false,
    pcTab: null,
    tabletUnlocked: false,
    rgbBiosUnlocked: false,
    deskSafeOpened: false,
    uvBoardScanned: false,
    ladderPlaced: false,
    atticUnlocked: false,
    booksOrder: SCENES_DATA.booksInitial.map((b) => ({ ...b })),
    vaultUnlocked: false,

    driverUsedEastPanel: false,
    driverUsedF2Panel: false,
    spannerUsedF2Window: false,
    spannerUsedB1Pipe: false,

    booksInstalled: [1],
    fusesInstalled: [],
    memoPartsFound: [],
    radioPartsInstalled: [],
    coreChipsInstalled: [],

    zeroChatLog: [
      {
        role: 'zero',
        text: '충전 단말기 대기 중 — 연결이 확인되면 개인 보안 작업실 전담 AI [ZERO] 가 활성화됩니다.',
      },
    ],
    financeHopChoices: [null, null, null, null],
    financeTraced: false,
    emergencyOtpIssued: false,
    pcLockdownBypassed: false,
    packetStage: 0,
    snifferDone: false,

    vaultKeyUsed: false,
    vaultBioOpened: false,
    hatchBoltLoosened: false,
    b1Unlocked: false,

    tapeSpeed: '1.0x',
    tapeFreq: '98.5',
    tapeRestored: false,
    dialValues: [0, 0, 0],
    cabinetOpened: false,
    corkboardInspected: false,
    windowNoteInspected: false,
    uvChalkScanned: false,
    atticDialOpened: false,
    ventScrewsUnscrewed: [],
    ventOpened: false,
    lampOff: false,
    underBedDiaryRead: false,
    f2ArchiveSolved: false,
f2LightsSolved: false,
southDiaryRead: false,
eastToolboxOpened: false,

    jugs: [16, 0, 0, 0],
    coolantSet: false,
    wiringFixed: false,
    leverUp: false,
    coreUsbInserted: false,
    deepCoreUnlocked: false,
    magicGrid: SCENES_DATA.getSeed(initialSeedId).magicGrid.map((c) => ({ ...c })),
    deepCoreReassembled: false,

    breakers: [false, false, false, false],
    powerRestored: false,
    doorOpened: false,
    policeRound: 0,
    policeMistakes: 0,
    stanceHistory: [],
    submittedEvidences: [],
    endingStance: null,
    cleared: false,
  };

  const getCurSeed = () => SCENES_DATA.getSeed(state.seedId);

  function addNote(key, title, detail) {
    if (state.notes.some((n) => n.key === key)) return;
    state.notes.push({ key, title, detail });
    const el = $('noteCnt');
    if (el) el.textContent = state.notes.length;
  }

  function isNoteUsed(key) {
    switch (key) {
      case 'clue_receipt_time':
      case 'clue_login_rule':
      case 'clue_clock_offset':
        return Boolean(state.tabletUnlocked);
      case 'clue_mug_timezone':
  return Boolean(state.tabletUnlocked && state.restoredEvidence?.crumpled_alibi);
case 'clue_ocr_contrast':
  return Boolean(state.restoredEvidence?.crumpled_alibi);
case 'clue_audit_time':
  return Boolean(state.restoredEvidence?.zero_discard_order || state.restoredEvidence?.kernel_patch_note);
case 'clue_core_hash_algo':
  return Boolean(state.restoredEvidence?.zero_discard_order && state.restoredEvidence?.kernel_patch_note);
case 'clue_emergency_otp':
  return Boolean(state.pcLockdownBypassed || state.snifferDone);
case 'clue_node_ping':
case 'clue_node_region':
case 'clue_node_sig':
  return Boolean(state.financeTraced || state.vaultBioOpened);
      case 'clue_uv_attic':
        return state.atticUnlocked;
      case 'clue_uv_bookshelf':
        return state.vaultUnlocked;
      case 'clue_freq_board':
        return state.tapeRestored && Boolean(state.restoredEvidence?.film_reel);
      case 'clue_tape_dial':
        return state.cabinetOpened;
      case 'clue_uv_circuit':
      case 'clue_blueprint_channels':
        return state.f1SubBreakerSolved;
      case 'clue_f2_timeline':
        return Boolean(state.cleared || (state.restoredEvidence?.film_reel && state.restoredEvidence?.patch_sheet));
      case 'clue_poster_note':
      case 'clue_badge_screw':
        return state.ventOpened;
      case 'clue_vault_pin':
        return state.vaultBioOpened;
      case 'clue_b1_blueprint':
        return state.leverUp;
      case 'clue_patch_breaker':
        return state.powerRestored;
      case 'clue_final_passcode':
        return state.doorOpened;
      case 'clue_f2_relay_offset':
        return state.rgbBiosUnlocked;
      case 'clue_b1_diag_key':
        return Boolean(state.restoredEvidence?.patch_sheet);
      case 'clue_vault_loc':
        return state.vaultUnlocked;
      case 'clue_shoe_manual':
        return state.doorOpened;
      case 'clue_west_plant':
        return [2, 3, 4, 5].every((n) => state.booksInstalled.includes(n));
      case 'clue_south_mat':
        return Boolean(state.restoredEvidence?.crumpled_alibi) || state.doorOpened;
      case 'clue_lamp_glow':
        return state.cabinetOpened;
      case 'clue_diary_fragment':
        return Boolean(state.restoredEvidence?.kernel_patch_note) || state.doorOpened;
      case 'clue_east_toolbox':
  return Boolean(state.driverUsedF2Panel || state.f2ArchiveSolved);
case 'clue_f2_light_order':
  return Boolean(state.f2LightsSolved);
case 'clue_f2_east_panel':
  return Boolean(state.driverUsedF2Panel);
case 'clue_south_diary':
  return !!state.underBedDiaryRead;
case 'clue_f2_calendar':
  return !!state.f2ArchiveSolved;
case 'clue_kernel_diff':
  return !!state.tapeRestored || !!state.cleared;
      default:
        return false;
    }
  }

  function registerMistake() {
    if (state.gameOver || state.cleared) return;
    state.alertLevel = Math.min(MAX_ALERT_LEVEL, state.alertLevel + 1);
    if (state.pursuitActive) {
      state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY_SEC);
    }
    renderTimer();
    if (state.alertLevel >= MAX_ALERT_LEVEL) {
      triggerBadEnding(
        '보안 시스템 영구 락다운',
        '반복된 비인가 조작 및 인증 실패로 AI [ZERO]가 침입자 영구 격리 프로토콜을 발동했습니다.'
      );
    }
  }

  let gameTimerId = null;

  function stopGameTimer() {
    if (gameTimerId !== null) {
      clearInterval(gameTimerId);
      gameTimerId = null;
    }
  }

  function triggerBadEnding(reasonTitle, reasonDesc) {
    if (state.gameOver || state.cleared) return;
    state.gameOver = true;
    state.paused = false;
    stopGameTimer();
    $('pauseOverlay')?.classList.add('hidden');
    localStorage.removeItem(SAVE_KEY);
    FX.alarm();
    window.stopRoom1CutBgm?.();
window.ZDAudio?.stopBgm?.(0);
    window.ZDAudio?.setBgm?.('ending4');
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
    if (window.parent !== window) {
      setTimeout(() => {
        window.parent.postMessage({ type: 'escape-fail', reason: reasonTitle }, '*');
      }, 2000);
    }
  }

  function renderTimer() {
    const el = $('policeTimer');
    if (!el) return;
    if (!state.pursuitActive) {
      const m = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
      const s = String(state.elapsedSec % 60).padStart(2, '0');
      el.textContent = `🔍 경과 ${m}:${s} | ⚠️ 경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL}`;
      el.classList.toggle('urgent', state.alertLevel >= 4);
    } else {
      const m = String(Math.floor(state.timeLeft / 60)).padStart(2, '0');
      const s = String(state.timeLeft % 60).padStart(2, '0');
      el.textContent = `🚨 파기 카운트다운: ${m}:${s} | ⚠️ LV.${state.alertLevel}/${MAX_ALERT_LEVEL}`;
      el.classList.add('urgent');
      const vp = document.getElementById('viewport');
      if (vp) {
        vp.classList.add('glitch-flash');
        if (state.timeLeft <= 60) {
          vp.style.boxShadow = 'inset 0 0 90px rgba(239, 68, 68, 0.75)';
        } else if (state.timeLeft <= 180) {
          vp.style.boxShadow = 'inset 0 0 55px rgba(239, 68, 68, 0.45)';
        }
      }
    }
  }

  const timeToLobby = () => window.parent !== window && window.parent.postMessage(
    state.pursuitActive ? { type: 'room-time', left: state.timeLeft } : { type: 'room-time', up: state.elapsedSec },
    '*'
  );

  function startGameTimer() {
    stopGameTimer();
    gameTimerId = setInterval(() => {
      try {
        if (state.cleared || state.gameOver) {
          stopGameTimer();
          return;
        }
        if (state.paused || state.doorOpened) return;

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
      } finally {
        if (!state.gameOver && !state.cleared) {
          timeToLobby();
        }
      }
    }, 1000);
  }

  startGameTimer();
  window.addEventListener('beforeunload', stopGameTimer);

  function computeSaveSig(payloadStr) {
    let h = 0x811c9dc5;
    const salted = `ZD_SAVE_GUARD_${payloadStr}`;
    for (let i = 0; i < salted.length; i++) {
      h ^= salted.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36);
  }

  function writeSaveEnvelope() {
    if (state.gameOver) return false;
    try {
      const { paused, muted, ...rest } = state;
      const serializable = {
        ...rest,
        consumedItems: Array.from(state.consumedItems || []),
      };
      const payload = JSON.stringify(serializable);
      localStorage.setItem(SAVE_KEY, JSON.stringify({ payload, sig: computeSaveSig(payload) }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function saveProgress() {
    return writeSaveEnvelope();
  }

  function saveManualProgress() {
    const ok = writeSaveEnvelope();
    if (!ok) return false;
    try {
      localStorage.setItem(MANUAL_SAVE_KEY, JSON.stringify({ savedAt: Date.now() }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function hasManualSave() {
    try {
      return Boolean(localStorage.getItem(MANUAL_SAVE_KEY) && localStorage.getItem(SAVE_KEY));
    } catch (e) {
      return false;
    }
  }

  function clearManualSave() {
    try {
      localStorage.removeItem(MANUAL_SAVE_KEY);
    } catch (e) {}
  }

  function loadProgress() {
    if (!state.submittedByRound || typeof state.submittedByRound !== 'object') {
      state.submittedByRound = {};
    }
    try {
      const rawText = localStorage.getItem(SAVE_KEY);
      if (!rawText) return false;

      const parsedEnvelope = JSON.parse(rawText);
      if (!parsedEnvelope || typeof parsedEnvelope.payload !== 'string') return false;

      if (typeof computeSaveSig === 'function') {
        if (!parsedEnvelope.sig) return false;
        const expectedSig = computeSaveSig(parsedEnvelope.payload);
        if (expectedSig !== parsedEnvelope.sig) return false;
      }

      const saved = JSON.parse(parsedEnvelope.payload);
      if (!saved || typeof saved !== 'object') return false;

      Object.assign(state, saved);
      state.zeroAskCount = Number.isFinite(Number(saved.zeroAskCount))
        ? Math.max(0, Math.floor(Number(saved.zeroAskCount)))
        : 0;
      state.zeroDailyQuota =
        saved.zeroDailyQuota && typeof saved.zeroDailyQuota === 'object'
          ? {
              date: typeof saved.zeroDailyQuota.date === 'string' ? saved.zeroDailyQuota.date : '',
              count: Number.isFinite(Number(saved.zeroDailyQuota.count))
                ? Math.max(0, Math.floor(Number(saved.zeroDailyQuota.count)))
                : 0,
            }
          : { date: '', count: 0 };
      if (!Array.isArray(state.memoPartsFound)) state.memoPartsFound = [];
      if (!Array.isArray(state.radioPartsInstalled)) state.radioPartsInstalled = [];
      if (!Array.isArray(state.coreChipsInstalled)) state.coreChipsInstalled = [];

      const rawChatLog = saved.zeroChatLog;
      state.zeroChatLog = Array.isArray(rawChatLog) && rawChatLog.length
        ? rawChatLog.filter((entry) => entry && typeof entry === 'object' && (entry.role === 'user' || entry.role === 'zero'))
        : [
            {
              role: 'zero',
              text: '충전 단말기 대기 중 — 연결이 확인되면 개인 보안 작업실 전담 AI [ZERO] 가 활성화됩니다.',
            },
          ];

      const seedCount = Array.isArray(SCENES_DATA.SEEDS) ? SCENES_DATA.SEEDS.length : 1;
      if (typeof state.seedId !== 'number' || state.seedId < 0 || state.seedId >= seedCount) {
        state.seedId = 0;
      }
      state.consumedItems = new Set(Array.isArray(saved.consumedItems) ? saved.consumedItems : []);
      if (!Array.isArray(state.items)) state.items = [];
      if (!Array.isArray(state.notes)) state.notes = [];
      if (!Array.isArray(state.breakers) || state.breakers.length !== 4) state.breakers = [false, false, false, false];
      if (!Array.isArray(state.dialValues) || state.dialValues.length !== 3) state.dialValues = [0, 0, 0];
      if (!Array.isArray(state.jugs) || state.jugs.length !== 4) state.jugs = [16, 0, 0, 0];
      if (!Array.isArray(state.b1ActivePhases) || state.b1ActivePhases.length !== 3) state.b1ActivePhases = [false, false, false];
      if (!Array.isArray(state.financeHopChoices) || state.financeHopChoices.length !== 4) state.financeHopChoices = [null, null, null, null];
      if (!Array.isArray(state.booksOrder) || state.booksOrder.length !== 5) {
        state.booksOrder = SCENES_DATA.booksInitial.map((b) => ({ ...b }));
      }
      if (!Array.isArray(state.magicGrid) || state.magicGrid.length !== 25) {
        state.magicGrid = SCENES_DATA.getSeed(state.seedId).magicGrid.map((c) => ({ ...c }));
      }
      state.restoredEvidence = {
        crumpled_alibi: Boolean(saved.restoredEvidence?.crumpled_alibi),
        patch_sheet: Boolean(saved.restoredEvidence?.patch_sheet),
        film_reel: Boolean(saved.restoredEvidence?.film_reel),
        zero_discard_order: Boolean(saved.restoredEvidence?.zero_discard_order),
        kernel_patch_note: Boolean(saved.restoredEvidence?.kernel_patch_note),
      };
      if (!state.patchVeilValues || typeof state.patchVeilValues !== 'object') {
        state.patchVeilValues = { ir: 10, emi: 20, mag: 80 };
      } else {
        const toFiniteOr = (v, fallback) => {
          const n = Number(v);
          return Number.isFinite(n) ? n : fallback;
        };
        state.patchVeilValues = {
          ir: toFiniteOr(state.patchVeilValues.ir, 10),
          emi: toFiniteOr(state.patchVeilValues.emi, 20),
          mag: toFiniteOr(state.patchVeilValues.mag, 80),
        };
      }
      if (!state.submittedByRound || typeof state.submittedByRound !== 'object') {
        state.submittedByRound = {};
      }
      if (!Array.isArray(state.submittedEvidences)) state.submittedEvidences = [];
      if (!Array.isArray(state.stanceHistory)) state.stanceHistory = [];
      if (state.selectedItem && !state.items.includes(state.selectedItem)) {
        state.selectedItem = null;
      }
      return true;
    } catch (err) {
      console.warn('[save] loadProgress failed:', err);
      return false;
    }
  }

  return {
    ITEMS,
    SCENES_DATA,
    INV_PAGE_SIZE,
    MAX_ALERT_LEVEL,
    PURSUIT_DURATION_SEC,
    WRONG_TIME_PENALTY_SEC,
    LOCKED_CLUE_MSG,
    EVIDENCE_IDS,
    MUTE_KEY,
    SAVE_KEY,
    MANUAL_SAVE_KEY,
    state,
    getCurSeed,
    addNote,
    isNoteUsed,
    registerMistake,
    triggerBadEnding,
    renderTimer,
    saveProgress,
    saveManualProgress, hasManualSave, clearManualSave,
    loadProgress,
  };
})();
