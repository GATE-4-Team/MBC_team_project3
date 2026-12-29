/* =========================================================
   🏚️ 2F 다락방 퍼즐 및 상호작용 모듈 (puzzles/floor2.js)
   ========================================================= */
window.ZDFloor2 = (() => {
  const renderPartSlots = (body, { title, subtitle, hint, slots, onInstall }) => {
    const installedCount = slots.filter((s) => s.installed).length;
    body.innerHTML = `
      <div style="background:#080c14;border:1px solid #263244;border-radius:12px;padding:14px;word-break:keep-all">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:10px">
          <div style="font-size:12.5px;color:#cbd5e1">${subtitle}</div>
          <span class="mono" style="font-size:11.5px;color:#fbbf24;white-space:nowrap">${installedCount}/${slots.length}</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px">
          ${slots.map((s) => {
            const canInstall = !s.installed && s.hasItem;
            const border = s.installed
              ? 'rgba(74,222,128,0.45)'
              : (canInstall ? 'rgba(56,189,248,0.65)' : '#1e293b');
            const bg = s.installed
              ? 'rgba(20,83,45,0.22)'
              : (canInstall ? 'rgba(14,116,144,0.16)' : '#04070d');

            return `
              <div style="
                display:flex;align-items:center;justify-content:space-between;gap:12px;
                padding:10px 12px;border-radius:9px;
                background:${bg};border:1px solid ${border};
              ">
                <div style="display:flex;align-items:center;gap:10px;min-width:0">
                  <div style="
                    width:34px;height:26px;border-radius:5px;flex-shrink:0;
                    display:flex;align-items:center;justify-content:center;
                    background:${s.installed ? '#16a34a' : '#0f172a'};
                    border:1px solid ${s.installed ? '#86efac' : '#334155'};
                    box-shadow:inset 0 0 0 2px rgba(0,0,0,0.35);
                    font-size:14px;
                  ">${s.icon}</div>

                  <div style="min-width:0">
                    <div style="font-size:13px;font-weight:700;color:#f8fafc">${s.name}</div>
                    <div style="font-size:11.5px;color:${s.installed ? '#4ade80' : (canInstall ? '#7dd3fc' : '#64748b')}">
                      ${s.installed ? '슬롯 체결됨' : (canInstall ? '인벤토리 보유 · 꽂을 수 있음' : '부품 필요')}
                    </div>
                  </div>
                </div>

                ${s.installed
                  ? `<span class="mono" style="font-size:11.5px;color:#4ade80;padding:4px 8px">완료</span>`
                  : `<button
                      type="button"
                      class="${canInstall ? 'btn-primary' : 'btn-ghost'}"
                      data-install="${s.id}"
                      ${canInstall ? '' : 'disabled'}
                      style="padding:7px 12px;font-size:12px;white-space:nowrap;opacity:${canInstall ? '1' : '0.45'}"
                    >${canInstall ? '꽂기' : '잠김'}</button>`
                }
              </div>
            `;
          }).join('')}
        </div>

        <div class="muted" style="font-size:11.5px;margin-top:10px">${hint}</div>
      </div>
    `;

    body.querySelectorAll('[data-install]').forEach((btn) => {
      btn.onclick = () => onInstall(btn.dataset.install);
    });
  };

  function openAtticAntenna() {
    const ZD = window.ZD;
    const { openModal, say } = window.ZDUI;

    const s = ZD.getCurSeed();

    const hasClue = ZD.state.notes.some((n) => n.key === 'clue_freq_board');

    if (!hasClue) {
      if (!ZD.isEquipped('glasses')) {
        window.ZDAudio.FX.error();
        say(
          ZD.hasItem('glasses')
            ? '글씨가 너무 작고 흐릿해… 인벤토리에서 [👓 도수 안경]을 클릭해 장착한 상태로 다시 보자.'
            : '보드 구석에 적힌 미세한 수식이 흐릿해서 안 보인다. 1F 동쪽 테이블에 있던 [👓 도수 안경]이 필요해.'
        );
        return;
      }

      window.ZDAudio.FX.success();
      ZD.addNote(
        'clue_freq_board',
        `무전 수신기 복조 수치 (${s.tapeSpeed} / ${s.tapeFreq} MHz)`,
        `도수 안경으로 해독한 화이트보드 주석: 복조 배속 = ${s.tapeSpeed} / 수신 주파수 = ${s.tapeFreq} MHz / 기본 편차 상수(Δ) = ${s.f2Delta} / 표준 샘플링: 60Hz`
      );
      ZD.removeItem('glasses');
      ZD.renderHotspots();
      ZD.renderInventory();
      ZD.saveProgress();
    }

    openModal('📐 2F 북쪽 — 대형 수식 화이트보드 (도수 안경 해독)', `
      <div style="background:#f8fafc;color:#0f172a;border:6px solid #64748b;border-radius:8px;padding:18px 20px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:10px">
          <div style="background:#eff6ff;border:1.5px solid #2563eb;border-radius:6px;padding:12px;text-align:center">
            <div style="font-size:11.5px;color:#1e40af;font-weight:700;margin-bottom:4px">변조 무전 복조 배속</div>
            <div class="mono" style="font-size:22px;font-weight:800;color:#1d4ed8">${s.tapeSpeed}</div>
          </div>
          <div style="background:#fef2f2;border:1.5px solid #dc2626;border-radius:6px;padding:12px;text-align:center">
            <div style="font-size:11.5px;color:#991b1b;font-weight:700;margin-bottom:4px">수신 대역폭 주파수</div>
            <div class="mono" style="font-size:22px;font-weight:800;color:#b91c1c">${s.tapeFreq} MHz</div>
          </div>
        </div>
        <div style="background:#f1f5f9;border:1px dashed #64748b;border-radius:6px;padding:8px 12px;font-size:12.5px;color:#334155;text-align:center">
          📐 <b>기본 편차 상수 (Δ):</b> <span class="mono" style="font-weight:800;color:#0f172a">${s.f2Delta}</span> &nbsp;|&nbsp; 표준 프레임 샘플링: <span class="mono" style="font-weight:800;color:#0f172a">60Hz</span>
        </div>
      </div>
    `);
    say('도수 안경을 쓰고 보드 구석의 미세 수식을 읽어 [📻 수식 화이트보드 주파수 메모] 를 확보했다!');
  }

  function takeCipherTable() {
    const ZD = window.ZD;
    if (!ZD.state.notes.some((n) => n.key === 'clue_node_sig')) {
      window.ZDAudio.FX.success();
      ZD.addNote(
        'clue_node_sig',
        '중계 노드 무결성 검증표 (서명 판별)',
        '정상 서명은 SIG-0x9A 또는 SIG-0x4F 로 시작한다. SIG-0x00 은 만료된 가짜 키이므로 제외할 것.'
      );
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('🛏️ 매트리스 베개 밑 — 중계 노드 무결성 검증표', `
      <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div style="background:rgba(34,197,94,0.1);border:1px solid #22c55e;border-radius:6px;padding:10px">
            <div style="font-size:11px;color:#4ade80;font-weight:700;margin-bottom:4px">✅ 통과 (정상 서명)</div>
            <div class="mono" style="font-size:13.5px;color:#f8fafc;font-weight:700">SIG-0x9A / SIG-0x4F</div>
          </div>
          <div style="background:rgba(239,68,68,0.1);border:1px solid #ef4444;border-radius:6px;padding:10px">
            <div style="font-size:11px;color:#f87171;font-weight:700;margin-bottom:4px">⛔ 제외 (가짜 키)</div>
            <div class="mono" style="font-size:13.5px;color:#fca5a5;font-weight:700">SIG-0x00</div>
          </div>
        </div>
      </div>
    `);
    window.ZDUI.say('매트리스 베개 밑을 들춰 [📊 중계 노드 무결성 검증표] 를 찾아냈다!');
  }

  function openCassette() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showMissingClue } = window.ZDUI;
    if (!Array.isArray(state.radioPartsInstalled)) state.radioPartsInstalled = [];
    if (state.radioPartsInstalled.length < 2) {
      const renderParts = (body) => {
        const hasCoil = state.radioPartsInstalled.includes('antenna_coil');
        const hasTube = state.radioPartsInstalled.includes('vacuum_tube');
        renderPartSlots(body, {
          title: 'RADIO RECEIVER // PARTS',
          subtitle: '수신기 내부의 핵심 부품 2개가 빠져 있습니다. 인벤토리에 부품이 있으면 바로 꽂을 수 있습니다.',
          hint: '코일·진공관을 보유 중이면 꽂기 버튼이 활성화됩니다.',
          slots: [
            { id: 'antenna_coil', icon: '➰', name: '안테나 코일', installed: hasCoil, hasItem: ZD.hasItem('antenna_coil') },
            { id: 'vacuum_tube', icon: '💡', name: '예비 진공관', installed: hasTube, hasItem: ZD.hasItem('vacuum_tube') },
          ],
          onInstall: (id) => {
            FX.success();
            state.radioPartsInstalled.push(id);
            ZD.removeItem(id);
            ZD.renderInventory();
            ZD.saveProgress();
            if (state.radioPartsInstalled.length < 2) renderParts(body);
            else { closeModal(); setTimeout(() => openCassette(), 0); }
          },
        });
      };
      openModal('📻 우측 라디오 수신기 — 부품 복구 필요', '', renderParts);
      return;
    }

    // 추격전 발동 중이더라도 기본 주파수 복조(tapeRestored)가 끝난 상태에서만 비상 OTP 발급
    if (state.pursuitActive && state.deepCoreReassembled && !state.tapeRestored) {
      openModal('🚨 우측 라디오 수신기 — 기본 복조 선행 필요', `
        <div class="card-box" style="border-color:var(--danger)">
          <h3 style="color:var(--danger);margin-bottom:6px">⚠️ 비상 OTP 발급 전 기본 주파수 복조 필요</h3>
          <p class="muted" style="font-size:12.5px;margin:0">
            자동 파기 타이머가 작동 중이지만 먼저 <b>2F 북쪽 수식 화이트보드</b> 기준 배속·주파수로 기본 무전을 복조해야 비상 백업 라우터가 열립니다.
          </p>
        </div>
      `);
      say('비상 OTP를 받기 전에 먼저 이 라디오의 기본 주파수 복조부터 끝내야 해!');
      return;
    }

    if (state.pursuitActive && state.deepCoreReassembled && state.tapeRestored) {
      if (!state.emergencyOtpIssued) {
        FX.success();
        state.emergencyOtpIssued = true;
        ZD.addNote('clue_emergency_otp', '1F PC 세션 복구 비상 OTP (6자리)', `2F 비상 백업 라우터 발급 OTP: [ ${ZD.getCurSeed().otpText} ] (1F 워크스테이션 PC 탈출 코드기에 입력)`);
        ZD.renderHotspots();
        ZD.renderInventory();
        ZD.saveProgress();
      }

      const hasFilm = ZD.hasEverObtained('film_reel');
      const filmDone = Boolean(state.restoredEvidence?.film_reel);
      const showFilmPanel = hasFilm && !filmDone;

      const filmPanelHtml = showFilmPanel ? `
        <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px;margin-top:14px;text-align:left">
          <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">ANALOG FILM DEMODULATOR // SYNC REQUIRED</div>
          <h3 style="margin-bottom:8px;font-size:15px">🎞️ 미복원 증거 감지: 원형 보안 필름 릴 동기화</h3>
          <p class="muted" style="font-size:12.5px;margin-bottom:10px">확보한 <b>[원형 보안 필름 릴]</b>의 외부 침입 로그를 복원하려면 <b>2F 북쪽 수식 화이트보드</b>에서 판독한 복조 배속과 표준 프레임 샘플링을 맞추세요.</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
            <select class="inp mono" id="filmSpdSel"><option value="0.5x">0.5x</option><option value="1.0x">1.0x</option><option value="1.5x">1.5x</option><option value="2.0x">2.0x</option></select>
            <select class="inp mono" id="filmHzSel"><option value="24">24Hz (저프레임)</option><option value="60">60Hz (표준 샘플링)</option><option value="120">120Hz (이중)</option></select>
          </div>
          <button class="btn-primary" id="restoreFilmBtn" style="width:100%">🎞️ 보안 필름 릴 복원 실행</button>
          <div id="filmRestoreMsg" style="margin-top:8px"></div>
        </div>
      ` : '';

      openModal(
        '🚨 우측 라디오 수신기 — 비상 백업 라우터',
        `
        <div style="background:#090d16;border:2px solid #22c55e;border-radius:10px;padding:18px;text-align:center">
          <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">EMERGENCY BACKUP ROUTER // OTP ISSUED</div>
          <h3 style="color:var(--ok);margin-bottom:6px">📡 비상 백업 복구 OTP 발급 완료</h3>
          <p class="mono" style="font-size:26px;color:var(--amber);letter-spacing:4px;margin:8px 0"><b>${ZD.getCurSeed().otpText}</b></p>
          <p class="muted" style="font-size:12.5px;margin:0">이 6자리 코드를 1F 워크스테이션 PC [탈출 코드기]에 입력해 원격 동결을 해제하세요.</p>
        </div>
        ${filmPanelHtml}
      `,
        showFilmPanel ? (body) => {
          body.querySelector('#restoreFilmBtn').onclick = () => {
            const spd = body.querySelector('#filmSpdSel').value;
            const hz = body.querySelector('#filmHzSel').value;
            if (spd === ZD.getCurSeed().tapeSpeed && hz === '60') {
              FX.success();
              state.restoredEvidence.film_reel = true;
              ZD.cleanupUsedItems();
              ZD.renderInventory();
              ZD.saveProgress();
              closeModal();
              say('✅ [원형 보안 필름 릴] 의 자기 노이즈를 제거하고 05:29:44 KST B1 코어 외부 비인가 역침입 기록을 완벽히 복원했다!');
            } else {
              FX.error();
              ZD.registerMistake();
              body.querySelector('#filmRestoreMsg').innerHTML = `<div class="err-msg">❌ 동기화 실패! 2F 북쪽 수식 화이트보드의 복조 배속과 표준 프레임 샘플링을 확인하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
            }
          };
        } : undefined,
        '2F 북쪽 수식 화이트보드에서 판독한 복조 배속과 표준 프레임 샘플링(60Hz)을 맞추세요.',
        ['clue_freq_board', 'clue_emergency_otp']
      );

      if (showFilmPanel) {
        say(`비상 백업 라우터에서 6자리 복구 OTP [${ZD.getCurSeed().otpText}] 을 발급받았다! 아래에서 [원형 보안 필름 릴]도 마저 복원하자.`);
      } else if (filmDone) {
        say(`OTP [${ZD.getCurSeed().otpText}] 발급과 [원형 보안 필름 릴] 복원까지 모두 마쳤다! 어서 1F 북쪽 워크스테이션 PC로 돌아가자.`);
      } else {
        say(`비상 백업 라우터에서 6자리 복구 OTP [${ZD.getCurSeed().otpText}] 을 발급받았다! 어서 1F 북쪽 워크스테이션 PC로 돌아가자!`);
      }
      return;
    }

    if (state.tapeRestored) {
      const hasFilm = ZD.hasEverObtained('film_reel');
      const filmDone = Boolean(state.restoredEvidence?.film_reel);
      if (hasFilm && !filmDone) {
        openModal('🎞️ 라디오 복조기 — 원형 보안 필름 릴 프레임 동기화', `
          <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
            <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:6px">ANALOG FILM DEMODULATOR // SYNC REQUIRED</div>
            <h3 style="margin-bottom:8px">자기 노이즈 제거 및 타임스탬프 복원</h3>
            <p class="muted" style="font-size:12.5px;margin-bottom:10px">1F 금고실에서 확보한 <b>[원형 보안 필름 릴]</b>의 외부 침입 로그를 복원하려면 <b>2F 북쪽 수식 화이트보드</b>에서 판독한 복조 배속과 표준 프레임 샘플링을 맞추세요.</p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
              <select class="inp mono" id="filmSpdSel"><option value="0.5x">0.5x</option><option value="1.0x">1.0x</option><option value="1.5x">1.5x</option><option value="2.0x">2.0x</option></select>
              <select class="inp mono" id="filmHzSel"><option value="24">24Hz (저프레임)</option><option value="60">60Hz (표준 샘플링)</option><option value="120">120Hz (이중)</option></select>
            </div>
            <button class="btn-primary" id="restoreFilmBtn" style="width:100%">🎞️ 보안 필름 릴 복원 실행</button>
            <div id="filmRestoreMsg" style="margin-top:8px"></div>
          </div>
        `, (body) => {
          body.querySelector('#restoreFilmBtn').onclick = () => {
            const spd = body.querySelector('#filmSpdSel').value;
            const hz = body.querySelector('#filmHzSel').value;
            if (spd === ZD.getCurSeed().tapeSpeed && hz === '60') {
  FX.success();
  state.restoredEvidence.film_reel = true;
  ZD.cleanupUsedItems();
  ZD.renderInventory();
  ZD.saveProgress();
  closeModal();
  say('✅ [원형 보안 필름 릴] 의 자기 노이즈를 제거하고 05:29:44 KST B1 코어 외부 비인가 역침입 기록을 완벽히 복원했다!');
} else {
  FX.error();
  ZD.registerMistake();
  body.querySelector('#filmRestoreMsg').innerHTML =
    `<div class="err-msg">❌ 동기화 실패! 2F 북쪽 수식 화이트보드의 복조 배속과 표준 프레임 샘플링을 확인하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
}
          };
        },
        '2F 북쪽 수식 화이트보드에서 해독한 복조 배속과 표준 프레임 샘플링(60Hz)을 맞추세요.',
          ['clue_freq_board']
      );
        return;
      }
      say(`복조된 무전 녹음 음성: "…다락방 로터리 다이얼 공구함 번호는 ${ZD.getCurSeed().dialText} 로 변경 완료했다…"`);
      return;
    }

    const canSolve = ZD.state.notes.some((n) => n.key === 'clue_freq_board');

    const render = (body) => {
      const initVal = Math.min(108, Math.max(88, parseFloat(state.tapeFreq) || 98.5));
      const initPct = ((initVal - 88) / 20) * 100;

      body.innerHTML = `
        <div style="background:linear-gradient(180deg,#1e293b 0%,#0f172a 100%);border:3px solid #475569;border-radius:10px;padding:16px">
          <div style="position:relative;background:#02120a;border:2px solid #334155;border-radius:6px;padding:12px 14px;margin-bottom:14px">
            <div class="mono" style="display:flex;justify-content:space-between;font-size:10px;color:#34d399;margin-bottom:6px">
              <span>FM BAND</span><span>88 ··· 92 ··· 96 ··· 100 ··· 104 ··· 108 MHz</span><span>STEREO</span>
            </div>
            <div style="position:relative;height:14px;background:repeating-linear-gradient(90deg,rgba(52,211,153,0.45) 0 1px,transparent 1px 8px)">
              <div id="radioNeedle" style="position:absolute;top:-3px;bottom:-3px;left:${initPct}%;width:3px;background:#ef4444"></div>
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
        if (!canSolve) { FX.error(); showMissingClue(msg); return; }
        if (ZD.SCENES_DATA.verify(state.seedId, 'tape', `${state.tapeSpeed}|${state.tapeFreq}`)) {
          FX.success();
          state.tapeRestored = true;
          ZD.addNote('clue_tape_dial', '감청 무전 녹음 (공구함 다이얼 번호)', `복조된 무전 녹음: "2F 동쪽 로터리 다이얼 공구함 번호: [ ${ZD.getCurSeed().dialText} ]"`);
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          if (state.pursuitActive && state.deepCoreReassembled) {
            openCassette();
            say('무전 주파수 복조 완료! 곧바로 비상 백업 라우터에서 OTP를 발급받았다!');
          } else {
            say(`라디오 신호가 선명하게 복원되며 [📼 감청 무전 테이프] 를 확보했다! 다이얼 번호가 ${ZD.getCurSeed().dialText} 라고 말하고 있어!`);
          }
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 치지직— 주파수가 어긋나 음성이 뭉개집니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('📻 우측 라디오 수신기 2대', '', render, '2F 북쪽 대형 수식 화이트보드에서 도수 안경으로 판독한 복조 배속과 대역폭 주파수(MHz)를 입력하세요.', ['clue_freq_board']);
  }

function takeAntennaCoil() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('antenna_coil')) { window.ZDUI.say('이미 [➰ 고주파 안테나 코일] 을 챙겼다.'); return; }
    window.ZDAudio.FX.success(); ZD.addItem('antenna_coil'); ZD.renderHotspots(); ZD.saveProgress();
    window.ZDUI.say('작업 책상에서 [➰ 고주파 안테나 코일] 을 찾았다! 2F 서쪽 라디오 수신기에 장착하자.');
  }

  function takeVacuumTube() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('vacuum_tube')) { window.ZDUI.say('이미 [💡 예비 진공관] 을 챙겼다.'); return; }
    window.ZDAudio.FX.success(); ZD.addItem('vacuum_tube'); ZD.renderHotspots(); ZD.saveProgress();
    window.ZDUI.say('공구 페그보드에서 [💡 예비 진공관] 을 찾았다! 2F 서쪽 라디오 수신기에 장착하자.');
  }

  function takeCoreChip(id) {
    const ZD = window.ZD;
    if (ZD.hasEverObtained(id)) { window.ZDUI.say('이미 회수한 코어 연산 칩이다.'); return; }
    window.ZDAudio.FX.success(); ZD.addItem(id); ZD.renderHotspots(); ZD.saveProgress();
    window.ZDUI.say(`[${ZD.ITEMS[id].name}] 을(를) 획득했다!`);
  }

  function getStringLightOrder() {
    const ZD = window.ZD;
  const state = ZD.state;
    const s = ZD.getCurSeed?.();
    const seedIdx = Number(s?.id ?? s?.seed ?? 0) % 3;
    const orders = [
      ['yellow', 'red', 'blue', 'green'],
      ['red', 'blue', 'green', 'yellow'],
      ['blue', 'yellow', 'red', 'green']
    ];
    return orders[seedIdx] || orders[0];
  }

  const LIGHT_META = {
    yellow: { label: '노랑', color: '#facc15', glow: 'rgba(250,204,21,0.45)' },
    red: { label: '빨강', color: '#f87171', glow: 'rgba(248,113,113,0.45)' },
    blue: { label: '파랑', color: '#60a5fa', glow: 'rgba(96,165,250,0.45)' },
    green: { label: '초록', color: '#4ade80', glow: 'rgba(74,222,128,0.45)' }
  };

  function openF2Archives() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio?.FX;
    const { openModal, say } = window.ZDUI;
    const order = getStringLightOrder();

    // 정답 순서(order)에 맞춰 논리 조건 힌트 자동 생성
    const c1 = LIGHT_META[order[0]].label;
    const c2 = LIGHT_META[order[1]].label;
    const c3 = LIGHT_META[order[2]].label;
    const c4 = LIGHT_META[order[3]].label;

    const clueText = `
      ① [${c1}] 전구는 가장 먼저 켠다.<br>
      ② [${c4}] 전구는 가장 마지막에 켠다.<br>
      ③ [${c2}] 전구는 [${c3}] 전구보다 먼저 켠다.
    `;

    if (state.f2ArchiveSolved) {
      openModal('🗂️ 2F 서류 보관함 (확인 완료)', `
        <div class="card-box" style="border-color:#22c55e">
          <h3 style="color:#4ade80;margin-bottom:6px">✅ 숨겨진 봉투 회수 완료</h3>
          <div style="font-size:13px;line-height:1.7;color:#fde047">${clueText}</div>
        </div>
      `);
      return;
    }

    const hasToolboxClue = Boolean(state.eastToolboxOpened);
    const isUvActive = ZD.hasItem('uv_light') && state.uvOn;
    const introDesc =
      isUvActive && hasToolboxClue
        ? '🟣 [UV 스캔 중] 03번 서류철 표면에 형광 지문과 숨겨진 표식이 희미하게 떠오른다!'
        : hasToolboxClue
          ? '서류철 5권이 겉보기엔 모두 정상적으로 꽂혀 있다. 특수 조명으로 비춰보면 숨겨진 흔적이 보일지도 모른다.'
          : '서류철 5권이 겉보기엔 모두 정상적으로 꽂혀 있다. 어떤 문서가 숨겨져 있는지 살펴보자.';

    // 겉보기에는 5개 모두 평범한 01~05 서류철로 위장
    const folders = [
      { id: 'f01', code: '01', title: '2024 회계 감사', odd: false },
      { id: 'f02', code: '02', title: '장비 반입 대장', odd: false },
      { id: 'f99', code: '03', title: '2023 회계 감사', odd: true },
      { id: 'f04', code: '04', title: '보안 출입 기록', odd: false },
      { id: 'f05', code: '05', title: '야간 전력 일지', odd: false }
    ];

    openModal('🗂️ 2F 서류 보관함', `
      <div class="card-box">
        <p class="muted" style="font-size:13px;margin-bottom:12px">${introDesc}</p>
        <div id="archiveList" style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">
          ${folders.map((f) => {
            const reveal = isUvActive && f.odd;
            const bg = reveal ? 'rgba(126,34,206,0.35)' : '#334155';
            const border = reveal ? '#c084fc' : '#475569';
            const codeColor = reveal ? '#e9d5ff' : '#cbd5e1';
            const shadow = reveal ? '0 0 12px rgba(192,132,252,0.45)' : 'none';
            return `
              <button
                class="btn-ghost"
                data-folder="${f.id}"
                style="height:120px;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:10px 6px;background:${bg};border:1px solid ${border};box-shadow:${shadow}"
              >
                <span style="font-weight:800;font-size:14px;color:${codeColor}">${reveal ? '??' : f.code}</span>
                <span style="font-size:11px;line-height:1.3;text-align:center;color:#e2e8f0">${reveal ? 'UV 형광 흔적' : f.title}</span>
                <span style="font-size:10px;opacity:0.7">${reveal ? 'GLOW' : 'FILE'}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div id="archiveMsg" style="margin-top:10px"></div>
      </div>
    `);

    const msg = document.getElementById('archiveMsg');
    document.querySelectorAll('#archiveList [data-folder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = folders.find((f) => f.id === btn.dataset.folder);
        if (!picked) return;

        if (!isUvActive) {
  FX?.error?.();
  msg.innerHTML = hasToolboxClue
    ? `<div class="err-msg">평범한 [${picked.code}] ${picked.title} 서류철이다. 맨눈으로는 구분이 어렵다. <b>[UV 손전등]</b>을 켜고 다시 살펴보자.</div>`
    : `<div class="err-msg">평범한 [${picked.code}] ${picked.title} 서류철이다. 아직 단서가 부족한 것 같다. 주변 다른 곳부터 확인해 보자.</div>`;
  return;
}

        if (!picked.odd) {
          FX?.error?.();
          msg.innerHTML = `<div class="err-msg">[${picked.code}] ${picked.title} 서류철에는 아무런 형광 반응이 없다.</div>`;
          return;
        }

        FX?.success?.();
        state.f2ArchiveSolved = true;
        ZD.addNote(
          'clue_f2_timeline',
          '2F 서류 보관함 타임라인',
          '색 바랜 감사 봉투에서 사건 당일 야간 출입 및 장비 점검 시간표가 담긴 원본 사본을 확보했다.'
        );
        ZD.addNote(
          'clue_f2_light_order',
          '2F 동쪽 전구 점검 규칙',
          `① [${c1}] 가장 먼저 / ② [${c4}] 가장 마지막 / ③ [${c2}] → [${c3}] 순으로 점등할 것.`
        );
        ZD.renderHotspots();
        ZD.saveProgress();
        say('서류함에서 [전구 점검 규칙] 메모와 타임라인 단서를 찾았다!');
        openModal('🗂️ 2F 서류 보관함 — 숨겨진 봉투 발견', `
          <div class="card-box" style="border-color:#22c55e">
            <h3 style="color:#4ade80;margin-bottom:8px">✅ 숨겨진 감사 봉투 확보!</h3>
            <p style="font-size:13px;margin:0 0 8px">
              UV 형광 자국이 남아있던 <b>03번 서류철</b> 안쪽에서 <b>사건 타임라인 기록</b>과 함께 쪽지 한 장이 떨어졌다.
            </p>
            <div style="background:#020617;border:1px solid #334155;border-radius:6px;padding:10px;text-align:left;line-height:1.7">
              <div class="muted" style="font-size:11px;margin-bottom:4px;text-align:center">2F 동쪽 전구 줄 점검 규칙</div>
              <div style="color:#fde047;font-size:13.5px;font-weight:700">${clueText}</div>
            </div>
          </div>
        `);
      });
    });
  }

  function openCorkboard() {
    const ZD = window.ZD;
    ZD.state.corkboardInspected = true;
    ZD.addNote(
      'clue_b1_blueprint',
      'B1 서버실 제어 규격 (10L / 총 +5V / UP)',
      'B1 설계도 메모: 냉각수 유압 목표 = 10L / 3상 보조 셀 조합 총 출력 = +5V(HIGH) / 수동 레버 = UP'
    );
    ZD.renderHotspots();
    ZD.saveProgress();

    window.ZDUI.openModal('📐 중앙 벽면 — B1 지하 비밀 서버실 물리 방화벽 해제 설계도', `
  <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;color:#bae6fd;line-height:1.55">
          <div><b>1) 좌측 냉각수 유압 탱크:</b> 계량 밸브에 정확히 <b style="color:#fbbf24">10L</b> 를 맞출 것</div>
          <div><b>2) 우측 3상 논리 회로 패널:</b> 보조 전원 셀을 조합해 총 출력 <b style="color:#4ade80">+5V (HIGH)</b> 를 맞출 것</div>
          <div><b>3) 최우측 수동 오버라이드 레버:</b> <b style="color:#f87171">UP</b> 위치로 당기기</div>
        </div>
    `);
    window.ZDUI.say('중앙 벽면 메모에서 B1 지하 서버실 물리 방화벽 해제 설계도를 확인했다!');
  }

  function openOpticalSync() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, say } = window.ZDUI;
    const offsetVal = ZD.getCurSeed().f2RelayOffsetText;

    const render = (body) => {
      body.innerHTML = `
        <div style="background:#090d16;border:1.5px solid #38bdf8;border-radius:8px;padding:16px">
          <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:4px">CROSS-FLOOR SYNC // 1F RGB OPTICAL OFFSET</div>
          <p style="color:#e2e8f0;font-size:13px;line-height:1.6;margin:0 0 12px"><b>[1F RGB 본체 광학 인터록 연동]</b> 1F 본체의 하드웨어 보안 키 트레이를 활성화하려면 <b>[2F 북쪽 수식 화이트보드 기본 편차 상수(Δ)] + [B1 냉각수 목표 유량(L)]</b> 을 합산한 보정값을 입력하세요.</p>
          ${state.f2RelayAligned
            ? `<div style="color:#4ade80;font-weight:700;font-size:13px">✅ 1F RGB 광학 주파수 오프셋(${offsetVal}) 동기화 완료!</div>`
            : `<div style="display:flex;gap:8px">
                <input class="inp mono" id="f2OffsetInp" placeholder="Δ + 목표유량(L)" inputmode="numeric" style="flex:1;text-align:center" />
                <button class="btn-primary" id="f2OffsetBtn">1F 본체 동기화</button>
              </div>
              <div id="f2OffsetMsg" style="margin-top:8px"></div>`
          }
        </div>
      `;
      const btn = body.querySelector('#f2OffsetBtn');
      const inp = body.querySelector('#f2OffsetInp');
      if (btn && inp) {
        const submit = () => {
          const val = inp.value.trim();
          const msg = body.querySelector('#f2OffsetMsg');
          if (!state.corkboardInspected) {
            FX.error();
            msg.innerHTML = `<div class="err-msg">🔒 목표 유량(L)을 확인하려면 중앙 벽면 <b>[B1 설계도 메모]</b>를 먼저 조사하세요.</div>`;
            return;
          }
          if (!ZD.state.notes.some((n) => n.key === 'clue_freq_board')) {
            FX.error();
            msg.innerHTML = `<div class="err-msg">🔒 기본 편차 상수(Δ)를 확인하려면 <b>2F 북쪽 수식 화이트보드</b>를 [도수 안경]으로 먼저 해독하세요.</div>`;
            return;
          }
          if (val === offsetVal) {
            FX.success();
            state.f2RelayAligned = true;
            ZD.addNote('clue_f2_relay_offset', '1F RGB 광학 오프셋 동기화 완료', `2F 설계도 보드 주파수 보정값 [${offsetVal}] 동기화 완료 → 이제 1F 북쪽 RGB 본체 보안 키를 추출할 수 있습니다.`);
            ZD.saveProgress();
            render(body);
            say(`✅ 1F RGB 본체 광학 오프셋(${offsetVal}) 동기화를 완료했다! 이제 1F 북쪽 RGB 본체 잠금을 풀 수 있어!`);
          } else {
            FX.error();
            ZD.registerMistake();
            msg.innerHTML = `<div class="err-msg">❌ 보정값이 일치하지 않습니다. 2F 북쪽 수식 화이트보드의 Δ값과 2F 동쪽 벽면 B1 설계도 메모의 목표 유량을 더하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          }
        };
        btn.onclick = submit;
        inp.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      }
    };
    openModal(
  '🎛️ 우측 벽면 — 1F RGB 광학 동기화 모듈',
  '',
  render,
  '2F 북쪽 수식 화이트보드의 기본 편차 상수(Δ)와 2F 동쪽 중앙 벽면 [B1 설계도 메모]의 냉각수 목표 유량(L)을 더한 보정값을 입력하세요.',
  ['clue_freq_board', 'clue_b1_blueprint']
);
  }

  function takeSpanner() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('spanner')) {
      window.ZDUI.say('낮은 테이블 위 공구들은 이미 확인했다. [🔧 철제 스패너] 를 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('spanner');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('우측 낮은 테이블 위에서 묵직한 [🔧 철제 스패너] 를 챙겼다!');
  }

  function takeJumperCable() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('jumper_cable')) {
      window.ZDUI.say('선반 위 케이블 거치대는 비어 있다. 이미 [🔌 점퍼 케이블] 을 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('jumper_cable');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('좌측 선반에서 고전압 [🔌 점퍼 케이블] 을 챙겼다!');
  }

  function openChalkboard() {
    const ZD = window.ZD;
    const state = ZD.state;
    const s = ZD.getCurSeed();
    const hasUV = ZD.hasItem('uv_light') || Boolean(ZD.isEquipped?.('uv_light'));
    const isScanned = Boolean(state.uvChalkScanned);

    const hintHtml = isScanned
      ? `<div style="margin-top:10px;padding:10px;border:1px dashed #a855f7;background:rgba(168,85,247,0.12);border-radius:6px;">
           <span style="color:#d8b4fe;font-weight:bold;">🔦 [UV 형광 흔적 해독됨]</span><br>
           메모지 아래 형광 잉크로 <b>${s.uvSymbolText}</b> 기호가 선명하게 빛나고 있습니다!
         </div>`
      : (hasUV
        ? `<p style="color:#d8b4fe;margin-top:10px;">💡 소지품의 <b>[UV 손전등]</b>을 켠 채 좌측 코르크 보드 위를 마우스로 비춰보세요. (인식이 어렵다면 아래 스캔 버튼 사용)</p>`
        : `<p style="color:#94a3b8;margin-top:10px;">⚠️ 메모지 여백에 희미한 자국이 남아있다. 특수 조명이 필요하다.</p>`);

    window.ZDUI.openModal('📋 좌측 벽면 코르크 메모 보드', `
      <div class="card-box">
        <div>여러 장의 메모지 사이에 무언가 지워진 자국이 남아있다.${hintHtml}</div>
        ${hasUV && !isScanned ? `
          <button type="button" class="btn-primary" id="manualUvChalkScanBtn" style="width:100%;margin-top:10px">
            🟣 UV 손전등으로 보드 집중 스캔
          </button>
        ` : ''}
      </div>
    `, (body) => {
      body.querySelector('#manualUvChalkScanBtn')?.addEventListener('click', () => {
        window.ZDAudio.FX.success();
        state.uvChalkScanned = true;
        ZD.addNote(
          'clue_uv_circuit',
          '2F 코르크 보드 UV 스캔 (회로 함 & 릴레이 순서)',
          `2F 서쪽 코르크 보드 UV 형광 메모: ① 7×5 회로 잠금함은 좌상단 [⚡IN]→우하단 [OUT] 연결 / ② 1F 배전함 원격 릴레이 순서 = ${s.uvSymbolText}`
        );
        ZD.renderHotspots();
        ZD.renderUV?.();
        ZD.saveProgress();
        window.ZDUI.closeModal();
        window.ZDUI.say(`🟣 코르크 보드에서 UV 형광 배선도와 2F 릴레이 심볼 순서 ${s.uvSymbolText} 가 드러났다!`);
      });
    });
  }

  function openCabinet() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.cabinetOpened) {
      ZD.openEvidenceDetailModal('zero_discard_order');
      say('잠긴 철제 보관함은 이미 열려 있다. 안에서 [📄 비인가 코어 접근 지시서] 를 회수했다.');
      return;
    }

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
          <div style="position:absolute;top:-6px;left:50%;transform:translateX(-50%);color:#ef4444;font-size:13px;z-index:5">▼</div>
          <svg viewBox="0 0 120 120" width="128" height="128" style="display:block">
            <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#475569" stroke-width="3" />
            <g transform="rotate(${rotDeg} 60 60)">${ticks}</g>
            <circle cx="60" cy="60" r="26" fill="#334155" stroke="#94a3b8" stroke-width="2" />
            <circle cx="60" cy="60" r="19" fill="#020617" stroke="#334155" stroke-width="1.5" />
            <text x="60" y="65" text-anchor="middle" fill="#fbbf24" font-size="15" font-family="IBM Plex Mono, monospace" font-weight="800">${String(val).padStart(2, '0')}</text>
          </svg>
        </div>
      `;
    };

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box" style="background:linear-gradient(180deg,#18202c 0%,#0b1018 100%);border:2px solid #334155;padding:16px">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:4px 0 14px">
            ${state.dialValues.map((val, idx) => `
              <div data-dial-wheel="${idx}" style="background:rgba(2,6,23,0.65);border:1px solid #334155;border-radius:10px;padding:10px 6px;text-align:center;cursor:ns-resize">
                <div class="mono" style="font-size:11px;color:#94a3b8;margin-bottom:6px">DIAL #${idx + 1}</div>
                ${dialSvg(val)}
                <div style="display:flex;gap:3px;justify-content:center;margin-top:8px">
                  <button class="btn-ghost" data-dial="${idx}" data-delta="-5" style="padding:4px 6px;font-size:11px">↺5</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="-1" style="padding:4px 7px;font-size:11px">↺1</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="1" style="padding:4px 7px;font-size:11px">↻1</button>
                  <button class="btn-ghost" data-dial="${idx}" data-delta="5" style="padding:4px 6px;font-size:11px">↻5</button>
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
          ZD.saveProgress();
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
          ZD.saveProgress();
          render(body);
        }, { passive: false });
      });

      body.querySelector('#cabCodeBtn').onclick = () => {
        const msg = body.querySelector('#cabCodeMsg');
        if (ZD.SCENES_DATA.verify(state.seedId, 'dial', state.dialValues.join('-'))) {
          FX.success();
          state.cabinetOpened = true;
          ZD.addItem('zero_discard_order');
          ZD.renderHotspots();
          ZD.saveProgress();
          closeModal();
          say('철커덕— 로터리 다이얼이 풀리며 [📄 비인가 코어 접근 지시서] 를 획득했다!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 다이얼 눈금이 맞지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🧰 좌측 잠긴 철제 보관함 — 로터리 다이얼', '', render, '↺/↻ 회전 버튼으로 원형 금속 다이얼 3개를 돌려 상단 빨간 기준선(▼)에 감청 무전에서 복조된 3단 번호를 맞추세요.', ['clue_tape_dial']);
  }

  function openAtticDialSafe() {
  const ZD = window.ZD;
  const state = ZD.state;
  const FX = window.ZDAudio.FX;
  const { openModal, closeModal, say } = window.ZDUI;
  if (!Array.isArray(state.fusesInstalled)) state.fusesInstalled = [];

  if (state.fusesInstalled.length < 2) {
    const renderMissing = (body) => {
      const hasA = state.fusesInstalled.includes('fuse_chip_a');
      const hasB = state.fusesInstalled.includes('fuse_chip_b');
      renderPartSlots(body, {
        title: 'CIRCUIT BRIDGE // SOCKETS',
        subtitle: '단선된 회로 슬롯에 브릿지 칩 2개가 빠져 있습니다. 인벤토리에 칩이 있으면 바로 꽂을 수 있습니다.',
        hint: '칩 A·B를 모두 꽂아야 7×5 회로 파이프에 전류가 통전됩니다.',
        slots: [
          { id: 'fuse_chip_a', icon: '🟩', name: '칩 A', installed: hasA, hasItem: ZD.hasItem('fuse_chip_a') },
          { id: 'fuse_chip_b', icon: '🟨', name: '칩 B', installed: hasB, hasItem: ZD.hasItem('fuse_chip_b') },
        ],
        onInstall: (id) => {
          FX.success();
          state.fusesInstalled.push(id);
          ZD.removeItem(id);
          ZD.renderInventory();
          ZD.saveProgress();
          if (state.fusesInstalled.length < 2) renderMissing(body);
          else { closeModal(); setTimeout(() => openAtticDialSafe(), 0); }
        },
      });
    };
    openModal('🎡 선반 7×5 회로 파이프 금고 — 부품 부족', '', renderMissing);
    return;
  }

    if (state.atticDialOpened) {
      say('선반 7×5 회로 잠금 금고는 이미 열려 있다. [🔐 금고 오버라이드 키] 를 챙겼다.');
      return;
    }
    const ROWS = 5, COLS = 7;

    const rawMap = [
      [[0,1,1,0], [0,0,1,1], [0,1,0,1], [0,1,1,0], [0,0,1,1], [0,1,0,1], [0,0,1,1]],
      [[1,1,0,0], [0,1,0,1], [0,0,1,1], [1,0,1,0], [1,1,0,0], [0,0,1,1], [1,0,1,0]],
      [[0,1,1,0], [0,0,1,1], [1,1,0,0], [0,1,0,1], [0,0,1,1], [1,0,1,0], [1,0,1,0]],
      [[1,0,1,0], [1,1,0,0], [0,1,0,1], [0,0,1,1], [1,0,1,0], [1,1,0,0], [1,0,0,1]],
      [[1,1,0,0], [0,1,0,1], [0,1,0,1], [1,0,0,1], [1,1,0,0], [0,1,0,1], [0,1,0,1]],
    ];

    if (!Array.isArray(state.atticPipeTiles) || state.atticPipeTiles.length !== ROWS * COLS) {
      state.atticPipeTiles = rawMap.flat().map((base, idx) => ({ base, rot: (idx * 3 + 1) % 4 }));
    }
    const tiles = state.atticPipeTiles;
    const getDirs = (t) => { const d = [...t.base]; for (let i = 0; i < t.rot; i++) d.unshift(d.pop()); return d; };
    const glyphFor = (d) => {
      const s = d.join('');
      if (s === '1010') return '┃'; if (s === '0101') return '━';
      if (s === '0110') return '┏'; if (s === '0011') return '┓';
      if (s === '1100') return '┗'; if (s === '1001') return '┛';
      return '╋';
    };

    const traceCircuit = () => {
      const lit = new Set();
      const q = [[0, 0]];
      const opp = [2, 3, 0, 1], dr = [-1, 0, 1, 0], dc = [0, 1, 0, -1];
      while (q.length) {
        const [r, c] = q.shift();
        const key = `${r},${c}`;
        if (lit.has(key)) continue;
        lit.add(key);
        const dirs = getDirs(tiles[r * COLS + c]);
        for (let dir = 0; dir < 4; dir++) {
          if (!dirs[dir]) continue;
          const nr = r + dr[dir], nc = c + dc[dir];
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
          if (getDirs(tiles[nr * COLS + nc])[opp[dir]]) q.push([nr, nc]);
        }
      }
      const endDirs = getDirs(tiles[ROWS * COLS - 1]);
      return { lit, connected: lit.has(`${ROWS - 1},${COLS - 1}`) && endDirs[1] === 1 };
    };

    const render = (body) => {
      const { lit, connected } = traceCircuit();
      body.innerHTML = `
        <div class="card-box">
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:440px;margin:6px auto 12px;background:#020617;padding:8px;border-radius:8px;border:1px solid #1e293b">
            ${tiles.map((t, idx) => {
              const r = Math.floor(idx / COLS), c = idx % COLS;
              const isLit = lit.has(`${r},${c}`);
              return `<button data-pidx="${idx}" style="height:46px;border-radius:5px;border:1px solid ${isLit ? '#22c55e' : '#334155'};background:${isLit ? 'rgba(34,197,94,0.18)' : '#0f172a'};color:${isLit ? '#4ade80' : '#94a3b8'};font-size:22px;font-weight:bold;cursor:pointer;position:relative">
                ${idx === 0 ? '<span style="position:absolute;top:1px;left:2px;font-size:8px;color:#38bdf8">⚡IN</span>' : ''}
                ${idx === ROWS * COLS - 1 ? '<span style="position:absolute;bottom:1px;right:2px;font-size:8px;color:#fbbf24">OUT</span>' : ''}
                ${glyphFor(getDirs(t))}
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
          ZD.saveProgress();
          render(body);
        };
      });

      body.querySelector('#checkPatBtn').onclick = () => {
        const msg = body.querySelector('#dialMsg');
        if (!Array.isArray(state.fusesInstalled) || state.fusesInstalled.length < 2) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 회로 브릿지 칩 A·B가 모두 장착되어야 합니다.</div>`;
          return;
        }
        if (connected) {
          FX.success();
          state.atticDialOpened = true;
          ZD.addItem('override_key');
          ZD.renderHotspots();
          ZD.saveProgress();
          closeModal();
          say('35칸 회로의 전류가 끝까지 통전되며 금고가 열렸다! [🔐 금고 오버라이드 키] 를 획득했어.');
        } else {
  FX.error();
  ZD.registerMistake();
  msg.innerHTML = `<div class="err-msg">❌ 좌상단 전원(⚡IN)부터 우하단 출구(OUT)까지 전선이 끊기지 않게 이어야 합니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
}
      };
    };
    openModal('🎡 선반 7×5 회로 파이프 금고', '', render, '타일을 클릭해 90°씩 회전시켜 좌상단 [⚡IN] 부터 우하단 [OUT] 까지 전선이 끊기지 않게 연결하세요.', ['clue_uv_circuit']);
  }

  function openAtticWindow() {
    const ZD = window.ZD;
    ZD.state.windowNoteInspected = true;
    ZD.addNote(
      'clue_badge_screw',
      '1F 금고실 배전함 나사 해제 순서',
      `다락방 창문 틈새 쪽지: 보안 배전함 모서리 나사 해제 순서 = [ ${ZD.getCurSeed().ventOrderText} ]`
    );
    ZD.renderHotspots();
    ZD.saveProgress();

    window.ZDUI.openModal('🪟 중앙 창문 틈새 — 끼워진 정비 쪽지', `
      <div style="background:linear-gradient(180deg,#fefce8 0%,#fef3c7 100%);color:#1e293b;padding:18px 20px;border-radius:6px;border-left:8px solid #b45309;box-shadow:0 10px 24px rgba(0,0,0,0.7)">
        <div class="mono" style="font-size:11px;color:#92400e;border-bottom:1.5px dashed #d97706;padding-bottom:5px;margin-bottom:10px">
          MAINTENANCE MEMO // VAULT BREAKER PANEL
        </div>
        <p style="font-size:13.5px;font-weight:700;line-height:1.65;margin:0 0 10px 0">
          "1F 개인금고실 상단 보안 배전함 덮개는 4점 특수 일자 나사로 잠겨 있다. 회로 쇼트를 방지하려면 반드시 아래 순서대로 나사를 풀 것."
        </p>
        <div class="mono" style="background:#0f172a;color:#fbbf24;padding:10px 12px;border-radius:6px;font-size:13.5px;font-weight:800;text-align:center">
          해제 순서: ${ZD.getCurSeed().ventOrderText}
        </div>
      </div>
    `);
    window.ZDUI.say('창문틀 틈새에 끼어 있던 정비 쪽지에서 1F 금고실 보안 배전함 나사 해제 순서를 발견했다!');
  }

  function takeMissingBookBeta() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('book_part_beta')) {
      window.ZDUI.say('이미 [📙 양장본: 광통신 신호처리] 를 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('book_part_beta');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('종이 상자 안에서 1F 서쪽 책장에 빠져 있던 [📙 양장본: 광통신 신호처리] 를 찾았다!');
  }

  function openWindowBolt() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { say } = window.ZDUI;

    if (state.spannerUsedF2Window) {
      say('창틀 육각 걸쇠는 이미 풀려 있다. 안쪽에서 [🟨 회로 브릿지 칩 B] 를 챙겼다.');
      return;
    }
    if (!ZD.isEquipped('spanner')) {
      FX.error();
      say(ZD.hasItem('spanner')
        ? '인벤토리에서 [🔧 철제 스패너] 를 클릭해 손에 든 상태로 걸쇠를 돌려야 해!'
        : '녹슨 육각 걸쇠가 단단히 잠겨 있다. [🔧 철제 스패너] 가 필요해.');
      return;
    }
    FX.success();
    state.spannerUsedF2Window = true;
    ZD.addItem('fuse_chip_b');
    ZD.cleanupUsedItems();
    ZD.renderHotspots();
    ZD.renderInventory();
    ZD.saveProgress();
    say('끼이익— 스패너로 걸쇠를 풀자 틈새에서 [🟨 회로 브릿지 칩 B] 가 떨어졌다!');
  }

  function openEastToolPanel() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { say } = window.ZDUI;

    if (state.driverUsedF2Panel) {
      say('작업대 하단 제어 패널은 이미 점검을 마쳤다.');
      return;
    }
    if (!state.f2LightsSolved) {
      say('작업대 아래가 너무 어두워 나사 위치가 보이지 않는다. 2F 동쪽 전구 줄을 먼저 켜야 할 것 같다.');
      return;
    }
    if (!ZD.isEquipped('screwdriver')) {
      FX.error();
      say(ZD.hasItem('screwdriver')
        ? '인벤토리에서 [🪛 일자 드라이버] 를 클릭해 손에 든 상태로 패널을 열자.'
        : '작업대 하단 패널이 나사로 잠겨 있다. [🪛 일자 드라이버] 가 필요해.');
      return;
    }
    FX.success();
    state.driverUsedF2Panel = true;
    ZD.addNote(
      'clue_f2_east_panel',
      '2F 작업대 하단 배선 점검 메모',
      '작업대 내부 쪽지: "B1 3상 보조 셀은 A(+3V) + C(+2V) 조합으로 +5V를 맞춘 뒤 점퍼 케이블을 연결할 것."'
    );
    ZD.cleanupUsedItems();
    ZD.renderHotspots();
    ZD.renderInventory();
    ZD.saveProgress();
    say('드라이버로 작업대 하단 패널을 열어 B1 3상 배선(+5V) 점검 메모를 확보했다!');
  }

  function openBedsideLamp() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, say } = window.ZDUI;
    const s = ZD.getCurSeed();

    state.lampOff = !state.lampOff;
    FX.click();

    if (state.lampOff) {
      ZD.addNote(
        'clue_lamp_glow',
        '다락방 야광 메모 (스탠드 소등)',
        `어둠 속에서 빛나는 숫자: 로터리 다이얼 첫 번째 눈금 참고 → [${s.dialText.split('-')[0].trim()}] / 2F 남쪽 일기장 & 서쪽 침대 아래 확인 가능.`
      );
      ZD.saveProgress();
      say('딸깍— 책상 스탠드를 끄자 다락방 전체가 어두워지며 야광 메모가 떠올랐다! 옆 일기장과 서쪽 침대 아래도 살펴보자.');
      openModal('🌙 2F 남쪽 — 책상 스탠드 (소등됨)', `
        <div style="background:#020617;border:2px solid #22c55e;border-radius:10px;padding:24px;text-align:center;box-shadow:inset 0 0 36px rgba(34,197,94,0.2)">
          <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:8px">PHOSPHORESCENT INK // VISIBLE IN DARK</div>
          <div class="mono" style="font-size:32px;font-weight:800;color:#86efac;letter-spacing:6px;text-shadow:0 0 14px #22c55e">
            DIAL #1 → ${s.dialText.split('-')[0].trim()}
          </div>
          <p class="muted" style="font-size:12px;margin:10px 0 0">불을 끄니 옆에 펼쳐진 일기장의 야광 잉크와 서쪽 침대 아래 틈새가 보일 것 같다. 다시 클릭하면 스탠드가 켜진다.</p>
        </div>
      `);
    } else {
      openModal('☀️ 2F 남쪽 — 책상 스탠드 (점등됨)', `
        <div class="card-box" style="text-align:center">
          <p style="margin:0">스탠드 조명이 켜졌습니다. 일기장의 야광 메모와 서쪽 침대 아래 틈새를 확인하려면 다시 클릭해 소등하세요.</p>
        </div>
      `);
      say('딸깍— 남쪽 책상 스탠드를 다시 켰다.');
    }
  }

  function openSouthDiary() {
    const ZD = window.ZD;
    const state = ZD.state;
    const { openModal, say } = window.ZDUI;
    const s = ZD.getCurSeed();

    if (!state.lampOff) {
      openModal('📓 펼쳐진 일기장', `
        <div class="card-box">
          <p class="muted" style="font-size:13px;line-height:1.6;margin:0">
            책상 위 스탠드 불빛이 너무 밝아 종이 위에 덧칠된 야광 잉크가 제대로 보이지 않는다.<br>
            <b>옆에 있는 스탠드를 꺼서</b> 주변을 어둡게 만들어야 할 것 같다.
          </p>
        </div>
      `);
      return;
    }

    state.southDiaryRead = true;
    ZD.addNote(
      'clue_south_diary',
      '남쪽 책상 일기장 (야광 메모)',
      `GHT 내부 감사망을 피하려면 2층 서쪽 침대 아래 숨긴 커널 패치 노트와 대조할 것. (다이얼 #1: ${s.dialText.split('-')[0].trim()})`
    );
    ZD.saveProgress();
    say('어둠 속에서 일기장 여백의 야광 메모를 읽었다! 2층 서쪽 침대 아래에 뭔가가 숨겨져 있어.');
    openModal('📓 펼쳐진 일기장 (어둠 속 야광 메모)', `
      <div class="card-box" style="background:#020617;border-color:#22d3ee">
        <p style="font-size:13px;line-height:1.7;margin:0;color:#e2e8f0">
          스탠드를 끄자 일기장 여백에 숨겨져 있던 <b>야광 잉크 메모</b>가 희미하게 빛난다.<br><br>
          <span style="color:#67e8f9;font-weight:bold;">“GHT 내부 감사망을 피하려면 2층 서쪽 침대 아래 숨긴 패치 노트와 대조할 것.”</span><br>
          <span class="muted" style="font-size:12px;">(다이얼 첫 번째 자리 힌트: ${s.dialText.split('-')[0].trim()})</span>
        </p>
      </div>
    `);
  }

  function openEastStringLights() {
    const ZD = window.ZD;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;
    const state = ZD.state;

    if (state.f2LightsSolved) {
      openModal('💡 동쪽 천장 전구 줄', `
        <div class="card-box" style="border-color:var(--ok)">
          <p style="color:var(--ok);font-weight:700;margin:0">✅ 전구 배열 점검이 완료되었습니다.</p>
          <p class="muted" style="margin:6px 0 0;font-size:13px">작업대 하단 패널 잠금이 이미 해제되어 있습니다.</p>
        </div>
      `);
      return;
    }

    const targetOrder = getStringLightOrder();
    let inputSeq = [];
    const colorLabels = { red: '빨강', yellow: '노랑', blue: '파랑', green: '초록' };
    const colorStyles = {
      red: 'background:#ef4444;color:#fff;',
      yellow: 'background:#eab308;color:#0f172a;',
      blue: 'background:#3b82f6;color:#fff;',
      green: 'background:#22c55e;color:#0f172a;'
    };

    const render = (body, feedbackHtml = '') => {
      const slots = [0, 1, 2, 3];
      body.innerHTML = `
        <div style="background:#090d16;border:1px solid #334155;border-radius:12px;padding:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <span class="mono" style="font-size:11px;color:#fbbf24;letter-spacing:0.6px">CEILING STRING RELAY</span>
          </div>

          <!-- 전선 + 전구 4구 -->
          <div style="position:relative;background:#020617;border:1px solid #1e293b;border-radius:10px;padding:22px 14px 16px;margin-bottom:14px">
            <div style="position:absolute;left:12%;right:12%;top:24px;height:2px;background:#334155;z-index:0"></div>
            <div style="position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,1fr);gap:10px">
              ${slots.map((i) => {
                const key = inputSeq[i];
                const meta = key ? LIGHT_META[key] : null;
                return `
                  <div title="${meta ? meta.label : '대기'}" style="display:flex;flex-direction:column;align-items:center;gap:8px">
                    <div style="width:12px;height:6px;border-radius:2px 2px 0 0;background:#475569;margin-bottom:-6px"></div>
                    <div style="
                      width:34px;height:34px;border-radius:999px;
                      background:${meta ? meta.color : '#0f172a'};
                      border:2px solid ${meta ? '#f8fafc' : '#334155'};
                      box-shadow:${meta ? `0 0 18px ${meta.glow}` : 'none'};
                      transition:all 0.14s ease;
                    "></div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- 스위치 4개 -->
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px">
            ${['red', 'yellow', 'blue', 'green'].map((c) => {
              const meta = LIGHT_META[c];
              const picked = inputSeq.includes(c);
              return `
                <button type="button" data-bulb="${c}" style="
                  position:relative;
                  background:${picked ? '#111827' : '#0b101b'};color:#f8fafc;
                  border:1.5px solid ${picked ? '#f8fafc' : meta.color};border-radius:8px;
                  padding:14px 6px;font-weight:700;cursor:pointer;
                  display:flex;flex-direction:column;align-items:center;gap:7px;
                  box-shadow:${picked ? `0 0 12px ${meta.glow}` : 'none'};
                ">
                  <span style="width:12px;height:12px;border-radius:999px;background:${meta.color};box-shadow:0 0 8px ${meta.glow}"></span>
                  <span style="font-size:12.5px">${meta.label}</span>
                </button>
              `;
            }).join('')}
          </div>

          <button type="button" class="btn-ghost" id="bulbResetBtn" style="width:100%">↺ 순서 초기화</button>
          <div id="bulbMsg" style="margin-top:8px">${feedbackHtml}</div>
        </div>
      `;

      body.querySelector('#bulbResetBtn').onclick = () => {
        FX.click();
        inputSeq = [];
        render(body);
      };
      
      body.querySelectorAll('[data-bulb]').forEach((btn) => {
        btn.onclick = () => {
          FX.click();
          inputSeq.push(btn.dataset.bulb);
          if (inputSeq.length === targetOrder.length) {
            if (inputSeq.join(',') === targetOrder.join(',')) {
              FX.success();
              state.f2LightsSolved = true;
              state.stringLightsSolved = true;
              ZD.renderHotspots();
              ZD.saveProgress();
              closeModal();
              say('딸깍! 전구가 안정적으로 켜지며 2F 동쪽 작업대 하단 패널의 잠금이 해제되었다!');
            } else {
              FX.error();
              inputSeq = [];
              ZD.registerMistake();
              say('전구 순서가 틀려 회로가 초기화되었다.');
              render(body, `<div class="err-msg">❌ 순서가 틀려 회로가 초기화되었습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`);
            }
          } else {
            render(body);
          }
        };
      });
    };

    openModal('💡 2F 동쪽 — 천장 전구 줄', '', (body) => render(body), '2F 서류 보관함에서 찾은 전구 점검 규칙에 맞게 4개의 스위치를 차례대로 누르세요.', ['clue_f2_light_order']);
  }

  function openSouthStool() {
    const ZD = window.ZD;
    const { openModal, say } = window.ZDUI;
    if (!ZD.state.notes.some((n) => n.key === 'clue_stool_watch')) {
      ZD.addNote(
        'clue_stool_watch',
        '2F 나무 스툴 (외부 감시 흔적)',
        '재윤이 창밖을 감시하던 스툴 밑에 검은색 승합차 번호 일부와 "감시자 교대 05:10"이라는 메모가 붙어 있었다.'
      );
      ZD.saveProgress();
    }
    openModal('🪑 2F 남쪽 — 나무 스툴', `
      <div class="card-box">
        <p style="margin:0;font-size:13px;line-height:1.65">
          김재윤이 창밖을 감시할 때 올려두던 작은 나무 스툴이다. 다리 밑을 만져보니 얇은 테이프로 붙여둔 메모가 만져진다.<br><br>
          <b style="color:#fbbf24">"골목 검은 승합차 감시자 교대 시각: 05:10. 내가 자리를 비우는 틈을 노릴 것이다."</b>
        </p>
      </div>
    `);
    say('스툴 밑에서 외부 감시자 교대 시각(05:10)이 적힌 재윤의 메모를 발견했다!');
  }

  function openBedUnderFrame() {
    const ZD = window.ZD;
    const state = ZD.state;
    const { openModal, say } = window.ZDUI;

    if (!state.lampOff) {
      say('스탠드 불빛이 강해서 침대 아래 어두운 틈새가 잘 보이지 않는다. 먼저 머리맡 스탠드를 꺼보자.');
      return;
    }
    if (!state.underBedDiaryRead) {
      state.underBedDiaryRead = true;
      ZD.addNote(
        'clue_diary_fragment',
        '김재윤의 찢어진 일기장 조각',
        '"만약 내가 돌아오지 못하고 락다운이 걸린다면, ZERO는 모든 증거를 복원한 사람에게만 문을 열 것이다."'
      );
      if (!ZD.hasEverObtained('kernel_patch_note')) {
        window.ZDAudio?.FX?.success?.();
        ZD.addItem('kernel_patch_note');
      }
      ZD.renderInventory();
      ZD.saveProgress();
    }
    openModal('📓 침대 아래 틈새 — 일기장 조각 & 커널 패치 노트', `
      <div style="background:#fefce8;color:#1e293b;padding:16px 18px;border-radius:6px;border-left:6px solid #78350f;font-size:13.5px;line-height:1.7">
        <div class="mono" style="font-size:11px;color:#92400e;margin-bottom:6px">DIARY FRAGMENT // K.J.Y</div>
        <i>"누군가 내 코어 서버에 손을 대려 한다. 만약 락다운이 걸리면,<br>
        AI ZERO는 5대 핵심 증거를 모두 복원한 사람에게만 출입문을 열어줄 것이다."</i>
      </div>
      <div style="margin-top:10px;padding:10px 12px;background:#0f172a;border:1px solid #38bdf8;border-radius:6px;font-size:12.5px;color:#e0f2fe">
        📜 <b>추가 획득:</b> 일기장 조각 뒤에서 <b>[커널 패치 노트 (v1.0)]</b>를 함께 회수했습니다! (1F 북쪽 PC 단서 복원기에서 검증 가능)
      </div>
    `);
    say('불을 끈 어둠 속에서 일기장 조각과 [📜 커널 패치 노트 (v1.0)] 를 함께 발견했다!');
  }

  function openEastToolbox() {
    const ZD = window.ZD;
    const state = ZD.state;
    const { openModal, say } = window.ZDUI;

    if (!state.eastToolboxOpened) {
      state.eastToolboxOpened = true;
      ZD.addNote(
        'clue_east_toolbox',
        '2F 붉은 공구함 작업 쪽지 (서류함 힌트)',
        '보안 감사 봉투는 2F 서류 보관함 사이에 위장해 숨겨두었다. UV 조명으로 비추면 형광 표식이 드러날 것이다.'
      );
      ZD.saveProgress();
      say('붉은 공구함 안에서 2F 서류 보관함을 가리키는 작업 쪽지를 발견했다!');
      openModal('🧰 붉은 공구함', `
        <div class="card-box">
          <p style="font-size:13px;line-height:1.65;margin:0">
            기름 냄새가 밴 붉은 철제 공구함이다. 안쪽에서 구겨진 작업 쪽지를 발견했다.<br><br>
            <i>“전구 점검 순서 메모가 든 <b>보안 감사 봉투</b>는 2F 서류 보관함에 위장해 숨겨두었다. 찾기 힘들면 <b>UV 손전등</b>을 비춰보라.”</i>
          </p>
        </div>
      `);
    } else {
      openModal('🧰 붉은 공구함', `
        <div class="card-box">
          <p class="muted" style="font-size:13px;margin:0">이미 내부의 작업 쪽지를 확인했다. 남은 공구들은 녹이 슬어 쓸 수 없다.</p>
        </div>
      `);
    }
  }

  function openNorthBoardItem(part) {
    const ZD = window.ZD;
    const { openModal, say } = window.ZDUI;

    if (part === 'news_left') {
      openModal('📰 신문 스크랩: GHT 데이터 센터 화재', `
        <div class="card-box">
          <p style="font-size:13px;line-height:1.65;margin:0">
            3년 전 지역 신문 1면 기사다. ‘GHT 외곽 백업 센터, 원인 미상의 전력 과부하로 서버 전소…’<br>
            김재윤이 빨간 펜으로 <b>“사고 아님. 내부 로그 삭제 흔적”</b>이라고 적어 두었다.
          </p>
        </div>
      `);
    } else if (part === 'news_mid') {
      openModal('📰 노란 기사 & 인물 사진', `
        <div class="card-box">
          <p style="font-size:13px;line-height:1.65;margin:0">
            GHT 보안 아키텍트 김재윤의 인터뷰 스크랩이다. 당시 그는 AI 자동 파기 프로토콜의 위험성을 경고했다가 한직으로 밀려났다고 적혀 있다.
          </p>
        </div>
      `);
    } else if (part === 'photo_mid') {
      openModal('📸 중앙 현장 사진 & 포스트잇', `
        <div class="card-box">
          <p style="font-size:13px;line-height:1.65;margin:0">
            화재 직전 촬영된 서버실 내부 사진. 랙 구석에 작게 적힌 스티커가 보인다.<br>
            <span class="muted" style="font-size:12px;">“광학 동기화 보정 시 <b>도수 안경</b>을 착용해야 흐릿한 수식(붉은 마커)이 정확히 읽힌다.”</span>
          </p>
        </div>
      `);
    } else if (part === 'marker_formula') {
      openAtticAntenna();
    } else if (part === 'calendar') {
      if (!ZD.state.notes.some((n) => n.key === 'clue_f2_calendar')) {
        ZD.addNote(
          'clue_f2_calendar',
          '2F 벽걸이 달력 (최종 백업 시각)',
          '05:29:44 — 외부 비인가 역침입 감지 시각 (백업 로그 중단)"'
        );
        ZD.saveProgress();
        say('벽걸이 달력에서 백업 로그 중단 시각(05:29:44) 메모를 단서 노트에 기록했다!');
      }
      openModal('📅 벽걸이 달력', `
        <div class="card-box">
          <p style="font-size:13px;line-height:1.65;margin:0">
            달력의 특정 날짜마다 붉은 동그라미가 쳐져 있다. GHT 감사팀의 정기 점검일이다.<br>
            맨 아래에는 <b>“백업 로그 중단 시각: 05:29:44”</b>라는 작은 메모가 붙어 있다.
          </p>
        </div>
      `);
    } else if (part === 'rolls') {
      say('바닥 도면 통에서 유압 배선 도면 메모를 확인했다.');
      openModal('📐 바닥 도면 통', `
        <div class="card-box">
          <p style="font-size:13px;line-height:1.65;margin:0">
            다락방과 지하 서버실을 관통하는 배선·유압 도면들이 둥글게 말려 있다.<br>
            귀퉁이에 <b>‘B1 보조 릴레이 편차(Δ)는 화이트보드 우측의 붉은 마커 수식을 도수 안경으로 판독할 것’</b>이라는 연필 흔적이 남아 있다.
          </p>
        </div>
      `);
    }
  }

  return {
    openAtticAntenna,
    takeCipherTable,
    openCassette,
    openArchives: openF2Archives,
    openCorkboard,
    openOpticalSync,
    takeSpanner,
    takeJumperCable,
    openChalkboard,
    openCabinet,
    takeAntennaCoil,
    takeVacuumTube,
    takeCoreChip,
    openAtticDialSafe,
    openAtticWindow,
    takeMissingBookBeta,
    openWindowBolt,
    openEastStringLights,
    openSouthStool,
    openBedUnderFrame,
    openEastToolPanel,
    openBedsideLamp,
    openSouthDiary,
    openEastToolbox,
    openNorthBoardItem,
  };
})();
