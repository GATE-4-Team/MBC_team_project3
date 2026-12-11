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
              const beakerH = 70 + caps[i] * 5;
              const liquidBg = isTarget
                ? 'linear-gradient(180deg, rgba(74,222,128,0.75) 0%, rgba(22,163,74,0.92) 100%)'
                : 'linear-gradient(180deg, rgba(56,189,248,0.75) 0%, rgba(2,132,199,0.92) 100%)';

              return `<button type="button" class="btn-ghost" data-jug="${i}" style="padding:10px 8px;border-color:${sel ? '#fbbf24' : (isTarget ? '#22c55e' : '#334155')};background:${sel ? 'rgba(251,191,36,0.12)' : '#090d16'};display:flex;flex-direction:column;align-items:center;gap:8px;transform:${sel ? 'translateY(-4px)' : 'none'};transition:all .15s">
                <div style="font-size:11.5px;font-weight:700;color:${sel ? '#fbbf24' : '#e2e8f0'}">${names[i]}</div>
                <div style="position:relative;width:54px;height:${beakerH}px;border:2px solid ${sel ? '#fbbf24' : (isTarget ? '#22c55e' : '#475569')};border-top:none;border-radius:0 0 10px 10px;background:rgba(2,6,23,0.85);overflow:hidden;box-shadow:inset 0 0 12px rgba(0,0,0,0.8)">
                  <div style="position:absolute;bottom:0;left:0;right:0;height:${pct}%;background:${liquidBg};transition:height .25s ease;border-top:${vol > 0 ? '2px solid rgba(255,255,255,0.65)' : 'none'}"></div>
                  <div style="position:absolute;inset:0;background:repeating-linear-gradient(180deg,transparent 0 13px,rgba(148,163,184,0.28) 13px 14px);pointer-events:none"></div>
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
            <button type="button" class="btn-primary" id="valveApplyBtn" style="flex:1">유압 밸브 잠금</button>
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

  /* [개선] 단순 드롭다운 정답 선택 → 진리표(Truth Table) 기반 게이트 칩 선택 퍼즐 */
  function openB1Wiring() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showMissingClue } = window.ZDUI;

    if (state.wiringFixed) {
      ZD.openEvidenceDetailModal('patch_sheet');
      say('3상 배전 패널 전력이 이미 +5V(HIGH) 로 정상 연결되어 있다. [📋 물리적 패치 로그 시트] 도 회수했다.');
      return;
    }
    const canSolve = state.corkboardInspected;
    const phases = [
      { id: 'A', label: 'PHASE-A 보조 셀', volt: 3 },
      { id: 'B', label: 'PHASE-B 보조 셀', volt: 4 },
      { id: 'C', label: 'PHASE-C 보조 셀', volt: 2 },
    ];
    let activePhases = [false, false, false];

    const render = (body) => {
      const equippedCable = ZD.isEquipped('jumper_cable');
      const hasCable = ZD.hasItem('jumper_cable');
      const totalVolt = phases.reduce((sum, p, i) => sum + (activePhases[i] ? p.volt : 0), 0);
      const isMatch = totalVolt === 5;

      body.innerHTML = `
        <div class="card-box">
          <div style="background:#020617;border:1px solid #334155;border-radius:8px;padding:12px;margin-bottom:12px">
            <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">3-PHASE POWER REGULATOR // TARGET OUTPUT: +5V (HIGH)</div>
            <p style="font-size:12.5px;color:#cbd5e1;margin:0">
              세 개의 보조 전원 셀을 켜고(ON) 꺼서(OFF) 2F 설계도 규격대로 총 출력 전압이 <b>+5V (HIGH)</b> 가 되도록 맞춘 뒤 점퍼 케이블을 연결하세요.
            </p>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;font-size:12px">
            ${phases.map((p, idx) => {
              const on = activePhases[idx];
              return `
                <button type="button" data-phase="${idx}" style="
                  padding:12px 8px;border-radius:8px;text-align:center;cursor:pointer;
                  border:1.5px solid ${on ? '#38bdf8' : '#334155'};
                  background:${on ? 'rgba(56,189,248,0.16)' : '#090d16'};
                  color:#f8fafc;
                ">
                  <div style="font-size:11px;color:#94a3b8">${p.label}</div>
                  <div class="mono" style="font-weight:800;font-size:17px;color:${on ? '#38bdf8' : '#cbd5e1'};margin:4px 0">+${p.volt}V</div>
                  <div class="mono" style="font-size:11px;font-weight:700;color:${on ? '#4ade80' : '#64748b'}">${on ? '● ON' : '○ OFF'}</div>
                </button>
              `;
            }).join('')}
          </div>
          <div class="mono" style="text-align:center;font-size:13.5px;margin-bottom:10px;color:${isMatch ? 'var(--ok)' : 'var(--amber)'}">
            현재 총 출력 전압: <b>+${totalVolt}V</b> / 목표: <b>+5V (HIGH)</b>
          </div>
          <button class="btn-primary" id="wireBtn" style="width:100%">🔌 점퍼 케이블 연결 및 전력 인가</button>
          <div id="wireMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-phase]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.phase);
          activePhases[idx] = !activePhases[idx];
          render(body);
        };
      });

      body.querySelector('#wireBtn').onclick = () => {
        const msg = body.querySelector('#wireMsg');
        if (!equippedCable) {
          window.ZDAudio.playTone(220, 'sine', 0.14, 0.08);
          msg.innerHTML = `<div class="err-msg">🔒 ${hasCable ? '인벤토리에서 <b>[🔌 점퍼 케이블]</b> 을 클릭해 손에 든 상태로 연결하세요!' : '전력을 연결하려면 <b>[🔌 점퍼 케이블]</b> 이 필요합니다.'}</div>`;
          return;
        }
        if (!canSolve) { showMissingClue(msg); return; }
        if (isMatch) {
          FX.success();
          state.wiringFixed = true;
          ZD.addItem('patch_sheet');
          ZD.addNote('clue_patch_breaker', '1F 투명 차단기함 스위치 배열', '물리적 패치 로그 시트: 1F 남쪽 투명 차단기함 4채널 배열 = [ SW1: ON / SW2: OFF / SW3: ON / SW4: ON ]');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('PHASE-A(+3V)와 PHASE-C(+2V)를 조합해 총 +5V(HIGH) 전력을 복구했다! 패널 안쪽에서 [📋 물리적 패치 로그 시트] 도 회수했어!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 총 출력 전압이 +5V(HIGH)와 일치하지 않아 기동에 실패했습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('⚡ B1 후면 제어실 — 우측 3상 배전 패널', '', render, '보조 전원 셀 스위치를 켜고 꺼서 총 출력 전압이 +5V(HIGH)가 되도록 맞춘 뒤 점퍼 케이블을 연결하세요.', ['clue_b1_blueprint']);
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

  /* [버그 수정] 심층 코어 진입 버튼 + 패치 시트 복원 탭 분리 + 정답 직접 노출 제거 */
  function openB1Terminal() {
    const ZD = window.ZD;
    const state = ZD.state;
    const { openModal, closeModal, say } = window.ZDUI;

    if (!state.leverUp) {
      say('메인 서버 콘솔의 홀로그램이 꺼져 있다. 먼저 후면 물리 제어실의 냉각수 밸브, 3상 배선, 수동 레버를 모두 가동하자.');
      return;
    }
    if (state.deepCoreUnlocked) {
      const hasPatch = ZD.hasEverObtained('patch_sheet');
      const patchDone = Boolean(state.restoredEvidence?.patch_sheet);

      openModal('💿 B1 정면 메인 서버 콘솔', `
        <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <span class="mono" style="font-size:11.5px;color:#38bdf8">MAIN SERVER CONSOLE // CORE ACCESS GRANTED</span>
            <button class="btn-primary" id="enterDeepCoreBtn">🧬 심층 코어 격리실 입장 ▶</button>
          </div>
          ${hasPatch ? (patchDone ? `
            <div style="background:rgba(34,197,94,0.1);border:1px solid #22c55e;border-radius:6px;padding:10px;font-size:12.5px;color:#4ade80">
              ✅ <b>[물리적 패치 로그 시트]</b> 패리티 복구 완료 (05:29 물리 콘솔 입력 0건 확인됨)
            </div>
          ` : `
            <div style="border-top:1px solid #1e293b;padding-top:12px;margin-top:8px">
              <h3 style="font-size:14.5px;margin-bottom:6px">📋 손실된 물리적 패치 로그 시트 패리티 복구</h3>
              <p class="muted" style="font-size:12px;margin-bottom:10px">
                손실된 비트를 복원하려면 <b>[1F 감사팀 통지서의 의심 시각(HHMM)] + [B1 냉각수 목표 유량(10)] + [마방진 1줄 합계(65)]</b> 를 모두 더한 3자리 진단 키를 입력하세요.
              </p>
              <div style="display:flex;gap:8px">
                <input class="inp mono" id="patchDiagInp" placeholder="3자리 진단 키" inputmode="numeric" style="flex:1;text-align:center" />
                <button class="btn-primary" id="patchDiagBtn">패리티 복원</button>
              </div>
              <div id="patchDiagMsg" style="margin-top:8px"></div>
            </div>
          `) : `<p class="muted" style="font-size:12px;margin:0">후면 제어실에서 [물리적 패치 로그 시트]를 회수하면 이곳에서 패리티 복구를 수행할 수 있습니다.</p>`}
        </div>
      `, (body) => {
        body.querySelector('#enterDeepCoreBtn').onclick = () => {
          closeModal();
          ZD.goScene('b1_core', 'GATE-4-Tech 심층 코어 격리실에 진입했다!');
        };
        const pBtn = body.querySelector('#patchDiagBtn');
        if (pBtn) {
          pBtn.onclick = () => {
            const expectedDiag = String(529 + 10 + 65);
            const inputVal = body.querySelector('#patchDiagInp').value.trim();
            if (inputVal === expectedDiag) {
              window.ZDAudio.FX.success();
              state.restoredEvidence.patch_sheet = true;
              ZD.renderInventory();
              ZD.saveProgress();
              closeModal();
              say('✅ [물리적 패치 로그 시트] 의 손실 비트를 복구해 05:29 물리 입력 0건 및 1F 차단기 배열을 확인했다!');
            } else {
              window.ZDAudio.FX.error();
              body.querySelector('#patchDiagMsg').innerHTML = `<div class="err-msg">❌ 진단 키가 일치하지 않습니다. 의심 시각(05:29 → 529) + 목표 유량(10) + 마방진 1줄 합계(65)를 계산하세요.</div>`;
            }
          };
        }
      }, '1F 동쪽 감사팀 통지서(또는 2F 아카이브 로그)의 원격 접속 시각(05:29 → 529) + B1 냉각수 목표 유량(10) + 마방진 1줄 합계(65)를 모두 더한 값을 입력하세요.', ['clue_audit_time', 'clue_b1_blueprint']);
      return;
    }
    if (ZD.isEquipped('core_usb')) {
      window.ZDAudio.FX.success();
      state.coreUsbInserted = true;
      state.deepCoreUnlocked = true;
      ZD.cleanupUsedItems();
      ZD.renderHotspots();
      ZD.renderInventory();
      ZD.saveProgress();
      say('위잉— 손에 든 [💿 해독된 코어 USB] 가 인식되며 정면 심층 코어 격리실 문이 개방되었다! 다시 클릭해 들어가자.');
      return;
    }
    say(ZD.hasItem('core_usb')
      ? '인벤토리에서 [💿 해독된 코어 USB] 를 선택해 손에 든 상태로 콘솔을 클릭해야 삽입할 수 있어!'
      : '홀로그램 메인 콘솔에 인증 키 슬롯이 점멸하고 있다. 1F 금고실의 암호화 USB와 복호화 동글을 조합한 [💿 해독된 코어 USB] 가 필요해.');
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
            '🚨 [경고] 심층 코어 비인가 추출이 감지되어 자체 방어 프로토콜이 가동되었습니다!\n관할 사이버수사대에 비상 침입 경보가 자동 발신되었으며, 12분 후 전체 데이터 파기 및 1F 워크스테이션 PC 세션이 동결됩니다.\n지금 즉시 2F 다락방 서쪽 [라디오 수신기]로 이동해 비상 복구 OTP 6자리를 발급받으세요!'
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
    openModal('🧬 심층 코어 홀로그램 콘솔 — 5×5 마방진', '', render, '1~25의 숫자를 중복 없이 배치해 가로 5줄과 세로 5줄의 합이 모두 같아지도록 맞추세요.');
  }

  /* [개선] 정답 직접 노출 제거 → 암호 알고리즘(SHA-256) 및 마방진 합계 추론 */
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
        <p class="muted" style="font-size:12.5px;margin-bottom:10px">
          1F PC [탈출 코드기] 에서 확인된 <b>코어 무결성 표준 해시 알고리즘</b>과 <b>5×5 마방진의 한 줄 목표 합계</b>를 입력해 봉인된 원문을 복원하세요.
        </p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
          <select class="inp mono" id="orderAlgoSel"><option value="MD5">MD5 (128-bit)</option><option value="SHA-256">SHA-256 (256-bit)</option><option value="CRC32">CRC32 (Checksum)</option></select>
          <input class="inp mono" id="orderSumInp" placeholder="5×5 마방진 1줄 합계" inputmode="numeric" style="text-align:center" />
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
          body.querySelector('#orderDecryptMsg').innerHTML = `<div class="err-msg">❌ 복호화 실패! 1~25를 5줄로 나눈 합계(325 ÷ 5)와 코어 해시 규격을 확인하세요.</div>`;
        }
      };
    });
  }

  function openB1CableRack() {
    window.ZDUI.say('좌우 서버 랙과 바닥 광케이블: 외부 기간망이 아닌 작업실 내선 폐쇄망과 1F 주 출입 보안문 직통 제어 회선에 연결되어 있다.');
  }

  return {
    openB1Valve,
    openB1Wiring,
    openB1Lever,
    openB1Terminal,
    openDeepCoreConsole,
    openCoreLeftRack,
    openB1CableRack,
  };
})();