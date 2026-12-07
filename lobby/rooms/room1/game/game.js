/* 프로토콜 제로-데이 : 도구/증거품 분리 인벤토리 + 고난도 광학(코어 6개)·유압(4탱크 10L) + 5x5 마방진 클라이맥스 */
(function () {
  const ITEMS = window.ROOM1_ITEMS;
  const RECIPES = window.ROOM1_RECIPES;
  const SCENES_DATA = window.ROOM1_SCENES;
  const $ = (id) => document.getElementById(id);

  const INV_PAGE_SIZE = 7;
  const MAX_ALERT_LEVEL = 3;
  const LOCKED_CLUE_MSG = '아직, 관련 증거를 얻지 못한 것 같아…';
  const EVIDENCE_IDS = ['crumpled_alibi', 'patch_sheet', 'film_reel', 'zero_discard_order'];

  /* 게임 전체 진행 상태 */
  const state = {
    scene: 'f1_south',
    uvOn: false,
    items: [],
    consumedItems: new Set(),
    selectedItem: null,
    invTab: 'tool', // 'tool' | 'evidence'
    invPage: 0,
    notes: [],

    /* 시간 & 보안 경계 레벨 시스템 */
    elapsedSec: 0,
    pursuitActive: false,
    timeLeft: 2100,
    alertLevel: 0,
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
        text: '파트너, 무사히 깨어나셨군요! 저는 오피스텔 전담 AI 비서 ZERO입니다. 해커 [PHANTOM] 이 침입해 김재윤 씨에게 누명을 씌우고 오피스텔을 봉쇄했습니다. 탈출 후 경찰서 유도 심문을 돌파할 ① 김재윤 씨의 무죄 증거 2종과 ② PHANTOM의 유죄 증거 2종을 현장에서 채증해 주세요! (수집한 증거품은 하단 [⚖️ 증거품] 탭에 자동 분리 보관됩니다.)',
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
    magicGrid: [
      { val: 17, locked: true },  { val: 0, locked: false },  { val: 1, locked: true },   { val: 8, locked: true },   { val: 0, locked: false },
      { val: 0, locked: false },  { val: 5, locked: true },   { val: 7, locked: true },   { val: 0, locked: false },  { val: 16, locked: true },
      { val: 4, locked: true },   { val: 0, locked: false },  { val: 13, locked: true },  { val: 20, locked: true },  { val: 0, locked: false },
      { val: 10, locked: true },  { val: 12, locked: true },  { val: 0, locked: false },  { val: 21, locked: true },  { val: 3, locked: true },
      { val: 0, locked: false },  { val: 18, locked: true },  { val: 25, locked: true },  { val: 0, locked: false },  { val: 9, locked: true },
    ],
    deepCoreReassembled: false,

    /* 1F 남쪽 탈출구 & 경찰서 유도 심문 */
    breakers: [false, false, false, false],
    powerRestored: false,
    doorOpened: false,
    policeRound: 0,
    policeMistakes: 0,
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
      case 'clue_poster_dial':
      case 'clue_tape_dial':
        return state.cabinetOpened;
      case 'clue_uv_circuit':
        return state.atticDialOpened;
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

  function triggerBadEnding(reasonTitle, reasonDesc) {
    if (state.gameOver || state.cleared) return;
    state.gameOver = true;
    localStorage.removeItem(SAVE_KEY);
    FX.alarm();
    closeModal();
    say(`🚨 [BAD ENDING: ${reasonTitle}] ${reasonDesc}`, 'SYSTEM');
    openModal(`🚨 BAD ENDING — ${reasonTitle}`, `
      <div class="card-box" style="border-color:var(--danger)">
        <h3 style="color:var(--danger)">작전 실패: ${reasonTitle}</h3>
        <p>${reasonDesc}</p>
        <button class="btn-primary" id="retryBadEndBtn" style="width:100%;margin-top:12px">↺ 처음부터 다시 수사하기</button>
      </div>
    `, (body) => {
      body.querySelector('#retryBadEndBtn').onclick = () => location.reload();
    });
    setTimeout(() => {
      window.parent.postMessage({ type: 'escape-fail', reason: reasonTitle }, '*');
    }, 2000);
  }

  const FX = {
    click: () => playTone(620, 'sine', 0.06, 0.08),
    success: () => { playTone(523, 'triangle', 0.12); setTimeout(() => playTone(659, 'triangle', 0.12), 100); setTimeout(() => playTone(784, 'triangle', 0.22), 200); },
    error: () => {
      playTone(180, 'sawtooth', 0.25, 0.15);
      triggerShake(false);
      state.alertLevel++;
      if (state.pursuitActive) {
        state.timeLeft = Math.max(0, state.timeLeft - 45);
      }
      renderTimer();
      if (state.alertLevel >= MAX_ALERT_LEVEL) {
        triggerBadEnding(
          '보안 시스템 영구 락다운',
          '과도한 오답 시도로 은신처 방어 프로토콜이 영구 잠금 모드로 전환되었습니다.'
        );
      }
    },
    alarm: () => { playTone(880, 'sawtooth', 0.18, 0.18); setTimeout(() => playTone(580, 'sawtooth', 0.25, 0.18), 180); triggerShake(true); },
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

  function renderTimer() {
    const el = $('policeTimer');
    if (!el) return;
    if (!state.pursuitActive) {
      const m = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
      const s = String(state.elapsedSec % 60).padStart(2, '0');
      el.textContent = `🔍 수사 경과 ${m}:${s} | ⚠️ 경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL}`;
      el.classList.toggle('urgent', state.alertLevel >= 2);
    } else {
      const m = String(Math.floor(state.timeLeft / 60)).padStart(2, '0');
      const s = String(state.timeLeft % 60).padStart(2, '0');
      el.textContent = `🚨 역추적 카운트다운: ${m}:${s} | ⚠️ LV.${state.alertLevel}/${MAX_ALERT_LEVEL}`;
      el.classList.add('urgent');
    }
  }

  setInterval(() => {
    if (state.cleared || state.gameOver || state.doorOpened) return;
    if (!state.pursuitActive) {
      state.elapsedSec++;
      renderTimer();
    } else if (state.timeLeft > 0) {
      state.timeLeft--;
      renderTimer();
      if (state.timeLeft === 0) {
        triggerBadEnding(
          'PHANTOM 데이터 덮어쓰기 완료',
          '제한 시간이 초과되어 PHANTOM이 김재윤의 누명 로그를 수사국 메인 서버에 영구 등록했습니다.'
        );
      }
    }
  }, 1000);

  const SAVE_KEY = 'protocol_zeroday_v13';
  function saveProgress() {
    if (state.gameOver || state.cleared) return;
    try {
      const serializable = { ...state, consumedItems: Array.from(state.consumedItems) };
      localStorage.setItem(SAVE_KEY, JSON.stringify(serializable));
    } catch (e) {}
  }
  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      if (saved.cleared || saved.gameOver || (saved.pursuitActive && saved.timeLeft <= 0)) return false;
      Object.assign(state, saved, { consumedItems: new Set(saved.consumedItems || []) });
      $('noteCnt').textContent = state.notes.length;
      renderTimer();
      return true;
    } catch (e) { return false; }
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
    if (state.pursuitActive) b.textContent = '4~6막: 🚨 PHANTOM 역추적 & 긴급 탈출';
    else if (state.vaultUnlocked || state.b1Unlocked) b.textContent = '3막: 금고실 & 지하 서버실';
    else if (state.atticUnlocked) b.textContent = '2막: 2층 다락방 & 현장 채증';
    else b.textContent = '1막: 은신처 정밀 조사';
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
    const osBtn = $('openOsBtn');
    osBtn.classList.remove('hidden');
    osBtn.textContent = '🎙️ 파트너 AI ZERO';
    $('uvToggleBtn').classList.toggle('hidden', !hasItem('uv_light'));
  }

  function renderNavigation() {
    const sc = SCENES_DATA.scenes[state.scene];
    const isSingle = Boolean(sc.isSingleView);
    $('navLeft').classList.toggle('hidden', isSingle);
    $('navRight').classList.toggle('hidden', isSingle);
    $('navBack').classList.toggle('hidden', !isSingle);
    if (isSingle) $('navBack').textContent = sc.backLabel || '↩ 나가기';

    $('tabF2').classList.toggle('hidden', !state.atticUnlocked);
    $('tabB1').classList.toggle('hidden', !state.b1Unlocked);

    document.querySelectorAll('#floorTabs button').forEach((b) => {
      b.classList.toggle('on', b.dataset.floor === sc.floor);
    });

    const comp = $('compass');
    const floor = SCENES_DATA.floors[sc.floor];
    let buttons = floor.order.map((sid) => {
      const s = SCENES_DATA.scenes[sid];
      return `<button data-scene="${sid}" class="${state.scene === sid ? 'on' : ''}">${s.dir}</button>`;
    }).join('');
    if (sc.floor === 'f1' && state.vaultUnlocked) {
      buttons += `<button data-scene="f1_vault" class="vault-tab${state.scene === 'f1_vault' ? ' on' : ''}">🔐 개인금고실</button>`;
    }
    if (sc.floor === 'b1' && state.deepCoreUnlocked) {
      buttons += `<button data-scene="b1_core" class="vault-tab${state.scene === 'b1_core' ? ' on' : ''}">🧬 심층코어</button>`;
    }
    comp.innerHTML = buttons;
  }

  function renderUV() {
    const active = hasItem('uv_light') && state.uvOn;
    $('viewport').classList.toggle('uv-active', active);
    $('uvLayer').classList.toggle('hidden', !active);
    $('uvToggleBtn').classList.toggle('uv-on', active);
    $('uvToggleBtn').textContent = active ? '🟣 UV 손전등: ON' : '🟣 UV 손전등: OFF';

    if (!active) return;
    const sc = SCENES_DATA.scenes[state.scene];
    loadBg($('uvBg'), sc.uvImage, '');

    if (state.scene === 'f1_north') {
      $('uvClues').innerHTML = `
        <div class="uv-mark" style="left:16%;top:12%">
          <div class="uv-tag">UV FLUORESCENT INK · 1F CORK BOARD</div>
          <div class="uv-code">• 2F 다락방 천장 해치 4자리 자물쇠 번호: <b>7419</b></div>
          <div style="font-size:12px;margin-top:4px;color:#e9d5ff">• 서재 책장 잠금 힌트: 책등 황금 열쇠 그림을 1번→5번 순으로 연결할 것!</div>
        </div>
      `;
      if (!state.uvBoardScanned) {
        FX.success();
        state.uvBoardScanned = true;
        addNote('clue_uv_attic', '2F 다락방 천장 해치 비밀번호', '1F 북쪽 보드 UV 형광 잉크: 2F 다락방 해치 4자리 자물쇠 번호 = [ 7419 ]');
        addNote('clue_uv_bookshelf', '1F 서재 슬라이딩 책장 배열 규칙', '1F 북쪽 보드 UV 형광 잉크: 책등의 황금 열쇠 그림을 1/5 → 5/5 순으로 연결할 것.');
        saveProgress();
        say('UV 손전등으로 코르크 보드를 비췄더니 2F 다락방 해치 번호 [7419] 와 서재 책장 열쇠 힌트가 나타났다!');
      }
    } else if (state.scene === 'f2_west') {
      $('uvClues').innerHTML = `
        <div class="uv-mark" style="left:56%;top:20%">
          <div class="uv-tag">UV FLUORESCENT INK · 2F WHITEBOARD</div>
          <div class="uv-code">좌측 선반 7×5 회로 금고 배선도: <b>좌상단 [⚡IN] 에서 우하단 [OUT] 까지 끊김 없이 연결!</b></div>
        </div>
      `;
      if (!state.uvChalkScanned) {
        FX.success();
        state.uvChalkScanned = true;
        addNote('clue_uv_circuit', '2F 서쪽 7×5 회로 금고 배선도', '2F 화이트보드 UV 스캔: 좌상단 [⚡IN] 부터 우하단 [OUT] 까지 전선 타일을 회전시켜 끊김 없이 연결.');
        saveProgress();
        say('화이트보드에 UV를 비췄더니 좌측 선반 7×5 회로 금고의 배선도가 형광빛으로 떠올랐다!');
      }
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
      const btn = document.createElement('button');

      // 층계 이동 통로(사다리 설치 후 2F 해치, 2F 하강 해치, B1 해치, B1 상승 해치)는 포탈로 표시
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

      btn.innerHTML = `<span class="hs-icon">${icon}</span><span class="hs-label">${labelText}</span>`;
      btn.onclick = () => onHotspot(h.id);
      box.appendChild(btn);
    }
  }

  function isSolved(id) {
    return (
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
      else if (isEvidence) badgeHtml = '<span class="slot-badge" style="background:#d97706">증거</span>';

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

  function onInventorySlotClick(id) {
    state.selectedItem = id;
    renderInventory();

    if (id === 'uv_light') {
      toggleUV();
      return;
    }

    const it = ITEMS[id];
    if (it.combinable) {
      openCombineModal(id);
      return;
    }

    const tag = it.category === 'evidence' ? '경찰서 제출용 핵심 증거품' : '아이템 상세 조사';
    openModal(`${tag} — ${it.name}`, `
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
     🎙️ AI 파트너 ZERO (100% 협력자 Q&A + 채증 현황)
     ========================================================= */
  function openZeroAssistant() {
    const qaList = [
      {
        id: 'q_mission',
        q: '🎙️ "제로, 지금 상황을 정리해 줘. 우리가 경찰서에 가져가야 할 증거가 뭐야?"',
        a: '파트너, 해커 [PHANTOM] 이 05:29 KST에 침입해 김재윤 씨에게 누명을 씌웠습니다. 탈출 후 경찰서 유도 심문을 돌파하려면 다음 4가지 물리 증거가 반드시 필요합니다:\n[김재윤 무죄 증거 2종]\n① 1F 동쪽 바닥 [구겨진 택시 호출 내역서]\n② B1 배선함 [물리적 패치 로그 시트]\n[PHANTOM 유죄 증거 2종]\n③ 1F 개인금고실 [원형 보안 필름 릴]\n④ 2F 공구함 [PHANTOM 관리자 루트 문서]',
      },
      {
        id: 'q_attic',
        q: '🎙️ "제로, 1F 남쪽 천장의 2F 다락방 해치는 어떻게 올라가?"',
        a: '1F 남쪽 우측 대형 책장 뒤 보관함에서 [접이식 나무 사다리] 를 찾아 설치하시고, 1F 북쪽 수사 보드에 UV 손전등을 비춰 확인한 4자리 자물쇠 번호로 해치를 여세요!',
      },
      {
        id: 'q_pursuit',
        q: '🚨 [긴급] "제로, 35분 역추적이 시작됐는데 1F PC가 잠겼어! 어떻게 뚫어?"',
        requiresPursuit: true,
        a: '파트너! PHANTOM이 1F 워크스테이션 세션을 원격 동결했습니다! 당장 2F 다락방 서쪽의 [라디오 수신기] 로 올라가 비상 백업 복구 OTP 6자리를 발급받으신 뒤, 1F PC에 입력해 3단계 악성 패킷을 차단하고 탈출 코드를 뽑아야 합니다!',
      },
      {
        id: 'q_root_bypass',
        q: '🔑 [채증 전달] "제로, 다락방 공구함에서 PHANTOM의 관리자 서명 문서를 찾았어!"',
        requires: 'zero_discard_order',
        a: '훌륭합니다, 파트너! 이 문서에 찍힌 PHANTOM의 암호화 서명 키를 분석해 두었습니다. 경찰서에서 수사관이 "김재윤과 PHANTOM이 한패 아니냐"고 몰아갈 때 이 문서를 제시하면 완벽히 반박할 수 있습니다!',
      },
    ];

    const render = (body) => {
      const evStatus = [
        { id: 'crumpled_alibi',     label: '① [무죄] 택시 호출 내역서' },
        { id: 'patch_sheet',        label: '② [무죄] 물리적 패치 로그 시트' },
        { id: 'film_reel',          label: '③ [유죄] 원형 보안 필름 릴' },
        { id: 'zero_discard_order', label: '④ [유죄] PHANTOM 관리자 문서' },
      ];

      body.innerHTML = `
        <div style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:12px">
          <div style="color:#38bdf8;font-weight:bold;margin-bottom:4px">📁 경찰서 유도 심문 돌파용 4대 핵심 증거 채증 현황:</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
            ${evStatus.map((e) => {
              const ok = hasEverObtained(e.id);
              return `<div style="color:${ok ? '#4ade80' : '#94a3b8'}">${ok ? '✅' : '⬜'} ${e.label}</div>`;
            }).join('')}
          </div>
        </div>
        <div style="background:#020617;border:1px solid #1e293b;border-radius:10px;padding:12px;max-height:200px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:10px">
          ${state.zeroChatLog.map((m) => `
            <div style="align-self:${m.role === 'user' ? 'flex-end' : 'flex-start'};max-width:86%;background:${m.role === 'user' ? '#1d4ed8' : '#0f172a'};border:1px solid ${m.role === 'user' ? '#3b82f6' : '#334155'};padding:8px 12px;border-radius:10px;font-size:13px;line-height:1.45;white-space:pre-line">
              <div style="font-size:11px;color:${m.role === 'user' ? '#bfdbfe' : '#38bdf8'};margin-bottom:3px">${m.role === 'user' ? '나 (파트너)' : '🎙️ AI ZERO (전담 비서)'}</div>
              <div>${m.text}</div>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${qaList.filter((item) => !item.requiresPursuit || state.pursuitActive).map((item) => {
            const locked = item.requires && !hasEverObtained(item.requires);
            return `<button class="btn-ghost" data-qid="${item.id}" style="text-align:left;font-size:13px;padding:9px 12px;${locked ? 'opacity:0.45' : ''}" ${locked ? 'disabled' : ''}>
              ${locked ? '🔒 [채증 필요] 2F 공구함에서 기밀 문서를 먼저 회수하세요' : item.q}
            </button>`;
          }).join('')}
        </div>
      `;

      body.querySelectorAll('[data-qid]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const qObj = qaList.find((x) => x.id === btn.dataset.qid);
          if (!qObj) return;
          state.zeroChatLog.push({ role: 'user', text: qObj.q });
          state.zeroChatLog.push({ role: 'zero', text: qObj.a });
          if (qObj.id === 'q_root_bypass') {
            FX.success();
            state.zeroRootUnlocked = true;
          }
          saveProgress();
          render(body);
        };
      });
    };

    openModal('🎙️ 파트너 AI ZERO', '', render);
  }

  /* =========================================================
     🖥️ 1F 북쪽 트리플 모니터 (워크스테이션 PC)
     ========================================================= */
  function openWorkstationPC() {
    if (!state.tabletUnlocked) {
      const canSolve = state.clockInspected && hasEverObtained('receipts') && hasEverObtained('mug');

      openModal('🖥️ 트리플 모니터 — 워크스테이션 PC 잠금', `
        <div class="card-box">
          <h3>워크스테이션 포렌식 터미널 로그인</h3>
          <div style="display:flex;gap:8px;margin-top:10px">
            <input class="inp mono" id="tabPinInp" maxlength="4" placeholder="4자리 숫자 (HHMM)" inputmode="numeric" />
            <button class="btn-primary" id="tabPinBtn">PC 로그인</button>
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
          if (body.querySelector('#tabPinInp').value.trim() === SCENES_DATA.answers.tabletTimeCode) {
            FX.success();
            state.tabletUnlocked = true;
            cleanupUsedItems();
            renderHotspots();
            renderInventory();
            saveProgress();
            openWorkstationPC();
            say('워크스테이션 PC에 로그인했다! 이제 PC 내부의 네트워크 노드 추적기와 탈출 코드 발급기를 사용할 수 있어.');
          } else {
            FX.error();
            msg.innerHTML = `<div class="err-msg">❌ 로그인 코드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
          }
        };
        body.querySelector('#tabPinBtn').onclick = submit;
        body.querySelector('#tabPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      }, '단말기 결제 시각(영수증)에 타임존 보정(GHT 머그컵)과 로컬 시계 오차(수사 코르크 보드)를 합산한 4자리 시각(HHMM)을 입력하세요.');
      return;
    }

    let pcTab = state.deepCoreReassembled && !state.snifferDone ? 'sniffer' : 'tracker';

    const render = (body) => {
      body.innerHTML = `
        <div style="display:flex;gap:8px;margin-bottom:10px">
          <button class="${pcTab === 'tracker' ? 'btn-primary' : 'btn-ghost'}" id="pcTabTracker" style="flex:1">🌐 네트워크 노드 추적기 ${state.financeTraced ? '✅' : ''}</button>
          <button class="${pcTab === 'sniffer' ? 'btn-primary' : 'btn-ghost'}" id="pcTabSniffer" style="flex:1">📡 탈출 코드 발급기 ${state.snifferDone ? '✅' : ''}</button>
        </div>
        <div id="pcContent"></div>
      `;

      const content = body.querySelector('#pcContent');

      if (pcTab === 'tracker') {
        const canTrace = state.memoSolved && hasEverObtained('contract_copy') && hasEverObtained('cipher_table');
        if (state.financeTraced) {
          content.innerHTML = `
            <div class="card-box" style="border-color:var(--ok)">
              <h3 style="color:var(--ok)">✅ 정상 승인 노드 4단계 추적 완료</h3>
              <p class="mono" style="font-size:18px;color:var(--cyan)">추출된 금고 2차 PIN 코드: <b>4829</b></p>
            </div>
          `;
        } else if (!canTrace) {
          content.innerHTML = `
            <div class="card-box">
              <h3>🌐 네트워크 보안 노드 역추적기</h3>
              <p class="err-msg">🔒 정상 노드를 판별할 3가지 검증 단서(파쇄 메모 조각, 기밀 계약서 사본, 중계 노드 무결성 검증표)가 모두 필요합니다.</p>
            </div>
          `;
        } else {
          const curStep = state.financeHopChoices.findIndex((x) => x === null);
          const hop = SCENES_DATA.financeHops[curStep];
          content.innerHTML = `
            <div class="card-box">
              <h3>🌐 중계 노드 추적 (${curStep + 1} / 4단계) — ${hop.inAmount}</h3>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
                ${hop.options.map((opt) => `
                  <button class="btn-ghost" data-acc="${opt.acc}" style="text-align:left;padding:10px">
                    <b class="mono" style="color:var(--cyan)">[${opt.acc}]</b> — ${opt.amount}
                  </button>
                `).join('')}
              </div>
              <div id="hopMsg" style="margin-top:8px"></div>
            </div>
          `;
          content.querySelectorAll('[data-acc]').forEach((btn) => {
            btn.onclick = () => {
              if (btn.dataset.acc === hop.answerAcc) {
                FX.success();
                state.financeHopChoices[curStep] = hop.digit;
                if (curStep === 3) {
                  state.financeTraced = true;
                  addNote('clue_vault_pin', '1F 개인금고실 디지털 금고 2차 PIN', '네트워크 노드 4단계 추적 완료 → 금고 2차 보안 PIN: [ 4829 ]');
                  cleanupUsedItems();
                  renderHotspots();
                  renderInventory();
                  say('4단계 정상 노드 추적을 완료해 금고 PIN [4829] 를 추출했다!');
                }
                saveProgress();
                render(body);
              } else {
                FX.error();
                content.querySelector('#hopMsg').innerHTML = `<div class="err-msg">❌ 위조 또는 만료된 노드입니다! 단서 노트의 3가지 판별 조건을 대조하세요. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
              }
            };
          });
        }
      } else {
        if (state.snifferDone) {
          content.innerHTML = `
            <div class="card-box" style="border-color:var(--ok)">
              <h3 style="color:var(--ok)">✅ 악성 패킷 격리 &amp; 탈출 패스코드 발급 완료!</h3>
              <p class="mono" style="font-size:18px;color:var(--amber)">주 출입 보안문 오버라이드 패스코드: <b>PHANTOM-0419</b></p>
            </div>
          `;
        } else if (!state.deepCoreReassembled) {
          content.innerHTML = `
            <div class="card-box">
              <h3>📡 락다운 해제 코드 발급기</h3>
              <p class="err-msg">🔒 B1 심층 코어 격리실(GATE-4-Tech)에서 5×5 마방진을 풀어 추출한 <b>[원본 서버 해시 로그]</b>가 필요합니다.</p>
            </div>
          `;
        } else if (!state.pcLockdownBypassed) {
          content.innerHTML = `
            <div class="card-box" style="border-color:var(--danger)">
              <h3 style="color:var(--danger)">🚨 PHANTOM 원격 세션 동결 감지!</h3>
              <p style="font-size:13px">PHANTOM이 관리자 세션을 잠갔습니다. <b>2F 다락방 서쪽 라디오 수신기</b>에서 발급한 비상 복구 OTP 6자리를 입력하세요.</p>
              <div style="display:flex;gap:8px;margin-top:8px">
                <input class="inp mono" id="otpInp" maxlength="6" placeholder="비상 OTP 6자리" inputmode="numeric" />
                <button class="btn-primary" id="otpUnlockBtn">세션 복구</button>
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
            if (content.querySelector('#otpInp').value.trim() === SCENES_DATA.answers.recoveryOtp) {
              FX.success();
              state.pcLockdownBypassed = true;
              saveProgress();
              render(body);
              say('비상 복구 OTP 인증 성공! 이제 PHANTOM의 3단계 악성 패킷을 차단하고 탈출 코드를 추출하자!');
            } else {
              FX.error();
              msg.innerHTML = `<div class="err-msg">❌ OTP 6자리가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
            }
          };
        } else {
          const st = SCENES_DATA.packetDefenseStages[state.packetStage];
          const stageHints = [
            '🚨 위조 해시 패킷입니다! B1 심층 코어에서 추출한 [원본 서버 해시 로그]의 SHA256 무결성 검증 채널을 선택하세요.',
            '🚨 시각 불일치 패킷입니다! 1F 개인금고실 [원형 보안 필름 릴]에 찍힌 한국 표준시(05:29:44 KST) 체인을 선택하세요.',
            '🚨 함정 회선입니다! B1 심층 코어 우측 서버 랙에서 확인한 서울지방경찰청 사이버수사대 직통 회선을 선택하세요.'
          ];
          content.innerHTML = `
            <div class="card-box" style="border-color:var(--cyan)">
              <h3 style="color:var(--cyan)">🛡️ ${st.title} (${state.packetStage + 1} / 3단계)</h3>
              <p class="muted" style="font-size:12.5px;margin:4px 0 8px">💡 ${st.cluePrompt}</p>
              <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
                ${st.options.map((opt) => `
                  <button class="btn-ghost" data-pkt="${opt.id}" style="text-align:left;padding:10px;font-size:12.5px">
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
                  addNote('clue_final_passcode', '주 출입 보안문 최종 탈출 패스코드', '악성 패킷 격리 & 원본 해시 인증 완료 → 주 출입 보안문 키패드 코드: [ PHANTOM-0419 ]');
                  cleanupUsedItems();
                  renderHotspots();
                  renderInventory();
                  say('PHANTOM의 악성 패킷을 모두 차단하고 탈출 패스코드 [PHANTOM-0419] 를 확보했다! 이제 1F 남쪽 탈출구로 가자!');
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

    openModal('🖥️ 1F 워크스테이션 PC — 포렌식 터미널', '', render, '네트워크 노드 추적기: 3가지 조건을 모두 만족하는 정상 노드를 선택하세요. / 탈출 코드 발급기: 2F 라디오에서 비상 OTP(6자리)를 받은 뒤 정상 보안 채널 3단계를 선택하세요.');
  }

  /* ---------- 핫스팟 분기 ---------- */
  function onHotspot(id) {
    if (state.gameOver) return;
    FX.click();
    switch (id) {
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
      case 'core_rack_left':   return say('좌측 보조 백업 서버 랙: PHANTOM의 원격 셸이 강제로 비활성화한 흔적이 남아 있다.');
      case 'core_rack_right':  return say('우측 광통신 중계 서버 랙: 수사국 외부 직통 회선이 대기 중이다. 중앙 콘솔에서 5×5 코어 마방진 균형을 맞추자.');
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
    const render = (body) => {
      body.innerHTML = `
        <div class="memo-grid">
          ${state.memoOrder.map((pid, idx) => {
            const p = SCENES_DATA.memoPieces[pid];
            return `<button class="memo-piece${sel === idx ? ' selected' : ''}" draggable="true" data-idx="${idx}">
              <small>${p.tag}</small>${p.text}
            </button>`;
          }).join('')}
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
          if (sel === null) { sel = idx; render(body); }
          else if (sel === idx) { sel = null; render(body); }
          else swap(sel, idx);
        };
        el.ondragstart = () => { dragIdx = idx; };
        el.ondragover = (e) => e.preventDefault();
        el.ondrop = (e) => { e.preventDefault(); if (dragIdx !== null && dragIdx !== idx) swap(dragIdx, idx); };
      });
    };
    openModal('🗑️ 철망 쓰레기통 — 파쇄 메모 복원', '', render, '찢어진 메모 조각 4개를 차례로 클릭하거나 드래그해 문장 순서(A→B→C→D)대로 배열하세요.');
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
      <div class="card-box">
        <h3>🔦 RGB 본체 7×5 광학 인터록 안내</h3>
        <p style="font-size:14px;color:var(--cyan)">
          • 거울 타일(<b>／</b> 또는 <b>＼</b>)을 클릭해 회전시키세요.<br>
          • 레이저가 기판 전체를 S자로 순회하며 <b>6개의 코어(💎)</b>를 모두 관통한 뒤 우하단 <b>수신기(🎯)</b>에 도달해야 합니다.
        </p>
      </div>
    `);
    say('책상 위 노트를 조사해 [📖 광학 회로 노트] 를 챙겼다!');
  }

  /* 7열 × 5행 (35칸) S자 왕복 광학 레이저 거울 반사 퍼즐 (코어 6개) - 최종 검산 완료 */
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

    // 코어 6개 배치
    grid[0][3] = { r: 0, c: 3, type: 'node' }; // 코어 1
    grid[1][6] = { r: 1, c: 6, type: 'node' }; // 코어 2
    grid[2][4] = { r: 2, c: 4, type: 'node' }; // 코어 3
    grid[3][1] = { r: 3, c: 1, type: 'node' }; // 코어 4
    grid[4][3] = { r: 4, c: 3, type: 'node' }; // 코어 5
    grid[3][4] = { r: 3, c: 4, type: 'node' }; // 코어 6

    // 필수 반사 거울 8개 (초기 각도는 일부 틀어져 있음)
    grid[0][6] = { r: 0, c: 6, type: 'mirror', dir: '/' };  // 정답: '\'
    grid[2][6] = { r: 2, c: 6, type: 'mirror', dir: '\\' }; // 정답: '/'
    grid[2][1] = { r: 2, c: 1, type: 'mirror', dir: '\\' }; // 정답: '/'
    grid[4][1] = { r: 4, c: 1, type: 'mirror', dir: '/' };  // 정답: '\'
    grid[4][4] = { r: 4, c: 4, type: 'mirror', dir: '\\' }; // 정답: '/'
    grid[1][4] = { r: 1, c: 4, type: 'mirror', dir: '\\' }; // 정답: '/'
    grid[1][5] = { r: 1, c: 5, type: 'mirror', dir: '/' };  // 정답: '\'
    grid[4][5] = { r: 4, c: 5, type: 'mirror', dir: '/' };  // 정답: '\'

    // 교란용 더미 거울 3개 (경로 외곽에 배치해 방해하지 않음)
    grid[1][0] = { r: 1, c: 0, type: 'mirror', dir: '\\' };
    grid[1][1] = { r: 1, c: 1, type: 'mirror', dir: '/' };
    grid[3][6] = { r: 3, c: 6, type: 'mirror', dir: '/' };

    const traceLaser = () => {
      let r = 0, c = 0, dr = 0, dc = 1;
      const visited = new Set();
      const hitNodes = new Set();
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
        r += dr;
        c += dc;
        if (r < 0 || r >= ROWS || c < 0 || c >= COLS) break;
      }
      return { visited, hitNodes, reachedGoal };
    };

    const render = (body) => {
      const { visited, hitNodes, reachedGoal } = traceLaser();
      const solved = reachedGoal && hitNodes.size === 6;

      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:440px;margin:6px auto 12px;background:#020617;padding:8px;border-radius:8px;border:1px solid #1e293b">
            ${grid.flat().map((cell) => {
              const key = `${cell.r},${cell.c}`;
              const isLit = visited.has(key);
              const isStart = cell.r === 0 && cell.c === 0;
              const isEnd = cell.r === ROWS - 1 && cell.c === COLS - 1;
              let content = isLit ? '·' : '';
              if (cell.type === 'mirror') content = cell.dir === '/' ? '／' : '＼';
              else if (cell.type === 'node') content = hitNodes.has(key) ? '💠' : '💎';
              else if (isStart) content = '▶';
              else if (isEnd) content = reachedGoal ? '✅' : '🎯';

              return `<button data-rc="${key}" style="height:44px;border-radius:5px;border:1px solid ${isLit ? '#38bdf8' : '#334155'};background:${isLit ? 'rgba(56,189,248,0.18)' : '#0f172a'};color:${cell.type === 'mirror' ? '#fbbf24' : '#38bdf8'};font-size:16px;font-weight:bold;cursor:${cell.type === 'mirror' ? 'pointer' : 'default'}">
                ${content}
              </button>`;
            }).join('')}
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
          msg.innerHTML = `<div class="err-msg">❌ 레이저가 6개의 코어를 모두 지나 수신기(🎯)에 닿아야 합니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🖲️ 우측 RGB 본체 — 7×5 광학 레이저 반사 (코어 6개)', '', render, '교란 거울을 피해 필요한 거울(／, ＼)만 회전시켜 좌상단 발사기(▶)의 레이저가 코어 6개(💎)를 모두 관통해 우하단 수신기(🎯)에 도달하게 만드세요.');
  }

  function openBoardClock() {
    state.clockInspected = true;
    addNote('clue_board_time', '로컬 시스템 시계 오차 (+15분)', '붉은 실 수사 보드 포스트잇: "이 방의 로컬 시스템 시계는 표준시보다 항상 +15분 빠르게 설정됨"');
    renderHotspots();
    saveProgress();
    openModal('🗓️ 붉은 실 수사 코르크 보드', `
      <div class="card-box">
        <h3>📌 붉은 실 수사망 &amp; 포스트잇</h3>
        <p class="mono" style="font-size:16px;color:var(--amber)">포스트잇 메모: "이 방의 로컬 시스템 시계 오차: <b>+15분</b>"</p>
      </div>
      <div class="card-box">
        <h3>🔍 특수 잉크 반응 구역</h3>
        <p class="muted">${state.uvBoardScanned ? '🟣 UV 반전 완료: 단서 노트에 형광 정보 기록됨' : '특수 자외선(UV) 손전등을 비추면 숨겨진 형광 잉크가 보일 것 같다.'}</p>
      </div>
    `);
  }

  function openDeskSafe() {
    if (state.deskSafeOpened) {
      say('하단 파형 자물쇠 칸은 이미 열려 있다. 안에서 [🔦 방전된 UV 손전등] 을 챙겼다.');
      return;
    }
    const canSolve = state.tabletUnlocked;
    const TARGET_F = 7;
    const TARGET_P = 4;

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
    openModal('🔒 책상 하단 파형 자물쇠 칸', '', render, '붉은색 기준 파형과 시안색 변조 파형이 100% 겹치도록 주파수와 위상 슬라이더를 조절하세요.');
  }

  /* =========================================================
     1F 동쪽 / 서쪽 상호작용
     ========================================================= */
  function openReceipts() {
    if (!hasEverObtained('receipts')) {
      FX.success();
      addItem('receipts');
      addNote('clue_receipt_time', '영수증 단말기 결제 시각', '영수증 1: [02:14] 강남역 카페 / 영수증 2: [02:17] 홍대입구 카페 (단말기 기준 시각)');
      renderHotspots();
      saveProgress();
    }
    openModal('🧾 원형 테이블 메모 &amp; 구겨진 영수증 2장', `
      <div class="card-box">
        <h3>결제 시각 &amp; 장소</h3>
        <p class="mono">• [영수증 1] 02:14 (단말기 표기) · 강남역 카페</p>
        <p class="mono">• [영수증 2] 02:17 (단말기 표기) · 홍대입구 카페</p>
      </div>
    `);
    say('단말기 시각이 해외 기준으로 찍혀 있어! [🧾 구겨진 영수증 2장] 을 챙겼다.');
  }

  function takeFloorPapers() {
    if (hasEverObtained('crumpled_alibi')) {
      say('바닥 구겨진 종이 뭉치는 이미 확인했다. [🗞️ 구겨진 택시 호출 내역서] 는 하단 [⚖️ 증거품] 탭에 보관되어 있다.');
      return;
    }
    FX.success();
    addItem('crumpled_alibi');
    renderHotspots();
    saveProgress();
    say('의자 옆 바닥에서 [🗞️ 구겨진 택시 호출 내역서] 를 찾았다! 김재윤의 무죄를 입증할 첫 번째 핵심 증거품으로 [⚖️ 증거품] 탭에 보관됐어.');
  }

  function openMug() {
    if (!hasEverObtained('mug')) {
      FX.success();
      addItem('mug');
      addNote('clue_mug_timezone', '단말기 타임존 보정 (+3시간)', 'GHT 머그컵 바닥 각인: [단말기 타임존: UTC-3] → 한국 표준시 복원 시 +3시간 보정 필요.');
      renderHotspots();
      saveProgress();
    }
    openModal('☕ GHT 머그컵', `
      <div class="card-box">
        <h3>머그컵 각인 정보</h3>
        <p class="mono" style="font-size:17px;color:var(--cyan)">GHT · K.J.Y · <b>단말기 타임존: UTC-3 (+3시간 보정)</b></p>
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
      <div class="card-box">
        <h3>📋 사내 정보보안감사팀 진상 조사 통지</h3>
        <p class="mono" style="color:var(--amber)">• 감사 대상자: <b>김재윤</b> (시스템 엔지니어)</p>
        <p class="mono" style="color:var(--cyan)">• 코어 비인가 접근 의심 시각: <b>05:29 KST</b></p>
        <p class="muted" style="margin-top:6px">※ 정식 경찰 수사 이관 전 1차 사내 감사 소명 출석 통지서입니다.</p>
      </div>
    `);
    say('사물함 틈에서 [✉️ 보안감사팀 출석 요구서] 를 발견했다! 05:29 KST 코어 접근 건으로 김재윤에게 내부 감사가 걸려 있었어.');
  }

  function openPoster() {
    state.posterInspected = true;
    addNote('clue_poster_note', '영화 포스터 뒷면 Memo', '포스터 모서리 메모: "2F 작업대 보안 배전함은 4점 특수 나사로 고정되어 있다. 정밀 일자 드라이버로 모서리 마모 순서대로 풀 것."');
    renderHotspots();
    saveProgress();
    openModal('🎬 벽면 영화 포스터 액자', `
      <div class="card-box">
        <h3>「BLADE RUNNER SOUS」 액자 뒷면 메모</h3>
        <p class="ok-msg">📝 [2F 작업대 보안 배전함은 4점 특수 나사로 고정되어 있다. 정밀 일자 드라이버로 모서리 마모 순서대로 풀 것.]</p>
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

    const render = (body) => {
      const canSolve = state.uvBoardScanned && hasEverObtained('bios_dongle');

      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:6px 0 12px">
            ${state.booksOrder.map((bk, idx) => `
              <button class="memo-piece${selBookIdx === idx ? ' selected' : ''}" data-bidx="${idx}" style="text-align:center;padding:14px 6px">
                <div style="font-size:26px;margin-bottom:4px">${bk.glyph}</div>
                <small style="color:var(--amber)">${bk.part}</small>
                <b style="font-size:12px;display:block;margin-top:4px">${bk.title}</b>
              </button>
            `).join('')}
          </div>
          <button class="btn-primary" id="checkBooksBtn" style="width:100%">🔓 슬라이딩 레일 잠금 해제</button>
          <div id="booksMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-bidx]').forEach((el) => {
        el.onclick = () => {
          FX.click();
          const idx = Number(el.dataset.bidx);
          if (selBookIdx === null) { selBookIdx = idx; render(body); }
          else if (selBookIdx === idx) { selBookIdx = null; render(body); }
          else {
            [state.booksOrder[selBookIdx], state.booksOrder[idx]] = [state.booksOrder[idx], state.booksOrder[selBookIdx]];
            selBookIdx = null;
            render(body);
          }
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
          say('철커덕— 책등의 황금 열쇠 그림이 하나로 이어지며 1층 비밀 개인금고실 통로가 열렸다!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 책등 문양이 아직 올바른 순서(1/5 → 5/5)로 이어지지 않았습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('📚 서쪽 — 슬라이딩 책장 문양 퍼즐', '', render, '두 권의 책을 차례로 클릭해 위치를 바꾸고, 책등의 황금 열쇠 그림(1/5 → 5/5)을 완성한 뒤 RGB 본체 보안 키로 잠금을 해제하세요.');
  }

  /* =========================================================
     1F 남쪽 사다리 발견 + 천장 해치 4자리 자물쇠 + 최종 탈출구
     ========================================================= */
  function openSouthShelf() {
    if (!hasEverObtained('folding_ladder')) {
      FX.success();
      addItem('folding_ladder');
      renderHotspots();
      saveProgress();
    }
    openModal('🗂️ 우측 대형 책장 & 뒤편 보관함', `
      <div class="card-box">
        <h3>🪜 비상 점검용 접이식 나무 사다리 회수</h3>
        <p class="ok-msg">✅ 책장 옆 틈새에 접혀 있던 <b>[🪜 접이식 나무 사다리]</b> 를 발견해 회수했습니다!</p>
        <p class="mono" style="margin-top:8px">• 백업 바인더 메모: 핵심 서버 백업 자료는 1F 서쪽 슬라이딩 책장 뒤 [비밀 개인금고실] 로 이관됨.</p>
      </div>
    `);
    say('우측 대형 책장 옆 틈새에서 [🪜 접이식 나무 사다리] 를 발견했다! 이제 천장의 2F 다락방 해치에 닿을 수 있겠어.');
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
        if (body.querySelector('#atticPinInp').value.trim() === SCENES_DATA.answers.atticHatchPin) {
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
    }, '1F 북쪽 수사 코르크 보드에 UV 손전등을 비춰 확인한 4자리 자물쇠 번호를 입력하세요.');
  }

  function openSouthSofa() {
    openModal('🛋️ 좌측 가죽 소파 쿠션 틈새', `
      <div class="card-box">
        <h3>소파 방석 아래 숨겨진 비상 메모</h3>
        <p class="mono" style="color:var(--amber)">"LOCKDOWN 해제 절차: 1) 문 좌측 투명 차단기함 전력 복구 → 2) 우측 디지털 키패드에 최종 오버라이드 코드 입력"</p>
      </div>
    `);
    say('가죽 소파 쿠션 틈새에서 보안문 락다운 해제 절차 메모를 확인했다!');
  }

  function openSouthBlueprint() {
    openModal('📄 문 좌측 벽면 배선 설계도 메모', `
      <div class="card-box">
        <h3>LOCKDOWN 방화벽 회로도</h3>
        <p class="muted">주 출입 보안문 좌측의 투명 차단기함(4채널 릴레이)은 B1 서버실의 [물리적 패치 로그 시트]에 기록된 ON/OFF 배열과 일치해야 전력이 인가됩니다.</p>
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
        if (SCENES_DATA.answers.breakerPattern.every((v, i) => state.breakers[i] === v)) {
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
    openModal('⚡ 1F 남쪽 — 보안문 좌측 투명 차단기함', '', render, 'B1 서버실 [물리적 패치 로그 시트]에 기록된 ON/OFF 배열대로 스위치 4개를 설정하세요.');
  }

  function openSouthExit() {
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
        if (v === SCENES_DATA.answers.finalPasscode) {
          FX.success();
          state.doorOpened = true;
          closeModal();
          say('보안문이 열렸다! 이제 경찰서로 향해 수사관의 유도 심문을 돌파하고 무죄·유죄 증거를 제출하자!');
          setTimeout(() => openPoliceInterrogation(), 500);
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 패스코드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
      body.querySelector('#exitPassBtn').onclick = submit;
      body.querySelector('#exitPassInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }, '투명 차단기함 전력을 복구한 뒤, 워크스테이션 PC [탈출 코드 발급기] 에서 얻은 최종 패스코드를 입력하세요.');
  }

  /* =========================================================
     🚓 방탈출 후: 서울지방경찰청 사이버수사대 유도 심문 & 4대 증거 제출
     ========================================================= */
  function openPoliceInterrogation() {
    const rounds = [
      {
        title: '1단계 심문 — 시간대 모순 유도 함정',
        detective: '형사: "김재윤 씨 카드로 02:14에 강남, 3분 뒤인 02:17에 홍대에서 결제됐더군요. 공범에게 카드를 맡겨 알리바이를 꾸민 것 아닙니까?"',
        options: [
          {
            text: 'A. "02:14 강남과 02:17 홍대 영수증을 직접 확인해 주십시오. 다른 곳에 있었습니다." (함정 답변)',
            correct: false,
            failHint: '형사: "3분 만에 강남에서 홍대로 순간이동이라도 했다는 겁니까? 오히려 조작된 알리바이 증거만 내밀었군요!"',
          },
          {
            text: 'B. "영수증은 단말기 타임존(UTC-3) 오류일 뿐, 실제 사건 시각(05:25)에는 강변북로를 이동 중이었습니다."',
            correct: true,
          },
        ],
        requiredEvidence: 'crumpled_alibi',
        successReply: '형사: "…단말기 타임존 오차에 GPS 호출 로그까지 일치하는군. 05:25에 오피스텔에서 12km 떨어진 강변북로에 있었다는 알리바이는 인정하지."',
      },
      {
        title: '2단계 심문 — 폐쇄망 물리 접속 유도 함정',
        detective: '형사: "하지만 오피스텔 지하 비밀 서버실은 외부 인터넷이 차단된 폐쇄망입니다. 결국 방 안에 있던 김재윤 씨 본인이 직접 콘솔을 만진 거잖습니까?"',
        options: [
          {
            text: 'A. "당시 김재윤 씨가 사내 보안감사팀 출석 요구서를 받기 전이라 집에 없었다고 증언할 수 있습니다." (함정 답변)',
            correct: false,
            failHint: '형사: "증언만으로는 폐쇄망 콘솔 접속 기록을 뒤집을 수 없습니다. 물리적 하드웨어 로그를 대십시오!"',
          },
          {
            text: 'B. "사건 시각(05:29)에 지하 서버실 물리 콘솔에 직접 접속한 기록 자체가 0건입니다."',
            correct: true,
          },
        ],
        requiredEvidence: 'patch_sheet',
        successReply: '형사: "하드웨어 패치 로그 시트상 05:29 물리 콘솔 입력이 0건이라니… 그렇다면 직접 콘솔 앞에 서지 않았다는 뜻이군."',
      },
      {
        title: '3단계 심문 — 외부 침입 진범 추궁',
        detective: '형사: "물리 접속이 없었다면 대체 누가 그 폐쇄망을 뚫고 코어를 조작했단 말입니까? 유령이라도 침입했다는 겁니까?"',
        options: [
          {
            text: 'A. "제3의 외부 발신 노드(PHANTOM-NODE-04)가 05:29:44에 원격 우회 침입한 백업 기록이 있습니다."',
            correct: true,
          },
          {
            text: 'B. "오피스텔 커피 머그컵에 적힌 타임존 오차 때문에 서버가 오작동한 것입니다." (함정 답변)',
            correct: false,
            failHint: '형사: "단순 시간 오차로 보안 코어 해시가 변조될 리 없지 않습니까! 실제 침입 흔적을 가져오십시오!"',
          },
        ],
        requiredEvidence: 'film_reel',
        successReply: '형사: "아날로그 백업 필름에 외부 발신 노드 [PHANTOM-NODE-04] 의 침입 타임스탬프가 선명하게 찍혀 있군!"',
      },
      {
        title: '4단계 심문 — 공범 몰아가기 최종 함정',
        detective: '형사: "좋습니다. 그렇다면 그 PHANTOM이라는 해커가 김재윤 씨와 한패이거나, 김재윤 씨가 사주한 공범일 가능성도 있지 않습니까?"',
        options: [
          {
            text: 'A. "김재윤 씨의 지문이나 DNA가 검출되지 않았으니 공범이 아닙니다." (함정 답변)',
            correct: false,
            failHint: '형사: "원격 해킹 공범 여부는 지문으로 가려지지 않습니다. PHANTOM이 단독으로 누명을 씌웠다는 물증을 대십시오!"',
          },
          {
            text: 'B. "PHANTOM이 독자적으로 관리자 권한을 탈취하고 김재윤에게 누명을 씌우려 한 서명 지시서가 있습니다."',
            correct: true,
          },
        ],
        requiredEvidence: 'zero_discard_order',
        successReply: '형사: "PHANTOM의 단독 서명 키와 누명 조작 명령서까지 확보했단 말입니까… 완벽합니다. 김재윤 씨의 무혐의와 진범 검거 영장을 즉시 발부하겠습니다!"',
      },
    ];

    const availableItems = [
      'crumpled_alibi',
      'patch_sheet',
      'film_reel',
      'zero_discard_order',
      'receipts',
      'audit_notice',
      'mug',
    ].filter((id) => hasEverObtained(id));

    let chosenOptIdx = null;
    let chosenItemId = null;

    const render = (body) => {
      const r = rounds[state.policeRound];
      body.innerHTML = `
        <div class="card-box" style="border-color:var(--cyan)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <h3 style="margin:0;color:var(--cyan)">(${state.policeRound + 1} / 4단계) ${r.title}</h3>
            <span class="mono" style="font-size:12px;color:${state.policeMistakes >= 2 ? 'var(--danger)' : 'var(--amber)'}">실수: ${state.policeMistakes} / 3회</span>
          </div>
          <p style="background:#020617;border-left:3px solid #ef4444;padding:9px 12px;border-radius:6px;font-size:13.5px;margin:8px 0">
            ${r.detective}
          </p>

          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
            ${r.options.map((opt, idx) => `
              <button class="btn-ghost" data-opt="${idx}" style="text-align:left;padding:8px 10px;font-size:12.5px;border-color:${chosenOptIdx === idx ? '#38bdf8' : '#334155'};background:${chosenOptIdx === idx ? 'rgba(56,189,248,0.16)' : '#0f172a'}">
                ${opt.text}
              </button>
            `).join('')}
          </div>

          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:10px">
            ${availableItems.map((id) => {
              const it = ITEMS[id];
              const isEv = it.category === 'evidence';
              return `<button class="btn-ghost" data-ev="${id}" style="text-align:left;padding:7px 9px;font-size:12px;border-color:${chosenItemId === id ? '#22c55e' : (isEv ? '#f59e0b' : '#334155')};background:${chosenItemId === id ? 'rgba(34,197,94,0.16)' : '#0f172a'}">
                ${it.icon} ${it.name} ${isEv ? '<span style="color:#fbbf24">[증거품]</span>' : ''}
              </button>`;
            }).join('')}
          </div>

          <button class="btn-primary" id="policeAnswerBtn" style="width:100%;margin-top:12px">⚖️ 반박 진술 및 증거 제출</button>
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
          fb.innerHTML = `<div class="err-msg">❌ 반박 진술과 제출할 물리 증거를 모두 선택하세요.</div>`;
          return;
        }
        const optObj = r.options[chosenOptIdx];
        if (!optObj.correct) {
          FX.alarm();
          state.policeMistakes++;
          if (state.policeMistakes >= 3) {
            triggerBadEnding(
              '유도 심문 함정 빠짐 (공범 기소)',
              '수사관의 유도 심문에 3회 말려들어 진술의 신빙성을 잃고 김재윤의 공범으로 구속되었습니다.'
            );
            return;
          }
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="err-msg">🚨 ${optObj.failHint} (실수 ${state.policeMistakes}/3)</div>`;
          return;
        }
        if (chosenItemId !== r.requiredEvidence) {
          FX.alarm();
          state.policeMistakes++;
          if (state.policeMistakes >= 3) {
            triggerBadEnding(
              '증거 제출 실패 (무죄 입증 불발)',
              '논리에 맞는 핵심 물리 증거를 제시하지 못해 수사관의 의심을 해소하지 못했습니다.'
            );
            return;
          }
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="err-msg">🚨 형사: "방금 하신 주장을 뒷받침하려면 그 증거가 아니라 다른 물리 증거가 필요할 텐데요?" (실수 ${state.policeMistakes}/3)</div>`;
          return;
        }

        FX.success();
        state.policeRound++;
        chosenOptIdx = null;
        chosenItemId = null;

        if (state.policeRound >= rounds.length) {
          state.cleared = true;
          localStorage.removeItem(SAVE_KEY);
          closeModal();
          say('해냈다, 제로! 수사관의 유도 심문을 모두 돌파하고 재윤이의 무죄와 PHANTOM의 유죄를 완벽히 입증했어!');
          openModal('🏆 TRUE ENDING — 무죄 입증 & 진범 PHANTOM 검거 완료', `
            <div class="card-box" style="border-color:var(--ok)">
              <h3 style="color:var(--ok)">🎉 작전 대성공: 김재윤 무혐의 석방 &amp; PHANTOM 전국 지명수배</h3>
              <p>${r.successReply}</p>
              <p class="mono" style="color:var(--cyan);margin-top:8px">
                • 입증된 무죄 증거: 구겨진 택시 호출 내역서, 물리적 패치 로그 시트<br>
                • 입증된 유죄 증거: 원형 보안 필름 릴, PHANTOM 관리자 루트 문서
              </p>
              <button class="btn-primary" id="trueEndReloadBtn" style="width:100%;margin-top:12px">↺ 처음부터 다시 플레이</button>
            </div>
          `, (endBody) => {
            endBody.querySelector('#trueEndReloadBtn').onclick = () => location.reload();
          });
          setTimeout(() => {
            window.parent.postMessage({ type: 'escape-clear' }, '*');
          }, 1500);
        } else {
          say(r.successReply);
          render(body);
          body.querySelector('#policeFeedback').innerHTML = `<div class="ok-msg">✅ ${r.successReply}</div>`;
        }
      };
    };

    openModal('🚓 서울지방경찰청 사이버수사대 — 심문실', '', render, '수사관의 유도 심문 함정을 피하는 반박 논리 1개와 이를 뒷받침하는 채증 증거 1개를 각각 선택한 뒤 제출하세요.');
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
      <div class="card-box">
        <h3>아날로그 마이크로필름 백업 판독</h3>
        <p class="mono" style="color:var(--cyan)">• 침입 시각: <b>05:29:44 KST</b></p>
        <p class="mono" style="color:var(--amber)">• 외부 발신 노드: <b>PHANTOM-NODE-04</b></p>
      </div>
    `);
    say('선반 우측에서 [🎞️ 원형 보안 필름 릴] 을 회수했다! 진범 PHANTOM의 원격 침입을 입증할 유죄 증거품으로 [⚖️ 증거품] 탭에 보관됐어.');
  }

  function openVaultBioSafe() {
    if (state.vaultBioOpened) {
      say('좌측 디지털 금고는 이미 열려 있다. 안에서 [🗝️ 복호화 동글] 을 챙겼다.');
      return;
    }
    const canSolve = state.vaultKeyUsed && state.financeTraced;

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
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (body.querySelector('#vaultPinInp').value.trim() === SCENES_DATA.answers.vaultSecondPin) {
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
    openModal('🔐 좌측 디지털 금고', '', render, '2F 회로 금고에서 얻은 오버라이드 키를 먼저 꽂은 뒤, 1F PC [네트워크 노드 추적기] 완료 후 얻은 4자리 PIN을 입력하세요.');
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
        <div class="card-box">
          <h3>화이트보드 수식 &amp; 다이어그램</h3>
          <p class="mono" style="filter:blur(2px);user-select:none">f(x) = 1/8 ... Δ = 11/√3 ... 1.5x / 104.7 MHz</p>
          <p class="err-msg">👓 보드 구석의 핵심 주석이 너무 작고 흐릿하게 적혀 있어 맨눈으로는 읽히지 않는다… 도수 안경이 필요할 것 같다.</p>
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
      <div class="card-box">
        <h3>👓 미세 수식 판독 결과</h3>
        <p class="mono" style="font-size:16px;color:var(--cyan)">• 변조 무전 복조 배속: <b>1.5x</b><br>• 수신 대역폭 주파수: <b>104.7 MHz</b></p>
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
      <div class="card-box">
        <h3>📊 중계 노드 무결성 검증표</h3>
        <p class="mono" style="font-size:14px;color:var(--amber)">
          • 유효 서명 접두사: <b>SIG-0x9A</b> 또는 <b>SIG-0x4F</b><br>
          • 만료된 더미 키(차단 대상): <b>SIG-0x00</b>
        </p>
      </div>
    `);
    say('매트리스 베개 밑을 들춰 [📊 중계 노드 무결성 검증표] 를 찾아냈다! 워크스테이션 PC 노드 추적기에서 정상 노드를 가려낼 핵심 단서야.');
  }

  function openCassette() {
    if (state.pursuitActive && state.deepCoreReassembled) {
      if (!state.emergencyOtpIssued) {
        FX.success();
        state.emergencyOtpIssued = true;
        addNote('clue_emergency_otp', '1F PC 세션 복구 비상 OTP (6자리)', '2F 비상 백업 라우터 발급 OTP: [ 892410 ] (1F 워크스테이션 PC 탈출 코드 발급기에 입력)');
        renderHotspots();
        saveProgress();
      }
      openModal('🚨 우측 라디오 수신기 — 비상 백업 라우터', `
        <div class="card-box" style="border-color:var(--ok)">
          <h3 style="color:var(--ok)">📡 비상 백업 복구 OTP 발급 완료</h3>
          <p class="mono" style="font-size:22px;color:var(--amber);text-align:center;margin:10px 0">OTP 코드: <b>892410</b></p>
          <p class="muted" style="font-size:12.5px">이 6자리 코드를 1F 워크스테이션 PC [탈출 코드 발급기]에 입력해 원격 동결을 해제하세요.</p>
        </div>
      `);
      say('비상 백업 라우터에서 6자리 복구 OTP [892410] 을 발급받았다! 어서 1F 북쪽 워크스테이션 PC로 돌아가자!');
      return;
    }

    if (state.tapeRestored) {
      say('복조된 무전 녹음 음성: "…다락방 로터리 다이얼 공구함 번호는 14 - 28 - 09 로 변경 완료했다…"');
      return;
    }
    const canSolve = hasEverObtained('freq_memo');

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <div style="display:flex;gap:10px;margin:4px 0 12px;flex-wrap:wrap">
            <div>
              <label class="muted" style="display:block;font-size:12px">복조 배속</label>
              <select class="inp mono" id="tapeSpdSel">
                ${['0.5x', '1.0x', '1.5x', '2.0x'].map((s) => `<option value="${s}" ${state.tapeSpeed === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="muted" style="display:block;font-size:12px">대역폭 주파수 (MHz)</label>
              <input class="inp mono" id="tapeFreqInp" value="${state.tapeFreq}" placeholder="예: 104.7" />
            </div>
          </div>
          <button class="btn-primary" id="playTapeBtn" style="width:100%">▶ 무전 신호 복조</button>
          <div id="tapeMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelector('#playTapeBtn').onclick = () => {
        state.tapeSpeed = body.querySelector('#tapeSpdSel').value;
        state.tapeFreq = body.querySelector('#tapeFreqInp').value.trim();
        const msg = body.querySelector('#tapeMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (state.tapeSpeed === SCENES_DATA.answers.tapeSpeed && state.tapeFreq === SCENES_DATA.answers.tapeFreq) {
          FX.success();
          state.tapeRestored = true;
          addItem('cassette_tape');
          addNote('clue_tape_dial', '감청 무전 녹음 (공구함 다이얼 번호)', '복조된 무전 녹음: "2F 동쪽 로터리 다이얼 공구함 번호: [ 14 - 28 - 09 ]"');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('라디오 신호가 선명하게 복원되며 [📼 감청 무전 테이프] 를 확보했다! 다이얼 번호가 14 - 28 - 09 라고 말하고 있어!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 치지직— 주파수가 어긋나 음성이 뭉개집니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('📻 우측 라디오 수신기 2대', '', render, '2F 북쪽 수식 화이트보드에서 해독한 복조 배속과 대역폭 주파수(MHz)를 맞추세요.');
  }

  function openArchives() {
    if (!hasEverObtained('damaged_badge')) {
      FX.success();
      addItem('damaged_badge');
      addNote('clue_badge_screw', '2F 배전함 나사 해제 순서', '훼손된 출입증 마모 순서: [ 1:좌하(BL) → 2:우상(TR) → 3:좌상(TL) → 4:우하(BR) ]');
      renderHotspots();
      saveProgress();
    }
    openModal('📦 종이 아카이브 박스 4개', `
      <div class="card-box">
        <h3>📦 PROJECT NEBULA 박스 조사</h3>
        <p class="mono">• 05:10 — 암호화 USB 개인금고실 은닉 완료</p>
        <p class="mono">• 05:15 — 김재윤 건물 외부 출타</p>
        <p class="mono">• 05:29 — 제3자(PHANTOM) B1 코어 원격 침입 개시</p>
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
      <div class="card-box">
        <h3>📐 B1 지하 비밀 서버실 물리 방화벽 해제 설계도</h3>
        <p class="mono" style="font-size:15px;color:var(--cyan)">1) 좌측 냉각수 유압 탱크(12L / 7L / 5L / 3L): 계량 밸브에 정확히 <b>10L</b> 를 맞출 것</p>
        <p class="mono" style="font-size:15px;color:var(--cyan)">2) 우측 3상 논리 회로 패널: HIGH(+5V) 출력을 내는 게이트와 MAIN CORE 사이에 점퍼 케이블 연결</p>
        <p class="mono" style="font-size:15px;color:var(--cyan)">3) 최우측 수동 오버라이드 레버: <b>UP</b> 위치로 당기기</p>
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
      say('철제 공구함은 이미 열려 있다. [📄 PHANTOM 관리자 루트 문서] 는 하단 [⚖️ 증거품] 탭에 보관되어 있다.');
      return;
    }
    const canSolve = state.tapeRestored;

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:4px 0 14px">
            ${state.dialValues.map((val, idx) => `
              <div style="background:#020617;border:1px solid #334155;border-radius:8px;padding:10px;text-align:center">
                <div class="muted" style="font-size:11px;margin-bottom:4px">DIAL #${idx + 1}</div>
                <div class="mono" style="font-size:26px;font-weight:bold;color:var(--amber);margin:4px 0">${String(val).padStart(2, '0')}</div>
                <input type="range" data-dslider="${idx}" min="0" max="39" value="${val}" style="width:100%;margin-bottom:6px" />
                <div style="display:flex;gap:3px;justify-content:center">
                  <button class="btn-ghost" data-dial="${idx}" data-delta="-5" style="padding:3px 6px;font-size:11px">-5</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="-1" style="padding:3px 7px;font-size:11px">-1</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="1" style="padding:3px 7px;font-size:11px">+1</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="5" style="padding:3px 6px;font-size:11px">+5</button>
                </div>
              </div>
            `).join('')}
          </div>
          <button class="btn-primary" id="cabCodeBtn" style="width:100%">🔓 다이얼 걸쇠 해제</button>
          <div id="cabCodeMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-dslider]').forEach((inp) => {
        inp.oninput = () => {
          FX.click();
          const idx = Number(inp.dataset.dslider);
          state.dialValues[idx] = Number(inp.value);
          render(body);
        };
      });

      body.querySelectorAll('[data-dial]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.dial);
          const delta = Number(btn.dataset.delta);
          state.dialValues[idx] = (state.dialValues[idx] + delta + 40) % 40;
          render(body);
        };
      });

      body.querySelector('#cabCodeBtn').onclick = () => {
        const msg = body.querySelector('#cabCodeMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        const ok = SCENES_DATA.answers.dialCombo.every((v, i) => state.dialValues[i] === v);
        if (ok) {
          FX.success();
          state.cabinetOpened = true;
          addItem('zero_discard_order');
          renderHotspots();
          saveProgress();
          closeModal();
          say('철커덕— 로터리 다이얼이 풀리며 [📄 PHANTOM 관리자 루트 문서] 를 획득했다! 진범 PHANTOM 의 유죄를 입증할 두 번째 증거품으로 [⚖️ 증거품] 탭에 보관됐어.');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 다이얼 눈금이 맞지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🧰 바닥 잠긴 철제 공구함 — 로터리 다이얼', '', render, '슬라이더나 -5/+5 버튼으로 3단 번호 자물쇠 눈금을 맞추세요. (2F 서쪽 라디오 수신기 감청 무전 녹음 참고)');
  }

  function takeJumperCable() {
    if (!hasEverObtained('jumper_cable')) {
      FX.success();
      addItem('jumper_cable');
      renderHotspots();
      saveProgress();
    }
    openModal('🔌 좌측 선반 — 점퍼 케이블 &amp; 7×5 회로 연결 금고', `
      <div class="card-box">
        <p class="ok-msg">✅ 선반 위에서 고전압 [🔌 점퍼 케이블] 을 확보했습니다!</p>
        <button class="btn-primary" id="openShelfSafeBtn" style="margin-top:8px;width:100%">⚡ 7×5 회로 파이프 금고 열기</button>
      </div>
    `, (body) => {
      body.querySelector('#openShelfSafeBtn').onclick = () => openAtticDialSafe();
    });
  }

  function openChalkboard() {
    openModal('🧮 우측 벽면 화이트보드', `
      <div class="card-box">
        <h3>7×5 회로 파이프 잠금장치 안내</h3>
        <p class="muted">${state.uvChalkScanned
          ? '🟣 UV 확인 완료: 좌상단 [⚡IN] 부터 우하단 [OUT] 까지 전선 타일을 회전시켜 연결하세요.'
          : '연결 배선도가 특수 형광 잉크로 그려져 있다. UV 손전등을 비춰보면 보일 것 같다.'}</p>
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
    const canSolve = hasItem('screwdriver') && hasEverObtained('damaged_badge');
    const corners = [
      { id: 'TL', label: '좌상 (TL)' },
      { id: 'TR', label: '우상 (TR)' },
      { id: 'BL', label: '좌하 (BL)' },
      { id: 'BR', label: '우하 (BR)' },
    ];

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0 12px">
            ${corners.map((c) => {
              const done = state.ventScrewsUnscrewed.includes(c.id);
              return `<button class="breaker${done ? ' on' : ''}" data-screw="${c.id}" ${done ? 'disabled' : ''}>
                <span>🔩 ${c.label}</span>
                <b>${done ? '해제됨' : '나사 풀기'}</b>
              </button>`;
            }).join('')}
          </div>
          <div id="ventMsg"></div>
        </div>
      `;

      body.querySelectorAll('[data-screw]').forEach((btn) => {
        btn.onclick = () => {
          const msg = body.querySelector('#ventMsg');
          if (!canSolve) {
            showMissingClue(msg);
            return;
          }
          const cid = btn.dataset.screw;
          const expected = SCENES_DATA.answers.ventScrewOrder[state.ventScrewsUnscrewed.length];
          if (cid === expected) {
            FX.click();
            state.ventScrewsUnscrewed.push(cid);
            if (state.ventScrewsUnscrewed.length === 4) {
              FX.success();
              state.ventOpened = true;
              addItem('b1_keycard');
              cleanupUsedItems();
              renderHotspots();
              renderInventory();
              saveProgress();
              closeModal();
              say('4개의 나사를 정확한 순서로 풀어 [💳 B1 비밀 서버실 마스터 키카드] 를 회수했다! 1층 개인금고실 바닥 해치로 내려가자!');
            } else {
              render(body);
            }
          } else {
            FX.error();
            state.ventScrewsUnscrewed = [];
            render(body);
            body.querySelector('#ventMsg').innerHTML = `<div class="err-msg">❌ 찰칵! 자석 걸쇠가 작동해 나사가 다시 잠겼습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
          }
        };
      });
    };
    openModal('🌬️ 좌측 작업대 보안 배전함', '', render, '일자 드라이버를 보유한 상태에서 [훼손된 출입증] 에 표시된 모서리 마모 순서대로 나사 4개를 푸세요.');
  }

  /* =========================================================
     B1 지하 비밀 서버실 (고난도 4탱크 12L/7L/5L/3L -> 10L 목표) & 5x5 마방진
     ========================================================= */
  function openB1Valve() {
    if (state.coolantSet) {
      say('냉각수 유압 밸브는 이미 목표 압력(10L)으로 고정되어 있다.');
      return;
    }
    const caps = [12, 7, 5, 3];
    const names = ['A 탱크 (12L)', 'B 탱크 (7L)', 'C 탱크 (5L)', 'D 탱크 (3L)'];
    let selectedTank = null;
    const canSolve = state.corkboardInspected;

    const render = (body) => {
      const hasTen = state.jugs.includes(10);
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:6px 0 14px">
            ${state.jugs.map((vol, i) => `
              <button class="breaker${selectedTank === i ? ' on' : ''}" data-tank="${i}">
                <span>${names[i]}</span>
                <b style="font-size:20px">${vol}L / ${caps[i]}L</b>
              </button>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-ghost" id="resetJugBtn">↺ 초기 상태(12, 0, 0, 0)</button>
            <button class="btn-primary" id="applyJugBtn" style="flex:1">밸브 압력 고정 (10L 달성 시)</button>
          </div>
          <div id="jugMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-tank]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.tank);
          if (selectedTank === null) {
            selectedTank = idx;
          } else if (selectedTank === idx) {
            selectedTank = null;
          } else {
            const pour = Math.min(state.jugs[selectedTank], caps[idx] - state.jugs[idx]);
            state.jugs[selectedTank] -= pour;
            state.jugs[idx] += pour;
            selectedTank = null;
          }
          render(body);
        };
      });

      body.querySelector('#resetJugBtn').onclick = () => { FX.click(); state.jugs = [12, 0, 0, 0]; selectedTank = null; render(body); };

      body.querySelector('#applyJugBtn').onclick = () => {
        const msg = body.querySelector('#jugMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (hasTen) {
          FX.success();
          state.coolantSet = true;
          renderHotspots();
          saveProgress();
          closeModal();
          say('4개의 유압 탱크(12L·7L·5L·3L)를 계량해 정확히 10L 냉각수 압력을 맞추고 밸브를 고정했다!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 아직 어느 탱크에도 목표 용량(10L)이 맞춰지지 않았습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🌡️ B1 제어실 — 냉각수 유압 밸브 (10L 계량)', '', render, '보낼 탱크와 받을 탱크를 차례로 클릭해 냉각수를 옮겨서, 네 탱크 중 한 곳에 정확히 10L 를 맞추세요.');
  }

  function openB1Wiring() {
    if (state.wiringFixed) {
      say('3상 고전압 배선 패널은 복구 완료되었다. [📋 물리적 패치 로그 시트] 는 하단 [⚖️ 증거품] 탭에 보관되어 있다.');
      return;
    }
    const canSolve = hasItem('jumper_cable');
    let bridgeConnected = null;

    const render = (body) => {
      const isLive = bridgeConnected === 'G2';
      body.innerHTML = `
        <div class="card-box">
          <div class="circuit-board mono" style="font-size:13px">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
              <div>
                <div style="color:#22c55e">● INPUT A [1 / HIGH] ──┐</div>
                <div style="color:#64748b">○ INPUT B [0 / LOW]  ──┴─▶ <b>[AND 게이트]</b></div>
              </div>
              <div class="wire-line" style="width:60px"></div>
              <button class="breaker${bridgeConnected === 'G1' ? ' on' : ''}" data-gate="G1" style="padding:6px 10px">
                ${bridgeConnected === 'G1' ? '🔌 점퍼 연결됨' : '단자 G1 연결'}
              </button>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div>
                <div style="color:#64748b">○ INPUT B [0 / LOW]  ──┐</div>
                <div style="color:#22c55e">● INPUT C [1 / HIGH] ──┴─▶ <b style="color:#38bdf8">[OR 게이트]</b></div>
              </div>
              <div class="wire-line${isLive ? ' live' : ''}" style="width:60px"></div>
              <button class="breaker${bridgeConnected === 'G2' ? ' on' : ''}" data-gate="G2" style="padding:6px 10px">
                ${bridgeConnected === 'G2' ? '🔌 점퍼 연결됨' : '단자 G2 연결'}
              </button>
            </div>
            <div style="margin-top:14px;padding-top:10px;border-top:1px dashed #334155;text-align:center">
              <span style="color:${isLive ? '#22c55e' : '#ef4444'};font-weight:bold">
                ${isLive ? '⚡ [MAIN CORE BUS] : +5V HIGH 통전 성공!' : '⚠ [MAIN CORE BUS] : 전력 미공급 (0V)'}
              </span>
            </div>
          </div>
          <button class="btn-primary" id="fixWireBtn" style="width:100%">⚡ 회로 브릿지 고정 및 패널 개방</button>
          <div id="wireMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-gate]').forEach((btn) => {
        btn.onclick = () => { FX.click(); bridgeConnected = btn.dataset.gate; render(body); };
      });

      body.querySelector('#fixWireBtn').onclick = () => {
        const msg = body.querySelector('#wireMsg');
        if (!canSolve) {
          showMissingClue(msg);
          return;
        }
        if (bridgeConnected === 'G2') {
          FX.success();
          state.wiringFixed = true;
          addItem('patch_sheet');
          addNote('clue_patch_breaker', '남쪽 탈출구 차단기 스위치 배열', '물리적 패치 로그 시트 기록: 탈출 차단기 배열 = [ ON - OFF - ON - ON ]');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('전류가 코어 버스까지 통전되며 [📋 물리적 패치 로그 시트] 를 확보했다! 김재윤의 무죄를 입증할 두 번째 증거품으로 [⚖️ 증거품] 탭에 보관됐어.');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 코어에 전류가 흐르지 않습니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('⚡ 우측 3상 고전압 배선 패널', '', render, 'HIGH(+5V) 출력을 내보내는 논리 게이트 단자에 점퍼 케이블을 연결해 MAIN CORE BUS에 전력을 공급하세요.');
  }

  function openB1Lever() {
    if (state.leverUp) {
      say('레버가 UP 위치로 올라가 정면 메인 서버 코어의 물리적 방화벽이 해제되어 있다.');
      return;
    }
    if (state.coolantSet && state.wiringFixed) {
      FX.success();
      state.leverUp = true;
      renderHotspots();
      saveProgress();
      say('콰앙— 레버를 UP 위치로 당겨 정면 메인 서버 코어의 물리적 방화벽 잠금을 해제했다!');
      return;
    }
    say('냉각수 유압 계량(10L)과 3상 논리 회로 복구를 먼저 완료해야 레버를 당길 수 있다.');
  }

  function openB1Cables() {
    say('수십 가닥의 고속 광케이블이 홀로그램 터미널과 B1 제어실을 잇고 있다.');
  }

  function openB1Terminal() {
    if (!state.leverUp) {
      say('물리적 방화벽이 작동 중이다. 먼저 후면 제어실에서 냉각·전력 시퀀스를 맞춘 뒤 수동 오버라이드 레버를 UP 으로 당기자.');
      return;
    }
    if (state.coreUsbInserted) {
      state.deepCoreUnlocked = true;
      renderNavigation();
      renderHotspots();
      say('이미 해독된 코어 USB가 연결되어 있다! 상단 포탈로 [GATE-4-Tech 심층 코어 격리실] 에 진입하자!');
      return;
    }
    if (hasItem('core_usb')) {
      FX.success();
      state.coreUsbInserted = true;
      state.deepCoreUnlocked = true;
      cleanupUsedItems();
      updateStage();
      renderNavigation();
      renderHotspots();
      renderInventory();
      saveProgress();
      say('해독된 코어 USB가 인식되며 정면 콘솔 뒤편 [GATE-4-Tech 심층 코어 격리실] 문이 열렸다! 들어가서 5×5 코어 마방진을 안정화하자!');
      return;
    }
    say('중앙 메인 서버 터미널의 USB 포트가 대기 중이다. [💿 해독된 코어 USB] 가 필요해.');
  }

  function openDeepCoreConsole() {
    if (state.deepCoreReassembled) {
      say('코어 5×5 주파수 매트릭스가 이미 안정화되었다! 2F 서쪽 라디오 수신기에서 비상 복구 OTP를 받은 뒤 1F 워크스테이션 PC에서 탈출 코드를 발급받자!');
      return;
    }

    const SIZE = 5;
    const TARGET_SUM = 65;
    let selectedCell = state.magicGrid.findIndex((c) => !c.locked);

    const render = (body) => {
      const vals = state.magicGrid.map((c) => c.val);
      const allFilled = vals.every((v) => v >= 1 && v <= 25);
      const uniqueCount = new Set(vals.filter((v) => v > 0)).size;

      let sumsOk = true;
      for (let i = 0; i < SIZE; i++) {
        let rSum = 0;
        let cSum = 0;
        for (let j = 0; j < SIZE; j++) {
          rSum += vals[i * SIZE + j];
          cSum += vals[j * SIZE + i];
        }
        if (rSum !== TARGET_SUM || cSum !== TARGET_SUM) sumsOk = false;
      }
      const isBalanced = allFilled && uniqueCount === 25 && sumsOk;

      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px;max-width:340px;margin:6px auto 12px;background:#020617;padding:10px;border-radius:8px;border:1px solid #1e293b">
            ${state.magicGrid.map((cell, idx) => {
              const isSel = selectedCell === idx;
              return `<button data-mcell="${idx}" style="height:44px;border-radius:6px;border:2px solid ${cell.locked ? '#334155' : (isSel ? '#38bdf8' : '#475569')};background:${cell.locked ? '#1e293b' : (isSel ? 'rgba(56,189,248,0.22)' : '#0f172a')};color:${cell.locked ? '#94a3b8' : '#fbbf24'};font-size:17px;font-weight:bold;cursor:${cell.locked ? 'default' : 'pointer'}">
                ${cell.val || '?'}
              </button>`;
            }).join('')}
          </div>

          <div style="display:grid;grid-template-columns:repeat(9,1fr);gap:4px;max-width:420px;margin:8px auto">
            ${Array.from({ length: 25 }, (_, i) => i + 1).map((num) => {
              const used = vals.includes(num);
              return `<button class="btn-ghost" data-num="${num}" style="padding:6px 0;font-size:12px;font-weight:bold;opacity:${used ? '0.35' : '1'}">${num}</button>`;
            }).join('')}
            <button class="btn-ghost" data-num="0" style="padding:6px 0;font-size:11px;color:#f87171;grid-column:span 2">지우기</button>
          </div>

          <button class="btn-primary" id="coreStabilizeBtn" style="width:100%;margin-top:8px">🧬 코어 동기화 및 원본 로그 추출</button>
          <div id="coreMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-mcell]').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.mcell);
          if (!state.magicGrid[idx].locked) {
            FX.click();
            selectedCell = idx;
            render(body);
          }
        };
      });

      body.querySelectorAll('[data-num]').forEach((btn) => {
        btn.onclick = () => {
          if (selectedCell === null || state.magicGrid[selectedCell].locked) return;
          FX.click();
          state.magicGrid[selectedCell].val = Number(btn.dataset.num);
          render(body);
        };
      });

      body.querySelector('#coreStabilizeBtn').onclick = () => {
        if (isBalanced) {
          FX.alarm();
          state.deepCoreReassembled = true;
          state.phantomHijacked = true;
          state.pursuitActive = true;
          state.timeLeft = 2100;
          renderTimer();
          addItem('raw_hash_log');
          state.zeroChatLog.push({
            role: 'zero',
            text: '🚨 경고! [원본 서버 해시 로그] 추출을 감지한 PHANTOM이 35분 역추적을 개시하고 1F 워크스테이션 PC 세션을 동결했습니다! 지금 즉시 2F 다락방 서쪽 [라디오 수신기] 로 올라가 비상 복구 OTP 6자리를 받은 뒤, 1F PC에서 악성 패킷을 차단하고 탈출하세요!',
          });
          cleanupUsedItems();
          updateStage();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('🚨 원본 해시 추출과 동시에 PHANTOM의 35분 역추적 카운트다운이 시작됐다! 1F PC 잠금을 풀기 위해 먼저 2F 다락방 서쪽 라디오 수신기로 가자!');
        } else {
          FX.error();
          body.querySelector('#coreMsg').innerHTML = `<div class="err-msg">❌ 1~25 숫자를 중복 없이 한 번씩만 사용해 가로·세로 5줄의 합이 모두 65가 되어야 합니다. (경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🧬 GATE-4-Tech 심층 코어 — 5×5 주파수 마방진', '', render, '1부터 25까지 숫자를 중복 없이 한 번씩만 사용해 가로 5줄과 세로 5줄의 합이 모두 65가 되도록 빈칸을 채우세요.');
  }

  /* ---------- 단서 노트 (힌트 전용 + 사용 완료 자동 표시) & 전체 흐름 힌트 ---------- */
  function openNotes() {
    openModal('📋 수집한 단서 노트 (퍼즐 힌트)', state.notes.length
      ? state.notes.map((n) => {
          const used = isNoteUsed(n.key);
          return `<div class="card-box" style="${used ? 'opacity:0.55;border-color:#334155' : 'border-color:rgba(56,189,248,0.45)'}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">
              <h3 style="margin:0;${used ? 'text-decoration:line-through;color:#94a3b8' : ''}">📌 ${n.title}</h3>
              <span class="mono" style="font-size:11px;padding:2px 7px;border-radius:4px;background:${used ? 'rgba(34,197,94,0.16)' : 'rgba(245,158,11,0.16)'};color:${used ? '#4ade80' : '#fbbf24'}">
                ${used ? '✅ 사용 완료' : '미사용 단서'}
              </span>
            </div>
            <p style="margin:0;${used ? 'text-decoration:line-through;color:#94a3b8' : ''}">${n.detail}</p>
          </div>`;
        }).join('')
      : '<p class="muted">아직 발견한 퍼즐 힌트가 없습니다. 주변 사물과 메모를 조사해 보세요.</p>');
  }

  function openHint() {
    let h = '';
    if (!state.tabletUnlocked) h = '1) 1F 북쪽 보드 메모(+15분), 1F 동쪽 영수증(02:14)과 GHT 머그컵(+3시간)을 합산한 0529 로 트리플 모니터 PC에 로그인하세요.';
    else if (!state.rgbBiosUnlocked) h = '2) 1F 북쪽 [광학 회로 노트] 를 조사한 뒤 우측 RGB 본체의 7×5 광학 거울 타일을 회전시켜 레이저가 S자로 왕복하며 코어 6개를 모두 거쳐 수신기에 닿게 만드세요.';
    else if (!state.deskSafeOpened) h = '3) 1F 북쪽 하단 파형 자물쇠 칸에서 주파수(7Hz)·위상(4) 파형을 동기화해 방전된 UV 손전등을 얻으세요.';
    else if (!hasItem('uv_light')) h = '4) 하단 인벤토리에서 [방전된 UV 손전등] 과 [건전지] 를 조합하세요.';
    else if (!state.uvBoardScanned) h = '5) 1F 북쪽에서 [UV 손전등] 을 켜면 2F 다락방 해치 자물쇠 번호(7419)와 서재 책장 열쇠 문양 힌트가 나타납니다.';
    else if (!state.atticUnlocked) h = '6) 1F 남쪽 우측 대형 책장 뒤 보관함에서 [접이식 나무 사다리] 를 회수해 천장 해치에 설치하고 7419 를 입력하세요.';
    else if (!state.vaultUnlocked) h = '7) 1F 서쪽 슬라이딩 책장에서 책등의 황금 열쇠 그림(1/5 → 5/5)이 이어지도록 책을 맞바꾸어 개인금고실을 여세요.';
    else if (!state.tapeRestored) h = '8) 1F 동쪽 [도수 안경] 으로 2F 북쪽 수식 보드(1.5x / 104.7 MHz)를 읽고, 2F 서쪽 라디오 수신기 무전을 복조하세요.';
    else if (!state.cabinetOpened) h = '9) 무전 번호(14 - 28 - 09)로 2F 동쪽 로터리 다이얼 공구함을 열어 [PHANTOM 관리자 루트 문서(유죄 증거②)] 를 회수하세요.';
    else if (!hasEverObtained('override_key')) h = '10) 2F 서쪽 화이트보드에 [UV 손전등] 을 비춘 뒤 좌측 선반의 7×5 회로 파이프 타일을 회전시켜 전원(⚡IN)부터 출구(OUT)까지 연결하세요.';
    else if (!state.vaultBioOpened) h = '11) 1F 쓰레기통 파쇄 메모, 1F 금고실 기밀 계약서, 2F 서쪽 침대 매트리스 검증표의 3가지 조건을 모두 만족하는 노드를 PC [네트워크 노드 추적기] 에서 골라 PIN(4829)을 얻으세요.';
    else if (!hasEverObtained('b1_keycard')) h = '12) 2F 아카이브 박스의 [훼손된 출입증] 마모 순서(좌하→우상→좌상→우하)대로 [일자 드라이버] 로 2F 남쪽 작업대 보안 배전함 나사를 푸세요.';
    else if (!state.leverUp) h = '13) 2F 동쪽 [철제 스패너] 로 1F 금고실 바닥 해치 볼트를 풀고 마스터 키카드로 B1에 진입한 뒤, 4개 유압 탱크(12L·7L·5L·3L)에서 10L 계량·G2 회로([물리적 패치 로그 시트])·레버 UP을 완료하세요.';
    else if (!state.deepCoreReassembled) h = '14) B1 정면 터미널에 [해독된 코어 USB] 를 꽂으면 심층 코어 격리실이 열립니다! 1~25 숫자를 중복 없이 채워 가로·세로 합이 모두 65가 되도록 5×5 마방진을 완성하세요.';
    else if (!state.emergencyOtpIssued) h = '15) [긴급 역추적 발동] 2F 다락방 서쪽의 [라디오 수신기] 로 올라가 비상 백업 복구 OTP 6자리(892410)를 발급받으세요!';
    else if (!state.snifferDone) h = '16) 1F 북쪽 워크스테이션 PC [탈출 코드 발급기] 에 OTP 892410 을 입력해 동결을 풀고, 정상 보안 채널 3단계를 선택해 최종 패스코드(PHANTOM-0419)를 추출하세요.';
    else h = '17) 하단 [⚖️ 증거품] 탭에 4대 증거가 모두 모였는지 확인한 뒤 1F 남쪽 차단기함(ON-OFF-ON-ON) 복구 후 PHANTOM-0419 로 탈출해 경찰서 유도 심문을 돌파하세요!';

    openModal('💡 수사 진행 힌트', `<div class="card-box"><p style="margin:0;font-size:15px">${h}</p></div>`);
  }

  /* ---------- 이벤트 바인딩 ---------- */
  $('navLeft').onclick = () => {
    FX.click();
    const sc = SCENES_DATA.scenes[state.scene];
    const ord = SCENES_DATA.floors[sc.floor].order;
    const i = ord.indexOf(state.scene);
    goScene(ord[(i + ord.length - 1) % ord.length]);
  };
  $('navRight').onclick = () => {
    FX.click();
    const sc = SCENES_DATA.scenes[state.scene];
    const ord = SCENES_DATA.floors[sc.floor].order;
    const i = ord.indexOf(state.scene);
    goScene(ord[(i + 1) % ord.length]);
  };
  $('navBack').onclick = () => {
    FX.click();
    const sc = SCENES_DATA.scenes[state.scene];
    if (sc.backScene) goScene(sc.backScene);
  };

  $('floorTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || !b.dataset.floor) return;
    FX.click();
    const f = b.dataset.floor;
    if (f === 'f1') goScene('f1_north');
    else if (f === 'f2') goScene('f2_north');
    else if (f === 'b1') goScene('b1_back');
  });

  $('compass').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b && b.dataset.scene) {
      FX.click();
      goScene(b.dataset.scene);
    }
  });

  $('openOsBtn').onclick = () => { FX.click(); openZeroAssistant(); };
  $('uvToggleBtn').onclick = toggleUV;
  $('notesBtn').onclick = () => { FX.click(); openNotes(); };
  $('hintBtn').onclick = () => { FX.click(); openHint(); };
  $('modalClose').onclick = closeModal;
  $('modalBackdrop').onclick = (e) => { if (e.target === $('modalBackdrop')) closeModal(); };

  $('viewport').addEventListener('mousemove', (e) => {
    if (!state.uvOn) return;
    const rect = $('viewport').getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    $('uvLayer').style.setProperty('--mx', x.toFixed(1) + '%');
    $('uvLayer').style.setProperty('--my', y.toFixed(1) + '%');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if (!$('modalBackdrop').classList.contains('hidden')) return;
    if (SCENES_DATA.scenes[state.scene].isSingleView) return;
    if (e.key === 'ArrowLeft') $('navLeft').click();
    if (e.key === 'ArrowRight') $('navRight').click();
  });

  /* 시작 */
  renderTimer();
  if (loadProgress()) {
    goScene(state.scene, '이전 수사 기록을 불러왔습니다. 상단 [🎙️ 파트너 AI ZERO] 가 언제든 분석을 돕습니다!');
  } else {
    goScene('f1_south', '주 출입 보안문이 잠겼다… 상단 [🎙️ 파트너 AI ZERO] 에게 상황을 브리핑받고 탈출과 무죄·유죄 증거 채증을 시작하자!');
  }
})();