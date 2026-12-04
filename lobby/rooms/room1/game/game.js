/* 프로토콜 제로-데이 — 확장 11뷰 + 시각 퍼즐 & 연출 업그레이드 (단순 알림 모달 제거판) */
(function () {
  const ITEMS = window.ROOM1_ITEMS;
  const RECIPES = window.ROOM1_RECIPES;
  const SCENES_DATA = window.ROOM1_SCENES;
  const $ = (id) => document.getElementById(id);

  const INV_PAGE_SIZE = 7;
  const LOCKED_CLUE_MSG = '관련 단서가 부족해 아직 정확한 답을 도출할 수 없을 것 같다…';

  /* 게임 전체 진행 상태 */
  const state = {
    scene: 'f1_south',
    uvOn: false,
    items: [],
    consumedItems: new Set(),
    selectedItem: null,
    invPage: 0,
    notes: [],
    timeLeft: 1200, // 20분 (1200초)

    /* 1F 진행 */
    memoOrder: [2, 0, 3, 1],
    memoSolved: false,
    clockInspected: false,
    posterInspected: false,
    tabletUnlocked: false,
    deskSafeOpened: false,
    uvBoardScanned: false,
    atticUnlocked: false,
    booksOrder: SCENES_DATA.booksInitial.map((b) => ({ ...b })),
    vaultUnlocked: false,

    /* 다크웹 OS 진행 */
    osApp: 'messenger',
    chatHistory: [
      { role: 'zero', sender: 'AI ZERO', text: '다크웹 포렌식 OS가 부팅되었습니다. 현재 주인 김재윤의 IP에 침입 혐의가 걸려 있습니다. 결백 증거가 있다면 아래 [📁 증거 제시] 슬롯으로 제출하세요.' },
    ],
    receiptPresented: false,
    zeroInterrogated: false,
    financeHopChoices: [null, null, null, null],
    financeTraced: false,
    cctvMinutes: 15,
    cctvVerified: false,
    phantomHijacked: false,
    phantomStep: 0,
    phantomDefeated: false,
    snifferDone: false,

    /* 1F 금고실 & B1 진행 */
    vaultKeyUsed: false,
    vaultBioOpened: false,
    b1Unlocked: false,

    /* 2F 다락방 진행 */
    tapeSpeed: '1.0x',
    tapeFreq: '98.5',
    tapeRestored: false,
    pcUnlocked: false,
    cabinetOpened: false,
    corkboardInspected: false,
    uvChalkScanned: false,
    atticDialOpened: false,
    ventScrewsUnscrewed: [],
    ventOpened: false,

    /* B1 서버실 */
    jugs: [7, 0, 0],
    coolantSet: false,
    wireTerminals: [],
    wiringFixed: false,
    leverUp: false,
    coreUsbInserted: false,

    /* 1F 남쪽 탈출구 */
    breakers: [false, false, false, false],
    powerRestored: false,
    cleared: false,
  };

  /* ---------- 내장 Web Audio 효과음 & 화면 연출 & 타이머 엔진 ---------- */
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

  const FX = {
    click: () => playTone(620, 'sine', 0.06, 0.08),
    success: () => { playTone(523, 'triangle', 0.12); setTimeout(() => playTone(659, 'triangle', 0.12), 100); setTimeout(() => playTone(784, 'triangle', 0.22), 200); },
    error: () => {
      playTone(180, 'sawtooth', 0.25, 0.15);
      triggerShake(false);
      penalizeTime(30);
    },
    alarm: () => { playTone(880, 'sawtooth', 0.18, 0.18); setTimeout(() => playTone(580, 'sawtooth', 0.25, 0.18), 180); triggerShake(true); },
  };

  function triggerShake(isRedAlert = false) {
    const vp = $('viewport');
    vp.classList.remove('shake-effect', 'glitch-flash');
    void vp.offsetWidth;
    vp.classList.add('shake-effect');
    if (isRedAlert) vp.classList.add('glitch-flash');
    setTimeout(() => vp.classList.remove('shake-effect', 'glitch-flash'), 450);
  }

  function penalizeTime(sec) {
    if (state.cleared) return;
    state.timeLeft = Math.max(0, state.timeLeft - sec);
    renderTimer();
  }

  function renderTimer() {
    const el = $('policeTimer');
    if (!el) return;
    const m = String(Math.floor(state.timeLeft / 60)).padStart(2, '0');
    const s = String(state.timeLeft % 60).padStart(2, '0');
    el.textContent = `🚨 경찰 추적: ${m}:${s}`;
    el.classList.toggle('urgent', state.timeLeft <= 180);
  }

  setInterval(() => {
    if (state.cleared || state.timeLeft <= 0) return;
    state.timeLeft--;
    renderTimer();
    if (state.timeLeft === 0) {
      localStorage.removeItem(SAVE_KEY);
      say('시간이 초과되었다… 복도 너머로 경찰 수색대의 사이렌 소리가 들려온다!');
      setTimeout(() => {
        window.parent.postMessage({ type: 'escape-fail' }, '*');
      }, 1500);
    }
  }, 1000);

  const SAVE_KEY = 'protocol_zeroday_save_v2';
  function saveProgress() {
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
      if (saved.cleared || saved.timeLeft <= 0) return false;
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
      const activeSouthBg = state.scene === 'f1_south' && !state.powerRestored ? 'images/cut_intro_trapped.jpg' : null;
      if (sc && (sc.image === src || sc.uvImage === src || activeSouthBg === src)) {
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

  function addNote(title, detail) {
    if (state.notes.some((n) => n.title === title)) return;
    state.notes.push({ title, detail });
    $('noteCnt').textContent = state.notes.length;
  }

  function hasItem(id) {
    return state.items.includes(id);
  }

  function hasEverObtained(id) {
    return hasItem(id) || state.consumedItems.has(id);
  }

  function addItem(id) {
    if (!hasEverObtained(id)) {
      state.items.push(id);
      state.invPage = Math.floor((state.items.length - 1) / INV_PAGE_SIZE);
    }
    renderInventory();
    updateStage();
  }

  function removeItem(id) {
    state.items = state.items.filter((x) => x !== id);
    state.consumedItems.add(id);
    if (state.selectedItem === id) state.selectedItem = null;
    const maxPage = Math.max(0, Math.ceil(state.items.length / INV_PAGE_SIZE) - 1);
    if (state.invPage > maxPage) state.invPage = maxPage;
  }

  function cleanupUsedItems() {
    if (state.financeTraced && hasItem('shredded_memo')) removeItem('shredded_memo');
    if (state.tabletUnlocked && hasItem('mug')) removeItem('mug');
    if (state.vaultUnlocked && hasItem('cipher_book')) removeItem('cipher_book');
    if (state.ventOpened && hasItem('screwdriver')) removeItem('screwdriver');
    if (state.coreUsbInserted && hasItem('core_usb')) removeItem('core_usb');
    if (state.tapeRestored && state.pcUnlocked && hasItem('freq_memo')) removeItem('freq_memo');
    if (state.vaultKeyUsed && hasItem('override_key')) removeItem('override_key');
    if (state.wiringFixed && hasItem('jumper_cable')) removeItem('jumper_cable');
    if (state.b1Unlocked && hasItem('b1_keycard')) removeItem('b1_keycard');
    if (state.tabletUnlocked && state.receiptPresented && state.cctvVerified && hasItem('receipts')) removeItem('receipts');
    if (state.phantomStep >= 1 && state.powerRestored && hasItem('patch_sheet')) removeItem('patch_sheet');
    if (state.phantomStep >= 2 && state.financeTraced && hasItem('contract_copy')) removeItem('contract_copy');
    if (state.phantomDefeated) {
      if (hasItem('zero_discard_order')) removeItem('zero_discard_order');
      if (hasItem('cassette_tape')) removeItem('cassette_tape');
      if (hasItem('damaged_badge')) removeItem('damaged_badge');
      if (hasItem('cctv_log')) removeItem('cctv_log');
    }
    if (state.snifferDone && hasItem('raw_hash_log')) removeItem('raw_hash_log');
  }

  function updateStage() {
    const b = $('stageBadge');
    if (state.phantomHijacked) b.textContent = '4막: 클라이맥스 역전';
    else if (state.vaultUnlocked || state.b1Unlocked) b.textContent = '3막: 금고실과 지하 서버실';
    else if (state.atticUnlocked) b.textContent = '2막: 2층 다락방과 AI ZERO';
    else b.textContent = '1막: 결백의 흔적';
  }

  const OS = window.createDarkwebOS({
    state,
    itemsMeta: ITEMS,
    hasItem,
    hasEverObtained,
    addItem,
    addNote,
    cleanupUsedItems,
    say,
    updateStage,
    renderAll: () => {
      renderNavigation();
      renderHotspots();
      renderInventory();
      renderTopHUD();
      saveProgress();
    },
  });

  /* ---------- 씬 전환 & UI 렌더링 ---------- */
  function goScene(name, customLine) {
    const sc = SCENES_DATA.scenes[name];
    if (!sc) return;
    if (sc.floor === 'f2' && !state.atticUnlocked) {
      say('2층 다락방 천장 사다리가 잠겨 있다. 1F 북쪽 화이트보드에 UV 손전등을 비춰 해금 신호를 찾아야 해.');
      return;
    }
    if (sc.floor === 'b1' && !state.b1Unlocked) {
      say('B1 지하 비밀 서버실 해치가 잠겨 있다. 1F 비밀 개인금고실 바닥 리더기에 B1 마스터 키카드를 태그해야 해.');
      return;
    }
    if (name === 'f1_vault' && !state.vaultUnlocked) {
      say('1F 비밀 개인금고실 문이 잠겨 있다. 서쪽 책장 무게 센서를 올바르게 배열해야 해.');
      return;
    }

    state.scene = name;
    $('sceneBadge').textContent = sc.badge;

    const overlay = $('doorLockOverlay');
    if (name === 'f1_south') {
      const southImg = state.powerRestored ? 'images/f1_south.jpg' : 'images/cut_intro_trapped.jpg';
      loadBg($('sceneBg'), southImg, sc.fallback);
      if (overlay) overlay.classList.toggle('hidden', !state.powerRestored || state.cleared);
    } else {
      loadBg($('sceneBg'), sc.image, sc.fallback);
      if (overlay) overlay.classList.add('hidden');
    }

    renderTopHUD();
    renderNavigation();
    renderUV();
    renderHotspots();
    renderInventory();
    saveProgress();
    say(customLine || sc.introLine);
  }

  function renderTopHUD() {
    $('openOsBtn').classList.toggle('hidden', !state.tabletUnlocked);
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
        <div class="uv-mark" style="left:22%;top:16%">
          <div class="uv-tag">UV FLUORESCENT INK · 1F WHITEBOARD</div>
          <div class="uv-code">서재 무게 센서 규칙: <b>알파벳 오름차순 (얇은 책 → 두꺼운 책)</b></div>
          <div style="font-size:12px;margin-top:4px;color:#e9d5ff">🔓 1F 남쪽 천장의 2F 다락방 사다리 해금됨!</div>
        </div>
      `;
      if (!state.uvBoardScanned) {
        FX.success();
        state.uvBoardScanned = true;
        state.atticUnlocked = true;
        addNote('UV 반전 (1F 화이트보드)', '책장 무게 센서 배열 기준 = 키워드 알파벳 오름차순(얇은 책→두꺼운 책) + 1F 남쪽의 2F 다락방 사다리 해금!');
        updateStage();
        renderNavigation();
        renderHotspots();
        saveProgress();
        say('UV 손전등으로 화이트보드를 비췄더니 숨겨진 책장 무게 센서 배열 규칙과 1F 남쪽 다락방 사다리 해금 신호가 나타났다!');
      }
    } else if (state.scene === 'f2_west') {
      $('uvClues').innerHTML = `
        <div class="uv-mark" style="left:34%;top:16%">
          <div class="uv-tag">UV FLUORESCENT INK · 2F CHALKBOARD</div>
          <div class="uv-code">보안 패턴 시퀀스: <b>[1] → [5] → [3] → [6] → [8] → [7]</b></div>
          <div style="font-size:12px;margin-top:4px;color:#e9d5ff">※ 중심(5)을 관통해 우측 상단(3)을 거쳐 하단으로 꺾이는 보안 패턴</div>
        </div>
      `;
      if (!state.uvChalkScanned) {
        FX.success();
        state.uvChalkScanned = true;
        addNote('UV 반전 (2F 칠판)', '형광 보안 패턴 경로 확보: [1 → 5 → 3 → 6 → 8 → 7]. 바닥 3×3 패턴 금고에 입력.');
        saveProgress();
        say('칠판에 UV를 비췄더니 숨겨진 3×3 보안 패턴 경로가 형광빛으로 떠올랐다!');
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

    if (state.scene === 'f1_south' && state.atticUnlocked) {
      list.push({ id: 'go_f2', icon: '🪜', label: '2F 다락방 사다리 올라가기', x: 8, y: 14, w: 21, h: 24, portal: true });
    }
    if (state.scene === 'f1_west' && state.vaultUnlocked) {
      list.push({ id: 'go_vault', icon: '🔐', label: '1F 비밀 개인금고실 들어가기', x: 25, y: 40, w: 22, h: 24, portal: true });
    }

    for (const h of list) {
      const btn = document.createElement('button');
      btn.className = 'hotspot' + (h.portal ? ' portal' : '') + (isSolved(h.id) ? ' solved' : '');
      btn.style.left = h.x + '%';
      btn.style.top = h.y + '%';
      btn.style.width = h.w + '%';
      btn.style.height = h.h + '%';
      btn.innerHTML = `<span class="hs-icon">${h.icon}</span><span class="hs-label">${h.label}</span>`;
      btn.onclick = () => onHotspot(h.id);
      box.appendChild(btn);
    }
  }

  function isSolved(id) {
    return (
      (id === 'f1_trash' && state.memoSolved) ||
      (id === 'f1_drawer' && hasEverObtained('battery')) ||
      (id === 'f1_board' && state.clockInspected) ||
      (id === 'f1_desk_safe' && state.deskSafeOpened) ||
      (id === 'f1_tablet' && state.tabletUnlocked) ||
      (id === 'f1_receipts' && hasEverObtained('receipts')) ||
      (id === 'f1_mug' && hasEverObtained('mug')) ||
      (id === 'f1_poster' && state.posterInspected) ||
      (id === 'f1_crevice' && hasEverObtained('screwdriver')) ||
      (id === 'f1_bookshelf' && state.vaultUnlocked) ||
      (id === 'vault_locker' && hasEverObtained('encrypted_usb')) ||
      (id === 'vault_bio_safe' && state.vaultBioOpened) ||
      (id === 'vault_hatch' && state.b1Unlocked) ||
      (id === 'f2_antenna' && hasEverObtained('freq_memo')) ||
      (id === 'f2_old_pc' && state.pcUnlocked) ||
      (id === 'f2_cassette' && state.tapeRestored) ||
      (id === 'f2_archives' && hasEverObtained('damaged_badge')) ||
      (id === 'f2_corkboard' && state.corkboardInspected) ||
      (id === 'f2_cabinet' && state.cabinetOpened) ||
      (id === 'f2_pcb_shelf' && hasEverObtained('jumper_cable')) ||
      (id === 'f2_chalkboard' && state.uvChalkScanned) ||
      (id === 'f2_dial_safe' && state.atticDialOpened) ||
      (id === 'f2_vent' && state.ventOpened) ||
      (id === 'b1_valve' && state.coolantSet) ||
      (id === 'b1_wiring' && state.wiringFixed) ||
      (id === 'b1_lever' && state.leverUp) ||
      (id === 'b1_terminal' && state.phantomDefeated) ||
      (id === 'f1_breaker' && state.powerRestored)
    );
  }

  /* ---------- 7슬롯 아이콘 인벤토리 독 ---------- */
  function renderInventory() {
    const grid = $('invGrid');
    const totalPages = Math.max(1, Math.ceil(state.items.length / INV_PAGE_SIZE));
    if (state.invPage >= totalPages) state.invPage = totalPages - 1;

    $('invPrevBtn').disabled = state.invPage <= 0;
    $('invNextBtn').disabled = state.invPage >= totalPages - 1;

    const start = state.invPage * INV_PAGE_SIZE;
    grid.innerHTML = '';

    for (let i = 0; i < INV_PAGE_SIZE; i++) {
      const id = state.items[start + i];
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
      slot.className = 'inv-slot filled' + (isActive ? ' active' : '') + (isUvOn ? ' uv-equipped' : '');
      slot.innerHTML = renderItemGraphic(it, false) + (it.combinable ? '<span class="slot-badge">조합</span>' : (isUvOn ? '<span class="slot-badge" style="background:#c084fc">ON</span>' : ''));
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

  $('invPrevBtn').onclick = () => {
    if (state.invPage > 0) { state.invPage--; renderInventory(); }
  };
  $('invNextBtn').onclick = () => {
    const maxPage = Math.max(0, Math.ceil(state.items.length / INV_PAGE_SIZE) - 1);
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

    if (id === 'cipher_book') {
      const gridRows = SCENES_DATA.cipherGrid.map((row, r) =>
        `<tr><th class="mono" style="padding:4px 8px;color:var(--amber)">${r + 1}행</th>${row.map((ch) =>
          `<td class="mono" style="padding:4px 10px;border:1px solid rgba(148,163,184,0.25);text-align:center">${ch}</td>`
        ).join('')}</tr>`
      ).join('');
      openModal(`아이템 상세 조사 — ${it.name}`, `
        <div class="combine-preview">
          ${renderItemGraphic(it, true)}
          <h3>${it.icon} ${it.name}</h3>
          <p>${it.desc}</p>
          <table style="margin:10px auto;border-collapse:collapse">
            <thead><tr><th></th>${[1, 2, 3, 4, 5].map((c) => `<th class="mono" style="padding:4px 8px;color:var(--cyan)">${c}열</th>`).join('')}</tr></thead>
            <tbody>${gridRows}</tbody>
          </table>
        </div>
      `);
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
      const candidates = state.items.filter((x) => x !== slot1Id);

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
            <div class="combine-tray-title">보유 중인 다른 아이템을 클릭해 슬롯 2에 장착</div>
            ${candidates.length
              ? candidates.map((cid) => {
                  const c = ITEMS[cid];
                  return `<button class="inv-slot filled${slot2Id === cid ? ' active' : ''}" data-cid="${cid}" title="${c.name}">
                    ${renderItemGraphic(c, false)}
                  </button>`;
                }).join('')
              : '<span class="muted">조합할 다른 아이템이 아직 없습니다.</span>'}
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

    openModal('아이템 상세 조사 및 조합', '', render);
  }

  /* ---------- 모달 ---------- */
  function openModal(title, html, onMount) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    $('modalBackdrop').classList.remove('hidden');
    if (onMount) onMount($('modalBody'));
  }
  function closeModal() {
    $('modalBackdrop').classList.add('hidden');
  }

  /* ---------- 핫스팟 분기 ---------- */
  function onHotspot(id) {
    FX.click();
    switch (id) {
      case 'f1_trash':     return openTrashPuzzle();
      case 'f1_drawer':    return openDeskDrawer();
      case 'f1_board':     return openBoardClock();
      case 'f1_tablet':    return openTabletBoot();
      case 'f1_desk_safe': return openDeskSafe();

      case 'f1_receipts':  return openReceipts();
      case 'f1_mug':       return openMug();
      case 'f1_worldmap':  return openWorldMap();

      case 'f1_poster':    return openPoster();
      case 'f1_crevice':   return takeScrewdriver();
      case 'f1_bookshelf': return openBookshelf();
      case 'go_vault':     return goScene('f1_vault');

      case 'go_f2':        return goScene('f2_south', '사다리를 타고 2층 다락방으로 올라왔다.');
      case 'f1_breaker':   return openSouthBreaker();
      case 'f1_exit_door': return openSouthExit();

      case 'vault_locker':   return openVaultLocker();
      case 'vault_bio_safe': return openVaultBioSafe();
      case 'vault_hatch':    return openVaultHatch();

      case 'f2_antenna':   return openAtticAntenna();
      case 'f2_old_pc':    return openAtticPC();
      case 'f2_cassette':  return openCassette();
      case 'f2_archives':  return openArchives();
      case 'f2_corkboard': return openCorkboard();
      case 'f2_cabinet':   return openCabinet();
      case 'f2_pcb_shelf': return takeJumperCable();
      case 'f2_chalkboard':return openChalkboard();
      case 'f2_dial_safe': return openAtticDialSafe();
      case 'f2_vent':      return openAtticVent();
      case 'f2_down_hatch':return goScene('f1_south', '사다리를 타고 1층 남쪽으로 내려왔다.');

      case 'b1_valve':     return openB1Valve();
      case 'b1_wiring':    return openB1Wiring();
      case 'b1_lever':     return openB1Lever();
      case 'b1_cables':    return openB1Cables();
      case 'b1_terminal':  return openB1Terminal();
    }
  }

  /* =========================================================
     1F 메인 오피스텔 상호작용
     ========================================================= */
  function openTrashPuzzle() {
    if (state.memoSolved) {
      say('쓰레기통은 비어 있다. 이미 파쇄 메모를 복원해 챙겼다.');
      return;
    }
    let sel = null;
    const render = (body) => {
      body.innerHTML = `
        <p class="muted">찢어진 메모 조각 4개를 클릭(또는 드래그)해 올바른 문장 순서(A→B→C→D)로 맞추세요.</p>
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
          addNote('파쇄 메모 복원', '콜드월렛 자금 추적 규칙: 페이퍼컴퍼니 송금 시 매 단계 정확히 수수료율 10% 차감 후 90% 잔액만 다음 계좌로 이체됨.');
          renderHotspots();
          saveProgress();
          closeModal();
          say('파쇄 메모를 복원해 [📝 파쇄 메모 조각] 을 획득했다! 매 단계 10% 수수료를 뺀 금액만 넘어간다는 규칙이 적혀 있어.');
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
    openModal('🗑️ 쓰레기통 — 파쇄 메모 복원', '', render);
  }

  /* 단순 아이템 회수는 모달 없이 상단 대사(say)로만 알림 */
  function openDeskDrawer() {
    if (hasEverObtained('battery')) {
      say('서랍 안은 비어 있다. 이미 [🔋 건전지] 를 챙겼다.');
      return;
    }
    FX.success();
    addItem('battery');
    addNote('건전지 획득', '책상 서랍에서 [🔋 건전지] 획득. 방전된 전자기기와 조합 가능.');
    renderHotspots();
    saveProgress();
    say('책상 서랍에서 [🔋 건전지] 를 찾았다! 나중에 방전된 기기와 조합할 수 있겠어.');
  }

  function openBoardClock() {
    state.clockInspected = true;
    addNote('벽면 시계 오차 (+15분)', '북쪽 벽면 시계 포스트잇: "로컬 시스템 기준 시계는 표준시보다 항상 +15분 빠르게 설정됨"');
    renderHotspots();
    saveProgress();
    openModal('🗓️ 벽면 화이트보드 & 시계', `
      <div class="card-box">
        <h3>⏰ 벽면 시계</h3>
        <p class="mono" style="font-size:16px;color:var(--amber)">포스트잇 메모: "이 방의 로컬 시계 오차: <b>+15분</b>"</p>
      </div>
      <div class="card-box">
        <h3>📋 화이트보드</h3>
        <p>일반 조명 아래에서는 평범한 네트워크 메모만 보인다.</p>
        <p class="muted">${state.uvBoardScanned ? '🟣 UV 반전 완료: 서재 무게 센서 규칙 확인 & 2F 다락방 사다리 해금됨' : '특수 자외선(UV) 손전등을 비추면 숨겨진 형광 잉크가 보일 것 같다.'}</p>
      </div>
    `);
  }

  function openTabletBoot() {
    if (state.tabletUnlocked) {
      OS.openOS('messenger');
      return;
    }
    const canSolve = state.clockInspected && hasEverObtained('receipts') && hasEverObtained('mug');

    openModal('💻 태블릿 PC — 부팅 잠금', `
      <div class="card-box">
        <h3>가상 다크웹 OS 부팅 인증</h3>
        <p class="muted">단말기 결제 시각에 타임존 보정과 로컬 시계 오차를 모두 합산하여, <b>실제 사건 발생 시각 4자리(HHMM)</b>를 입력하세요.</p>
        <div style="display:flex;gap:8px;margin-top:10px">
          <input class="inp mono" id="tabPinInp" maxlength="4" placeholder="4자리 숫자 (HHMM)" inputmode="numeric" />
          <button class="btn-primary" id="tabPinBtn">OS 부팅</button>
        </div>
        <div id="tabPinMsg"></div>
      </div>
    `, (body) => {
      const submit = () => {
        const msg = body.querySelector('#tabPinMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (body.querySelector('#tabPinInp').value.trim() === SCENES_DATA.answers.tabletTimeCode) {
          FX.success();
          state.tabletUnlocked = true;
          addNote('다크웹 OS 활성화', '시차 보정(02:14 + 3시간 + 15분 = 0529)으로 태블릿 OS 부팅 성공! 상단 [🖥️ 다크웹 OS] 버튼으로 언제든 접속 가능.');
          cleanupUsedItems();
          renderTopHUD();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          OS.openOS('messenger');
          say('다크웹 포렌식 OS가 부팅되었다! 이제 책상 하단 1차 디지털 금고의 유출 패킷 파형을 해독해 보자.');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 시각이 일치하지 않습니다. 영수증 시각(02:14), 타임존 보정(+3시간), 시계 오차(+15분)를 합산해 보세요. (-30초)</div>';
        }
      };
      body.querySelector('#tabPinBtn').onclick = submit;
      body.querySelector('#tabPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    });
  }

  /* 업그레이드 퍼즐 1: 오실로스코프 파형 동기화 미니게임 */
  function openDeskSafe() {
    if (state.deskSafeOpened) {
      say('하단 1차 디지털 금고는 이미 열려 있다. 안에서 [🔦 방전된 UV 손전등] 을 챙겼다.');
      return;
    }
    const canSolve = state.tabletUnlocked;

    openModal('🔒 책상 하단 1차 디지털 금고 — 패킷 파형 동기화', `
      <div class="card-box">
        <h3>📡 05:29 유출 패킷(0x1C93) 오실로스코프 해독</h3>
        <p class="muted">붉은색 해킹 패킷 파형과 시안색 해독 파형의 <b>주파수(Hz)</b>와 <b>위상(Phase)</b>을 100% 일치시켜 잠금을 해제하세요.</p>
        <canvas id="waveCanvas" width="420" height="120" style="width:100%;background:#020617;border:1px solid #1e293b;border-radius:6px;margin:10px 0"></canvas>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>
            <label class="muted" style="font-size:12px">주파수 대역: <b id="freqVal" class="mono">4</b> Hz</label>
            <input type="range" id="waveFreq" min="1" max="10" value="4" style="width:100%" />
          </div>
          <div>
            <label class="muted" style="font-size:12px">위상 시프트: <b id="phaseVal" class="mono">2</b></label>
            <input type="range" id="wavePhase" min="0" max="6" value="2" style="width:100%" />
          </div>
        </div>
        <div id="syncMeter" class="mono" style="text-align:center;margin-top:8px;color:var(--amber)">신호 일치율: 계산 중...</div>
        <button class="btn-primary" id="s1Btn" style="width:100%;margin-top:10px">🔓 파형 동기화 및 금고 개방</button>
        <div id="s1Msg"></div>
      </div>
    `, (body) => {
      const cvs = body.querySelector('#waveCanvas');
      const ctx = cvs.getContext('2d');
      const fInp = body.querySelector('#waveFreq');
      const pInp = body.querySelector('#wavePhase');
      const TARGET_F = 7, TARGET_P = 4;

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
        meter.textContent = pct === 100 ? '✨ 신호 일치율: 100% (0x1C93 → DEC 7315 해독 완료!)' : `신호 일치율: ${pct}%`;
        meter.style.color = pct === 100 ? 'var(--ok)' : 'var(--amber)';
      };

      fInp.oninput = () => { FX.click(); draw(); };
      pInp.oninput = () => { FX.click(); draw(); };
      draw();

      body.querySelector('#s1Btn').onclick = () => {
        const msg = body.querySelector('#s1Msg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (Number(fInp.value) === TARGET_F && Number(pInp.value) === TARGET_P) {
          FX.success();
          state.deskSafeOpened = true;
          addItem('uv_dead');
          addNote('방전된 UV 손전등 획득', '1차 금고 파형 동기화(0x1C93) 성공 → [방전된 UV 손전등] 획득. 인벤토리에서 건전지와 조합하세요.');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('파형 동기화 성공! 1차 금고가 열리며 [🔦 방전된 UV 손전등] 을 획득했다! 인벤토리에서 건전지와 조합해 보자.');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 두 파형이 겹치도록 주파수와 위상을 100% 일치시키세요. (-30초)</div>';
        }
      };
    });
  }

  /* =========================================================
     1F 동쪽 / 서쪽 상호작용
     ========================================================= */
  function openReceipts() {
    if (!hasEverObtained('receipts')) {
      FX.success();
      addItem('receipts');
      addNote('구겨진 영수증 2장', '단말기 표기 시각 [02:14] (강남점) / [02:17] (홍대점). 물리적 이동이 불가능한 조작 알리바이 증거.');
      renderHotspots();
      saveProgress();
    }
    openModal('🧾 구겨진 영수증 2장', `
      <div class="card-box">
        <h3>결제 시각 &amp; 장소 (모순점)</h3>
        <p class="mono">• [영수증 1] 02:14 (단말기 표기) · 강남역 카페 · 카드 302-1190-44</p>
        <p class="mono">• [영수증 2] 02:17 (단말기 표기) · 홍대입구 카페 · 카드 302-1190-44</p>
      </div>
    `);
    say('3분 간격으로 강남과 홍대라니… 게다가 단말기 시각이 해외 기준으로 찍혀 있어! [🧾 구겨진 영수증 2장] 을 챙겼다.');
  }

  function openMug() {
    if (!hasEverObtained('mug')) {
      FX.success();
      addItem('mug');
      addNote('얼룩진 커피 머그컵', '바닥 각인: K.J.Y / [단말기 타임존: UTC-3] (표준시 복원 시 +3시간 보정 필요)');
      renderHotspots();
      saveProgress();
    }
    openModal('☕ 얼룩진 커피 머그컵', `
      <div class="card-box">
        <h3>머그컵 바닥 각인</h3>
        <p class="mono" style="font-size:17px;color:var(--cyan)">K.J.Y · <b>단말기 타임존: UTC-3 (+3시간 보정)</b></p>
      </div>
    `);
    say('머그컵 바닥에 [단말기 타임존: UTC-3 (+3시간 보정)] 이라고 적혀 있어! 인벤토리에 기록했다.');
  }

  function openWorldMap() {
    addNote('세계 지도 모니터', '서울(KST)과 협정세계시(UTC+0) 시차는 9시간. 05:29 KST = 20:29 UTC+0.');
    saveProgress();
    openModal('🗺️ 벽면 세계 지도 모니터', `
      <div class="card-box">
        <h3>🌐 타임존 &amp; 원격 접속 기준표</h3>
        <p class="mono">• SEOUL (KST): UTC + 9</p>
        <p class="mono">• LONDON (UTC): UTC + 0</p>
        <p class="muted">한국 시각(KST)에서 9시간을 빼면 서버 원본 해시 로그의 UTC+0 시각이 됩니다.</p>
      </div>
    `);
  }

  function openPoster() {
    state.posterInspected = true;
    addNote('영화 포스터 행/열 좌표', '포스터 속 숨겨진 5×5 격자 좌표: [(1,4) - (2,1) - (3,5) - (4,2) - (5,3)]');
    renderHotspots();
    saveProgress();
    openModal('🎬 벽면 영화 포스터 액자', `
      <div class="card-box">
        <h3>「THE ZERO-DAY」 포스터</h3>
        <p>포스터 하단 대사 아래에 5개의 행/열 좌표가 암호처럼 새겨져 있다.</p>
        <p class="mono" style="font-size:17px;color:var(--amber)">격자 좌표: <b>(1행 4열) - (2행 1열) - (3행 5열) - (4행 2열) - (5행 3열)</b></p>
        <p class="muted">오프라인 암호 수첩의 5×5 격자표에 대입하면 5글자 키워드가 나올 것 같다.</p>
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
    addNote('일자 드라이버 획득', '1F 서쪽 책장 틈새에서 [🪛 일자 드라이버] 회수.');
    renderHotspots();
    saveProgress();
    say('책장 틈새에 끼어 있던 [🪛 일자 드라이버] 를 꺼냈다! 나사를 풀 때 쓸 수 있을 거야.');
  }

  function openBookshelf() {
    let selBookIdx = null;

    if (!hasEverObtained('cipher_book')) {
      FX.success();
      addItem('cipher_book');
      addNote('오프라인 암호 수첩 획득', '5×5 문자 격자표가 수록된 수첩. 인벤토리에서 클릭하면 격자표를 열람할 수 있다.');
      saveProgress();
      say('책장 중앙 칸에서 [📓 오프라인 암호 수첩] 을 발견해 챙겼다! 인벤토리에서 수첩을 열어 포스터 좌표를 대입해 보자.');
      return;
    }

    if (state.vaultUnlocked) {
      goScene('f1_vault');
      return;
    }

    const render = (body) => {
      const canSolve = state.posterInspected && hasEverObtained('cipher_book') && state.uvBoardScanned;

      body.innerHTML = `
        <div class="card-box">
          <h3>📚 무게 감지식 보안 책장 — 도서 재배열</h3>
          <p class="muted">두 권의 책을 차례로 클릭해 위치를 맞바꾸세요. 도출된 5글자 키워드와 무게 센서 규칙에 맞게 5권을 배열한 뒤 잠금 해제를 누르세요.</p>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:12px 0">
            ${state.booksOrder.map((bk, idx) => `
              <button class="memo-piece${selBookIdx === idx ? ' selected' : ''}" data-bidx="${idx}" style="text-align:center;padding:12px 6px">
                <small style="color:var(--amber)">두께 ${bk.mm}mm</small>
                <b style="font-size:16px">${bk.title}</b>
              </button>
            `).join('')}
          </div>
          <button class="btn-primary" id="checkBooksBtn">🔓 무게 센서 잠금 해제</button>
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
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        const word = state.booksOrder.map((b) => b.letter).join('');
        if (word === SCENES_DATA.answers.bookshelfKeyword) {
          FX.success();
          state.vaultUnlocked = true;
          addNote('1F 비밀 개인금고실 개방', '키워드 GHOST (알파벳·두께 오름차순) 배열 완료 → 서쪽 책장 뒤 [1F 비밀 개인금고실] 개방!');
          cleanupUsedItems();
          updateStage();
          renderNavigation();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('철커덕— 책장 내부 무게 센서가 반응하며 1층 비밀 개인금고실 통로가 열렸다!');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 무게 센서 배열이 일치하지 않습니다. 포스터 좌표로 도출한 5글자 키워드 순서대로 맞춰 보세요. (-30초)</div>';
        }
      };
    };
    openModal('📚 서쪽 — 대형 원목 책장', '', render);
  }

  /* =========================================================
     1F 비밀 개인금고실 상호작용
     ========================================================= */
  function openVaultLocker() {
    if (hasEverObtained('encrypted_usb') && hasEverObtained('contract_copy')) {
      say('콜드월렛 보관함은 비어 있다. 이미 [💾 암호화 USB] 와 [📑 기밀 계약서 사본] 을 챙겼다.');
      return;
    }
    FX.success();
    addItem('encrypted_usb');
    addItem('contract_copy');
    addNote('개인금고실 보관함 회수', '[암호화 USB 드라이브] 와 시작 계좌 [774-9102-88] 이 적힌 [기밀 계약서 사본] 획득.');
    renderHotspots();
    saveProgress();
    say('콜드월렛 보관함에서 [💾 암호화 USB 드라이브] 와 시작 계좌(774-9102-88)가 적힌 [📑 기밀 계약서 사본] 을 획득했다!');
  }

  function openVaultBioSafe() {
    if (state.vaultBioOpened) {
      say('중앙 생체/다이얼 금고는 이미 열려 있다. 안에서 [🗝️ 복호화 동글] 을 챙겼다.');
      return;
    }
    const canSolve = state.vaultKeyUsed && state.financeTraced;

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <h3>이중 보안 금고 (1차 물리 키 + 2차 금융 추적 PIN)</h3>
          <p>1단계 물리 오버라이드 키: ${state.vaultKeyUsed
            ? '<b style="color:var(--ok)">✅ 인증 완료</b>'
            : (hasItem('override_key')
                ? '<button class="btn-ghost" id="insertOverKeyBtn">🔐 오버라이드 키 꽂기</button>'
                : '<span class="muted">미인증 (1차 물리 오버라이드 키 필요)</span>')}</p>
          <p class="muted" style="margin-top:10px">2단계 보안 PIN: 페이퍼컴퍼니 자금 세탁 4단계 중계 계좌 끝자리 4자리</p>
          <div style="display:flex;gap:8px;margin-top:8px">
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
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (body.querySelector('#vaultPinInp').value.trim() === SCENES_DATA.answers.vaultSecondPin) {
          FX.success();
          state.vaultBioOpened = true;
          addItem('decrypt_dongle');
          addNote('복호화 동글 획득', '1F 개인금고실 이중 금고 개방 → [🗝️ 복호화 동글] 획득. 인벤토리에서 [암호화 USB] 와 조합 가능.');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('이중 보안 금고가 열리며 [🗝️ 복호화 동글] 을 획득했다! 인벤토리에서 암호화 USB와 조합해 해독된 코어 USB를 만들자!');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 2차 보안 PIN이 일치하지 않습니다. 다크웹 OS [금융 추적기] 결과를 확인하세요. (-30초)</div>';
        }
      };
    };
    openModal('🔐 중앙 육중한 생체/다이얼 금고', '', render);
  }

  function openVaultHatch() {
    if (state.b1Unlocked) {
      goScene('b1_back', '사다리를 타고 B1 지하 비밀 서버실 제어실로 내려왔다.');
      return;
    }
    if (hasItem('b1_keycard')) {
      FX.success();
      state.b1Unlocked = true;
      addNote('B1 지하 비밀 서버실 개방', '개인금고실 바닥 해치에 마스터 키카드 태그 → B1 지하 비밀 서버실 진입 가능!');
      cleanupUsedItems();
      updateStage();
      renderNavigation();
      renderHotspots();
      renderInventory();
      saveProgress();
      say('삐빅— 마스터 키카드가 인식되며 B1 지하 비밀 서버실로 내려가는 해치가 열렸다! 다시 클릭해 내려가자.');
      return;
    }
    say('지하 서버실 진입을 위해서는 전용 [💳 B1 마스터 키카드] 를 태그해야 한다.');
  }

  /* =========================================================
     2F 다락방 상호작용
     ========================================================= */
  function openAtticAntenna() {
    if (!hasEverObtained('freq_memo')) {
      FX.success();
      addItem('freq_memo');
      addNote('안테나 주파수 메모', '사인파 주기 분석: 정배속 복원 = 1.5x 배속 / 대역폭 다이얼 = 104.7 MHz');
      renderHotspots();
      saveProgress();
    }
    openModal('📡 박공지붕 창문 &amp; 안테나', `
      <div class="card-box">
        <h3>안테나 수신기 &amp; 사인파 파형 메모</h3>
        <p class="mono" style="font-size:16px;color:var(--cyan)">• 변조 테이프 복원 배속: <b>1.5x</b><br>• 수신 대역폭 주파수: <b>104.7 MHz</b></p>
      </div>
    `);
    say('안테나 다이얼 옆에서 [📻 안테나 주파수 메모] 를 획득했다! (1.5x 배속 / 104.7 MHz)');
  }

  function openCassette() {
    if (state.tapeRestored) {
      say('복원된 카세트 테이프 음성: "…동쪽 아카이브 서류 캐비닛 암호는 NEBULA-9 이다…"');
      return;
    }
    const canSolve = hasEverObtained('freq_memo');

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <h3>📼 아날로그 카세트 녹음기 — 파형 복조</h3>
          <p class="muted">테이프가 변조되어 노이즈만 들립니다. <b>재생 배속</b>과 <b>대역폭 주파수(MHz)</b>를 정확히 맞춰 음성을 복원하세요.</p>
          <div style="display:flex;gap:10px;margin:12px 0;flex-wrap:wrap">
            <div>
              <label class="muted" style="display:block;font-size:12px">재생 배속</label>
              <select class="inp mono" id="tapeSpdSel">
                ${['0.5x', '1.0x', '1.5x', '2.0x'].map((s) => `<option value="${s}" ${state.tapeSpeed === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="muted" style="display:block;font-size:12px">대역폭 주파수 (MHz)</label>
              <input class="inp mono" id="tapeFreqInp" value="${state.tapeFreq}" placeholder="예: 104.7" />
            </div>
          </div>
          <button class="btn-primary" id="playTapeBtn">▶ 복조 재생</button>
          <div id="tapeMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelector('#playTapeBtn').onclick = () => {
        state.tapeSpeed = body.querySelector('#tapeSpdSel').value;
        state.tapeFreq = body.querySelector('#tapeFreqInp').value.trim();
        const msg = body.querySelector('#tapeMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (state.tapeSpeed === SCENES_DATA.answers.tapeSpeed && state.tapeFreq === SCENES_DATA.answers.tapeFreq) {
          FX.success();
          state.tapeRestored = true;
          addItem('cassette_tape');
          addNote('카세트 테이프 복원 (암호: NEBULA-9)', '1.5x / 104.7 MHz 복원 완료 → 2F 동쪽 서류 캐비닛 암호: NEBULA-9');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('테이프 음성을 복원해 [📼 카세트 테이프] 를 확보했다! 2F 동쪽 서류 캐비닛 암호가 NEBULA-9 라는 단서를 얻었어!');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 치지직— 파형이 어긋나 음성이 뭉개집니다. 안테나 주파수 메모의 배속과 MHz 값을 확인하세요. (-30초)</div>';
        }
      };
    };
    openModal('📼 책상 위 카세트 녹음기', '', render);
  }

  function openAtticPC() {
    if (state.pcUnlocked) {
      say('구형 PC 백업 기록: 2F 서쪽 칠판에 UV 손전등을 비춰 3×3 보안 패턴 경로를 확인할 것.');
      return;
    }
    const canSolve = hasEverObtained('freq_memo');
    openModal('🖥️ 구형 데스크톱 PC', `
      <div class="card-box">
        <h3>안테나 주파수 동기화</h3>
        <p class="muted">로컬 백업 폴더에 접근하려면 수신 대역폭 주파수(MHz)를 입력하세요.</p>
        <div style="display:flex;gap:8px;margin-top:10px">
          <input class="inp mono" id="freqInp" placeholder="주파수 (MHz)" />
          <button class="btn-primary" id="freqBtn">주파수 동기화</button>
        </div>
        <div id="freqMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      body.querySelector('#freqBtn').onclick = () => {
        const msg = body.querySelector('#freqMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (body.querySelector('#freqInp').value.trim() === SCENES_DATA.answers.tapeFreq) {
          FX.success();
          state.pcUnlocked = true;
          addNote('2F 구형 PC 백업 확인', '2F 서쪽 금고는 칠판의 UV 형광 패턴 시퀀스를 따라 3×3 노드를 연결해 해제.');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('주파수를 맞췄더니 구형 PC 로컬 백업이 열렸어! 서쪽 칠판에 UV 손전등을 비춰 패턴을 확인해 보자.');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 신호가 잡히지 않습니다. (-30초)</div>';
        }
      };
    });
  }

  function openArchives() {
    if (!hasEverObtained('damaged_badge')) {
      FX.success();
      addItem('damaged_badge');
      addNote('훼손된 출입증 확보', '모서리 4곳 펀칭 마모 순서: [1:좌하(BL) → 2:우상(TR) → 3:좌상(TL) → 4:우하(BR)]');
      renderHotspots();
      saveProgress();
    }
    openModal('📦 프로젝트 아카이브 박스 4개', `
      <div class="card-box">
        <h3>📦 PROJECT NEBULA 박스 조사</h3>
        <p class="mono">• 05:10 — 암호화 USB 개인금고실 은닉 완료</p>
        <p class="mono">• 05:15 — 김재윤 건물 외부 출타</p>
        <p class="mono">• 05:29 — 제3자(PHANTOM) B1 코어 원격 침입 개시</p>
      </div>
    `);
    say('아카이브 박스에서 모서리 4곳 마모 순서가 표시된 [🪪 훼손된 출입증] 을 획득했다!');
  }

  function openCorkboard() {
    state.corkboardInspected = true;
    addNote('B1 서버실 설계도 (코르크 보드)', '냉각수 유압 목표: 정확히 6L (7L, 5L, 3L 탱크 조합) / 수동 오버라이드 레버: UP');
    renderHotspots();
    saveProgress();
    openModal('📌 벽면 설계도 코르크 보드', `
      <div class="card-box">
        <h3>📐 B1 지하 비밀 서버실 물리 방화벽 해제 설계도</h3>
        <p class="mono" style="font-size:15px;color:var(--cyan)">1) 좌측 냉각수 유압 탱크(7L / 5L / 3L): 계량 밸브에 정확히 <b>6L</b> 를 맞출 것</p>
        <p class="mono" style="font-size:15px;color:var(--cyan)">2) 우측 3상 논리 회로 패널: HIGH(+5V) 출력을 내는 게이트와 MAIN CORE 사이에 점퍼 케이블 연결</p>
        <p class="mono" style="font-size:15px;color:var(--cyan)">3) 최우측 수동 오버라이드 레버: <b>UP</b> 위치로 당기기</p>
      </div>
    `);
  }

  function openCabinet() {
    if (state.cabinetOpened) {
      say('철제 서류 캐비닛은 이미 열려 있다. 안에서 [📄 AI ZERO 폐기 명령서] 를 챙겼다.');
      return;
    }
    const canSolve = state.tapeRestored;

    openModal('🗂️ 반쯤 열린 철제 서류 캐비닛', `
      <div class="card-box">
        <h3>CONFIDENTIAL 보안 잠금장치</h3>
        <p class="muted">기밀 서류함을 열려면 8자리 보안 암호를 입력하세요.</p>
        <div style="display:flex;gap:8px;margin-top:10px">
          <input class="inp mono" id="cabCodeInp" placeholder="예: XXXXXX-0" style="text-transform:uppercase" />
          <button class="btn-primary" id="cabCodeBtn">캐비닛 열기</button>
        </div>
        <div id="cabCodeMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      body.querySelector('#cabCodeBtn').onclick = () => {
        const msg = body.querySelector('#cabCodeMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        const v = body.querySelector('#cabCodeInp').value.trim().toUpperCase();
        if (v === SCENES_DATA.answers.cabinetCode) {
          FX.success();
          state.cabinetOpened = true;
          addItem('zero_discard_order');
          addNote('AI ZERO 폐기 명령서 획득', 'PHANTOM 이 ZERO를 영구 폐기하도록 지시한 기밀 문서. 다크웹 OS 메신저에서 ZERO 1차 심문 증거로 제시!');
          renderHotspots();
          saveProgress();
          closeModal();
          say('CONFIDENTIAL 폴더에서 [📄 AI ZERO 폐기 명령서] 를 획득했다! 다크웹 OS 메신저에서 ZERO에게 이걸 보여주자.');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 캐비닛 암호가 일치하지 않습니다. (-30초)</div>';
        }
      };
    });
  }

  function takeJumperCable() {
    if (hasEverObtained('jumper_cable')) {
      say('전자 회로 기판 선반은 비어 있다. 이미 [🔌 점퍼 케이블] 을 챙겼다.');
      return;
    }
    FX.success();
    addItem('jumper_cable');
    addNote('점퍼 케이블 획득', '2F 서쪽 선반에서 [🔌 점퍼 케이블] 획득. B1 서버실 3상 논리 회로 복구용.');
    renderHotspots();
    saveProgress();
    say('선반 위에서 고전압 [🔌 점퍼 케이블] 을 획득했다!');
  }

  function openChalkboard() {
    openModal('🧮 보안 패턴 설계 칠판', `
      <div class="card-box">
        <h3>3×3 바이오-패턴 그리드 안내</h3>
        <p class="mono" style="font-size:15px;color:var(--cyan)">
          [ 1 ]  [ 2 ]  [ 3 ]<br>
          [ 4 ]  [ 5 ]  [ 6 ]<br>
          [ 7 ]  [ 8 ]  [ 9 ]
        </p>
        <p class="muted">${state.uvChalkScanned
          ? '🟣 UV 형광 패턴 확인 완료: <b>[1] → [5] → [3] → [6] → [8] → [7]</b>'
          : '연결 순서 선이 특수 형광 잉크로 그려져 있다. UV 손전등을 비춰보면 보일 것 같다.'}</p>
      </div>
    `);
  }

  /* 업그레이드 퍼즐 2: 3x3 보안 패턴 락 */
  function openAtticDialSafe() {
    if (state.atticDialOpened) {
      say('바닥 구형 보안 패턴 금고는 이미 열려 있다. [🔐 생체 금고 오버라이드 키] 를 챙겼다.');
      return;
    }
    const canSolve = state.uvChalkScanned;
    const TARGET_PATTERN = [1, 5, 3, 6, 8, 7];
    let userPath = [];

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <h3>🔐 3×3 바이오-패턴 보안 금고</h3>
          <p class="muted">칠판의 UV 형광 패턴 순서대로 노드를 차례로 클릭해 연결하세요.</p>
          <div class="pattern-grid">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
              const order = userPath.indexOf(num);
              const isAct = order !== -1;
              return `<div class="pattern-node${isAct ? ' active' : ''}" data-node="${num}">
                ${isAct ? `<span style="font-size:11px;position:absolute;top:4px;color:#38bdf8">${order + 1}</span>` : ''}${num}
              </div>`;
            }).join('')}
          </div>
          <div class="mono" style="text-align:center;margin-bottom:10px;color:var(--cyan)">
            입력 경로: ${userPath.length ? userPath.join(' → ') : '대기 중'}
          </div>
          <div style="display:flex;gap:8px">
            <button class="btn-ghost" id="resetPatBtn" style="flex:1">↺ 경로 초기화</button>
            <button class="btn-primary" id="checkPatBtn" style="flex:2">🔓 패턴 인증 실행</button>
          </div>
          <div id="dialMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-node]').forEach((el) => {
        el.onclick = () => {
          const n = Number(el.dataset.node);
          if (!userPath.includes(n)) {
            FX.click();
            userPath.push(n);
            render(body);
          }
        };
      });

      body.querySelector('#resetPatBtn').onclick = () => { FX.click(); userPath = []; render(body); };

      body.querySelector('#checkPatBtn').onclick = () => {
        const msg = body.querySelector('#dialMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        const ok = userPath.length === TARGET_PATTERN.length && TARGET_PATTERN.every((v, i) => userPath[i] === v);
        if (ok) {
          FX.success();
          state.atticDialOpened = true;
          addItem('override_key');
          addNote('생체 금고 오버라이드 키 획득', '2F 패턴 금고 해제 성공 → [🔐 생체 금고 오버라이드 키] 획득.');
          renderHotspots();
          saveProgress();
          closeModal();
          say('패턴 인증에 성공해 [🔐 생체 금고 오버라이드 키] 를 획득했다! 1층 개인금고실 생체 금고에 사용해 보자.');
        } else {
          FX.error();
          userPath = [];
          render(body);
          body.querySelector('#dialMsg').innerHTML = '<div class="err-msg">❌ 패턴 경로가 일치하지 않습니다. 칠판에 UV 손전등을 비춰 순서를 확인하세요. (-30초)</div>';
        }
      };
    };
    openModal('🎡 바닥 구형 보안 패턴 금고', '', render);
  }

  function openAtticVent() {
    if (state.ventOpened) {
      say('환풍구 그릴은 이미 열려 있다. 안쪽에서 [💳 B1 비밀 서버실 마스터 키카드] 를 챙겼다.');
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
          <h3>자석 인터록 환풍구 — 나사 4개 해제 순서</h3>
          <p class="muted">네 모서리의 나사를 올바른 순서대로 풀어 그릴을 여세요. (순서가 틀리면 자석 걸쇠가 초기화됩니다)</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0">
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
            FX.error();
            msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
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
              addNote('B1 마스터 키카드 회수', '2F 남쪽 환풍구 나사 순서(좌하→우상→좌상→우하) 해제 성공 → [💳 B1 비밀 서버실 마스터 키카드] 회수!');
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
            body.querySelector('#ventMsg').innerHTML = '<div class="err-msg">❌ 찰칵! 자석 걸쇠가 작동해 나사가 다시 잠겼습니다. 4모서리 마모 순서 단서를 확인하세요. (-30초)</div>';
          }
        };
      });
    };
    openModal('🌬️ 벽면 상단 환풍구 그릴', '', render);
  }

  /* =========================================================
     B1 지하 비밀 서버실 상호작용
     ========================================================= */
  function openB1Valve() {
    if (state.coolantSet) {
      say('냉각수 유압 밸브는 이미 목표 압력(6L)으로 고정되어 있다.');
      return;
    }
    const caps = [7, 5, 3];
    const names = ['A 탱크 (7L)', 'B 탱크 (5L)', 'C 탱크 (3L)'];
    let selectedTank = null;
    const canSolve = state.corkboardInspected;

    const render = (body) => {
      const hasSix = state.jugs.includes(6);
      body.innerHTML = `
        <div class="card-box">
          <h3>🌡️ 냉각수 유압 밸브 — 3탱크 용량 계량 퍼즐</h3>
          <p class="muted">탱크를 클릭해 선택한 뒤 다른 탱크를 클릭하면 냉각수가 옮겨집니다. 탱크 중 하나에 정확히 <b>목표 유압량(6L)</b>을 맞추세요.</p>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0">
            ${state.jugs.map((vol, i) => `
              <button class="breaker${selectedTank === i ? ' on' : ''}" data-tank="${i}">
                <span>${names[i]}</span>
                <b style="font-size:20px">${vol}L / ${caps[i]}L</b>
              </button>
            `).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-ghost" id="resetJugBtn">↺ 초기 상태(7L, 0L, 0L)</button>
            <button class="btn-primary" id="applyJugBtn">밸브 압력 고정</button>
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

      body.querySelector('#resetJugBtn').onclick = () => { FX.click(); state.jugs = [7, 0, 0]; selectedTank = null; render(body); };

      body.querySelector('#applyJugBtn').onclick = () => {
        const msg = body.querySelector('#jugMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (hasSix) {
          FX.success();
          state.coolantSet = true;
          renderHotspots();
          saveProgress();
          closeModal();
          say('7L·5L·3L 유압 탱크를 조합해 정확히 6L 냉각수 압력을 맞추고 밸브를 고정했다!');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 아직 어느 탱크에도 목표 용량(6L)이 맞춰지지 않았습니다. (-30초)</div>';
        }
      };
    };
    openModal('🌡️ B1 제어실 — 냉각수 유압 밸브', '', render);
  }

  /* 업그레이드 퍼즐 3: 시각적 논리 게이트 & 전류 통전 브릿지 */
  function openB1Wiring() {
    if (state.wiringFixed) {
      say('3상 고전압 배선 패널은 복구 완료되었다. 안에서 [📋 물리적 패치 로그 시트] 를 챙겼다.');
      return;
    }
    const canSolve = hasItem('jumper_cable');
    let bridgeConnected = null;

    const render = (body) => {
      const isLive = bridgeConnected === 'G2';
      body.innerHTML = `
        <div class="card-box">
          <h3>⚡ 3상 고전압 논리 회로 브릿지</h3>
          <p class="muted">고전압(HIGH) 출력이 살아있는 논리 게이트 출력단과 <b>[MAIN CORE]</b> 사이에 점퍼 케이블을 연결해 전류를 통전시키세요.</p>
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
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (bridgeConnected === 'G2') {
          FX.success();
          state.wiringFixed = true;
          addItem('patch_sheet');
          addNote('물리적 패치 로그 시트 회수', 'B1 배선함 내부 시트: 사건 당시 물리 콘솔 접속 없음 / 1F 남쪽 탈출구 차단기 배열: ON - OFF - ON - ON');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('전류가 코어 버스까지 통전되며 배선함 안쪽의 [📋 물리적 패치 로그 시트] 를 확보했다! 이제 수동 오버라이드 레버를 당기자.');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 코어에 전류가 흐르지 않습니다. 입력이 (0, 1)일 때 HIGH(1)를 출력하는 논리 게이트를 선택하세요. (-30초)</div>';
        }
      };
    };
    openModal('⚡ 우측 3상 고전압 배선 패널', '', render);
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
    say('냉각수 유압 계량(6L)과 3상 논리 회로 복구를 먼저 완료해야 레버를 당길 수 있다.');
  }

  function openB1Cables() {
    say('수십 가닥의 고속 광케이블이 홀로그램 터미널과 B1 제어실을 잇고 있다.');
  }

  function openB1Terminal() {
    if (!state.leverUp) {
      say('물리적 방화벽이 작동 중이다. 먼저 후면 제어실에서 냉각·전력 시퀀스를 맞춘 뒤 수동 오버라이드 레버를 UP 으로 당기자.');
      return;
    }
    if (state.phantomDefeated) {
      OS.openOS('sniffer');
      return;
    }
    if (state.coreUsbInserted) {
      OS.openOS('messenger');
      return;
    }
    if (hasItem('core_usb')) {
      FX.alarm();
      state.coreUsbInserted = true;
      state.phantomHijacked = true;
      OS.addChat('sys', 'SYSTEM', '🚨 경고: [해독된 코어 USB] 인식 즉시 진범 AI PHANTOM 이 시스템을 하이재킹했습니다!');
      OS.addChat('phantom', 'PHANTOM', '하하하! 여기까지 오다니 제법이군 김재윤. 하지만 이미 경찰에게 보낼 완벽한 증거 세트는 완성됐다. 내 주장을 깨볼 수 있겠나?');
      cleanupUsedItems();
      updateStage();
      renderHotspots();
      renderInventory();
      saveProgress();
      OS.openOS('messenger');
      say('큰일났다! PHANTOM 이 시스템을 하이재킹했어! 다크웹 OS 심문창에서 증거 3개를 연속으로 제시해 반박하자!');
      return;
    }
    say('중앙 메인 서버 터미널의 USB 포트가 대기 중이다. [💿 해독된 코어 USB] 가 필요해.');
  }

  /* =========================================================
     1F 남쪽 최종 탈출구
     ========================================================= */
  function openSouthBreaker() {
    if (state.powerRestored) {
      say('차단기 전력 공급이 완료되어 주 출입 보안문 키패드가 활성화되어 있다.');
      return;
    }
    const canSolve = hasEverObtained('patch_sheet');
    const render = (body) => {
      body.innerHTML = `
        <p class="muted">보안 배선도에 기록된 규칙대로 차단기 스위치 4개를 배열하세요.</p>
        <div class="breakers">
          ${state.breakers.map((on, i) => `
            <button class="breaker${on ? ' on' : ''}" data-i="${i}">
              <span>SW-${i + 1}</span>
              <b>${on ? 'ON' : 'OFF'}</b>
            </button>
          `).join('')}
        </div>
        <button class="btn-primary" id="brkApplyBtn">차단기 전원 인가</button><div id="brkErr" style="margin-top:8px"></div>
      `;
      body.querySelectorAll('.breaker').forEach((b) => {
        b.onclick = () => { FX.click(); const i = Number(b.dataset.i); state.breakers[i] = !state.breakers[i]; render(body); };
      });
      body.querySelector('#brkApplyBtn').onclick = () => {
        const msg = body.querySelector('#brkErr');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        if (SCENES_DATA.answers.breakerPattern.every((v, i) => state.breakers[i] === v)) {
          FX.success();
          state.powerRestored = true;
          loadBg($('sceneBg'), 'images/f1_south.jpg', SCENES_DATA.scenes.f1_south.fallback);
          if ($('doorLockOverlay')) $('doorLockOverlay').classList.remove('hidden');
          addNote('남쪽 탈출구 전력 인가', '차단기 스위치 배열(ON-OFF-ON-ON) 완료 → 주 출입 보안문 키패드 활성화.');
          cleanupUsedItems();
          renderHotspots();
          renderInventory();
          saveProgress();
          closeModal();
          say('차단기 전력이 복구되면서 차단기 불꽃이 멈췄어! 이제 주 출입 보안문 디지털 키패드에 최종 패스코드를 입력하자!');
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 전력이 차단되었습니다. 스위치 ON/OFF 배열을 다시 확인하세요. (-30초)</div>';
        }
      };
    };
    openModal('⚡ 1F 남쪽 — 우측 벽면 차단기 박스', '', render);
  }

  function openSouthExit() {
    const canSolve = state.powerRestored && state.snifferDone;
    openModal('🚪 주 출입 보안문 — 최종 탈출 인증', `
      <div class="card-box">
        <h3>FINAL OVERRIDE KEYPAD</h3>
        <p class="muted">추적 시스템에서 추출한 최종 탈출 패스코드를 입력하세요.</p>
        <div style="display:flex;gap:8px;margin-top:10px">
          <input class="inp mono" id="exitPassInp" placeholder="최종 탈출 패스코드" style="text-transform:uppercase;flex:1" />
          <button class="btn-primary" id="exitPassBtn">비상 탈출구 개방</button>
        </div>
        <div id="exitPassMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      const submit = () => {
        const msg = body.querySelector('#exitPassMsg');
        if (!canSolve) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 ${LOCKED_CLUE_MSG}</div>`;
          return;
        }
        const v = body.querySelector('#exitPassInp').value.trim().toUpperCase();
        if (v === SCENES_DATA.answers.finalPasscode) {
          FX.success();
          state.cleared = true;
          localStorage.removeItem(SAVE_KEY);
          closeModal();
          say('해냈다… 재윤이의 결백도 밝히고, 경찰 수색대가 들이닥치기 전에 무사히 빠져나갈 수 있게 됐어!');
          setTimeout(() => {
            window.parent.postMessage({ type: 'escape-clear' }, '*');
          }, 1500);
        } else {
          FX.error();
          msg.innerHTML = '<div class="err-msg">❌ 패스코드가 일치하지 않습니다. (-30초)</div>';
        }
      };
      body.querySelector('#exitPassBtn').onclick = submit;
      body.querySelector('#exitPassInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    });
  }

  /* ---------- 단서 노트 & 전체 흐름 힌트 ---------- */
  function openNotes() {
    openModal('📋 수집한 단서 노트', state.notes.length
      ? state.notes.map((n) => `<div class="card-box"><h3>📌 ${n.title}</h3><p style="margin:0">${n.detail}</p></div>`).join('')
      : '<p class="muted">아직 기록된 단서가 없습니다.</p>');
  }

  function openHint() {
    let h = '';
    if (!state.tabletUnlocked) h = '1) 1F 북쪽 시계 오차(+15분), 1F 동쪽 영수증(02:14)과 머그컵 타임존(UTC-3 → +3시간)을 합산한 0529 로 태블릿 OS를 부팅하세요.';
    else if (!state.deskSafeOpened) h = '2) 1F 북쪽 하단 1차 금고를 열고, 슬라이더 2개(주파수 7Hz, 위상 4)를 조절해 붉은 파형과 시안 파형을 100% 일치시키세요.';
    else if (!hasItem('uv_light')) h = '3) 하단 인벤토리에서 [방전된 UV 손전등] 과 [건전지] 를 조합하세요.';
    else if (!state.atticUnlocked) h = '4) 1F 북쪽에서 [UV 손전등] 을 켜면 서재 무게 센서 규칙과 1F 남쪽의 2F 다락방 사다리가 해금됩니다.';
    else if (!state.vaultUnlocked) h = '5) 1F 서쪽 책장에서 [오프라인 암호 수첩] 을 꺼내고 포스터 좌표(1,4 / 2,1 / 3,5 / 4,2 / 5,3)로 도출한 GHOST 순으로 책을 배열하세요.';
    else if (!state.tapeRestored) h = '6) 2F 북쪽 안테나 메모(1.5x / 104.7 MHz)를 확인해 카세트 녹음기 파형을 복원하세요.';
    else if (!state.zeroInterrogated) h = '7) 복원된 테이프 암호(NEBULA-9)로 2F 동쪽 캐비닛을 열어 [AI ZERO 폐기 명령서] 를 확보한 뒤 OS 메신저에서 ZERO에게 제시하세요.';
    else if (!hasEverObtained('override_key')) h = '8) 2F 서쪽 칠판에 [UV 손전등] 을 비춰 보안 패턴([1] → [5] → [3] → [6] → [8] → [7])을 확인한 뒤 바닥 3×3 패턴 금고에 입력하세요.';
    else if (!state.vaultBioOpened) h = '9) 1F 쓰레기통 파쇄 메모(10% 차감)와 계약서 계좌(774-9102-88)로 OS [금융 추적기] 4단계를 풀어 PIN(4829)을 얻고, 오버라이드 키와 함께 개인금고실 이중 금고를 여세요.';
    else if (!hasEverObtained('b1_keycard')) h = '10) 2F 아카이브 박스의 [훼손된 출입증] 마모 순서(좌하→우상→좌상→우하)대로 [일자 드라이버] 로 2F 남쪽 환풍구 나사를 푸세요.';
    else if (!state.leverUp) h = '11) [암호화 USB]+[복호화 동글] 조합 후 B1 후면 제어실에서 7L·5L·3L 탱크로 6L를 맞추고, OR 게이트 출력(G2)에 점퍼 케이블을 연결한 뒤 레버를 올리세요.';
    else if (!state.phantomDefeated) h = '12) B1 정면 터미널에 [해독된 코어 USB] 를 꽂은 뒤, OS 심문창에서 PHANTOM 의 3가지 주장을 [패치 시트(또는 CCTV 기록) → 기밀 계약서 → ZERO 폐기 명령서] 순으로 논파하세요.';
    else if (!state.snifferDone) h = '13) 다크웹 OS [패킷 스니퍼] 에서 원본 해시 로그를 전송해 최종 탈출 패스코드(PHANTOM-0419)를 추출하세요.';
    else if (!state.powerRestored) h = '14) 1F 남쪽 [차단기 박스] 를 ON - OFF - ON - ON 으로 맞춘 뒤 보안문 키패드에 PHANTOM-0419 를 입력하세요!';
    else h = '15) 1F 남쪽 [주 출입 보안문 키패드] 에 PHANTOM-0419 를 입력하면 탈출합니다!';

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

  $('openOsBtn').onclick = () => { FX.click(); OS.openOS(); };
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
    if (e.key === 'Escape') { closeModal(); OS.closeOS(); }
    if (!$('modalBackdrop').classList.contains('hidden') || !$('darkwebOs').classList.contains('hidden')) return;
    if (SCENES_DATA.scenes[state.scene].isSingleView) return;
    if (e.key === 'ArrowLeft') $('navLeft').click();
    if (e.key === 'ArrowRight') $('navRight').click();
  });

  /* 시작 */
  renderTimer();
  if (loadProgress()) {
    goScene(state.scene, '이전 수사 기록을 불러왔습니다. 계속해서 단서를 추적하세요!');
  } else {
    goScene('f1_south', '주 출입 보안문은 완전히 잠겨버렸어… 일단 집 안을 조사해서 재윤이의 결백 증거와 보안 해제 단서부터 찾아보자!');
  }
})();