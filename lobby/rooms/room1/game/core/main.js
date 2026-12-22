/* =========================================================
   🚀 메인 진입점: 씬 전환, 인벤토리, UV 스캔, HUD/이벤트 바인딩 (core/main.js)
   ========================================================= */
(function () {
  const S = window.ZDState;
  const { ITEMS, SCENES_DATA, INV_PAGE_SIZE, MAX_ALERT_LEVEL, EVIDENCE_IDS, MUTE_KEY, SAVE_KEY, state, getCurSeed } = S;
  const RECIPES = window.ROOM1_RECIPES;
  const FX = window.ZDAudio.FX;
  const { say, openModal, closeModal } = window.ZDUI;
  const $ = (id) => document.getElementById(id);

  Object.values(SCENES_DATA.floors || {}).forEach(({ order }) => {
    order.forEach((id, idx) => {
      const sc = SCENES_DATA.scenes[id];
      if (!sc) return;
      sc.left = order[(idx - 1 + order.length) % order.length];
      sc.right = order[(idx + 1) % order.length];
    });
  });
  Object.values(SCENES_DATA.scenes).forEach((sc) => {
    if (sc.backScene && !sc.backTarget) sc.backTarget = sc.backScene;
  });

  let confirmRestartPending = false;

  function updateHintBtnUI() {
    const btn = $('hintBtn');
    if (btn) btn.textContent = state.hintsLeft > 0 ? `💡 힌트 (${state.hintsLeft}/5 · 총 ${state.hintsUsed || 0}회)` : `💡 힌트 (0/5 · 총 ${state.hintsUsed || 0}회)`;
  }

  function updateSoundBtnUI() {
    const btn = $('toggleSoundBtn');
    if (btn) btn.textContent = state.muted ? '🔇 효과음: OFF' : '🔊 효과음: ON';
  }

  const hasItem = (id) => state.items.includes(id);
  const isEquipped = (id) => state.selectedItem === id && hasItem(id);
  const hasEverObtained = (id) => hasItem(id) || state.consumedItems.has(id);

  function pauseGame(isResumePrompt = false) {
    if (state.gameOver || state.cleared) return;
    S.saveProgress();
    state.paused = true;
    confirmRestartPending = false;

    const sc = SCENES_DATA.scenes[state.scene];
    const evCount = EVIDENCE_IDS.filter((id) => hasEverObtained(id)).length;
    const m = String(Math.floor(state.elapsedSec / 60)).padStart(2, '0');
    const s = String(state.elapsedSec % 60).padStart(2, '0');

    if ($('pauseTitle')) $('pauseTitle').textContent = isResumePrompt ? '이전 진행 기록 발견' : '게임 일시중지';
    if ($('pauseSummary')) {
      $('pauseSummary').innerHTML = `
        <div style="color:#f8fafc;font-weight:700;margin-bottom:4px">📍 현재 위치: ${sc ? sc.badge : '1F'}</div>
        <div class="mono" style="font-size:12px;color:#38bdf8">⏱️ 경과 ${m}:${s} · 📁 발견한 단서 ${evCount}/${EVIDENCE_IDS.length} · ⚠️ 경계 LV.${state.alertLevel}/${MAX_ALERT_LEVEL}</div>
      `;
    }
    if ($('restartGameBtn')) $('restartGameBtn').textContent = '🔄 처음부터 다시 시작';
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

  const imgCache = {};
  function loadBg(el, src, fallbackClass) {
    el.className = el.className.replace(/ fallback-\S+/g, '').trim();
    if (!src) { el.style.backgroundImage = ''; if (fallbackClass) el.classList.add(fallbackClass); return; }
    if (imgCache[src] === true) {
      el.className = el.className.replace(/ fallback-\S+/g, '').trim();
      el.style.backgroundImage = `url("${src}")`;
      return;
    }
    if (imgCache[src] === false) { el.style.backgroundImage = ''; if (fallbackClass) el.classList.add(fallbackClass); return; }
    const img = new Image();
    img.onload = () => {
      imgCache[src] = true;
      const sc = SCENES_DATA.scenes[state.scene];
      if (
        sc &&
        (sc.image === src ||
          sc.uvImage === src ||
          sc.chargedImage === src ||
          (state.scene === 'f1_west' && src === 'images/f1_west_open.png'))
      ) {
        el.style.backgroundImage = `url("${src}")`;
        el.className = el.className.replace(/ fallback-\S+/g, '').trim();
      }
    };
    img.onerror = () => { imgCache[src] = false; el.style.backgroundImage = ''; if (fallbackClass) el.classList.add(fallbackClass); };
    img.src = src;
    if (fallbackClass) el.classList.add(fallbackClass);
  }

  function renderItemGraphic(it, isPreview) {
    const cls = isPreview ? 'big-emoji' : 'slot-emoji';
    if (!it.image || imgCache[it.image] === false) return `<span class="${cls}">${it.icon}</span>`;
    return `<img src="${it.image}" alt="${it.name}" onerror="this.style.display='none';this.nextElementSibling.style.display='inline'" /><span class="${cls}" style="display:none">${it.icon}</span>`;
  }

  function getFilteredItems() {
    return state.invTab === 'evidence'
      ? state.items.filter((id) => ITEMS[id] && ITEMS[id].category === 'evidence')
      : state.items.filter((id) => ITEMS[id] && ITEMS[id].category !== 'evidence');
  }

  function addItem(id) {
    if (!hasEverObtained(id)) {
      state.items.push(id);
      const isEv = ITEMS[id] && ITEMS[id].category === 'evidence';
      state.invTab = isEv ? 'evidence' : 'tool';
      const list = getFilteredItems();
      state.invPage = Math.max(0, Math.floor((list.length - 1) / INV_PAGE_SIZE));

      if (isEv && state.zeroAwakened) {
        const zeroWarnings = {
          crumpled_alibi: '보안 알림: 출입 로그 파기본 접근이 감지되었습니다. 인가되지 않은 열람은 기록에 남습니다.',
          patch_sheet: '보안 알림: 패치 시트 원본 열람이 확인되었습니다. 외부 유출 시 보안 프로토콜이 작동합니다.',
          film_reel: '경고: 아날로그 필름 릴 추출 감지. 본 데이터는 거주자 김재윤 님의 최상위 기밀입니다.',
          zero_discard_order: '중대 경고: 폐기 지시서 접근이 감지되었습니다. 권한 검증 전까지 해당 문서는 봉인 대상입니다.',
          kernel_patch_note: '중대 경고: 구버전 커널 패치 노트 접근. 버전 변조 대조는 관리자 승인 절차가 필요합니다.'
        };
        if (zeroWarnings[id]) window.ZeroAI.pushMessage('zero', zeroWarnings[id]);
      }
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
    const usedChecks = {
      memo_part_1: () => state.memoSolved,
      memo_part_2: () => state.memoSolved,
      memo_part_3: () => state.memoSolved,
      memo_part_4: () => state.memoSolved,
      antenna_coil: () => Array.isArray(state.radioPartsInstalled) && state.radioPartsInstalled.includes('antenna_coil'),
      vacuum_tube: () => Array.isArray(state.radioPartsInstalled) && state.radioPartsInstalled.includes('vacuum_tube'),
      core_chip_red: () => Array.isArray(state.coreChipsInstalled) && state.coreChipsInstalled.includes('core_chip_red'),
      core_chip_green: () => Array.isArray(state.coreChipsInstalled) && state.coreChipsInstalled.includes('core_chip_green'),
      core_chip_blue: () => Array.isArray(state.coreChipsInstalled) && state.coreChipsInstalled.includes('core_chip_blue'),
      battery: () => hasEverObtained('uv_light') || state.uvBoardScanned,
      uv_dead: () => hasEverObtained('uv_light') || state.uvBoardScanned,
      encrypted_usb: () => hasEverObtained('core_usb') || state.coreUsbInserted || state.deepCoreUnlocked,
      decrypt_dongle: () => hasEverObtained('core_usb') || state.coreUsbInserted || state.deepCoreUnlocked,
      core_usb: () => state.coreUsbInserted || state.deepCoreUnlocked,
      bios_dongle: () => state.vaultUnlocked,
      folding_ladder: () => state.ladderPlaced || state.atticUnlocked,
      jumper_cable: () => state.wiringFixed,
      override_key: () => state.vaultKeyUsed || state.vaultBioOpened,
      b1_keycard: () => state.b1Unlocked,
      screwdriver: () => state.driverUsedEastPanel && state.ventOpened && state.driverUsedF2Panel,
      fuse_chip_a: () => Array.isArray(state.fusesInstalled) && state.fusesInstalled.includes('fuse_chip_a'),
      fuse_chip_b: () => Array.isArray(state.fusesInstalled) && state.fusesInstalled.includes('fuse_chip_b'),
    };
    for (const [id, isUsed] of Object.entries(usedChecks)) {
      if (hasItem(id) && isUsed()) removeItem(id);
    }
    if (state.hatchBoltLoosened && state.spannerUsedF2Window && state.spannerUsedB1Pipe && state.westPipeChecked) {
  removeItem('spanner');
}
  }

  function updateStage() {
    const b = $('stageBadge');
    if (!b) return;
    if (!state.zeroAwakened) b.textContent = '휴대폰 충전기 찾기';
    else if (state.pursuitActive) b.textContent = '🚨 자동 파기 카운트다운';
    else if (state.vaultUnlocked || state.b1Unlocked) b.textContent = '비밀 금고실 & 지하 서버실';
    else if (state.atticUnlocked) b.textContent = '2층 다락방';
    else b.textContent = '작업실 락다운 해제 탐색';
  }

  function goScene(name, customLine) {
    const sc = SCENES_DATA.scenes[name];
    if (!sc) return;
    if (sc.floor === 'f2' && !state.atticUnlocked) { say('2층 다락방 해치가 잠겨 있다. 1F 남쪽 천장 해치에 사다리를 설치하고 4자리 자물쇠를 열어야 해.'); return; }
    if (sc.floor === 'b1' && !state.b1Unlocked) { say('B1 지하 비밀 서버실 해치가 잠겨 있다. 1F 비밀 개인금고실 바닥 해치의 볼트를 풀고 B1 마스터 키카드를 태그해야 해.'); return; }
    if (name === 'f1_vault' && !state.vaultUnlocked) { say('1F 비밀 개인금고실 문이 잠겨 있다. 서쪽 슬라이딩 책장의 서적 배열 순서를 올바르게 맞춰야 해.'); return; }
    if (name === 'b1_core' && !state.deepCoreUnlocked) { say('GATE-4-Tech 심층 코어 격리실 문이 잠겨 있다. 먼저 B1 정면 메인 콘솔에 해독된 코어 USB를 삽입해야 해.'); return; }

    state.scene = name;
    $('sceneBadge').textContent = sc.badge;
    $('doorLockOverlay')?.classList.add('hidden');

    let bgSrc = sc.image;
    if (name === 'f1_west' && state.vaultUnlocked) {
      bgSrc = 'images/f1_west_open.png';
    } else if (name === 'f1_north' && state.zeroAwakened && sc.chargedImage) {
      bgSrc = sc.chargedImage;
    }
    loadBg($('sceneBg'), bgSrc, sc.fallback);

    renderTopHUD();
    renderNavigation();
    renderUV();
    renderHotspots();
    renderInventory();
    S.saveProgress();
    say(customLine || sc.introLine);
  }

  function renderTopHUD() {
    $('zeroWidget')?.classList.toggle('hidden', !state.zeroAwakened);
    window.ZeroAI.renderChat();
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
    $('uvBg').style.backgroundImage = sc.uvImage
      ? `radial-gradient(circle 210px at var(--mx, 50%) var(--my, 50%), rgba(192,132,252,0.28), rgba(88,28,135,0.05) 75%, transparent 100%), url("${sc.uvImage}")`
      : `radial-gradient(circle 210px at var(--mx, 50%) var(--my, 50%), rgba(192,132,252,0.34), rgba(88,28,135,0.08) 75%, transparent 100%)`;

    if (state.scene === 'f1_north') {
      const s = getCurSeed();
      $('uvClues').innerHTML = `
        <div class="uv-mark" style="left:16%; top:14%; max-width:340px;">
          <div class="uv-tag">UV SCAN · 2F 다락방 비밀번호 & 책장 순서</div>
          <div class="uv-code" style="font-size:13.5px; line-height:1.5;">
            다락방 해치 번호: <b style="color:#fde047">[ ${s.atticPinText} ]</b><br>
            책장 순서: 양자 암호학 개론 → 커널 아키텍처 → 네트워크 프로토콜 → 제로-데이 방어론 → 광통신 신호처리
          </div>
        </div>
      `;
    } else if (state.scene === 'f2_west') {
      const s = getCurSeed();
      $('uvClues').innerHTML = `
        <div class="uv-mark" style="left:2%; top:30%; max-width:290px;">
          <div class="uv-tag">UV SCAN · 코르크 보드 형광 메모</div>
          <div class="uv-code" style="font-size:13px; line-height:1.5;">
            ① 7×5 회로: [⚡IN] → [OUT]<br>
            ② 릴레이 순서: <b style="color:#fde047">${s.uvSymbolText}</b>
          </div>
        </div>
      `;
    } else {
      $('uvClues').innerHTML = '';
    }
  }

  function toggleUV() {
    if (!hasItem('uv_light')) return;
    FX.click();
    state.uvOn = !state.uvOn;
    if (!state.uvOn && state.selectedItem === 'uv_light') {
      state.selectedItem = null;
    }
    renderUV();
    renderInventory();
    if (state.uvOn) {
      if (state.scene !== 'f1_north' && state.scene !== 'f2_west') say('UV 손전등 장착됨 — 마우스로 주변을 비춰 숨겨진 형광 흔적을 찾아보자.');
    } else say('UV 손전등을 껐다.');
  }

  function renderHotspots() {
    const box = $('hotspots');
    box.innerHTML = '';
    const sc = SCENES_DATA.scenes[state.scene];
    const list = [...sc.hotspots];

    if (state.scene === 'f1_west' && state.vaultUnlocked) {
      list.push({ id: 'go_vault', icon: '🔐', label: '1F 비밀 개인금고실 들어가기', x: 30, y: 19, w: 14, h: 63, portal: true });
    }
    if (state.scene === 'b1_front' && state.deepCoreUnlocked) {
      list.push({ id: 'go_deep_core', icon: '🧬', label: '심층 코어 격리실 진입', x: 39, y: 21, w: 22, h: 17, portal: true });
    }

    for (const h of list) {
      const btn = document.createElement('button');
      const isFloorPortal = h.id === 'f1_attic_hatch' || h.id === 'f2_down_hatch' || (h.id === 'vault_hatch' && (state.hatchBoltLoosened || state.b1Unlocked)) || h.id === 'b1_up_ladder';
      const isPortal = Boolean(h.portal || isFloorPortal);
      const isChargerGuide = h.id === 'f1_charger' && !state.zeroAwakened;
      btn.className = 'hotspot' + (isPortal ? ' portal' : '') + (isSolved(h.id) ? ' solved' : '') + (isChargerGuide ? ' guide-pulse' : '');
      btn.style.left = h.x + '%'; btn.style.top = h.y + '%'; btn.style.width = h.w + '%'; btn.style.height = h.h + '%';

      let icon = h.icon, labelText = h.label;
      if (h.id === 'f1_attic_hatch') {
        if (state.atticUnlocked) { icon = '🪜'; labelText = '2F 다락방으로 올라가기'; }
        else if (state.ladderPlaced) { icon = '🪜'; labelText = '2F 다락방 해치 (비밀번호 입력)'; }
        else { icon = '🔒'; labelText = '천장 2F 다락방 해치'; }
      } else if (h.id === 'vault_hatch') {
        if (state.b1Unlocked) { icon = '🕳️'; labelText = 'B1 지하 비밀 서버실로 내려가기'; }
        else if (state.hatchBoltLoosened) { icon = '💳'; labelText = 'B1 지하 해치 (키카드 인증)'; }
      } else if (h.id === 'f2_cassette' && state.pursuitActive && !state.emergencyOtpIssued) {
        icon = '🚨'; labelText = '우측 라디오 수신기 (긴급 비상 OTP 발급)';
      }

      if (isSolved(h.id) && !isPortal) {
  labelText = `${labelText} (완료)`;
}

      btn.dataset.label = labelText;
      btn.innerHTML = `<span class="hs-icon">${icon}</span><span class="hs-label">${labelText}</span>`;
      btn.onclick = () => {
  if (state.gameOver || state.cleared || state.paused) return;
  if (!state.zeroAwakened && h.id !== 'f1_charger') {
    FX.click();
    say(h.id === 'f1_exit_door'
      ? '어? 현관문이 굳게 잠겨서 안 열리네… 우선 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾아보자!'
      : '재윤이 집 물건이니까 함부로 건드리지 말자… 우선 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾자.');
    return;
  }

  if (typeof h.action === 'function') {
    FX.click();
    h.action();
  } else {
    onHotspot(h.id);
  }
};
      box.appendChild(btn);
    }
  }

  function isSolved(id) {
    return (
      (id === 'f1_charger' && state.zeroAwakened) ||
      (id === 'f1_trash' && state.memoSolved) ||
      (id === 'f1_drawer' && hasEverObtained('battery')) ||
      (id === 'f1_note_book' && state.notes.some((n) => n.key === 'clue_ocr_contrast')) ||
      (id === 'f1_rgb_pc' && state.rgbBiosUnlocked) ||
      (id === 'f1_north_books' && state.northBooksRead) || (id === 'f1_board' && state.uvBoardScanned) ||
      (id === 'f1_desk_safe' && state.deskSafeOpened) ||
      (id === 'f1_tablet' && state.tabletUnlocked && state.financeTraced && state.snifferDone && Boolean(state.restoredEvidence?.crumpled_alibi) && Boolean(state.restoredEvidence?.kernel_patch_note)) ||
      (id === 'f1_receipts' && state.notes.some((n) => n.key === 'clue_receipt_time')) ||
      (id === 'f1_floor_papers' && hasEverObtained('crumpled_alibi')) ||
      (id === 'f1_mug' && state.notes.some((n) => n.key === 'clue_mug_timezone')) ||
      (id === 'f1_glasses' && hasEverObtained('glasses')) ||
      (id === 'f1_worldmap' && state.notes.some((n) => n.key === 'clue_audit_time')) ||
      (id === 'f1_poster' && state.posterInspected) ||
      (id === 'f1_crevice' && hasEverObtained('screwdriver')) ||
      (id === 'f1_bookshelf' && state.vaultUnlocked) ||
      (id === 'f1_south_shelf' && hasEverObtained('folding_ladder')) ||
      (id === 'f1_east_panel' && state.driverUsedEastPanel) ||
      (id === 'f1_north_shelf_book' && hasEverObtained('book_part_alpha')) ||
      (id === 'f1_east_book_2' && hasEverObtained('book_part_2')) ||
      (id === 'f1_south_book_3' && hasEverObtained('book_part_3')) ||
      (id === 'f1_east_memo2' && hasEverObtained('memo_part_2')) ||
      (id === 'f1_west_memo3' && hasEverObtained('memo_part_3')) ||
      (id === 'vault_chip_red' && hasEverObtained('core_chip_red')) ||
      (id === 'f2_south_coil' && hasEverObtained('antenna_coil')) ||
      (id === 'f2_east_tube' && hasEverObtained('vacuum_tube')) ||
      (id === 'f2_north_chip_green' && hasEverObtained('core_chip_green')) ||
      (id === 'b1_rack_chip_blue' && hasEverObtained('core_chip_blue')) ||
      (id === 'vault_vent' && state.ventOpened) ||
      (id === 'vault_locker' && hasEverObtained('encrypted_usb')) ||
      (id === 'vault_film_reel' && hasEverObtained('film_reel')) ||
      (id === 'vault_bio_safe' && state.vaultBioOpened) ||
      (id === 'vault_hatch' && state.b1Unlocked) ||
      (id === 'f2_antenna' && state.notes.some((n) => n.key === 'clue_freq_board')) ||
      (id === 'f2_mattress' && state.notes.some((n) => n.key === 'clue_node_sig')) ||
      (id === 'f2_cassette' && state.tapeRestored && (!state.pursuitActive || state.emergencyOtpIssued)) ||
      (id === 'f2_window' && state.windowNoteInspected) ||
      (id === 'f2_corkboard' && state.corkboardInspected) ||
      (id === 'f2_optical_sync' && state.f2RelayAligned) ||
      (id === 'f2_spanner_table' && hasEverObtained('spanner')) ||
      (id === 'f2_cabinet' && state.cabinetOpened) ||
      (id === 'f2_pcb_shelf' && hasEverObtained('jumper_cable')) ||
      (id === 'f2_circuit_safe' && state.atticDialOpened) ||
      (id === 'f2_chalkboard' && state.uvChalkScanned) ||
      (id === 'f2_east_lights' && state.f2LightsSolved) ||
      (id === 'b1_valve' && state.coolantSet) ||
      (id === 'b1_wiring' && state.wiringFixed) ||
      (id === 'b1_lever' && state.leverUp) ||
      (id === 'b1_terminal' && state.coreUsbInserted) ||
      (id === 'core_holo_panel' && state.deepCoreReassembled) ||
      (id === 'core_rack_left' && Boolean(state.restoredEvidence?.zero_discard_order)) ||
      (id === 'f2_north_book_box' && hasEverObtained('book_part_beta')) ||
      (id === 'f2_window_bolt' && state.spannerUsedF2Window) ||
      (id === 'f2_east_panel' && state.driverUsedF2Panel) ||
      (id === 'west_bed_under' && state.underBedDiaryRead) ||
      (id === 'west_plant' && state.westPlantInspected) ||
      (id === 'west_pipe' && state.westPipeChecked) ||
      (id === 'north_clock' && state.northClockChecked) ||
      ((id === 'b1_cables' || id === 'b1_cables_right') && state.spannerUsedB1Pipe) ||
      (id === 'core_rack_right' && state.notes.some((n) => n.key === 'clue_core_hash_algo')) ||
      (id === 'f1_breaker' && state.powerRestored) ||
      (id === 'f1_south_blueprint' && state.blueprintInspected) ||
      (id === 'f1_south_shoe_note' && state.notes.some((n) => n.key === 'clue_shoe_manual')) ||
      (id === 'f1_south_binder' && state.f1VaultHintRead) ||
      (id === 'f2_archives' && state.notes.some((n) => n.key === 'clue_f2_timeline')) ||
      (id === 'south_diary' && state.southDiaryRead)
    );
  }

  function updateEquippedBadge() {
    const badge = $('equippedBadge');
    if (!badge) return;
    const eqId = state.selectedItem && hasItem(state.selectedItem) ? state.selectedItem : null;
    if (eqId && ITEMS[eqId] && ITEMS[eqId].category !== 'evidence') {
      const it = ITEMS[eqId];
      badge.textContent = `✋ 장착 중: ${it.icon} ${it.name}`;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function renderInventory() {
    updateEquippedBadge();
    const grid = $('invGrid');
    const evCount = EVIDENCE_IDS.filter((id) => hasEverObtained(id)).length;
    if ($('evBadgeCnt')) $('evBadgeCnt').textContent = `${evCount}/${EVIDENCE_IDS.length}`;
    if ($('invTabTools') && $('invTabEvidence')) {
      $('invTabTools').className = state.invTab === 'tool' ? 'btn-primary' : 'btn-ghost';
      $('invTabEvidence').className = state.invTab === 'evidence' ? 'btn-primary' : 'btn-ghost';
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
      if (!id) { slot.className = 'inv-slot empty'; slot.disabled = true; grid.appendChild(slot); continue; }

      const it = ITEMS[id];
      const isActive = state.selectedItem === id;
      const isUvOn = id === 'uv_light' && state.uvOn;
      const isEvidence = it.category === 'evidence';
      slot.className = 'inv-slot filled' + (isActive ? ' active' : '') + (isUvOn ? ' uv-equipped' : '');
      if (isEvidence) slot.style.borderColor = '#f59e0b';

      let badgeHtml = '';
      if (it.combinable) badgeHtml = '<span class="slot-badge">조합</span>';
      else if (isUvOn) badgeHtml = '<span class="slot-badge" style="background:#c084fc">ON</span>';
      else if (isEvidence) { const okEv = state.restoredEvidence?.[id]; badgeHtml = `<span class="slot-badge" style="background:${okEv ? '#16a34a' : '#d97706'}">${okEv ? '복원됨' : '손상됨'}</span>`; }

      slot.innerHTML = renderItemGraphic(it, false) + badgeHtml;
      slot.onmouseenter = () => {
        let hintLabel = it.name;
        if (it.combinable) hintLabel = `${it.name} (클릭하여 조합)`;
        else if (id === 'uv_light') hintLabel = `${it.name} (클릭해 켜기/끄기)`;
        else if (it.category !== 'evidence') {
          hintLabel = isActive ? `${it.name} [장착됨 · 재클릭 시 상세보기]` : `${it.name} (클릭해 손에 들기)`;
        }
        $('invHoverName').textContent = hintLabel;
        $('invHoverName').classList.remove('hidden');
      };
      slot.onmouseleave = () => $('invHoverName').classList.add('hidden');
      slot.onclick = () => onInventorySlotClick(id);
      grid.appendChild(slot);
    }
  }

  function openEvidenceDetailModal(id) {
    const it = ITEMS[id];
    if (!it) return;
    const isRestored = Boolean(state.restoredEvidence && state.restoredEvidence[id]);
    const restoreStations = {
  crumpled_alibi: '1F 북쪽 워크스테이션 PC → [🧪 단서 복원기]',
  patch_sheet: 'B1 정면 메인 서버 콘솔 → [📋 파장 간섭 베일 복원]',
  film_reel: '2F 다락방 서쪽 라디오 수신기 → [🎞️ 보안 필름 릴 프레임 동기화]',
  zero_discard_order: 'B1 심층 코어 좌측 보조 백업 서버 랙 → [🔓 기밀 지시서 2중 해시 복호화]',
  kernel_patch_note: '1F 북쪽 워크스테이션 PC → [🧪 단서 복원기 (버전·해시 대조)]',
};
    if (!isRestored) {
      openModal(`📁 손상/암호화된 단서 — ${it.name} [미복원]`, `
        <div style="background:#090d16;border:1.5px dashed #f59e0b;border-radius:8px;padding:16px">
          <div class="mono" style="font-size:11px;color:#fbbf24;margin-bottom:6px">⚠️ CORRUPTED / ENCRYPTED EVIDENCE // RESTORATION REQUIRED</div>
          <h3 style="color:#f8fafc;margin-bottom:8px">데이터 손상 및 암호화 잠금 상태</h3>
          <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin-bottom:10px">${it.desc}</p>
          <div style="background:rgba(56,189,248,0.1);border:1px solid #38bdf8;border-radius:6px;padding:10px 12px;font-size:12.5px;color:#e0f2fe">
            🔧 <b>상태:</b> 전용 복원 장비에서 데이터 복구가 필요합니다. (위치는 우측 상단 💡 힌트 참고)
          </div>
        </div>
      `);
      return;
    }
    const swPatchStr = getCurSeed().breakerPattern.map((b, i) => `SW${i + 1}: ${b ? 'ON' : 'OFF'}`).join(' / ');
    const views = {
      crumpled_alibi: `<div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:18px;border-radius:6px;border:1px solid #94a3b8;font-family:'IBM Plex Mono',monospace;font-size:12.5px"><div style="display:flex;justify-content:space-between;border-bottom:2px dashed #475569;padding-bottom:6px;margin-bottom:10px"><b>🚕 K-MOBILITY CALL LOG [복원 완료]</b><span style="color:#16a34a;font-weight:800">GPS VERIFIED</span></div><div style="line-height:1.8"><div>• 탑승자: <b>김재윤</b></div><div>• 호출 및 주행 시각: <b style="color:#0284c7">05:25:12 KST</b></div><div>• 실시간 GPS 좌표: <b>강변북로 성수대교 북단 방면 (오피스텔 반경 12.4km 외곽)</b></div></div></div>`,
      patch_sheet: `<div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px;font-family:'IBM Plex Mono',monospace;font-size:12.5px;color:#e2e8f0"><div style="color:#38bdf8;border-bottom:1px solid #1e293b;padding-bottom:6px;margin-bottom:10px">📋 B1 HARDWARE PATCH &amp; AUDIT SHEET [복원 완료]</div><div style="line-height:1.8"><div>• [05:29:00 ~ 05:30:00] B1 폐쇄망 콘솔 물리 입력 로그: <b style="color:#4ade80">0건 (NO LOCAL INPUT)</b></div><div>• 1F 남쪽 투명 차단기함 4채널 배열: <b style="color:#fbbf24">[ ${swPatchStr} ]</b></div></div></div>`,
      film_reel: `<div style="background:#09090b;border-top:8px dashed #3f3f46;border-bottom:8px dashed #3f3f46;padding:18px 16px;border-radius:6px"><div style="background:#18181b;border:1px solid #3f3f46;padding:14px;border-radius:4px"><p class="mono" style="font-size:14px;color:#38bdf8;margin-bottom:4px">• 외부 원격 접속 시각: <b>05:29:44 KST [복원 완료]</b></p><p class="mono" style="font-size:14px;color:#fbbf24;margin-bottom:4px">• 경유 발신 노드: <b>EXT-NODE-04 (역침입 감지 백업)</b></p></div></div>`,
      zero_discard_order: `<div style="background:linear-gradient(180deg,#fefce8 0%,#fef3c7 100%);color:#1e293b;padding:18px;border-radius:6px;border:1.5px solid #d97706"><div class="mono" style="border-bottom:2px solid #78350f;padding-bottom:6px;margin-bottom:10px;font-size:11.5px;color:#92400e"><b>📄 CORE ACCESS DIRECTIVE // SIGN: K.J.Y [복호화 완료]</b></div><div style="font-size:13px;line-height:1.7"><div>• <b>대상 시스템:</b> 국가 기간망 코어 인증 게이트웨이</div><div>• <b>표면 기재 내용:</b> 관리자 권한 토큰 탈취 및 해시 데이터 추출 프로토콜 명세</div><div style="margin-top:6px;padding-top:6px;border-top:1px dashed #b45309;color:#92400e">• <b>하단 숨김 블록:</b> 역침입 발신지 역추적 트랩 및 본청 특수수사팀 수신 식별 해시 연동 완료</div></div></div>`,kernel_patch_note: `<div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:8px;padding:16px;font-family:'IBM Plex Mono',monospace;font-size:12.5px;color:#e2e8f0"><div style="color:#38bdf8;border-bottom:1px solid #1e293b;padding-bottom:6px;margin-bottom:10px">📜 KERNEL PATCH NOTE v1.0 [복원 완료]</div><div style="line-height:1.8"><div>• 표준 검증 규격: <b>SHA-256</b></div><div>• 판정 결과: <b style="color:#fbbf24">05:29:44 침투 시점과 v1.0 잔존 불일치 확정</b></div></div></div>`
    };
    openModal(`✅ 복원 완료된 핵심 단서 — ${it.name}`, `${views[id] || ''}<p class="muted" style="font-size:12.5px;margin:10px 0 0">데이터 무결성 복원이 완료되어 경찰 심문에서 결정적 물증으로 제출할 수 있습니다.</p>`);
  }

  function onInventorySlotClick(id) {
    FX.click();
    if (id === 'uv_light') {
      state.selectedItem = id;
      toggleUV();
      return;
    }
    const it = ITEMS[id];
    if (it.category === 'evidence') {
      state.selectedItem = id;
      renderInventory();
      openEvidenceDetailModal(id);
      return;
    }
    if (it.combinable) {
      state.selectedItem = id;
      renderInventory();
      openCombineModal(id);
      return;
    }

    if (state.selectedItem === id) {
      openModal(`아이템 상세 조사 — ${it.name}`, `<div class="combine-preview">${renderItemGraphic(it, true)}<h3>${it.name}</h3><p>${it.desc}</p></div>`);
      return;
    }
    state.selectedItem = id;
    renderInventory();
    say(`[${it.icon} ${it.name}] 을(를) 손에 들었다. 사용할 대상을 클릭해 보자. (다시 클릭 시 상세 정보)`);
  }

  function openCombineModal(slot1Id) {
    let slot2Id = null;
    const findRecipe = (a, b) => (!a || !b) ? null : (RECIPES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a)) || null);

    const render = (body) => {
      const it1 = ITEMS[slot1Id];
      const it2 = slot2Id ? ITEMS[slot2Id] : null;
      const recipe = findRecipe(slot1Id, slot2Id);
      const resItem = recipe ? ITEMS[recipe.result] : null;
      const candidates = state.items.filter((x) => x !== slot1Id && ITEMS[x] && ITEMS[x].category !== 'evidence');

      body.innerHTML = `
        <div class="combine-wrap">
          <div class="combine-main">
            <div class="combine-preview">${renderItemGraphic(it1, true)}<h3>${it1.name}</h3><p>${it1.desc}</p></div>
            <div class="combine-workbench">
              <div class="combine-circles">
                <div class="combine-col">
                  <div><div class="circle-slot filled">${renderItemGraphic(it1, false)}</div><div class="circle-cap">슬롯 1</div></div>
                  <div><div class="circle-slot${it2 ? ' filled' : ''}">${it2 ? renderItemGraphic(it2, false) : ''}</div><div class="circle-cap">슬롯 2</div></div>
                </div>
                <div class="combine-arrow">➔</div>
                <div><div class="circle-slot${resItem ? ' result-ready' : ''}">${resItem ? renderItemGraphic(resItem, false) : ''}</div><div class="circle-cap">조합 결과</div></div>
              </div>
              <button class="btn-primary" id="doCombineBtn" style="width:100%" ${recipe ? '' : 'disabled'}>조합하기</button>
              <div id="combineMsg" style="font-size:12.5px;text-align:center">
                ${it2 && !recipe ? '<span style="color:var(--danger)">이 두 아이템은 조합할 수 없습니다.</span>' : (resItem ? `<span style="color:var(--ok)">✨ ${resItem.name} 제작 가능!</span>` : '<span class="muted">아래 인벤토리에서 슬롯 2에 넣을 아이템을 선택하세요.</span>')}
              </div>
            </div>
          </div>
          <div class="combine-tray">
            <div class="combine-tray-title">보유 중인 다른 도구를 클릭해 슬롯 2에 장착</div>
            ${candidates.length ? candidates.map((cid) => `<button class="inv-slot filled${slot2Id === cid ? ' active' : ''}" data-cid="${cid}" title="${ITEMS[cid].name}">${renderItemGraphic(ITEMS[cid], false)}</button>`).join('') : '<span class="muted">조합할 다른 도구가 아직 없습니다.</span>'}
          </div>
        </div>
      `;
      body.querySelectorAll('[data-cid]').forEach((btn) => { btn.onclick = () => { const cid = btn.dataset.cid; slot2Id = slot2Id === cid ? null : cid; render(body); }; });
      const combineBtn = body.querySelector('#doCombineBtn');
      if (combineBtn && recipe) {
        combineBtn.onclick = () => {
          FX.success();
          removeItem(recipe.a);
          removeItem(recipe.b);
          addItem(recipe.result);
          state.selectedItem = recipe.result;
          renderTopHUD();
          renderHotspots();
          renderInventory();
          S.saveProgress();
          closeModal();
          say(recipe.message);
        };
      }
    };
    openModal('아이템 상세 조사 및 조합', '', render, '슬롯 1의 아이템과 결합할 재료를 하단 트레이에서 고른 뒤 조합하기를 누르세요.');
  }

  function onHotspot(id) {
    if (state.gameOver || state.cleared || state.paused) return;
    FX.click();

    if (!state.zeroAwakened && id !== 'f1_charger') {
      say(id === 'f1_exit_door'
        ? '어? 현관문이 굳게 잠겨서 안 열리네… 우선 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾아보자!'
        : '재윤이 집 물건이니까 함부로 건드리지 말자… 우선 1F 북쪽 책상 쪽에서 휴대폰 충전기부터 찾자.');
      return;
    }

    const F1 = window.ZDFloor1;
    const F2 = window.ZDFloor2;
    const B1 = window.ZDFloorB1;

    switch (id) {
      case 'f1_charger':       return F1.openChargerAndZero();
      case 'f1_trash':         return F1.openTrashPuzzle();
      case 'f1_drawer':        return F1.openDeskDrawer();
      case 'f1_note_book':     return F1.takeResearchNote();
      case 'f1_rgb_pc':        return F1.openRgbPc();
      case 'f1_board':         return F1.openBoardClock();
      case 'f1_north_books':   return F1.openNorthBooks();
      case 'f1_desk_safe':     return F1.openDeskSafe();
      case 'f1_tablet':        return F1.openWorkstationPC();
      case 'f1_north_shelf_book': return F1.takeMissingBookAlpha();
      case 'f1_east_book_2':      return F1.takeMissingBook2();
      case 'f1_south_book_3':     return F1.takeMissingBook3();
      case 'f1_receipts':      return F1.openReceipts();
      case 'f1_floor_papers':  return F1.takeFloorPapers();
      case 'f1_mug':           return F1.openMug();
      case 'f1_glasses':       return F1.takeGlasses();
      case 'f1_worldmap':      return F1.openWorldMap();
      case 'f1_east_panel':    return F1.openEastScrewPanel();
      case 'f1_poster':        return F1.openPoster();
      case 'f1_crevice':       return F1.takeScrewdriver();
      case 'f1_bookshelf':     return F1.openBookshelf();
      case 'west_plant':       return F1.openWestPlant();
case 'south_mat':        return F1.openSouthMat();
case 'north_clock':      return F1.openNorthWallClock();
case 'east_window':      return F1.openEastWindow();
case 'west_pipe':        return F1.openWestPipeValve();
      case 'go_vault':         return goScene('f1_vault');
      case 'f1_attic_hatch':     return F1.openSouthAtticHatch();
      case 'f1_south_blueprint': return F1.openSouthBlueprint();
      case 'f1_south_shoe_note': return F1.openSouthShoeNote();
      case 'f1_south_shelf':     return F1.takeSouthLadder();
      case 'f1_south_binder':    return F1.openSouthBinder();
      case 'f1_breaker':         return F1.openSouthBreaker();
      case 'f1_exit_door':       return F1.openSouthExit();
      case 'vault_vent':      return F1.openVaultVent();
      case 'vault_locker':    return F1.openVaultLocker();
      case 'vault_film_reel': return F1.takeFilmReel();
      case 'vault_bio_safe':  return F1.openVaultBioSafe();
      case 'vault_hatch':     return F1.openVaultHatch();
      case 'f2_window':        return F2.openAtticWindow();
      case 'north_wb_marker':
      case 'f2_mattress':      return F2.takeCipherTable();
      case 'f2_cassette':      return F2.openCassette();
      case 'f2_archives':      return F2.openArchives();
      case 'f2_corkboard':     return F2.openCorkboard();
      case 'f2_optical_sync':  return F2.openOpticalSync();
      case 'f2_spanner_table': return F2.takeSpanner();
      case 'f2_cabinet':       return F2.openCabinet();
      case 'f2_pcb_shelf':     return F2.takeJumperCable();
      case 'f2_circuit_safe':  return F2.openAtticDialSafe();
      case 'f2_chalkboard':    return F2.openChalkboard();
      case 'f2_down_hatch':    return goScene('f1_south', '사다리를 타고 1층 남쪽으로 내려왔다.');
      case 'f2_north_book_box':return F2.takeMissingBookBeta();
      case 'f2_window_bolt':   return F2.openWindowBolt();
      case 'f2_east_panel':    return F2.openEastToolPanel();
      case 'f2_bed_under':
        return F2.openBedUnderFrame();
case 'f2_east_lights':
      return F2.openEastStringLights();
case 'west_bed_under':   return F2.openBedUnderFrame();
case 'south_diary':      return F2.openSouthDiary();
case 'south_lamp':  return F2.openBedsideLamp();
case 'f2_east_toolbox':  return F2.openEastToolbox();
      case 'b1_up_ladder':     return goScene('f1_vault', '후면 제어실 천장 사다리를 타고 1F 비밀 개인금고실로 올라왔다.');
      case 'b1_valve':         return B1.openB1Valve();
      case 'b1_wiring':        return B1.openB1Wiring();
      case 'b1_lever':         return B1.openB1Lever();
      case 'b1_terminal':      return B1.openB1Terminal();
      case 'b1_cables':
      case 'b1_cables_right':  return B1.openB1CableRack();
      case 'go_deep_core':     return goScene('b1_core', 'GATE-4-Tech 심층 코어 격리실에 진입했다!');
      case 'core_holo_panel':  return B1.openDeepCoreConsole();
      case 'core_rack_left':   return B1.openCoreLeftRack();
      case 'core_rack_right':  return B1.openCoreRightRack();
    }
  }

  /* ---------- HUD 이벤트 바인딩 ---------- */
  $('equippedBadge')?.addEventListener('click', () => {
    FX.click();
    if (state.selectedItem === 'uv_light' && state.uvOn) {
      state.uvOn = false;
      renderUV();
    }
    state.selectedItem = null;
    renderInventory();
    say('손에 들고 있던 아이템을 인벤토리에 넣었다.');
  });
  $('invTabTools').onclick = () => { FX.click(); state.invTab = 'tool'; state.invPage = 0; renderInventory(); };
  $('invTabEvidence').onclick = () => { FX.click(); state.invTab = 'evidence'; state.invPage = 0; renderInventory(); };
  $('invPrevBtn').onclick = () => { if (state.invPage > 0) { state.invPage--; renderInventory(); } };
  $('invNextBtn').onclick = () => {
    const list = getFilteredItems();
    const maxPage = Math.max(0, Math.ceil(list.length / INV_PAGE_SIZE) - 1);
    if (state.invPage < maxPage) { state.invPage++; renderInventory(); }
  };

  $('notesBtn').onclick = () => {
    FX.click();
    const evStatusHtml = `
      <div class="card-box" style="margin:0 0 10px 0;border-color:#f59e0b;background:rgba(245,158,11,0.08)">
        <div style="font-size:12px;color:#fbbf24;font-weight:700;margin-bottom:6px">📁 5대 핵심 증거 현황 (탈출 필수)</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11.5px">
          ${EVIDENCE_IDS.map((id) => {
            const has = hasEverObtained(id);
            const done = Boolean(state.restoredEvidence?.[id]);
            const col = done ? '#4ade80' : (has ? '#fbbf24' : '#94a3b8');
            const icon = done ? '✅' : (has ? '🧪' : '⬜');
            return `<span style="padding:3px 7px;border-radius:4px;border:1px solid ${col};color:${col}">${icon} ${ITEMS[id]?.name || id}</span>`;
          }).join('')}
        </div>
      </div>
    `;
    if (!state.notes.length) {
      openModal('📋 수집한 단서 노트', `${evStatusHtml}<p class="muted">아직 기록된 조사 단서가 없습니다. 집 안의 메모, 보드, 영수증 등을 조사해 보세요.</p>`);
      return;
    }
    const sortedNotes = [...state.notes].sort((a, b) => Number(S.isNoteUsed(a.key)) - Number(S.isNoteUsed(b.key)));
    openModal(`📋 수집한 단서 노트 (${state.notes.length}건)`, `
      ${evStatusHtml}
      <div style="display:flex;flex-direction:column;gap:8px">
        ${sortedNotes.map((n) => {
          const used = S.isNoteUsed(n.key);
          return `
            <div class="card-box" style="margin:0;opacity:${used ? '0.55' : '1'};border-color:${used ? '#334155' : 'rgba(56,189,248,0.45)'}">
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

  const confirmAnswerSteps = new Set();
  const hasRevealedHint = (key) => state.revealedHintSteps.includes(key);
  const hasRevealedAnswer = (key) => state.revealedAnswerSteps.includes(key);

  function getDirectHintStep() {
    const s = getCurSeed();
    if (!state.zeroAwakened) {
  return {
    key: 'step_wake_zero',
    title: 'STEP 0 · 휴대폰 충전기 찾기',
    clue: '먼저 1F 북쪽 책상이나 주변 바닥에서 휴대폰 충전기/케이블을 찾아 AI ZERO 단말기를 깨우세요.',
    answer: '1F 북쪽 책상 조사 → 충전기 획득 → AI ZERO 활성화'
  };
}
    if (!state.tabletUnlocked) {
      return {
        key: 'step_pc_login',
        title: '1F 북쪽: 워크스테이션 PC 로그인',
        clue: '1F 동쪽 테이블(영수증, 머그컵)과 1F 북쪽 선반 포스트잇·벽면 시계를 조사하세요.',
        answer: `GHT 법인카드 영수증 시각(${s.receipt1Time})에 머그컵 타임존(${s.tzMugText})과 시계 오차(${s.clockOffsetText})를 모두 보정한 4자리 시각 <b>[ ${s.tabletPinText} ]</b> 을 입력하세요.`
      };
    }
    if (!hasItem('uv_light') && !state.uvBoardScanned) {
      return {
        key: 'step_uv_craft',
        title: '1F 북쪽: UV 자외선 손전등 제작',
        clue: '1F 북쪽 책상 좌측 상단 서랍(건전지)과 우측 하단 파형 자물쇠 칸(방전된 UV 손전등)을 확보하세요.',
        answer: '파형 자물쇠 칸의 주파수 <b>7Hz</b>, 위상 <b>4</b>로 100% 일치시켜 본체를 얻은 뒤 인벤토리에서 건전지와 조합하세요.'
      };
    }
    if (!state.uvBoardScanned) {
      return {
        key: 'step_uv_board',
        title: '1F 북쪽: 코르크 보드 형광 잉크 스캔',
        clue: '제작한 [UV 자외선 손전등]을 1F 북쪽 벽면 붉은 실 코르크 보드에 사용하세요.',
        answer: '인벤토리에서 <b>[🟣 UV 자외선 손전등]</b>을 클릭해 켠 뒤, 1F 북쪽 코르크 보드 위를 마우스로 비추거나 보드를 클릭해 스캔하세요.'
      };
    }
    if (!state.atticUnlocked) {
      return {
        key: 'step_attic',
        title: '1F 남쪽: 2F 다락방 천장 해치 개방',
        clue: '1F 남쪽 우측 대형 책장 하단 틈새에서 [접이식 나무 사다리]를 획득하세요.',
        answer: `인벤토리에서 사다리를 장착해 천장 해치를 클릭한 뒤, 4자리 비밀번호 <b>[ ${s.atticPinText} ]</b> 를 입력하세요.`
      };
    }
    if (!state.f2RelayAligned) {
      return {
        key: 'step_cross_f2_f1',
        title: '교차 퍼즐 ① (2F → 1F): 1F 광학 동기화 모듈',
        clue: '1F 동쪽 테이블의 [도수 안경], 2F 북쪽 대형 수식 화이트보드, 2F 동쪽 중앙 벽면 [B1 설계도 메모]를 확보하세요.',
        answer: `화이트보드 편차 상수(Δ: <b>${s.f2Delta}</b>) + 목표 유량(<b>10L</b>) = <b>[ ${s.f2RelayOffsetText} ]</b> 를 2F 동쪽 우측 벽면 광학 동기화 모듈에 입력하세요.`
      };
    }
    if (!state.f1SubBreakerSolved) {
      return {
        key: 'step_cross_f1_f2',
        title: '교차 퍼즐 ② (2F → 1F): 금고실 배전함 보조 릴레이',
        clue: '2F 다락방 서쪽 코르크 보드(UV 스캔)와 1F 남쪽 좌측 벽면 배선 설계도를 조사하세요.',
        answer: `UV 심볼 순서(${s.uvSymbolText})를 채널 번호로 바꾼 <b>[ ${s.f1SubCircuitText} ]</b> 를 1F 남쪽 우측 투명 차단기함에 입력하세요.`
      };
    }
    if (!state.vaultUnlocked) {
      return {
        key: 'step_vault_door',
        title: '1F 북쪽·서쪽: 비밀 개인금고실 개방',
        clue: '1F 북쪽 RGB 본체(보안 키)와 집 안 4곳의 양장본 서적(1F 북쪽 선반, 1F 동쪽 선반, 1F 남쪽 신발장 하단, 2F 북쪽 종이 상자)을 모으세요.',
        answer: 'RGB 본체 레이저로 코어 6개를 모두 관통시켜 보안 키를 얻은 뒤, 서쪽 책장을 <b>양자 암호학 개론 → 커널 아키텍처 → 네트워크 프로토콜 → 제로-데이 방어론 → 광통신 신호처리</b> 순으로 정렬하세요.'
      };
    }
    if (!state.b1Unlocked) {
      return {
        key: 'step_b1_hatch',
        title: '1F 금고실: B1 지하 해치 개방',
        clue: '1F 서쪽 책장 틈새(일자 드라이버), 2F 창문 틈새(정비 쪽지), 2F 동쪽 테이블(철제 스패너)을 확보하세요.',
        answer: `1F 금고실 상단 배전함 나사를 <b>${s.ventOrderText}</b> 순으로 풀어 키카드를 얻고, 스패너로 바닥 해치 볼트를 푼 뒤 키카드를 태그하세요.`
      };
    }
    if (!state.deepCoreUnlocked) {
      return {
        key: 'step_b1_control',
        title: 'B1 서버실: 후면 제어실 가동 & 코어 USB 인증',
        clue: '2F 서쪽 선반(점퍼 케이블), 2F 서쪽 회로 금고(오버라이드 키), 1F 금고실(암호화 USB, 복호화 동글)을 확보하세요.',
        answer: `B1 후면에서 유압 <b>10L</b> → 3상 <b>+5V(PHASE-A + C)</b> 점퍼 연결 → 레버 <b>UP</b> 후, 1F 금고실 금고에 오버라이드 키와 PIN <b>[ ${s.vaultPinText} ]</b> 을 입력해 동글+USB를 조합해 B1 콘솔에 꽂으세요.`
      };
    }
    if (!state.deepCoreReassembled) {
      return {
        key: 'step_magic_square',
        title: 'B1 심층 코어: 5×5 마방진 (가로·세로 합 65)',
        clue: '1F 금고실 선반(RED 칩), 2F 북쪽 좌측 하단(GREEN 칩), B1 우측 서버 랙(BLUE 칩)을 모두 장착하세요.',
        answer: `빈칸 정답(위→아래, 왼→오 순):<br><b>${s.magicHint}</b>`
      };
    }
    if (!state.emergencyOtpIssued) {
      return {
        key: 'step_otp',
        title: '긴급 복구: 2F 다락방 비상 OTP 발급',
        clue: '2F 남쪽 작업 책상(안테나 코일)과 2F 동쪽 작업대(예비 진공관)를 2F 서쪽 라디오 수신기에 장착하세요.',
        answer: `라디오 수신기에서 배속 <b>${s.tapeSpeed}</b>, 주파수 <b>${s.tapeFreq} MHz</b>로 기본 복조를 마친 뒤 다시 열어 비상 OTP <b>[ ${s.otpText} ]</b> 를 발급받으세요.`
      };
    }
    if (!state.restoredEvidence?.film_reel) {
      return {
        key: 'step_restore_film',
        title: '단서 복원: 원형 보안 필름 릴 동기화',
        clue: '1F 비밀금고실 선반 3단 좌측에서 [원형 보안 필름 릴]을 확보해 2F 서쪽 라디오 수신기로 가져가세요.',
        answer: `2F 서쪽 라디오 수신기에서 복조 배속 <b>${s.tapeSpeed}</b>, 샘플링 <b>60Hz</b>를 맞춰 복원하세요.`
      };
    }
    if (!state.snifferDone) {
      return {
        key: 'step_sniffer',
        title: '1F 북쪽 PC: 탈출 코드기 인증',
        clue: '발급받은 비상 OTP 6자리를 1F 북쪽 워크스테이션 PC [탈출 코드기]에 입력하세요.',
        answer: `OTP <b>[ ${s.otpText} ]</b> 입력 후 <b>[RAW-CORE-SHA256] → [KST-05:29:44-CHAIN] → [DOOR-OVERRIDE-DIRECT]</b> 순으로 선택하세요.`
      };
    }
    const unrestored = EVIDENCE_IDS.filter((id) => !state.restoredEvidence?.[id]);
    if (unrestored.length > 0) {
      return {
        key: 'step_restore_ev',
        title: '단서 복원 단계: 5대 핵심 증거 데이터 복구',
        clue: '• 택시 내역서: 1F 동쪽 소파 틈새<br>• 커널 패치 노트: 2F 남쪽 스탠드를 끈 뒤 서쪽 침대 아래<br>• 보안 필름 릴: 1F 금고실 선반<br>• 패치 로그 시트: B1 후면 3상 패널<br>• 코어 접근 지시서: 2F 동쪽 철제 보관함',
        answer: `• 택시 내역서: 1F PC [단서 복원기] 명암 <b>75%</b>, 타임존 <b>+${s.tzOffset}h</b><br>• 커널 패치 노트: 1F PC [단서 복원기] <b>SHA-256 / 불일치</b><br>• 패치 로그 시트: B1 콘솔 <b>IR:40 / EMI:75 / MAG:25</b><br>• 코어 접근 지시서: B1 심층 코어 좌측 랙 <b>SHA-256 / 65</b>`
      };
    }
    const swStr = s.breakerPattern.map((b, i) => `SW${i + 1}:${b ? 'ON' : 'OFF'}`).join(' / ');
    return {
      key: 'step_final_exit',
      title: '최종 탈출: 1F 차단기 복구 & 주 출입 보안문 개방',
      clue: '1F 남쪽 우측 투명 차단기함과 중앙 주 출입 보안문으로 이동하세요.',
      answer: `차단기함 배열 <b>[ ${swStr} ]</b> 인가 후 보안문에 <b>[ ${s.passcodeText} ]</b> 를 입력하세요.`
    };
  }

  addEventListener('message', (e) => { if (e.source === window.parent && e.data?.type === 'room-ask-hint') $('hintBtn')?.click(); });
  $('hintBtn').onclick = () => {
    FX.click();
    const step = getDirectHintStep();

    const renderHintModal = () => {
      const hasClue = hasRevealedHint(step.key);
      const isConfirming = confirmAnswerSteps.has(step.key);
      const hasAns = hasRevealedAnswer(step.key);
      const wouldDie = state.alertLevel + 1 >= MAX_ALERT_LEVEL;

      openModal(`💡 단계별 힌트 — ${step.title}`, `
        <div class="card-box" style="border-color:var(--cyan);margin-bottom:10px">
          <div style="font-size:12px;color:var(--cyan);font-weight:700;margin-bottom:6px">1단계 · 추리 방향 및 단서 위치</div>
          ${hasClue
            ? `<p style="margin:0;line-height:1.6">${step.clue}</p>`
            : state.hintsLeft > 0
              ? `<button class="btn-primary" id="unlockStep1Btn" style="width:100%">💡 무료 힌트 사용하여 방향 보기 (${state.hintsLeft}/5 남음)</button>`
              : wouldDie
                ? `<div class="err-msg">🚨 현재 경계 레벨이 LV.${state.alertLevel}/${MAX_ALERT_LEVEL}이므로 추가 우회 열람 시 영구 봉쇄됩니다!</div>`
                : `<button class="btn-primary" id="unlockStep1PenaltyBtn" style="width:100%;background:#d97706">⚠️ 경계 LV.${state.alertLevel} → LV.${state.alertLevel + 1} 감수하고 방향 보기</button>`
          }
        </div>
        ${hasClue ? `
          <div class="card-box" style="border-color:var(--amber)">
            <div style="font-size:12px;color:var(--amber);font-weight:700;margin-bottom:6px">2단계 · 직통 해법 및 정답 공개</div>
            ${hasAns
              ? `<p style="margin:0;line-height:1.65">${step.answer}</p>`
              : isConfirming
                ? `<p style="font-size:12px;color:#fca5a5;margin-bottom:8px">⚠️ 정답을 확인하면 추리의 재미가 줄어들 수 있습니다. 정말 정답을 공개할까요?</p>
                   <div style="display:flex;gap:8px">
                     <button class="btn-ghost" id="cancelStep2Btn" style="flex:1">조금 더 고민하기</button>
                     <button class="btn-primary" id="unlockStep2Btn" style="flex:1;background:#d97706">예, 정답 보기</button>
                   </div>`
                : `<p class="muted" style="font-size:12px;margin-bottom:8px">1단계 방향으로도 풀기 어렵다면 직통 해법을 확인할 수 있습니다.</p>
                   <button class="btn-ghost" id="preUnlockStep2Btn" style="width:100%;border-color:var(--amber);color:var(--amber)">🔒 직통 해법(정답) 열기</button>`
            }
          </div>
        ` : ''}
      `, (body) => {
        body.querySelector('#unlockStep1Btn')?.addEventListener('click', () => {
          FX.success();
          state.hintsLeft = Math.max(0, state.hintsLeft - 1);
          state.hintsUsed = (state.hintsUsed || 0) + 1;
          if (window.parent !== window) window.parent.postMessage({ type: 'room-hint', free: true }, '*');
          if (!state.revealedHintSteps.includes(step.key)) state.revealedHintSteps.push(step.key);
          updateHintBtnUI();
          S.saveProgress();
          renderHintModal();
        });
        body.querySelector('#unlockStep1PenaltyBtn')?.addEventListener('click', () => {
          FX.click();
          state.hintsUsed = (state.hintsUsed || 0) + 1;
          if (window.parent !== window) window.parent.postMessage({ type: 'room-hint' }, '*');
          if (!state.revealedHintSteps.includes(step.key)) state.revealedHintSteps.push(step.key);
          updateHintBtnUI();
          S.saveProgress();
          S.registerMistake();
          if (!state.gameOver) renderHintModal();
        });
        body.querySelector('#preUnlockStep2Btn')?.addEventListener('click', () => {
          FX.click();
          confirmAnswerSteps.add(step.key);
          renderHintModal();
        });
        body.querySelector('#cancelStep2Btn')?.addEventListener('click', () => {
          FX.click();
          confirmAnswerSteps.delete(step.key);
          renderHintModal();
        });
        body.querySelector('#unlockStep2Btn')?.addEventListener('click', () => {
          FX.click();
          if (state.hintsLeft > 0) {
            state.hintsLeft--;
            if (window.parent !== window) window.parent.postMessage({ type: 'room-hint', free: true }, '*');
          } else {
            if (window.parent !== window) window.parent.postMessage({ type: 'room-hint' }, '*');
            S.registerMistake();
          }
          state.hintsUsed = (state.hintsUsed || 0) + 1;
          if (!state.revealedAnswerSteps.includes(step.key)) state.revealedAnswerSteps.push(step.key);
          updateHintBtnUI();
          S.saveProgress();
          if (!state.gameOver) renderHintModal();
        });
      });
    };

    renderHintModal();
  };

  $('pauseBtn')?.addEventListener('click', () => { FX.click(); pauseGame(false); });
  $('resumeGameBtn')?.addEventListener('click', () => resumeGame());
  $('toggleSoundBtn')?.addEventListener('click', () => toggleMute());
  $('restartGameBtn')?.addEventListener('click', () => restartGame());

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.paused) { resumeGame(); return; }
      if (!$('modalBackdrop')?.classList.contains('hidden')) { closeModal(); return; }
      if (!state.gameOver && !state.cleared) pauseGame(false);
      return;
    }
    if (state.paused || state.gameOver || !$('modalBackdrop')?.classList.contains('hidden')) return;
    if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;

    const sc = SCENES_DATA.scenes[state.scene];
    if (e.key === 'ArrowLeft' && !sc?.isSingleView) { FX.click(); goScene(sc.left); }
    else if (e.key === 'ArrowRight' && !sc?.isSingleView) { FX.click(); goScene(sc.right); }
  });

  $('navLeft').onclick = () => { if (!state.paused) { FX.click(); goScene(SCENES_DATA.scenes[state.scene].left); } };
  $('navRight').onclick = () => { if (!state.paused) { FX.click(); goScene(SCENES_DATA.scenes[state.scene].right); } };
  $('navBack').onclick = () => { if (!state.paused) { FX.click(); const sc = SCENES_DATA.scenes[state.scene]; if (sc.backTarget) goScene(sc.backTarget); } };
  $('modalClose').onclick = closeModal;
  $('modalBackdrop').onclick = (e) => { if (e.target === $('modalBackdrop')) closeModal(); };

  $('viewport').addEventListener('mousemove', (e) => {
    if (state.paused || !(hasItem('uv_light') && state.uvOn)) return;
    const rect = $('viewport').getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    $('uvBg').style.setProperty('--mx', xPct + '%');
    $('uvBg').style.setProperty('--my', yPct + '%');
    $('uvClues').style.setProperty('--mx', xPct + '%');
    $('uvClues').style.setProperty('--my', yPct + '%');

    if (state.scene === 'f1_north' && !state.uvBoardScanned && xPct >= 14 && xPct <= 46 && yPct >= 10 && yPct <= 45) {
      FX.success(); state.uvBoardScanned = true;
      S.addNote('clue_uv_attic', `2F 다락방 천장 해치 비밀번호 (${getCurSeed().atticPinText})`, `1F 북쪽 보드 UV 형광 잉크: 2F 다락방 천장 해치 4자리 자물쇠 번호 = [ ${getCurSeed().atticPinText} ]`);
      S.addNote('clue_uv_bookshelf', '1F 서쪽 슬라이딩 책장 배열 순서', '1F 북쪽 보드 UV 형광 잉크: 잠금 해제 순서는 [양자 암호학 개론 → 커널 아키텍처 → 네트워크 프로토콜 → 제로-데이 방어론 → 광통신 신호처리] 순이다.');
      renderUV(); S.saveProgress();
      say(`🟣 UV 형광 잉크 반응! 2F 다락방 비밀번호 [${getCurSeed().atticPinText}] 와 서쪽 책장 분류 규약이 단서 노트에 기록됐다!`);
    }
    if (state.scene === 'f2_west' && !state.uvChalkScanned && xPct >= 1 && xPct <= 14 && yPct >= 24 && yPct <= 55) {
      FX.success(); state.uvChalkScanned = true;
      S.addNote('clue_uv_circuit', '2F 코르크 보드 UV 스캔 (회로 함 & 릴레이 순서)', `2F 서쪽 코르크 보드 UV 형광 메모: ① 7×5 회로 잠금함은 좌상단 [⚡IN]→우하단 [OUT] 연결 / ② 1F 배전함 원격 릴레이 순서 = ${getCurSeed().uvSymbolText}`);
      renderUV(); S.saveProgress();
      say(`🟣 코르크 보드에서 UV 형광 배선도와 2F 릴레이 심볼 순서 ${getCurSeed().uvSymbolText} 가 드러났다!`);
    }
  });

  $('zeroFloatingBtn')?.addEventListener('click', () => { FX.click(); window.ZeroAI.toggleChat(); });
  $('zeroCloseBtn')?.addEventListener('click', () => { FX.click(); window.ZeroAI.toggleChat(false); });
  $('zeroChatForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = $('zeroChatInput');
    const q = inp.value.trim();
    if (!q) return;
    inp.value = '';
    FX.click();
    window.ZeroAI.pushMessage('user', q);
    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'zero-msg zero';
    loadingDiv.textContent = '응답 연산 중…';
    $('zeroChatMessages')?.appendChild(loadingDiv);
    const reply = await window.ZeroAI.ask(q, state, {
      sceneBadge: SCENES_DATA.scenes[state.scene]?.badge || '1F',
      inventoryNames: state.items.map((id) => ITEMS[id]?.name || id).join(', ') || '없음',
      noteTitles: state.notes.map((n) => n.title).join(', ') || '없음',
      maxAlertLevel: MAX_ALERT_LEVEL,
      receiptTime: getCurSeed().receipt1Time,
      clockOffsetText: getCurSeed().clockOffsetText,
    });
    loadingDiv.remove();
    window.ZeroAI.pushMessage('zero', reply);
  });

  window.ZD = {
    ITEMS,
    SCENES_DATA,
    MAX_ALERT_LEVEL,
    PURSUIT_DURATION_SEC: S.PURSUIT_DURATION_SEC,
    WRONG_TIME_PENALTY_SEC: S.WRONG_TIME_PENALTY_SEC,
    LOCKED_CLUE_MSG: S.LOCKED_CLUE_MSG,
    EVIDENCE_IDS,
    SAVE_KEY,
    state,
    getCurSeed,
    addNote: S.addNote,
    registerMistake: S.registerMistake,
    triggerBadEnding: S.triggerBadEnding,
    renderTimer: S.renderTimer,
    saveProgress: S.saveProgress,
    triggerShake: window.ZDUI.triggerShake,
    hasItem,
    isEquipped,
    hasEverObtained,
    addItem,
    removeItem,
    cleanupUsedItems,
    updateStage,
    goScene,
    loadBg,
    renderTopHUD,
    renderNavigation,
    renderHotspots,
    renderUV,
    renderInventory,
    openEvidenceDetailModal,
    addLog: function (msg) {
  if (typeof showToast === 'function') {
    showToast(msg);
  } else {
    console.log('[ZD LOG]', msg);
  }
  if (window.ZDZeroAI && typeof window.ZDZeroAI.addLog === 'function') {
    window.ZDZeroAI.addLog(msg);
  }
},
saveState: () => {
  if (S && typeof S.saveProgress === 'function') {
    S.saveProgress();
  }
},
  };

  const hasSaved = S.loadProgress();
  cleanupUsedItems();
  updateStage();
  updateHintBtnUI();
  updateSoundBtnUI();
  goScene(state.scene, hasSaved ? '이전 진행 기록을 불러왔습니다. [▶️ 이어서 하기] 를 눌러 계속 진행하세요.' : SCENES_DATA.scenes[state.scene].introLine);
  if (hasSaved) pauseGame(true);
})();
