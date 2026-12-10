/* =========================================================
   🖥️ B1 지하 비밀 서버실 & 심층 코어 격리실 모듈 (puzzles/floorB1.js)
   ========================================================= */
window.ZDFloorB1 = (() => {
  function openB1Valve() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showMissingClue } = window.ZDUI;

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
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:6px 0 14px;align-items:end">
            ${state.jugs.map((vol, i) => {
              const pct = Math.round((vol / caps[i]) * 100);
              const sel = fromIdx === i;
              const isTarget = vol === 10;
              const beakerH = 70 + caps[i] * 5; // 용량에 비례한 세로 높이 (12L=130px ~ 3L=85px)
              const liquidBg = isTarget
                ? 'linear-gradient(180deg, rgba(74,222,128,0.75) 0%, rgba(22,163,74,0.92) 100%)'
                : 'linear-gradient(180deg, rgba(56,189,248,0.75) 0%, rgba(2,132,199,0.92) 100%)';

              return `<button type="button" class="btn-ghost" data-jug="${i}" style="padding:10px 8px;border-color:${sel ? '#fbbf24' : (isTarget ? '#22c55e' : '#334155')};background:${sel ? 'rgba(251,191,36,0.12)' : '#090d16'};display:flex;flex-direction:column;align-items:center;gap:8px;transform:${sel ? 'translateY(-4px)' : 'none'};transition:all .15s">
                <div style="font-size:11.5px;font-weight:700;color:${sel ? '#fbbf24' : '#e2e8f0'}">${names[i]}</div>
                
                <!-- 세로 비커 실린더 -->
                <div style="position:relative;width:54px;height:${beakerH}px;border:2px solid ${sel ? '#fbbf24' : (isTarget ? '#22c55e' : '#475569')};border-top:none;border-radius:0 0 10px 10px;background:rgba(2,6,23,0.85);overflow:hidden;box-shadow:inset 0 0 12px rgba(0,0,0,0.8)">
                  <!-- 채워진 냉각수 (아래에서 위로 상승) -->
                  <div style="position:absolute;bottom:0;left:0;right:0;height:${pct}%;background:${liquidBg};transition:height .25s ease;border-top:${vol > 0 ? '2px solid rgba(255,255,255,0.65)' : 'none'}"></div>
                  <!-- 유리 눈금선 -->
                  <div style="position:absolute;inset:0;background:repeating-linear-gradient(180deg,transparent 0 13px,rgba(148,163,184,0.28) 13px 14px);pointer-events:none"></div>
                  <!-- 비커 중앙 수치 -->
                  <div class="mono" style="position:relative;z-index:2;height:100%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;color:#ffffff;text-shadow:0 1px 4px rgba(0,0,0,0.9)">
                    ${vol}L
                  </div>
                </div>

                <div class="mono" style="font-size:11.5px;color:${isTarget ? 'var(--ok)' : '#94a3b8'}">${vol} / ${caps[i]}L</div>
              </button>`;
            }).join('')}
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn-ghost" id="jugResetBtn">↺ 초기화</button>
            <button class="btn-primary" id="valveApplyBtn" style="flex:1">유압 밸브 잠금</button>
          </div>
          <div id="valveMsg" style="margin-top:8px"></div>
        </div>
      `;
      
      body.querySelectorAll('[data-jug]').forEach((b) => {
        b.onclick = () => {
          FX.click();
          const idx = Number(b.dataset.jug);
          if (fromIdx === null) { if (state.jugs[idx] > 0) fromIdx = idx; }
          else if (fromIdx === idx) { fromIdx = null; }
          else {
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
        if (!canSolve) { showMissingClue(msg); return; }
        if (state.jugs.includes(10)) {
          FX.success();
          state.coolantSet = true;
          ZD.renderHotspots();
          ZD.saveProgress();
          closeModal();
          say('냉각수 유압 계량 밸브에 정확히 10L 를 맞추어 1차 물리 인터록을 해제했다!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 어느 한 탱크에 2F 설계도의 목표 유량을 정확히 계량해야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🌡️ B1 후면 제어실 — 냉각수 유압 밸브 (4탱크 계량)', '', render, '보낼 탱크와 받을 탱크를 순서대로 클릭해 물을 옮기면서, 2F 다락방 B1 설계도 메모에 적힌 목표 유량(L)을 어느 한 탱크에 정확히 맞추세요.', ['clue_b1_blueprint']);
  }

  function openB1Wiring() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showMissingClue } = window.ZDUI;

    if (state.wiringFixed) {
      ZD.openEvidenceDetailModal('patch_sheet');
      say('OR Gate(+5V) 배선이 이미 정상 연결되어 있다. [📋 물리적 패치 로그 시트] 도 회수했다.');
      return;
    }
    const canSolve = state.corkboardInspected;
    const render = (body) => {
      const hasCable = ZD.hasItem('jumper_cable');
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;font-size:12px">
            <div style="background:#020617;padding:8px;border-radius:6px;border:1px solid #334155"><b>[A] AND Gate</b><br><span class="mono">IN: 1, 0 ➔ OUT: 0V</span></div>
            <div style="background:#020617;padding:8px;border-radius:6px;border:1px solid #334155"><b>[B] OR Gate</b><br><span class="mono">IN: 1, 0 ➔ OUT: +5V</span></div>
            <div style="background:#020617;padding:8px;border-radius:6px;border:1px solid #334155"><b>[C] XOR Gate</b><br><span class="mono">IN: 1, 1 ➔ OUT: 0V</span></div>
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
        if (!hasCable) { msg.innerHTML = `<div class="err-msg">🔒 전력을 연결하려면 [🔌 점퍼 케이블] 이 필요합니다.</div>`; return; }
        if (!canSolve) { showMissingClue(msg); return; }
        if (body.querySelector('#gateSel').value === 'OR') {
          FX.success();
          state.wiringFixed = true;
          ZD.addItem('patch_sheet');
          ZD.addNote('clue_patch_breaker', '1F 투명 차단기함 스위치 배열', '물리적 패치 로그 시트: 1F 남쪽 투명 차단기함 4채널 배열 = [ SW1: ON / SW2: OFF / SW3: ON / SW4: ON ]');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('OR Gate(+5V) 를 점퍼 케이블로 연결해 3상 전력을 복구했다! 패널 안쪽에서 [📋 물리적 패치 로그 시트] 도 회수했어!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 0V 출력 단자를 연결해 기동에 실패했습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('⚡ B1 후면 제어실 — 우측 3상 논리 회로 패널', '', render, '2F 다락방 B1 설계도 메모에 적힌 대로 HIGH(+5V) 출력을 내는 논리 게이트와 MAIN CORE 사이에 점퍼 케이블을 연결하세요.', ['clue_b1_blueprint']);
  }

  function openB1Lever() {
    const ZD = window.ZD;
    const state = ZD.state;
    const { say } = window.ZDUI;

    if (!state.coolantSet || !state.wiringFixed) {
      say('안전 인터록이 걸려 수동 레버가 움직이지 않는다. 먼저 좌측 냉각수 유압 밸브(10L)와 우측 3상 배선 패널을 모두 완료하자.');
      return;
    }
    if (state.leverUp) {
      say('최우측 수동 오버라이드 레버가 UP 위치에 고정되어 B1 메인 서버 콘솔 전력이 활성화되어 있다.');
      return;
    }
    window.ZDAudio.FX.success();
    state.leverUp = true;
    ZD.renderHotspots();
    ZD.saveProgress();
    say('철컥— 최우측 수동 오버라이드 레버를 UP 위치로 올렸다! 정면 메인 서버 콘솔의 홀로그램이 활성화되었다.');
  }

  function openB1Terminal() {
    const ZD = window.ZD;
    const state = ZD.state;
    const { say } = window.ZDUI;

    if (!state.leverUp) {
      say('메인 서버 콘솔의 홀로그램이 꺼져 있다. 먼저 후면 물리 제어실의 냉각수 밸브, 3상 배선, 수동 레버를 모두 가동하자.');
      return;
    }
    if (state.deepCoreUnlocked) {
      const hasPatch = ZD.hasEverObtained('patch_sheet');
      const patchDone = Boolean(state.restoredEvidence?.patch_sheet);
      if (hasPatch && !patchDone) {
        const { openModal, closeModal } = window.ZDUI;
        openModal('📋 B1 정면 콘솔 — 물리적 패치 로그 시트 패리티 복구', `
          <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
            <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">HARDWARE PARITY RESTORE // B1 CONSOLE</div>
            <h3 style="margin-bottom:8px">손실된 패치 로그 비트 복원</h3>
            <p class="muted" style="font-size:12.5px;margin-bottom:10px">후면 제어실에서 회수한 <b>[물리적 패치 로그 시트]</b>의 05:29 입력 기록과 1F 차단기 스위치 배열을 복원하려면 진단 키 <b>[ ${ZD.getCurSeed().b1DiagCodeText} ]</b> 를 입력하세요.</p>
            <div style="display:flex;gap:8px">
              <input class="inp mono" id="patchDiagInp" placeholder="진단 키 3자리 (${ZD.getCurSeed().b1DiagCodeText})" inputmode="numeric" style="flex:1;text-align:center" />
              <button class="btn-primary" id="patchDiagBtn">패리티 복원</button>
            </div>
            <div id="patchDiagMsg" style="margin-top:8px"></div>
          </div>
        `, (body) => {
          body.querySelector('#patchDiagBtn').onclick = () => {
            if (body.querySelector('#patchDiagInp').value.trim() === ZD.getCurSeed().b1DiagCodeText) {
              window.ZDAudio.FX.success();
              state.restoredEvidence.patch_sheet = true;
              ZD.renderInventory();
              ZD.saveProgress();
              closeModal();
              say('✅ [물리적 패치 로그 시트] 의 손실 비트를 복구해 05:29 물리 입력 0건 및 1F 차단기 배열을 확인했다!');
            } else {
              window.ZDAudio.FX.error();
              body.querySelector('#patchDiagMsg').innerHTML = `<div class="err-msg">❌ 진단 키가 일치하지 않습니다. [${ZD.getCurSeed().b1DiagCodeText}] 를 입력하세요.</div>`;
            }
          };
        });
        return;
      }
      ZD.goScene('b1_core', 'GATE-4-Tech 심층 코어 격리실에 진입했다!');
      return;
    }
    if (ZD.hasItem('core_usb')) {
      window.ZDAudio.FX.success();
      state.coreUsbInserted = true;
      state.deepCoreUnlocked = true;
      ZD.cleanupUsedItems();
      ZD.renderHotspots();
      ZD.renderInventory();
      ZD.saveProgress();
      say('위잉— [💿 해독된 코어 USB] 가 인식되며 정면 심층 코어 격리실 문이 개방되었다! 다시 클릭해 들어가자.');
      return;
    }
    say('홀로그램 메인 콘솔에 인증 키 슬롯이 점멸하고 있다. 1F 금고실의 암호화 USB와 복호화 동글을 조합한 [💿 해독된 코어 USB] 가 필요해.');
  }

  function openDeepCoreConsole() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showPursuitBanner } = window.ZDUI;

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
      if (selectedNum !== null) guideText = `숫자 <b class="mono" style="color:#fbbf24">[ ${selectedNum} ]</b> 선택됨 — 넣을 칸을 클릭하세요`;
      else if (selectedCellIdx !== null) {
        const curVal = state.magicGrid[selectedCellIdx].val;
        guideText = curVal > 0 ? `칸 선택됨 (현재 <b class="mono" style="color:#38bdf8">${curVal}</b>) — 교체할 숫자를 누르거나 한 번 더 눌러 비우기` : '빈칸 선택됨 — 아래에서 넣을 숫자를 클릭하세요';
      }

      body.innerHTML = `
        <div class="card-box" style="background:#060a14;border-color:#38bdf8">
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-width:360px;margin:6px auto">
            ${[0, 1, 2, 3, 4].map((r) =>
              [0, 1, 2, 3, 4].map((c) => {
                const idx = r * 5 + c;
                const cell = state.magicGrid[idx];
                if (cell.locked) return `<div class="mono" style="height:44px;border-radius:6px;background:#1e293b;border:1px solid #475569;display:flex;align-items:center;justify-content:center;font-weight:800;color:#94a3b8">${cell.val}</div>`;
                const hasVal = cell.val > 0, isCellSel = selectedCellIdx === idx;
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
                ? poolNums.map((n) => `<button type="button" class="mono" data-pool="${n}" style="width:42px;height:36px;border-radius:6px;border:1.5px solid ${selectedNum === n ? '#fbbf24' : (selectedCellIdx !== null ? '#38bdf8' : '#334155')};background:${selectedNum === n ? 'rgba(251,191,36,0.22)' : '#0f172a'};color:${selectedNum === n ? '#fbbf24' : '#f8fafc'};font-weight:800;font-size:14px;cursor:pointer">${n}</button>`).join('')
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
          if (selectedCellIdx !== null) { state.magicGrid[selectedCellIdx].val = n; selectedCellIdx = null; selectedNum = null; }
          else { selectedNum = selectedNum === n ? null : n; }
          render(body);
        };
      });

      body.querySelectorAll('[data-mg]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.mg), cell = state.magicGrid[idx];
          if (selectedNum !== null) { cell.val = selectedNum; selectedNum = null; selectedCellIdx = null; }
          else if (selectedCellIdx === idx) { if (cell.val > 0) cell.val = 0; selectedCellIdx = null; }
          else { selectedCellIdx = idx; }
          render(body);
        };
      });

      body.querySelector('#coreResetBtn').onclick = () => {
        FX.click(); selectedNum = null; selectedCellIdx = null;
        state.magicGrid.forEach((c) => { if (!c.locked) c.val = 0; });
        render(body);
      };

      body.querySelector('#coreCheckBtn').onclick = () => {
        const msg = body.querySelector('#coreMsg');
        const vals = state.magicGrid.map((c) => Number(c.val));
        if (vals.some((v) => v < 1 || v > 25) || new Set(vals).size !== 25) {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 남은 숫자를 모두 빈칸에 배치해 1~25가 중복 없이 채워져야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          return;
        }
        const okRows = Array.from({ length: 5 }, (_, r) => [0,1,2,3,4].reduce((a, c) => a + Number(state.magicGrid[r*5+c].val||0), 0)).every((s) => s === 65);
        const okCols = Array.from({ length: 5 }, (_, c) => [0,1,2,3,4].reduce((a, r) => a + Number(state.magicGrid[r*5+c].val||0), 0)).every((s) => s === 65);
        if (okRows && okCols) {
          FX.alarm();
          state.deepCoreReassembled = true;
          state.pursuitActive = true;
          state.phantomHijacked = true;
          ZD.addItem('raw_hash_log');
          ZD.cleanupUsedItems();
          ZD.updateStage();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.renderTimer();
          ZD.saveProgress();
          closeModal();
          showPursuitBanner();
          window.ZeroAI.pushMessage(
            'zero',
            '🚨 [경고] 심층 코어 비인가 추출이 감지되어 오피스텔 자체 방어 프로토콜이 가동되었습니다!\n12분 후 전체 데이터 자동 파기 및 영구 봉쇄가 실행되며, 1F 워크스테이션 PC 세션이 원격 동결되었습니다.\n지금 즉시 2F 다락방 서쪽 [라디오 수신기]로 이동해 비상 복구 OTP 6자리를 발급받으세요!'
          );
          window.ZeroAI.toggleChat(true);
          say('🚨 [원본 서버 해시 로그] 를 추출하자마자 보안 방어 프로토콜이 가동돼 12분 파기 타이머와 1F PC 동결이 걸렸다! 2F 다락방 라디오 수신기로 가자!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 가로 5줄과 세로 5줄의 합이 모두 같은 값이 되어야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🧬 심층 코어 홀로그램 콘솔 — 5×5 마방진 (합계 65)', '', render, '빈칸을 누른 뒤 하단 숫자를 클릭하거나, 숫자를 먼저 누른 뒤 빈칸을 클릭해 배치하세요. 가로·세로 5줄의 합이 각각 같아야 합니다.');
  }

  function openCoreLeftRack() {
    const ZD = window.ZD;
    const state = ZD.state;
    const { openModal, closeModal, say } = window.ZDUI;
    const hasOrder = ZD.hasEverObtained('zero_discard_order');
    const orderDone = Boolean(state.restoredEvidence?.zero_discard_order);

    if (!hasOrder) {
      say('좌측 보조 백업 서버 랙: 기밀 문서 복호화 모듈이 대기 중이다. 2F 다락방 공구함에서 회수한 기밀 지시서가 있다면 이곳에서 해독할 수 있다.');
      return;
    }
    if (orderDone) {
      say('좌측 보조 백업 서버 랙: [📄 비인가 코어 접근 지시서] 의 2중 암호 블록 복호화가 이미 완료되어 있다.');
      return;
    }
    openModal('🖥️ 좌측 보조 백업 서버 랙 — 기밀 지시서 2중 해시 복호화', `
      <div style="background:#090d16;border:1.5px solid #f59e0b;border-radius:8px;padding:16px">
        <div class="mono" style="font-size:11px;color:#fbbf24;margin-bottom:6px">DUAL-CIPHER DECRYPTOR // K.J.Y DIRECTIVE</div>
        <h3 style="margin-bottom:8px">📄 비인가 코어 접근 지시서 복호화</h3>
        <p class="muted" style="font-size:12.5px;margin-bottom:10px">서명자 <b>K.J.Y</b> 의 개인키 해시 규격(<b>SHA-256</b>)과 마방진 단일 행 합계(<b>65</b>)를 입력해 봉인된 원문을 복원하세요.</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
          <select class="inp mono" id="orderAlgoSel"><option value="MD5">MD5</option><option value="SHA-256">SHA-256</option><option value="CRC32">CRC32</option></select>
          <input class="inp mono" id="orderSumInp" placeholder="마방진 1줄 합계" inputmode="numeric" style="text-align:center" />
        </div>
        <button class="btn-primary" id="decryptOrderBtn" style="width:100%">🔓 지시서 2중 암호 해제</button>
        <div id="orderDecryptMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      body.querySelector('#decryptOrderBtn').onclick = () => {
        const algo = body.querySelector('#orderAlgoSel').value;
        const sum = body.querySelector('#orderSumInp').value.trim();
        if (algo === 'SHA-256' && sum === '65') {
          window.ZDAudio.FX.success();
          state.restoredEvidence.zero_discard_order = true;
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('✅ [비인가 코어 접근 지시서] 의 2중 암호 블록을 해제해 원문 서명과 내용을 완벽히 복원했다!');
        } else {
          window.ZDAudio.FX.error();
          body.querySelector('#orderDecryptMsg').innerHTML = `<div class="err-msg">❌ 복호화 실패! SHA-256 알고리즘과 마방진 합계 65를 입력하세요.</div>`;
        }
      };
    });
  }

  return {
    openB1Valve,
    openB1Wiring,
    openB1Lever,
    openB1Terminal,
    openDeepCoreConsole,
    openCoreLeftRack,
  };
})();
