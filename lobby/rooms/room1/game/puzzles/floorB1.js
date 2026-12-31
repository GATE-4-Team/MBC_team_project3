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
    const caps = [16, 9, 7, 4];
    const names = ['16L 주 탱크', '9L 보조 A', '7L 보조 B', '4L 계량 C'];
    if (!Array.isArray(state.jugs) || state.jugs.length !== 4) {
      state.jugs = [16, 0, 0, 0];
    }
    let fromIdx = null;

    const render = (body) => {
      const fromName = fromIdx !== null ? names[fromIdx] : null;

      body.innerHTML = `
        <div style="background:linear-gradient(180deg,#0c1322 0%,#060911 100%);border:1px solid #1e293b;border-radius:14px;padding:18px">
          <!-- 4탱크 그리드 -->
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px;align-items:end">
            ${state.jugs.map((vol, i) => {
              const cap = caps[i];
              const pct = Math.round((vol / cap) * 100);
              const sel = fromIdx === i;
              const isTarget = vol === 10;
              const isFull = vol === cap;
              const tankH = 86 + cap * 4.8;
              const frameColor = sel ? '#fbbf24' : (isTarget ? '#22c55e' : '#2b3a52');
              const liquidGrad = isTarget
                ? 'linear-gradient(180deg,#4ade80 0%,#16a34a 60%,#14532d 100%)'
                : 'linear-gradient(180deg,#38bdf8 0%,#0369a1 65%,#082f49 100%)';

              return `
                <button type="button" data-jug="${i}" style="
                  position:relative;
                  padding:12px 8px 10px;
                  border-radius:12px;
                  border:1px solid ${frameColor};
                  background:${sel ? 'rgba(251,191,36,0.08)' : 'rgba(11,17,32,0.92)'};
                  box-shadow:${sel ? '0 0 0 1px rgba(251,191,36,0.45)' : 'none'};
                  display:flex;flex-direction:column;align-items:center;gap:6px;
                  cursor:pointer;transform:${sel ? 'translateY(-4px)' : 'none'};transition:all .15s ease;
                ">
                  <div style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:2px">
                    <span style="font-size:11px;font-weight:700;color:${sel ? '#fde68a' : '#e2e8f0'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${names[i]}</span>
                    ${isTarget
                      ? '<span class="mono" style="font-size:9px;padding:1px 5px;border-radius:4px;border:1px solid #22c55e;color:#4ade80;font-weight:800">10L</span>'
                      : (isFull ? '<span class="mono" style="font-size:9px;padding:1px 5px;border-radius:4px;border:1px solid #334155;color:#7dd3fc">MAX</span>' : '')}
                  </div>

                  <!-- 플랜지 일체형 캡 -->
                  <div style="width:66px;height:6px;border-radius:3px 3px 0 0;background:#334155;border:1px solid ${frameColor};border-bottom:none"></div>

                  <!-- 탱크 본체 -->
                  <div style="position:relative;width:62px;height:${tankH}px;border-radius:2px 2px 12px 12px;border:1.5px solid ${frameColor};background:#050913;overflow:hidden">
                    <div style="position:absolute;left:0;right:0;bottom:0;height:${pct}%;background:${liquidGrad};transition:height .22s ease">
                      <div style="position:absolute;top:0;left:0;right:0;height:2px;background:rgba(224,242,254,0.85)"></div>
                    </div>
                    <div style="position:absolute;top:0;bottom:0;left:8px;width:6px;background:rgba(255,255,255,0.08);pointer-events:none"></div>
                    <div style="position:absolute;inset:0;background:repeating-linear-gradient(180deg,transparent 0 15px,rgba(148,163,184,0.16) 15px 16px);pointer-events:none"></div>
                    <div class="mono" style="position:relative;z-index:2;height:100%;display:flex;align-items:center;justify-content:center;font-size:13.5px;font-weight:800;color:${vol > 0 ? '#ffffff' : '#94a3b8'};text-shadow:0 1px 4px rgba(0,0,0,0.9)">
                      ${vol}L
                    </div>
                  </div>

                  <div class="mono" style="font-size:11px;color:${isTarget ? '#4ade80' : '#64748b'};margin-top:2px">${vol} / ${cap}L</div>
                </button>
              `;
            }).join('')}
          </div>

          <div style="display:flex;gap:8px;align-items:center">
            <button type="button" class="btn-ghost" id="jugResetBtn" style="height:40px;padding:0 14px">↺ 초기화</button>
            <button type="button" class="btn-primary" id="valveApplyBtn" style="flex:1;height:40px;font-weight:700">유압 밸브 잠금</button>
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
          ZD.saveProgress();
          render(body);
        };
      });
      body.querySelector('#jugResetBtn').onclick = () => {
        FX.click();
        state.jugs = [16, 0, 0, 0];
        fromIdx = null;
        ZD.saveProgress();
        render(body);
      };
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
          msg.innerHTML = `<div class="err-msg">❌ 어느 한 탱크에 2F 설계도의 목표 유량(10L)을 정확히 계량해야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🌡️ B1 후면 제어실 — 냉각수 유압 밸브 (4탱크 계량)', '', render, '보낼 탱크와 받을 탱크를 순서대로 클릭해 물을 옮기면서, 2F 다락방 B1 설계도 메모에 적힌 목표 유량(10L)을 어느 한 탱크에 정확히 맞추세요.', ['clue_b1_blueprint']);
  }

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
      { id: 'A', label: 'PHASE-A', volt: 7 },
      { id: 'B', label: 'PHASE-B', volt: -4 },
      { id: 'C', label: 'PHASE-C', volt: -3 },
      { id: 'D', label: 'PHASE-D', volt: 2 },
    ];
    if (!Array.isArray(state.b1ActivePhases) || state.b1ActivePhases.length !== 4) {
      state.b1ActivePhases = [false, false, false, false];
    }

    const render = (body) => {
      const equippedCable = ZD.isEquipped('jumper_cable');
      const hasCable = ZD.hasItem('jumper_cable');
      const totalVolt = phases.reduce((sum, p, i) => sum + (state.b1ActivePhases[i] ? p.volt : 0), 0);
      const isMatch = totalVolt === 5;
      // -6V ~ +15V 범위를 0~100% 게이지로 변환 (목표 눈금/정답 색 스포일러 제거)
      const pct = Math.max(0, Math.min(100, Math.round(((totalVolt + 6) / 21) * 100)));

      body.innerHTML = `
        <div style="background:#090d16;border:1px solid #334155;border-radius:12px;padding:18px">
          <div style="margin-bottom:16px">
            <div class="mono" style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px">
              <span style="font-size:11px;color:#64748b">OUTPUT VOLTAGE</span>
              <span style="font-size:18px;font-weight:800;color:#38bdf8">
                ${totalVolt >= 0 ? `+${totalVolt}` : totalVolt}V
              </span>
            </div>
            <div style="position:relative;height:14px;background:#020617;border:1px solid #1e293b;border-radius:999px;overflow:hidden">
              <div style="
                height:100%;width:${pct}%;
                background:linear-gradient(90deg,#0284c7,#38bdf8);
                transition:width 0.16s ease;
              "></div>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px">
            ${phases.map((p, idx) => {
              const on = state.b1ActivePhases[idx];
              const vText = p.volt > 0 ? `+${p.volt}V` : `${p.volt}V`;
              const accent = p.volt > 0 ? '#38bdf8' : '#f59e0b';
              return `
                <button type="button" data-phase="${idx}" style="
                  background:${on ? 'linear-gradient(180deg,#0f1f33 0%,#07111e 100%)' : 'linear-gradient(180deg,#111827 0%,#070b14 100%)'};
                  border:1.5px solid ${on ? accent : '#334155'};
                  border-radius:10px;padding:12px 6px;
                  display:flex;flex-direction:column;align-items:center;gap:8px;
                  cursor:pointer;
                  box-shadow:${on ? `0 0 12px ${accent}33` : 'none'};
                  transition:all 0.14s ease;
                ">
                  <div style="width:100%;display:flex;justify-content:space-between;align-items:center">
                    <span class="mono" style="font-size:10px;font-weight:700;color:#cbd5e1">${p.label}</span>
                    <span style="width:7px;height:7px;border-radius:50%;background:${on ? accent : '#334155'};box-shadow:${on ? `0 0 8px ${accent}` : 'none'}"></span>
                  </div>

                  <div class="mono" style="font-size:18px;font-weight:800;color:${on ? '#f8fafc' : '#94a3b8'}">${vText}</div>

                  <div style="position:relative;width:28px;height:44px;border-radius:6px;background:#020617;border:1px solid #1e293b;padding:4px;box-sizing:border-box">
                    <div style="
                      width:100%;height:17px;border-radius:4px;
                      background:${on ? accent : 'linear-gradient(180deg,#475569,#1e293b)'};
                      transform:translateY(${on ? '0px' : '17px'});
                      transition:transform 0.14s ease;
                    "></div>
                  </div>

                  <span class="mono" style="font-size:10.5px;font-weight:800;color:${on ? accent : '#64748b'}">${on ? 'ON' : 'OFF'}</span>
                </button>
              `;
            }).join('')}
          </div>

          <button class="btn-primary" id="wireBtn" style="width:100%;height:42px;font-weight:700">
            🔌 점퍼 케이블 연결 및 전력 인가
          </button>
          <div id="wireMsg" style="margin-top:8px"></div>
        </div>
      `;

      body.querySelectorAll('[data-phase]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.phase);
          state.b1ActivePhases[idx] = !state.b1ActivePhases[idx];
          ZD.saveProgress();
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
          ZD.addNote('clue_b1_diag_key', '패치 로그 시트 파장 복원 기준값', '물리적 패치 로그 시트 코너 각인: 베일 간섭 제거 표준 위상 = [ IR: 40 / EMI: 75 / MAG: 25 ]');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('PHASE-A(+7V), PHASE-B(-4V), PHASE-D(+2V) 조합으로 총 +5V 전력을 복구했다! 패널 안쪽에서 [📋 물리적 패치 로그 시트] 도 회수했어!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 총 출력 전압이 +5V와 일치하지 않아 기동에 실패했습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('⚡ B1 후면 제어실 — 우측 3상 배전 패널', '', render, '보조 전원 셀 스위치를 켜고 꺼서 총 출력 전압이 +5V(HIGH)가 되도록 맞춘 뒤 점퍼 케이블을 연결하세요.', ['clue_b1_blueprint']);
  }

  function openB1Lever() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (!state.coolantSet || !state.wiringFixed) {
      say('안전 인터록이 걸려 수동 레버가 움직이지 않는다. 먼저 좌측 냉각수 유압 밸브(10L)와 우측 3상 배선 패널을 모두 완료하자.');
      return;
    }
    if (state.leverUp) {
      say('우측 수동 오버라이드 제어 패널이 UP 위치에 고정되어 B1 메인 서버 콘솔 전력이 활성화되어 있다.');
      return;
    }
    openModal('🕹️ B1 후면 제어실 — 수동 오버라이드 레버', `
      <div class="card-box" style="text-align:center">
        <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:6px">INTERLOCK CLEARED // COOLANT 10L · POWER +5V</div>
        <p style="font-size:13px;color:#e2e8f0;margin-bottom:14px">
          냉각수 유압(10L)과 3상 전력(+5V)이 모두 안정 범위에 들어왔습니다.<br>수동 오버라이드 레버를 <b>UP</b> 위치로 올려 메인 서버 콘솔을 기동하세요.
        </p>
        <button class="btn-primary" id="pullLeverBtn" style="width:100%">⬆️ 레버 당겨서 UP 고정</button>
      </div>
    `, (body) => {
      body.querySelector('#pullLeverBtn').onclick = () => {
        FX.success();
        state.leverUp = true;
        ZD.renderHotspots();
        ZD.saveProgress();
        closeModal();
        say('철컥— 수동 오버라이드 레버를 UP 위치로 올렸다! 정면 메인 서버 콘솔의 홀로그램이 활성화되었다.');
      };
    });
  }

  function openB1Terminal() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (!state.leverUp) {
      say('메인 서버 콘솔의 홀로그램이 꺼져 있다. 먼저 후면 물리 제어실의 냉각수 밸브, 3상 배선, 수동 레버를 모두 가동하자.');
      return;
    }
    if (state.deepCoreUnlocked) {
      const hasPatch = ZD.hasEverObtained('patch_sheet');
      const patchDone = Boolean(state.restoredEvidence?.patch_sheet);

      const TARGET = { ir: 40, emi: 75, mag: 25 };
      const swPreviewStr = ZD.getCurSeed().breakerPattern.map((b, i) => `SW${i + 1}:${b ? 'ON' : 'OFF'}`).join(' / ');
      if (!state.patchVeilValues || typeof state.patchVeilValues !== 'object') {
        state.patchVeilValues = { ir: 10, emi: 20, mag: 80 };
      }
      const cur = state.patchVeilValues;

      const render = (body) => {
        body.innerHTML = `
          <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
            ${hasPatch ? (patchDone ? `
              <div style="background:rgba(34,197,94,0.1);border:1px solid #22c55e;border-radius:6px;padding:10px;font-size:12.5px;color:#4ade80">
                ✅ <b>[물리적 패치 로그 시트]</b> 파장 간섭 제거 및 원문 복구 완료 (05:29:44 물리 콘솔 입력 0건 및 외부 비인가 역침입 확인됨)
              </div>
            ` : `
              <div>
                <style>
                  .veil-range{
                    -webkit-appearance:none;appearance:none;width:100%;height:6px;
                    border-radius:999px;background:#1e293b;outline:none;cursor:pointer;
                  }
                  .veil-range::-webkit-slider-thumb{
                    -webkit-appearance:none;appearance:none;width:16px;height:16px;
                    border-radius:50%;border:2px solid #090d16;box-shadow:0 0 0 1px rgba(255,255,255,0.3);
                  }
                  #rngIr::-webkit-slider-thumb{background:#f87171;}
                  #rngEmi::-webkit-slider-thumb{background:#38bdf8;}
                  #rngMag::-webkit-slider-thumb{background:#c084fc;}
                </style>

                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <span class="mono" style="font-size:10.5px;padding:2px 7px;border-radius:4px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc">DE-MASK</span>
                    <h3 style="font-size:14px;margin:0;color:#f1f5f9">물리적 패치 로그 시트 복원</h3>
                  </div>
                  <span id="veilClarityBadge" class="mono" style="font-size:11.5px;color:#fbbf24;font-weight:800">선명도 0%</span>
                </div>

                <div style="position:relative;background:#070d19;color:#e2e8f0;border-radius:10px;padding:14px 16px;margin-bottom:12px;overflow:hidden;border:1px solid #26354d">
                  <div id="patchDocText" class="mono" style="font-size:12px;line-height:1.75;transition:filter .16s ease,opacity .16s ease">
                    <div style="display:flex;justify-content:space-between;color:#7dd3fc;border-bottom:1px solid rgba(148,163,184,0.2);padding-bottom:5px;margin-bottom:7px;font-size:11px">
                      <span>PHYSICAL PATCH LOG // B1-CORE-04</span>
                      <span style="color:#64748b">CRC-PENDING</span>
                    </div>
                    <div>• 05:29:44 KST 로컬 물리 콘솔 키 입력: <span style="color:#fca5a5;font-weight:700">0건 (외부 비인가 역침입 감지)</span></div>
                    <div>• 1F 남쪽 차단기함 복구 배열: <span style="color:#4ade80;font-weight:700">${swPreviewStr}</span></div>
                  </div>
                  <div id="veilLayerIr" style="position:absolute;inset:0;background:rgba(239,68,68,0.28);mix-blend-mode:multiply;pointer-events:none"></div>
                  <div id="veilLayerEmi" style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(56,189,248,0.24) 0 2px,rgba(2,6,23,0.55) 2px 5px);pointer-events:none"></div>
                  <div id="veilLayerMag" style="position:absolute;inset:0;backdrop-filter:blur(7px);background:rgba(9,13,22,0.55);pointer-events:none"></div>
                </div>

                <div style="display:grid;gap:10px;background:#050913;border:1px solid #1e293b;border-radius:10px;padding:12px 14px;margin-bottom:12px">
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:5px">
                      <span style="color:#fca5a5;font-weight:700">IR · 적외선 열화 필터</span>
                      <span id="valIr" class="mono" style="color:#f8fafc;font-weight:700">${cur.ir}</span>
                    </div>
                    <input type="range" class="veil-range" id="rngIr" min="0" max="100" step="5" value="${cur.ir}" />
                  </div>
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:5px">
                      <span style="color:#7dd3fc;font-weight:700">EMI · 전자파 노이즈 위상</span>
                      <span id="valEmi" class="mono" style="color:#f8fafc;font-weight:700">${cur.emi}</span>
                    </div>
                    <input type="range" class="veil-range" id="rngEmi" min="0" max="100" step="5" value="${cur.emi}" />
                  </div>
                  <div>
                    <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:5px">
                      <span style="color:#d8b4fe;font-weight:700">MAG · 자기장 왜곡 보정</span>
                      <span id="valMag" class="mono" style="color:#f8fafc;font-weight:700">${cur.mag}</span>
                    </div>
                    <input type="range" class="veil-range" id="rngMag" min="0" max="100" step="5" value="${cur.mag}" />
                  </div>
                </div>

                <button class="btn-primary" id="patchDiagBtn" style="width:100%;height:42px;font-weight:700">간섭 제거 확정 및 로그 데이터 저장</button>
                <div id="patchDiagMsg" style="margin-top:8px"></div>
              </div>
            `) : `<p class="muted" style="font-size:12px;margin:0">후면 제어실에서 [물리적 패치 로그 시트]를 회수하면 이곳에서 파장 복원을 수행할 수 있습니다.</p>`}
          </div>
        `;

        const rngIr = body.querySelector('#rngIr');
        if (rngIr) {
          const rngEmi = body.querySelector('#rngEmi');
          const rngMag = body.querySelector('#rngMag');
          const updateVeil = () => {
            cur.ir = Number(rngIr.value);
            cur.emi = Number(rngEmi.value);
            cur.mag = Number(rngMag.value);
            body.querySelector('#valIr').textContent = cur.ir;
            body.querySelector('#valEmi').textContent = cur.emi;
            body.querySelector('#valMag').textContent = cur.mag;

            const dIr = Math.min(1, Math.abs(cur.ir - TARGET.ir) / 40);
            const dEmi = Math.min(1, Math.abs(cur.emi - TARGET.emi) / 40);
            const dMag = Math.min(1, Math.abs(cur.mag - TARGET.mag) / 40);

            body.querySelector('#veilLayerIr').style.opacity = (dIr * 0.9).toFixed(2);
            body.querySelector('#veilLayerEmi').style.opacity = (dEmi * 0.9).toFixed(2);
            const magEl = body.querySelector('#veilLayerMag');
            magEl.style.opacity = (dMag * 0.85).toFixed(2);
            magEl.style.backdropFilter = `blur(${(dMag * 4.5).toFixed(1)}px)`;

            const totalErr = Math.abs(cur.ir - TARGET.ir) + Math.abs(cur.emi - TARGET.emi) + Math.abs(cur.mag - TARGET.mag);
            const clarity = Math.max(0, Math.round(100 - (totalErr / 150) * 100));
            const badge = body.querySelector('#veilClarityBadge');
            badge.textContent = clarity === 100 ? '선명도 100%' : `선명도 ${clarity}%`;
            badge.style.color = clarity === 100 ? '#4ade80' : '#fbbf24';

            const docText = body.querySelector('#patchDocText');
            if (docText) {
              if (clarity === 100) {
                docText.style.filter = 'none';
                docText.style.opacity = '1';
              } else {
                const blurPx = 3.5 + ((100 - clarity) / 100) * 5.5;
                docText.style.filter = `blur(${blurPx.toFixed(1)}px)`;
                docText.style.opacity = (0.35 + (clarity / 100) * 0.45).toFixed(2);
              }
            }

            state.patchVeilValues = { ...cur };
            ZD.saveProgress();
          };

          [rngIr, rngEmi, rngMag].forEach((el) => {
            el.oninput = () => { FX.click(); updateVeil(); };
          });
          updateVeil();

          body.querySelector('#patchDiagBtn').onclick = () => {
            if (!ZD.state.notes.some((n) => n.key === 'clue_b1_diag_key')) {
              FX.error();
              body.querySelector('#patchDiagMsg').innerHTML = `<div class="err-msg">🔒 파장 복원 기준값을 확인하려면 B1 후면 제어실에서 <b>[물리적 패치 로그 시트]</b>를 먼저 회수하세요.</div>`;
              return;
            }
            if (cur.ir === TARGET.ir && cur.emi === TARGET.emi && cur.mag === TARGET.mag) {
              FX.success();
              state.restoredEvidence.patch_sheet = true;
              const swStr = ZD.getCurSeed().breakerPattern.map((b, i) => `SW${i + 1}: ${b ? 'ON' : 'OFF'}`).join(' / ');
              ZD.addNote('clue_patch_breaker', '1F 투명 차단기함 스위치 배열', `물리적 패치 로그 시트: 1F 남쪽 투명 차단기함 4채널 배열 = [ ${swStr} ]`);
              ZD.renderInventory();
              ZD.saveProgress();
              closeModal();
              say('✅ [물리적 패치 로그 시트] 의 3중 간섭 베일을 완전히 걷어내 원본 로그와 1F 차단기 배열을 복구했다!');
            } else {
              FX.error();
              ZD.registerMistake();
              body.querySelector('#patchDiagMsg').innerHTML = `<div class="err-msg">❌ 간섭 베일이 아직 남아 있어 로그 판독이 불완전합니다. 신호 선명도를 100%로 맞추세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
            }
          };
        }
      };

      openModal('💿 B1 정면 메인 서버 콘솔', '', render, '적외선(IR), 전자파(EMI), 자기장(MAG) 슬라이더를 조절해 문서 위의 3중 간섭 베일을 걷어내고 신호 선명도 100%를 만드세요.', ['clue_b1_diag_key']);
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
    if (!Array.isArray(state.coreChipsInstalled)) state.coreChipsInstalled = [];
    if (state.coreChipsInstalled.length < 3) {
      const chipDefs = [
        { id: 'core_chip_red', label: '🟥 칩 [RED]' },
        { id: 'core_chip_green', label: '🟩 칩 [GREEN]' },
        { id: 'core_chip_blue', label: '🟦 칩 [BLUE]' },
      ];
      const renderChips = (body) => {
        body.innerHTML = `
          <div class="card-box" style="border-color:var(--cyan);text-align:center">
            <h3 style="color:var(--cyan);margin-bottom:8px">🧬 심층 코어 연산 칩 누락 (${state.coreChipsInstalled.length} / 3)</h3>
            <p class="muted" style="font-size:13px;margin-bottom:12px">
              심층 코어 연산 칩 3개(RED · GREEN · BLUE)를 확보하면 인벤토리에서 바로 슬롯에 장착할 수 있습니다.
            </p>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
              ${chipDefs.map((c) => state.coreChipsInstalled.includes(c.id)
                ? `<span class="mono" style="color:#4ade80;font-size:12px">✅ ${c.label} 장착됨</span>`
                : `<button class="btn-primary" data-chip="${c.id}" ${ZD.hasItem(c.id) ? '' : 'disabled'}>${c.label} 장착</button>`
              ).join('')}
            </div>
          </div>
        `;
        body.querySelectorAll('[data-chip]').forEach((btn) => {
          btn.onclick = () => {
            const cid = btn.dataset.chip;
            FX.success(); state.coreChipsInstalled.push(cid); ZD.removeItem(cid); ZD.renderInventory(); ZD.saveProgress();
            if (state.coreChipsInstalled.length < 3) renderChips(body); else { closeModal(); setTimeout(() => openDeepCoreConsole(), 0); }
          };
        });
      };
      openModal('🧬 심층 코어 홀로그램 콘솔 — 연산 칩 부족', '', renderChips);
      return;
    }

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
          ZD.saveProgress();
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
          ZD.saveProgress();
          render(body);
        };
      });

      body.querySelector('#coreResetBtn').onclick = () => {
  FX.click();
  selectedNum = null;
  selectedCellIdx = null;
  const seedGrid = ZD.getCurSeed()?.magicGrid;
  state.magicGrid.forEach((c, idx) => {
    if (seedGrid?.[idx]?.locked) { c.locked = true; c.val = seedGrid[idx].val; }
    else if (!c.locked) { c.val = 0; }
  });
  ZD.saveProgress();
  render(body);
};

      body.querySelector('#coreCheckBtn').onclick = () => {
        const msg = body.querySelector('#coreMsg');
        const vals = state.magicGrid.map((c) => Number(c.val));
        const seed = ZD.getCurSeed();
        const seedGrid = seed.magicGrid;
        const lockedOk = Array.isArray(seedGrid) && seedGrid.length === state.magicGrid.length && seedGrid.every(
          (sc, i) => !sc.locked || Number(state.magicGrid[i]?.val) === sc.val
        );
        if (!lockedOk) {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 고정된 코어 셀 값이 변경되었습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          return;
        }
        if (vals.some((v) => v < 1 || v > 25) || new Set(vals).size !== 25) {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 1~25 숫자를 중복 없이 배치해야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          return;
        }
        const okRows = Array.from({ length: 5 }, (_, r) => [0,1,2,3,4].reduce((a, c) => a + Number(state.magicGrid[r*5+c].val||0), 0)).every((s) => s === 65);
        const okCols = Array.from({ length: 5 }, (_, c) => [0,1,2,3,4].reduce((a, r) => a + Number(state.magicGrid[r*5+c].val||0), 0)).every((s) => s === 65);
        const okDiag1 = [0, 6, 12, 18, 24].reduce((a, idx) => a + Number(state.magicGrid[idx].val || 0), 0) === 65;
        const okDiag2 = [4, 8, 12, 16, 20].reduce((a, idx) => a + Number(state.magicGrid[idx].val || 0), 0) === 65;
        if (okRows && okCols && okDiag1 && okDiag2) {
          FX.alarm();
          state.deepCoreReassembled = true;
          state.pursuitActive = true;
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
            '🚨 [CRITICAL ALERT] 심층 코어 원본 해시 반출 감지! 외부 침입자와 아군을 구분하기 위해 거주자 김재윤 님이 설정한 최후의 방어 프로토콜 [PURGE]가 작동합니다.\n' +
            '12분 후 모든 서버 데이터가 영구 소각되며 1F 워크스테이션 세션이 동결됩니다.\n' +
            '[시스템 로그: 2F 다락방 비상 백업 라우터(라디오 수신기)에서 관리자 비상 OTP를 발급받으면 동결을 해제하고 신뢰 권한을 입증할 수 있습니다.]'
          );
          window.ZeroAI.toggleChat(true);
          say('🚨 [원본 서버 해시 로그] 를 추출하자마자 보안 방어 프로토콜이 가동돼 12분 파기 타이머와 1F PC 동결이 걸렸다! 2F 다락방 라디오 수신기로 가자!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 가로 5줄, 세로 5줄, 두 대각선의 합이 모두 65가 되어야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🧬 심층 코어 홀로그램 콘솔 — 5×5 마방진', '', render, '1~25의 숫자를 중복 없이 배치해 가로 5줄, 세로 5줄, 두 대각선의 합이 모두 65가 되도록 맞추세요.');
  }

function takeCoreChip(id) {
    const ZD = window.ZD;
    if (ZD.hasEverObtained(id)) { window.ZDUI.say('이미 회수한 코어 연산 칩이다.'); return; }
    window.ZDAudio.FX.success(); ZD.addItem(id); ZD.renderHotspots(); ZD.saveProgress();
    window.ZDUI.say(`[${ZD.ITEMS[id].name}] 을(를) 획득했다!`);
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
        <p class="muted" style="font-size:12.5px;margin-bottom:10px">
          B1 심층 코어 우측 광통신 중계 서버 랙에서 확인된 <b>코어 무결성 표준 해시 알고리즘</b>과 <b>5×5 마방진의 한 줄 목표 합계</b>를 입력해 봉인된 원문을 복원하세요.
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
        const msg = body.querySelector('#orderDecryptMsg');
        if (!ZD.state.notes.some((n) => n.key === 'clue_core_hash_algo')) {
          window.ZDAudio.FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 표준 해시 규격을 확인하려면 우측 <b>[광통신 중계 서버 랙]</b> 명판을 먼저 조사하세요.</div>`;
          return;
        }
        if (algo === 'SHA-256' && sum === '65') {
          window.ZDAudio.FX.success();
          state.restoredEvidence.zero_discard_order = true;
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('✅ [비인가 코어 접근 지시서] 의 2중 암호 블록을 해제해 원문 서명과 내용을 완벽히 복원했다!');
        } else {
          window.ZDAudio.FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 복호화 실패! 우측 중계 서버 랙 명판의 해시 규격과 5×5 마방진 한 줄의 목표 합계를 다시 확인하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    },
    '우측 [광통신 중계 서버 랙] 명판의 표준 해시 알고리즘과 심층 코어 5×5 마방진의 한 줄 목표 합계를 입력하세요.',
    ['clue_core_hash_algo']
    );
  }

  function openCoreRightRack() {
    const ZD = window.ZD;
    if (!ZD.state.notes.some((n) => n.key === 'clue_core_hash_algo')) {
      ZD.addNote(
        'clue_core_hash_algo',
        '코어 무결성 표준 해시 규격 (SHA-256)',
        'B1 심층 코어 우측 중계 서버 랙 명판: 코어 백업 및 기밀 지시서 검증 표준 알고리즘 = [ SHA-256 (256-bit) ]'
      );
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('📡 우측 광통신 중계 서버 랙 — 시스템 명판', `
      <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
        <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">GATE-4-TECH // OPTICAL RELAY SPEC</div>
        <div class="mono" style="font-size:13px;color:#e2e8f0;line-height:1.7">
          • 코어 무결성 표준 해시 알고리즘: <b style="color:#4ade80">SHA-256 (256-bit)</b><br>
          • 외부 연동 제어 회선: 1F 주 출입 보안문 직통 오버라이드 채널
        </div>
      </div>
    `);
    window.ZDUI.say('우측 광통신 중계 서버 랙 명판에서 코어 표준 해시 규격(SHA-256)을 확인했다!');
  }

  function openB1CableRack() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { say } = window.ZDUI;

    if (state.spannerUsedB1Pipe) {
      say('외부 기간망과 연결된 광케이블과 냉각수 파이프가 모두 안정적으로 고정되어 있다.');
      return;
    }
    if (ZD.isEquipped('spanner')) {
      FX.success();
      state.spannerUsedB1Pipe = true;
      ZD.cleanupUsedItems();
      ZD.renderInventory();
      ZD.saveProgress();
      say('철컥— [🔧 철제 스패너] 로 냉각수 누수 파이프 볼트를 단단히 조였다!');
      return;
    }
    say('배선 옆 냉각수 파이프 볼트가 살짝 풀려 있다. [🔧 철제 스패너] 가 있다면 조여둘 수 있겠다.');
  }

  function openSecretMonitor(type) {
    const ZD = window.ZD;
    const { state } = ZD;
    const { openModal, say } = window.ZDUI;
    if (!state.flags) state.flags = {};
    if (type === 'cctv') state.flags.monCctvRead = true;
    else if (type === 'zero') state.flags.monZeroRead = true;
    else state.flags.monDispatchRead = true;
    ZD.saveProgress();
    window.ZDAudio?.FX?.click?.();

    if (type === 'cctv') {
      openModal('📹 심층 코어 좌측 모니터 — 현관 CCTV 타임라인', `
        <div style="background:#020617;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
          <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:8px">CAM-01 // ENTRANCE HALLWAY</div>
          <div class="mono" style="font-size:13px;line-height:1.9;color:#e2e8f0">
            <div><b style="color:#4ade80">05:15:08</b> — 김재윤, 외출 확인 (현관 출입)</div>
            <div><b style="color:#fbbf24">05:25:12</b> — 성수대교 북단 택시 GPS 일치</div>
            <div><b style="color:#f87171">05:29:44</b> — B1 코어 외부 비인가 역침입 감지</div>
          </div>
        </div>
      `);
      say('좌측 모니터에서 사건 당일 새벽의 결정적인 CCTV 타임라인을 확인했다.');
    } else if (type === 'zero') {
      openModal('🤖 심층 코어 중앙 모니터 — AI ZERO 원본 락다운 로그', `
        <div style="background:#020617;border:1.5px solid #22c55e;border-radius:8px;padding:16px">
          <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:8px">ZERO CORE // LOCKDOWN DIRECTIVE</div>
          <p style="font-size:13px;line-height:1.7;color:#e0f2fe;margin:0">
            "외부 침입자가 원본 해시를 탈취하려 할 경우 오피스텔을 자동 봉쇄(락다운)하고,<br>
            내부의 모든 물리 증거를 검증한 사용자에게만 출입문 해제 권한을 부여하라."
          </p>
        </div>
      `);
      say('AI ZERO가 집을 잠근 진짜 이유는 외부 침입자로부터 증거를 지키기 위해서였다!');
    } else {
      openModal('🚨 심층 코어 우측 모니터 — 외부 경찰 출동 현황', `
        <div style="background:#020617;border:1.5px solid #ef4444;border-radius:8px;padding:16px">
          <div class="mono" style="font-size:11px;color:#f87171;margin-bottom:8px">DISPATCH MONITOR // LIVE STATUS</div>
          <p style="font-size:13px;line-height:1.7;color:#fee2e2;margin:0">
            • 현재 상태: <b>현관 복도 압수수색 대기 중</b><br>
            • 경고: 5대 핵심 증거 복원 없이 문을 열면 현장 체포 가능성이 매우 높습니다.
          </p>
        </div>
      `);
      say('우측 모니터에 문 밖 경찰 출동 현황이 실시간으로 떠 있다… 완벽하게 증거를 챙겨서 나가자.');
    }
  }

  function openB1ServerRackLed() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;
    state.flags = state.flags || {};

    if (state.flags.serverLedSolved) {
      openModal('🟢 B1 서버 랙 LED', `
        <div class="card-box" style="border-color:var(--ok)">
          <p style="color:var(--ok);font-weight:700;margin:0">✅ 모든 상태등이 안정(초록) 상태로 유지되고 있습니다.</p>
        </div>
      `);
      return;
    }

    const INIT_LEDS = [false, true, false, true, false];
    const MAX_MOVES = 6;
    let leds = [...INIT_LEDS];
    let movesLeft = MAX_MOVES;
    let statusMsg = '';

    // i번 버튼을 누르면 i와 (i+2)%5, (i+3)%5 (비대칭 위상 연동)을 전환
    const toggleAt = (idx) => {
      const targets = [idx, (idx + 2) % 5, (idx + 3) % 5];
      targets.forEach((t) => { leds[t] = !leds[t]; });
    };

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box" style="background:#090d16;border-color:#334155">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
            <span class="mono" style="font-size:11.5px;color:#94a3b8">PHASE-LINK // 5-NODE</span>
            <span class="mono" style="font-size:12px;font-weight:800;color:${movesLeft <= 2 ? '#f87171' : '#38bdf8'}">남은 조작: ${movesLeft}/${MAX_MOVES}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:12px">
            ${leds.map((on, i) => `
              <button type="button" data-led="${i}" style="padding:12px 4px;border-radius:8px;border:1.5px solid ${on ? '#22c55e' : '#ef4444'};font-weight:800;color:#fff;background:${on ? 'rgba(34,197,94,0.22)' : 'rgba(239,68,68,0.22)'};cursor:pointer">
                LED ${i + 1}<br><span class="mono" style="font-size:11px;color:${on ? '#4ade80' : '#fca5a5'}">${on ? '● 정상' : '○ 오류'}</span>
              </button>
            `).join('')}
          </div>
          ${statusMsg ? `<div class="err-msg" style="margin-bottom:10px">${statusMsg}</div>` : ''}
          <div style="display:flex;gap:8px">
            <button type="button" class="btn-ghost" id="ledResetBtn" style="flex:1">↺ 초기화</button>
            <button type="button" class="btn-ghost" id="ledCloseBtn" style="flex:1">닫기</button>
          </div>
        </div>
      `;

      body.querySelector('#ledResetBtn').onclick = () => {
        FX.click();
        leds = [...INIT_LEDS];
        movesLeft = MAX_MOVES;
        statusMsg = '';
        render(body);
      };
      body.querySelector('#ledCloseBtn').onclick = () => {
        FX.click();
        closeModal();
      };
      body.querySelectorAll('[data-led]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          const idx = Number(btn.dataset.led);
          toggleAt(idx);
          movesLeft -= 1;

          if (leds.every(Boolean)) {
            FX.success();
            state.flags.serverLedSolved = true;
            if (state.alertLevel > 0) state.alertLevel -= 1;
            ZD.renderTimer();
            ZD.saveProgress();
            closeModal();
            say('모든 LED가 초록불로 안정되었다! 보안 경계도가 1 감소했다!');
            return;
          }

          if (movesLeft <= 0) {
            FX.error();
            leds = [...INIT_LEDS];
            movesLeft = MAX_MOVES;
            statusMsg = '❌ 조작 횟수를 초과해 위상이 초기화되었습니다.';
          } else {
            statusMsg = '';
          }
          render(body);
        };
      });
    };

    openModal('🚨 B1 서버 랙 — 상태등 LED 정상화', '', render);
  }

  return {
    openB1Valve,
    openB1Wiring,
    openB1Lever,
    openB1Terminal,
    openDeepCoreConsole,
    openCoreLeftRack,
    takeCoreChip,
    openCoreRightRack,
    openB1CableRack,
    openB1ServerRackLed,
    openSecretMonitor,
  };
})();