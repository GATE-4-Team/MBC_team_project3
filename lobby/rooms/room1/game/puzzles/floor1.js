/* =========================================================
   🏢 1F (북 · 동 · 서 · 남 · 비밀금고실) 퍼즐 및 상호작용 (puzzles/floor1.js)
   ========================================================= */
window.ZDFloor1 = (() => {
  const $ = (id) => document.getElementById(id);

  function openChargerAndZero() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, say } = window.ZDUI;

    if (!state.zeroAwakened) {
      FX.success();
      state.zeroAwakened = true;
      ZD.updateStage();
      ZD.renderTopHUD();
      ZD.renderHotspots();
      ZD.saveProgress();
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
      window.ZeroAI.toggleChat(true);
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

  function openWorkstationPC() {
    const ZD = window.ZD;
    const state = ZD.state;
    const SCENES_DATA = ZD.SCENES_DATA;
    const FX = window.ZDAudio.FX;
    const { openModal, say, showMissingClue } = window.ZDUI;

    if (!state.tabletUnlocked) {
      const canSolve = ZD.hasEverObtained('receipts');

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
            msg.innerHTML = `<div class="err-msg">🔒 기준 결제 시각을 알 수 있는 <b>[구겨진 영수증 2장]</b>을 먼저 확보해야 합니다.</div>`;
            return;
          }
          if (SCENES_DATA.verify(state.seedId, 'tablet', body.querySelector('#tabPinInp').value)) {
            FX.success();
            state.tabletUnlocked = true;
            ZD.cleanupUsedItems();
            ZD.renderHotspots();
            ZD.renderInventory();
            ZD.saveProgress();
            openWorkstationPC();
            say('워크스테이션 PC에 로그인했다! 이제 PC 내부의 네트워크 노드 추적기와 탈출 코드기를 사용할 수 있어.');
          } else {
            FX.error();
            ZD.registerMistake();
            msg.innerHTML = `<div class="err-msg">❌ 로그인 코드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          }
        };
        body.querySelector('#tabPinBtn').onclick = submit;
        body.querySelector('#tabPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
      }, '기준 결제 시각에 단말기 타임존 오차와 로컬 시스템 시계 오차를 모두 보정한 4자리 시각(HHMM)을 계산해 입력하세요.', ['clue_receipt_time', 'clue_mug_timezone', 'clue_board_time']);
      return;
    }

    const needsAlibiRestore = ZD.hasEverObtained('crumpled_alibi') && !state.restoredEvidence?.crumpled_alibi;
    let pcTab = (state.deepCoreReassembled && !state.snifferDone) ? 'sniffer' : (needsAlibiRestore ? 'restore' : 'tracker');

    const render = (body) => {
      const alibiDone = Boolean(state.restoredEvidence?.crumpled_alibi);
      body.innerHTML = `
        <div style="background:#020617;border:3px solid #334155;border-radius:10px;overflow:hidden;box-shadow:0 12px 32px rgba(0,0,0,0.8)">
          <div class="mono" style="background:#0f172a;border-bottom:1px solid #1e293b;padding:6px 12px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8">
            <span style="color:#38bdf8;font-weight:700">● ZERO-DAY OS v4.2 [ROOT@KIM-WS]</span>
            <span>IP: 10.24.0.19 · ${state.pursuitActive ? '<b style="color:#ef4444">⚠️ AUTO-PURGE ACTIVE</b>' : '<span style="color:#22c55e">SECURE LINK</span>'}</span>
          </div>

          <div style="display:grid;grid-template-columns:160px 1fr;min-height:245px">
            <div style="background:#070d19;border-right:1px solid #1e293b;padding:10px 8px;display:flex;flex-direction:column;gap:7px">
              <button id="pcTabTracker" style="text-align:left;padding:9px;border-radius:7px;border:1px solid ${pcTab === 'tracker' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'tracker' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
                🌐 노드 추적기<br><span class="mono" style="font-size:10px;color:${state.financeTraced ? '#4ade80' : '#94a3b8'}">${state.financeTraced ? '[추적 완료]' : '[대기 중]'}</span>
              </button>
              <button id="pcTabRestore" style="text-align:left;padding:9px;border-radius:7px;border:1px solid ${pcTab === 'restore' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'restore' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
                🧪 단서 복원기<br><span class="mono" style="font-size:10px;color:${alibiDone ? '#4ade80' : '#fbbf24'}">${alibiDone ? '[복원 완료]' : '[영수증 복구]'}</span>
              </button>
              <button id="pcTabSniffer" style="text-align:left;padding:9px;border-radius:7px;border:1px solid ${pcTab === 'sniffer' ? '#38bdf8' : '#1e293b'};background:${pcTab === 'sniffer' ? 'rgba(56,189,248,0.16)' : '#0f172a'};color:#f1f5f9;font-size:12px;font-weight:700;cursor:pointer">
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
        const canTrace = state.memoSolved && ZD.hasEverObtained('contract_copy') && ZD.hasEverObtained('cipher_table');
        if (state.financeTraced) {
          content.innerHTML = `
            <div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:14px">
              <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">TRACE_COMPLETE // 4-HOP VERIFIED</div>
              <h3 style="color:var(--ok);margin-bottom:8px">✅ 정상 승인 노드 4단계 추적 완료</h3>
              <p class="mono" style="font-size:17px;color:var(--cyan);margin:0">금고 2차 보안 PIN: <b>${ZD.getCurSeed().vaultPinText}</b></p>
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
              if (!canTrace) { showMissingClue(msg); return; }
              if (btn.dataset.acc === hop.answerAcc) {
                FX.success();
                state.financeHopChoices[curStep] = hop.digit;
                if (curStep === 3) {
                  state.financeHopChoices[curStep] = ZD.getCurSeed().hopDigits[curStep];
                  state.financeTraced = true;
                  ZD.addNote('clue_vault_pin', '1F 개인금고실 디지털 금고 2차 PIN', `네트워크 노드 4단계 추적 완료 → 금고 2차 보안 PIN: [ ${ZD.getCurSeed().vaultPinText} ]`);
                  ZD.cleanupUsedItems();
                  ZD.renderHotspots();
                  ZD.renderInventory();
                  say(`4단계 정상 노드 추적을 완료해 금고 PIN [${ZD.getCurSeed().vaultPinText}] 를 추출했다!`);
                }
                ZD.saveProgress();
                render(body);
              } else {
                FX.error();
                ZD.registerMistake();
                msg.innerHTML = `<div class="err-msg">❌ 위조 또는 만료된 노드입니다! 단서 노트의 3가지 판별 조건을 대조하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
              }
            };
          });
        }
      } else if (pcTab === 'sniffer') {
        if (state.snifferDone) {
          content.innerHTML = `
            <div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:14px">
              <div class="mono" style="font-size:11px;color:#4ade80;margin-bottom:4px">OVERRIDE_TOKEN_GENERATED</div>
              <h3 style="color:var(--ok);margin-bottom:8px">✅ 보안 락다운 해제 코드 발급 완료</h3>
              <p class="mono" style="font-size:17px;color:var(--amber);margin:0">주 출입 보안문 패스워드: <b>${ZD.getCurSeed().passcodeText}</b></p>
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
            if (!state.emergencyOtpIssued) { showMissingClue(msg); return; }
            if (SCENES_DATA.verify(state.seedId, 'otp', content.querySelector('#otpInp').value)) {
              FX.success();
              state.pcLockdownBypassed = true;
              ZD.saveProgress();
              render(body);
              say('비상 복구 OTP 인증 성공! 이제 3단계 보안 검증 채널을 통과해 출입문 패스워드를 추출하자!');
            } else {
              FX.error();
              ZD.registerMistake();
              msg.innerHTML = `<div class="err-msg">❌ OTP 6자리가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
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
                  ZD.addNote('clue_final_passcode', '주 출입 보안문 최종 탈출 패스워드', `보안 채널 무결성 인증 완료 → 주 출입 보안문 키패드 코드: [ ${ZD.getCurSeed().passcodeText} ]`);
                  ZD.cleanupUsedItems();
                  ZD.renderHotspots();
                  ZD.renderInventory();
                  say(`보안 락다운 해제 패스워드 [${ZD.getCurSeed().passcodeText}] 를 확보했다! 이제 1F 남쪽 출입구로 가서 이 집에서 나가자!`);
                }
                ZD.saveProgress();
                render(body);
              } else {
                const failReason = stageHints[state.packetStage] || '🚨 함정 패킷입니다!';
                FX.error();
                ZD.registerMistake();
                content.querySelector('#pktMsg').innerHTML = `<div class="err-msg">${failReason} (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
              }
            };
          });
        }
      } else if (pcTab === 'restore') {
        const hasAlibi = ZD.hasEverObtained('crumpled_alibi');
        if (!hasAlibi) {
          content.innerHTML = `<div><h3 style="margin-bottom:6px">🧪 OCR 명암·타임스탬프 복원 스캐너</h3><p class="muted" style="font-size:12.5px">1F 동쪽 라운지 바닥에서 회수한 <b>[구겨진 택시 호출 내역서]</b>를 스캔하면 번진 GPS 로그와 호출 시각을 복원할 수 있습니다.</p></div>`;
        } else if (alibiDone) {
          content.innerHTML = `<div style="border:1px solid var(--ok);background:rgba(34,197,94,0.08);border-radius:8px;padding:14px"><h3 style="color:var(--ok);margin-bottom:6px">✅ 택시 호출 내역서 OCR 복원 완료</h3><p class="mono" style="font-size:12.5px;color:#e2e8f0;margin:0">05:25:12 KST · 강변북로 성수대교 북단 GPS 무결성 검증 완료.</p></div>`;
        } else {
          content.innerHTML = `
            <div>
              <div class="mono" style="font-size:11px;color:#38bdf8;margin-bottom:4px">OCR_RESTORE // THERMAL RECEIPT FILTER</div>
              <h3 style="margin-bottom:6px">🗞️ 구겨진 택시 호출 내역서 명암·보정 복원</h3>
              <p class="muted" style="font-size:12px;margin-bottom:10px">열화되어 번진 감열지 영수증의 명암 대비 필터와 GHT 머그컵에 각인된 <b>단말기 타임존 보정값</b>을 설정해 원본 호출 기록을 추출하세요.</p>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                <div>
                  <label class="muted" style="font-size:11px">명암 대비 필터</label>
                  <select class="inp mono" id="ocrContrastSel"><option value="30">30% (저대비)</option><option value="75">75% (고대비 OCR)</option><option value="100">100% (과포화)</option></select>
                </div>
                <div>
                  <label class="muted" style="font-size:11px">타임존 보정</label>
                  <select class="inp mono" id="ocrTzSel"><option value="0">UTC+0 (미보정)</option><option value="3">UTC-3 → KST (+3h)</option><option value="9">UTC+9 (중복가산)</option></select>
                </div>
              </div>
              <button class="btn-primary" id="runOcrRestoreBtn" style="width:100%">🧪 스캔 및 원본 데이터 복원</button>
              <div id="ocrRestoreMsg" style="margin-top:8px"></div>
            </div>
          `;
          content.querySelector('#runOcrRestoreBtn').onclick = () => {
            const cVal = content.querySelector('#ocrContrastSel').value;
            const tVal = content.querySelector('#ocrTzSel').value;
            if (cVal === '75' && tVal === '3') {
              FX.success();
              state.restoredEvidence.crumpled_alibi = true;
              ZD.renderInventory();
              ZD.saveProgress();
              render(body);
              say('✅ [구겨진 택시 호출 내역서] 의 번진 글씨와 GPS 타임스탬프를 완벽하게 복원했다!');
            } else {
              FX.error();
              content.querySelector('#ocrRestoreMsg').innerHTML = `<div class="err-msg">❌ 판독 실패! 흐린 글씨가 선명해지는 대비값과 1F 머그컵의 타임존 오프셋을 확인하세요.</div>`;
            }
          };
        }
      }

      body.querySelector('#pcTabTracker').onclick = () => { FX.click(); pcTab = 'tracker'; render(body); };
      body.querySelector('#pcTabRestore').onclick = () => { FX.click(); pcTab = 'restore'; render(body); };
      body.querySelector('#pcTabSniffer').onclick = () => { FX.click(); pcTab = 'sniffer'; render(body); };
    };

    openModal('🖥️ 1F 워크스테이션 PC — 시스템 터미널', '', render, '네트워크 노드 추적기: 수집한 3가지 라우팅·리전·서명 조건을 모두 만족하는 노드를 고르세요. / 탈출 코드기: 비상 OTP 인증 후 무결성 검증 채널 3단계를 통과하세요.', ['clue_node_ping', 'clue_node_region', 'clue_node_sig', 'clue_emergency_otp']);
  }

  function openTrashPuzzle() {
    const ZD = window.ZD;
    const state = ZD.state;
    const SCENES_DATA = ZD.SCENES_DATA;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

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
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px;background:radial-gradient(circle,#1e293b 0%,#0b1120 100%);padding:16px;border-radius:10px;border:1px solid #1e293b">
            ${state.memoOrder.map((pid, idx) => {
              const p = SCENES_DATA.memoPieces[pid];
              const shape = tearShapes[pid];
              const isSel = sel === idx;
              return `
                <button class="memo-piece" draggable="true" data-idx="${idx}" style="
                  position:relative;min-height:86px;padding:14px 16px;
                  background:linear-gradient(135deg, #f8f5ec 0%, #e7dec8 100%);
                  color:#1e293b;border:none;clip-path:${shape.clip};
                  transform:${isSel ? 'scale(1.04) rotate(0deg)' : `rotate(${shape.rot})`};
                  box-shadow:${isSel ? '0 0 0 3px #38bdf8, 0 10px 20px rgba(0,0,0,0.6)' : '0 6px 14px rgba(0,0,0,0.55)'};
                  font-family:'IBM Plex Mono', 'Noto Sans KR', monospace;font-size:13px;font-weight:700;line-height:1.5;text-align:left;cursor:pointer;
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
          ZD.addItem('shredded_memo');
          ZD.addNote('clue_node_ping', '노드 판별 조건 ① (응답 지연 Ping)', '복원된 파쇄 메모: 응답 지연(Ping) 수치가 50ms 미만인 고속 중계 노드만 통과시킬 것.');
          ZD.renderHotspots();
          ZD.saveProgress();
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
    const ZD = window.ZD;
    if (ZD.hasEverObtained('battery')) {
      window.ZDUI.say('서랍 안은 비어 있다. 이미 [🔋 건전지] 를 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('battery');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('책상 상단 서랍에서 [🔋 건전지] 를 찾았다!');
  }

  function takeResearchNote() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('research_note')) {
      window.ZDAudio.FX.success();
      ZD.addItem('research_note');
      ZD.addNote('clue_optical_note', 'RGB 본체 7×5 광학 인터록 규칙', '거울(／, ＼)을 회전시켜 좌상단(▶) 레이저가 6개의 코어(💎)를 모두 관통해 우하단 수신기(🎯)에 닿게 할 것.');
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('📖 책상 위 광학 회로 노트', `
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
          <li>레이저가 기판 전체를 순회하며 <b>6개의 코어(💎)</b>를 모두 관통한 뒤 우하단 <b>수신기(🎯)</b>에 도달해야 합니다.</li>
        </ul>
      </div>
    `);
    window.ZDUI.say('책상 위 노트를 조사해 [📖 광학 회로 노트] 를 챙겼다!');
  }

  function openRgbPc() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.rgbBiosUnlocked) {
      say('RGB 수랭식 본체의 광학 보안 잠금은 이미 해제했다.');
      return;
    }
    const ROWS = 5, COLS = 7;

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
          <div style="position:relative;max-width:460px;margin:4px auto 12px;background:#020617;padding:10px;border-radius:10px;border:1.5px solid #1e293b">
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
                  inner = `<div style="width:34px;height:6px;border-radius:3px;background:linear-gradient(90deg,#f59e0b,#fef08a,#d97706);transform:rotate(${deg}deg)"></div>`;
                } else if (cell.type === 'node') {
                  inner = `<div style="width:24px;height:24px;transform:rotate(45deg);border-radius:4px;border:2px solid ${isHit ? '#4ade80' : '#38bdf8'};background:${isHit ? 'radial-gradient(circle,#bbf7d0,#22c55e)' : 'rgba(15,23,42,0.9)'}"></div>`;
                } else if (isStart) {
                  inner = `<span style="font-size:15px;color:#38bdf8">▶</span>`;
                } else if (isEnd) {
                  inner = `<div style="width:24px;height:24px;border-radius:50%;border:2.5px solid ${reachedGoal ? '#4ade80' : '#ef4444'};background:${reachedGoal ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.18)'}"></div>`;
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
        if (!state.f2RelayAligned) {
          FX.error();
          msg.innerHTML = `<div class="err-msg">🔒 [교차 잠금] 2F 다락방 동쪽 [벽면 B1 설계도 메모] 하단에서 광학 주파수 오프셋 동기화를 먼저 완료해야 하드웨어 키가 사출됩니다!</div>`;
          return;
        }
        if (solved) {
          FX.success();
          state.rgbBiosUnlocked = true;
          ZD.addItem('bios_dongle');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('레이저가 6개의 코어를 모두 관통하며 본체 트레이가 열렸다! [🔑 RGB 본체 하드웨어 보안 키] 를 획득했어.');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 레이저가 6개의 코어를 모두 지나 수신기에 닿아야 합니다.</div>`;
        }
      };
    };
    openModal('🖲️ 우측 RGB 본체 — 7×5 광학 레이저 반사 (코어 6개)', '', render, '거울 반사판을 클릭해 각도를 회전시켜 좌상단 발사기의 레이저가 다이아몬드 코어 6개를 모두 관통해 우하단 수신기에 도달하게 만드세요.', ['clue_optical_note']);
  }

  function openBoardClock() {
    const ZD = window.ZD;
    ZD.state.clockInspected = true;
    ZD.addNote(
      'clue_board_time',
      'PC 로그인 비밀번호 산출 공식',
      '코르크 보드 포스트잇: "비밀번호 기준 시각 = [GHT 법인카드 결제 영수증] 시각 + 단말기 타임존 보정 + 로컬 시계 오차(+15분)"'
    );
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.openModal('🗓️ 붉은 실 코르크 보드', `
      <div style="background:radial-gradient(circle at top left, #5c3a21 0%, #3b2313 100%);border:6px solid #29170b;border-radius:10px;padding:18px;display:flex;flex-direction:column;gap:14px">
        <div style="position:relative;background:linear-gradient(135deg, #fef08a 0%, #fde047 100%);color:#1e293b;padding:16px 18px;border-radius:3px">
          <div class="mono" style="font-size:10.5px;font-weight:800;color:#854d0e;margin-bottom:4px">📌 POST-IT NOTE // WORKSTATION LOGIN RULE</div>
          <div style="font-size:14px;font-weight:700;line-height:1.6">
            • 비밀번호 기준 시각: <span style="background:rgba(2,132,199,0.16);color:#0369a1;padding:1px 6px;border-radius:4px">GHT 법인카드 결제 영수증</span> 시각<br>
            • 이 방의 로컬 시스템 시계 오차: <span style="background:rgba(220,38,38,0.16);color:#b91c1c;padding:1px 6px;border-radius:4px">+15분</span>
          </div>
        </div>
        <div style="background:rgba(15,23,42,0.88);border:1.5px dashed ${ZD.state.uvBoardScanned ? '#a855f7' : '#64748b'};border-radius:8px;padding:12px 14px;font-size:13px;color:${ZD.state.uvBoardScanned ? '#e9d5ff' : '#cbd5e1'}">
          <div style="font-weight:700;color:${ZD.state.uvBoardScanned ? '#c084fc' : '#38bdf8'};margin-bottom:4px">🔍 특수 잉크 반응 구역</div>
          <div>${ZD.state.uvBoardScanned ? '🟣 UV 반전 완료: 2F 해치 4자리 번호 및 [서재 양장본 정렬 규약: 로마숫자 계층(I→V) & 금박 띠 ↘ 계단 배열] 기록됨' : '특수 자외선(UV) 손전등을 켜고 마우스를 비추면 숨겨진 형광 잉크가 보일 것 같다.'}</div>
        </div>
      </div>
    `);
  }

  function openDeskSafe() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.deskSafeOpened) {
      say('하단 파형 자물쇠 칸은 이미 열려 있다. 안에서 [🔦 방전된 UV 손전등] 을 챙겼다.');
      return;
    }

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
        meter.textContent = pct === 100 ? '✨ 신호 일치율: 100% (동기화 완료!)' : `신호 일치율: ${pct}%`;
        meter.style.color = pct === 100 ? 'var(--ok)' : 'var(--amber)';
      };

      fInp.oninput = () => { FX.click(); draw(); };
      pInp.oninput = () => { FX.click(); draw(); };
      draw();

      body.querySelector('#s1Btn').onclick = () => {
        const msg = body.querySelector('#s1Msg');
        if (Number(fInp.value) === TARGET_F && Number(pInp.value) === TARGET_P) {
          FX.success();
          state.deskSafeOpened = true;
          ZD.addItem('uv_dead');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('파형 동기화 성공! 하단 서랍이 열리며 [🔦 방전된 UV 손전등] 을 획득했다. 건전지와 조합해 보자!');
        } else {
          FX.error();
          msg.innerHTML = `<div class="err-msg">❌ 두 파형이 겹치도록 주파수와 위상을 100% 일치시키세요.</div>`;
        }
      };
    };
    openModal('🔒 책상 하단 파형 자물쇠 칸', '', render, '오실로스코프 화면의 붉은색 기준 파형과 시안색 변조 파형이 완전히 하나로 겹치도록 슬라이더를 조절하세요.');
  }

  function openReceipts() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('receipts')) {
      window.ZDAudio.FX.success();
      ZD.addItem('receipts');
      ZD.addNote(
        'clue_receipt_time',
        '영수증 단말기 결제 시각',
        `영수증 #01 [GHT 법인카드]: [${ZD.getCurSeed().receipt1Time}] / 영수증 #02 [개인 체크카드]: [${ZD.getCurSeed().receipt2Time}] (단말기 기준 시각)`
      );
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('🧾 원형 테이블 메모 & 구겨진 영수증 2장', `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 14px;border-radius:4px;border-top:4px solid #0284c7;font-family:'IBM Plex Mono',monospace;font-size:12px">
          <div style="text-align:center;font-weight:800;font-size:13px;border-bottom:1.5px dashed #64748b;padding-bottom:6px;margin-bottom:8px">[POS RECEIPT #01]<br>GHT 연구소 보안 라운지</div>
          <div>결제수단: <b style="color:#0369a1">GHT 법인카드</b></div>
          <div>결제시각: <b style="color:#dc2626;font-size:14px">${ZD.getCurSeed().receipt1Time}:09</b></div>
          <div>단말기기준: LOCAL-POS</div>
        </div>
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 14px;border-radius:4px;border-top:4px solid #94a3b8;font-family:'IBM Plex Mono',monospace;font-size:12px">
          <div style="text-align:center;font-weight:800;font-size:13px;border-bottom:1.5px dashed #64748b;padding-bottom:6px;margin-bottom:8px">[POS RECEIPT #02]<br>홍대입구역 9번출구 편의점</div>
          <div>결제수단: <b>개인 체크카드</b></div>
          <div>결제시각: <b style="color:#475569;font-size:14px">${ZD.getCurSeed().receipt2Time}:42</b></div>
          <div>단말기기준: LOCAL-POS</div>
        </div>
      </div>
    `);
    window.ZDUI.say('단말기 시각이 해외 기준으로 찍혀 있어! [🧾 구겨진 영수증 2장] 을 챙겼다.');
  }

  function takeFloorPapers() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('crumpled_alibi')) {
      window.ZDAudio.FX.success();
      ZD.addItem('crumpled_alibi');
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    ZD.openEvidenceDetailModal('crumpled_alibi');
    window.ZDUI.say('의자 옆 바닥에서 [🗞️ 구겨진 택시 호출 내역서] 를 찾았다! 새벽 05:25 강변북로 이동 기록인데… 재윤이 대체 어디를 다녀온 거지?');
  }

  function openMug() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('mug')) {
      window.ZDAudio.FX.success();
      ZD.addItem('mug');
      ZD.addNote('clue_mug_timezone', '단말기 타임존 보정 (+3시간)', 'GHT 머그컵 바닥 각인: [단말기 타임존: UTC-3] → 한국 표준시 복원 시 +3시간 보정 필요.');
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    window.ZDUI.openModal('☕ GHT 머그컵 — 바닥 각인 조사', `
      <div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:8px 0">
        <div style="width:170px;height:170px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #334155 0%, #1e293b 58%, #0f172a 100%);border:6px solid #64748b;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px">
          <div class="mono" style="font-size:18px;font-weight:800;color:#f8fafc">GHT · K.J.Y</div>
          <div class="mono" style="font-size:12px;font-weight:800;color:#38bdf8;margin-top:6px">TZ: UTC-3</div>
          <div style="font-size:11px;color:#fbbf24;font-weight:700">KST 보정 (+3시간)</div>
        </div>
      </div>
    `);
    window.ZDUI.say('머그컵 바닥에 [단말기 타임존: UTC-3 (+3시간 보정)] 이라고 적혀 있어!');
  }

  function takeGlasses() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('glasses')) {
      window.ZDUI.say('테이블 위 도수 안경은 이미 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('glasses');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('원형 테이블 위에 놓여 있던 [👓 도수 안경] 을 챙겼다!');
  }

  function openWorldMap() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('audit_notice')) {
      window.ZDAudio.FX.success();
      ZD.addItem('audit_notice');
    }
    ZD.addNote(
      'clue_audit_time',
      '보안감사팀 통지서 — 의심 접속 시각 (05:29)',
      '중앙 보안감사팀 긴급 통지서: B1 코어 망에 비인가 외부 접속이 감지된 시각 = 05:29 KST (진단 키 계산용 수치: 529)'
    );
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.openModal('✉️ 보안감사팀 긴급 출석 요구서', `
      <div style="background:linear-gradient(180deg,#fefce8 0%,#fef3c7 100%);color:#1e293b;padding:20px;border-radius:6px;border:1px solid #d97706">
        <div style="font-weight:800;font-size:15px;border-bottom:2px solid #1e293b;padding-bottom:8px;margin-bottom:12px">📋 정보보안감사팀 긴급 소명 출석 통지</div>
        <div class="mono" style="font-size:13px;line-height:1.8">
          <div>• 피감사 대상자: <b>김재윤</b></div>
          <div>• 비인가 코어 접근 의심 시각: <b style="color:#dc2626">05:29 KST</b></div>
        </div>
      </div>
    `);
    window.ZDUI.say('사물함 틈에서 [✉️ 보안감사팀 출석 요구서] 를 발견했다!');
  }

  function openPoster() {
    const ZD = window.ZD;
    ZD.state.posterInspected = true;
    ZD.addNote('clue_poster_note', '영화 포스터 뒷면 Memo', '포스터 모서리 메모: "2F 작업대 보안 배전함은 4점 특수 나사로 고정되어 있다. 정밀 일자 드라이버로 모서리 마모 순서대로 풀 것."');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.openModal('🎬 벽면 영화 포스터 액자', `
      <div style="background:#f8fafc;color:#0f172a;padding:16px 18px;border-radius:4px">
        <p style="font-size:14px;font-weight:700;line-height:1.6;margin:0">
          "2F 작업대 보안 배전함은 <span style="color:#dc2626">4점 특수 나사</span>로 고정되어 있다.<br>
          <span style="color:#0284c7">정밀 일자 드라이버</span>로 모서리 마모 순서대로 풀 것."
        </p>
      </div>
    `);
  }

  function takeScrewdriver() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('screwdriver')) {
      window.ZDUI.say('책장 틈새는 비어 있다. 이미 [🪛 일자 드라이버] 를 회수했다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('screwdriver');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('책장 틈새에 끼어 있던 [🪛 일자 드라이버] 를 꺼냈다!');
  }

  /* ==================== [전면 개편] 서쪽 슬라이딩 책장 추리 배열 퍼즐 ==================== */
  function openBookshelf() {
    const ZD = window.ZD;
    const state = ZD.state;
    const SCENES_DATA = ZD.SCENES_DATA;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;
    let selBookIdx = null;

    if (state.vaultUnlocked) {
      ZD.goScene('f1_vault');
      return;
    }

    const render = (body) => {
      const hasBiosKey = ZD.hasEverObtained('bios_dongle');
      const hasUvClue = state.uvBoardScanned;
      const isAligned = state.booksOrder.every((b, i) => b.idx === i + 1);

      body.innerHTML = `
        <div class="card-box" style="background:#0a0e1a; border-color:#2a3e5c; padding:16px; border-radius:12px;">
          <div style="background:#020617;border:1px solid #1e293b;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:12.5px;line-height:1.55;color:#cbd5e1">
            🔒 서가에 꽂힌 5권의 양장본이 슬라이딩 레일 잠금장치와 맞물려 있다. 올바른 순서로 배열해야 비밀 통로가 열릴 것 같다.
          </div>

          <div style="background: linear-gradient(180deg, #1e130c 0%, #0f0905 100%); border: 3px solid #5c3a21; border-radius: 10px; padding: 18px 14px 10px; box-shadow: inset 0 8px 24px rgba(0,0,0,0.85);">
            <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; max-width: 470px; margin: 0 auto; align-items: end;">
              ${state.booksOrder.map((bk, idx) => {
                const isSel = selBookIdx === idx;
                return `
                  <button draggable="true" data-bidx="${idx}" style="
                    position: relative; height: 228px; width: 100%; padding: 10px 4px;
                    display: flex; flex-direction: column; align-items: center; justify-content: space-between;
                    background: linear-gradient(90deg, rgba(0,0,0,0.35) 0%, ${bk.color} 18%, ${bk.color} 82%, rgba(0,0,0,0.45) 100%);
                    border: ${isSel ? '2px solid #38bdf8' : '1.5px solid #78350f'};
                    border-radius: 5px 5px 2px 2px;
                    box-shadow: ${isSel ? '0 0 18px rgba(56,189,248,0.55)' : '0 6px 14px rgba(0,0,0,0.75)'};
                    transform: ${isSel ? 'translateY(-12px)' : 'none'};
                    transition: transform .15s, box-shadow .15s;
                    cursor: pointer; overflow: hidden;
                  ">
                    <!-- 상단 금박 띠 (정답 순서대로 계단형 하강) -->
                    <div style="position:absolute;top:${bk.bandTop}px;left:0;right:0;height:6px;background:linear-gradient(90deg,#b45309,#fde047,#b45309);opacity:0.85"></div>

                    <!-- 계층 로마 숫자 & 상징 기호 -->
                    <div style="z-index:2;text-align:center;margin-top:2px">
                      <div class="mono" style="font-size:12px;font-weight:900;color:#fde047;letter-spacing:1px">VOL.${bk.roman}</div>
                      <div style="font-size:16px;margin-top:2px">${bk.glyph}</div>
                    </div>

                    <!-- 세로 책 제목 -->
                    <div style="z-index:2;writing-mode:vertical-rl;text-orientation:upright;font-size:12.5px;font-weight:800;color:#f8fafc;letter-spacing:1.5px;text-shadow:0 1px 3px rgba(0,0,0,0.9);max-height:112px;overflow:hidden">
                      ${bk.title}
                    </div>

                    <!-- 하단 발간 연도 (함정 요소) -->
                    <div class="mono" style="z-index:2;font-size:10px;color:#cbd5e1;background:rgba(2,6,23,0.65);padding:2px 5px;border-radius:3px;border:1px solid rgba(255,255,255,0.12)">
                      ${bk.year}
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
            <div style="height:10px;background:linear-gradient(180deg,#5c3a21,#29170b);margin-top:8px;border-radius:3px"></div>
          </div>

          <button class="btn-primary" id="checkBooksBtn" style="width: 100%; margin-top: 14px; height: 44px; font-weight: bold;">🔓 슬라이딩 레일 잠금 해제</button>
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
          if (selBookIdx === null) { selBookIdx = idx; render(body); }
          else if (selBookIdx === idx) { selBookIdx = null; render(body); }
          else swapBooks(selBookIdx, idx);
        };
        el.ondragstart = () => { dragBookIdx = idx; };
        el.ondragover = (e) => e.preventDefault();
        el.ondrop = (e) => { e.preventDefault(); if (dragBookIdx !== null && dragBookIdx !== idx) { FX.click(); swapBooks(dragBookIdx, idx); } dragBookIdx = null; };
      });

      body.querySelector('#checkBooksBtn').onclick = () => {
        const msg = body.querySelector('#booksMsg');
        if (!hasBiosKey) {
          msg.innerHTML = `<div class="err-msg">🔒 슬라이딩 레일을 해제하려면 <b>[RGB 본체 하드웨어 보안 키]</b>가 필요합니다.</div>`;
          return;
        }
        if (isAligned) {
          FX.success();
          state.vaultUnlocked = true;
          ZD.loadBg($('sceneBg'), 'images/f1_west_open.png', SCENES_DATA.scenes.f1_west.fallback);
          ZD.cleanupUsedItems();
          ZD.updateStage();
          ZD.renderNavigation();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('철커덕— 5권의 양장본이 정확한 계층(Vol.I~V)으로 정렬되자 책장이 옆으로 밀리며 비밀 개인금고실이 나타났다!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 레일 센서가 일치하지 않습니다. 발간 연도가 아닌 이론 계층(Vol.I → V)과 금박 띠 높이를 확인하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };

    openModal('📚 서쪽 — 슬라이딩 책장 서가 분류 퍼즐', '', render, '두 책을 클릭하거나 드래그해 자리를 바꿀 수 있습니다. 집 안 어딘가에 서가 배열 기준에 대한 단서가 숨겨져 있을지도 모릅니다.');
  }

  function openSouthShelf() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('folding_ladder')) {
      window.ZDUI.say('책장 옆 틈새 보관함은 비어 있다. 이미 [🪜 접이식 나무 사다리] 를 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('folding_ladder');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('우측 대형 책장 옆 틈새에서 [🪜 접이식 나무 사다리] 를 발견했다!');
  }

  /* [개선] 정답 직접 노출 제거 → 서재 책장 기호 매칭으로 시퀀스 도출 */
  function openSouthBinder() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, say } = window.ZDUI;
    const targetSeq = ZD.getCurSeed().f1SubCircuitText;

    const render = (body) => {
      body.innerHTML = `
        <div style="background:linear-gradient(180deg,#f8fafc 0%,#e2e8f0 100%);color:#0f172a;padding:16px 18px;border-radius:6px;margin-bottom:10px">
          <div style="font-size:13.5px;font-weight:700;line-height:1.65">
            • 핵심 서버 백업 자료는 <span style="color:#0284c7">1F 서쪽 슬라이딩 책장</span> 뒤 <span style="color:#b45309">[비밀 개인금고실]</span> 로 이관됨.<br>
            • <span style="color:#dc2626">[2F 다락방 배전함 원격 릴레이]</span> 다락방 배전함의 자기 잠금을 해제하려면 <b>1F 남쪽 벽면 배선 설계도</b>의 릴레이 모듈 도표에서 <b>[ 🛡️ - ⚙️ - 📡 - 🗝️ ]</b> 에 대응하는 <b>채널 번호(CH-1 ~ CH-5)</b> 4자리를 하이픈(-)으로 연결해 인가할 것.
          </div>
        </div>
        <div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:8px;padding:14px">
          ${state.f1SubBreakerSolved
            ? `<div style="color:#4ade80;font-weight:700;text-align:center">✅ 2F 배전함 보조 릴레이 연동 활성화 완료!</div>`
            : `<div style="display:flex;gap:8px">
                <input class="inp mono" id="f1SubSeqInp" placeholder="예: 1-2-3-4" style="flex:1;text-align:center" />
                <button class="btn-primary" id="f1SubSeqBtn">릴레이 연동</button>
              </div>
              <div id="f1SubSeqMsg" style="margin-top:8px"></div>`
          }
        </div>
      `;
      const btn = body.querySelector('#f1SubSeqBtn');
      if (btn) {
        btn.onclick = () => {
          const val = body.querySelector('#f1SubSeqInp').value.trim();
          if (val === targetSeq) {
            FX.success();
            state.f1SubBreakerSolved = true;
            ZD.addNote('clue_f1_sub_breaker', '2F 배전함 보조 릴레이 연동 완료', `1F 서버 백업 바인더 릴레이 시퀀스 [${targetSeq}] 활성화 완료 → 이제 2F 다락방 남쪽 배전함 나사를 해제할 수 있습니다.`);
            ZD.saveProgress();
            render(body);
            say('⚡ 2F 배전함 보조 릴레이 연동이 활성화되었다! 이제 2F 다락방 남쪽 배전함 잠금을 해제할 수 있어!');
          } else {
            FX.error();
            ZD.registerMistake();
            body.querySelector('#f1SubSeqMsg').innerHTML = `<div class="err-msg">❌ 시퀀스가 일치하지 않습니다. 1F 남쪽 벽면 배선 설계도의 모듈 인덱스 도표에서 각 기호(🛡️-⚙️-📡-🗝️)의 채널 번호(CH-1 ~ CH-5)를 확인하세요. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
          }
        };
      }
    };
    openModal('🗂️ 우측 책장 위 서버 백업 바인더 & 2F 릴레이 스위치', '', render);
  }

  function openSouthAtticHatch() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.atticUnlocked) {
      ZD.goScene('f2_south', '사다리를 타고 2층 다락방으로 올라왔다.');
      return;
    }

    if (!state.ladderPlaced) {
      if (ZD.isEquipped('folding_ladder')) {
        FX.success();
        state.ladderPlaced = true;
        ZD.cleanupUsedItems();
        ZD.renderHotspots();
        ZD.renderInventory();
        ZD.saveProgress();
        say('철컥— 손에 들고 있던 [🪜 접이식 나무 사다리] 를 천장 해치 아래에 단단히 설치했다!');
        openSouthAtticHatch();
        return;
      }
      const hasLadder = ZD.hasItem('folding_ladder');
      openModal('🔒 1F 남쪽 천장 — 2F 다락방 해치', `<div class="card-box"><h3>손이 닿지 않는 천장 다락방 해치</h3><p class="muted">${hasLadder ? '인벤토리에서 <b>[🪜 접이식 나무 사다리]</b> 를 클릭해 손에 든 상태로 해치를 클릭하세요.' : '올라갈 사다리가 없어 손이 닿지 않습니다.'}</p></div>`);
      say(hasLadder ? '인벤토리에서 [🪜 접이식 나무 사다리] 를 먼저 선택해서 손에 들어야 설치할 수 있어!' : '천장 다락방 해치가 너무 높아서 손이 닿지 않아… 1층에서 사다리를 먼저 찾아보자.');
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
          msg.innerHTML = `<div class="err-msg">🔒 1F 북쪽 코르크 보드를 <b>[UV 손전등]</b>으로 스캔해 숨겨진 번호를 먼저 확인하세요.</div>`;
          return;
        }
        if (ZD.SCENES_DATA.verify(state.seedId, 'attic', body.querySelector('#atticPinInp').value)) {
          FX.success();
          state.atticUnlocked = true;
          ZD.updateStage();
          ZD.renderNavigation();
          ZD.renderHotspots();
          ZD.saveProgress();
          closeModal();
          say('찰칵— 4자리 자물쇠가 풀리며 2층 다락방 해치가 열렸다! 사다리를 클릭해 올라가자.');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 자물쇠 번호가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
      body.querySelector('#atticPinBtn').onclick = submit;
      body.querySelector('#atticPinInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }, '1F 북쪽 코르크 보드에 특수 자외선(UV) 조명을 비춰 드러난 4자리 자물쇠 번호를 입력하세요.', ['clue_uv_attic']);
  }

  function openSouthSofa() {
    window.ZDUI.openModal('🛋️ 좌측 가죽 소파 쿠션 틈새', `
      <div style="padding:12px">
        <div style="background:linear-gradient(135deg,#fef08a 0%,#fde047 100%);color:#1e293b;padding:20px;border-radius:3px">
          <div style="font-size:14.5px;font-weight:700;line-height:1.7">
            1) 보안문 좌측 <span style="color:#b91c1c">투명 차단기함</span> 전력 복구<br>
            2) 우측 디지털 키패드에 <span style="color:#0369a1">최종 오버라이드 코드</span> 입력
          </div>
        </div>
      </div>
    `);
    window.ZDUI.say('가죽 소파 쿠션 틈새에서 보안문 락다운 해제 절차 메모를 확인했다!');
  }

  function openSouthBlueprint() {
    window.ZDUI.openModal('📄 문 좌측 벽면 배선 설계도', `
      <div style="background:#0f172a;border:2px solid #0284c7;border-radius:8px;padding:18px">
        <p style="color:#bae6fd;font-size:13.5px;line-height:1.7;margin:0 0 12px 0">
          • 주 출입 보안문 좌측의 <b style="color:#fbbf24">투명 차단기함</b>은 B1 서버실의 <b style="color:#38bdf8">[물리적 패치 로그 시트]</b>에 기록된 ON/OFF 배열과 일치해야 전력이 인가됩니다.<br>
          • 2F 다락방 보안 배전함의 원격 자기 잠금 제어기는 <b>우측 대형 책장 위 바인더</b>에 연결되어 있습니다.
        </p>
        <div style="background:#020617;border:1.5px dashed #38bdf8;border-radius:8px;padding:12px;font-family:'IBM Plex Mono',monospace;font-size:12.5px;color:#e0f2fe">
          <div style="color:#38bdf8;font-weight:700;margin-bottom:4px">[2F RELAY FIRMWARE STATUS ICON MAPPING]</div>
          <div style="font-size:11px;color:#94a3b8;margin-bottom:6px">※ 다락방 배전함 원격 릴레이 각 채널의 상태 표시등 심볼 규격</div>
          <div>• CH-1 : 🗝️ (QUANTUM CIPHER)</div>
          <div>• CH-2 : ⚙️ (RING-0 KERNEL)</div>
          <div>• CH-3 : 🔑 (PACKET PROTOCOL)</div>
          <div>• CH-4 : 🛡️ (THREAT SHIELD)</div>
          <div>• CH-5 : 📡 (OPTIC SIGNALING)</div>
        </div>
      </div>
    `);
    window.ZDUI.say('벽면 배선 설계도에서 차단기함 규칙과 2F 릴레이 모듈 채널 인덱스를 확인했다.');
  }

  function openSouthBreaker() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say } = window.ZDUI;

    if (state.powerRestored) {
      say('투명 차단기함 전력이 복구되어 주 출입 보안문 키패드가 활성화되어 있다.');
      return;
    }
    const hasPatch = ZD.hasEverObtained('patch_sheet');
    const canSolve = Boolean(state.restoredEvidence?.patch_sheet);
    const render = (body) => {
      body.innerHTML = `
        <div class="breakers">
          ${state.breakers.map((on, i) => `
            <button class="breaker${on ? ' on' : ''}" data-i="${i}"><span>SW-${i + 1}</span><b>${on ? 'ON' : 'OFF'}</b></button>
          `).join('')}
        </div>
        <button class="btn-primary" id="brkApplyBtn" style="width:100%">차단기 전원 인가</button><div id="brkErr" style="margin-top:8px"></div>
      `;
      body.querySelectorAll('.breaker').forEach((b) => {
        b.onclick = () => { FX.click(); const i = Number(b.dataset.i); state.breakers[i] = !state.breakers[i]; render(body); };
      });
      body.querySelector('#brkApplyBtn').onclick = () => {
        const msg = body.querySelector('#brkErr');
        if (!hasPatch) {
          msg.innerHTML = `<div class="err-msg">🔒 차단기 배열 명세가 적힌 <b>[물리적 패치 로그 시트]</b>를 B1 서버실에서 먼저 회수하세요.</div>`;
          return;
        }
        if (!canSolve) {
          msg.innerHTML = `<div class="err-msg">🧪 <b>[물리적 패치 로그 시트]</b>의 손실 비트가 아직 복구되지 않았습니다. B1 정면 메인 서버 콘솔에서 먼저 패리티 복원을 완료하세요.</div>`;
          return;
        }
        if (ZD.SCENES_DATA.verify(state.seedId, 'breaker', state.breakers.map((b) => (b ? 1 : 0)).join(','))) {
          FX.success();
          state.powerRestored = true;
          ZD.loadBg($('sceneBg'), 'images/f1_south.jpg', ZD.SCENES_DATA.scenes.f1_south.fallback);
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('투명 차단기함 전력이 정상 복구되었다! 이제 주 출입 보안문 디지털 키패드에 최종 패스워드를 입력하자!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 전력이 차단되었습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('⚡ 1F 남쪽 — 보안문 좌측 투명 차단기함', '', render, 'B1 서버실 배선 패널에서 회수한 [물리적 패치 로그 시트] 의 스위치 명세대로 4채널 차단기를 맞추세요.', ['clue_patch_breaker']);
  }

  function openSouthExit() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showMissingClue } = window.ZDUI;

    const evGuide = [
      { id: 'crumpled_alibi', loc: '1F 동쪽 바닥 → 1F 북쪽 PC [단서 복원기]' },
      { id: 'patch_sheet',    loc: 'B1 후면 3상 패널 → B1 정면 메인 콘솔' },
      { id: 'film_reel',      loc: '1F 비밀금고실 선반 → 2F 서쪽 라디오 수신기' },
      { id: 'zero_discard_order', loc: '2F 동쪽 공구함 → B1 심층 코어 좌측 랙' },
    ];

    const missingEv = ZD.EVIDENCE_IDS.filter((id) => !ZD.hasEverObtained(id));
    const unrestoredEv = ZD.EVIDENCE_IDS.filter((id) => !state.restoredEvidence?.[id]);

    if (missingEv.length > 0 || unrestoredEv.length > 0) {
      FX.alarm();
      openModal('🚪 주 출입 보안문 — 핵심 물증 검증 미완료', `
        <div class="card-box" style="border-color:var(--amber)">
          <h3 style="color:var(--amber);margin-bottom:8px">⚠️ 탈출 전 4대 핵심 증거 수집 및 복원 필요</h3>
          <p class="muted" style="font-size:12.5px;margin-bottom:10px">사건의 진실을 입증할 4가지 핵심 단서를 모두 확보하고 손상 데이터를 복원해야 보안문을 열 수 있습니다.</p>
          <div style="display:flex;flex-direction:column;gap:7px">
            ${evGuide.map((ev) => {
              const has = ZD.hasEverObtained(ev.id);
              const done = Boolean(state.restoredEvidence?.[ev.id]);
              const badge = done
                ? '<span style="color:#4ade80;font-weight:700">[✅ 복원 완료]</span>'
                : (has ? '<span style="color:#fbbf24;font-weight:700">[🧪 복원 필요]</span>' : '<span style="color:#f87171;font-weight:700">[❌ 미수집]</span>');
              return `
                <div style="background:#020617;border:1px solid ${done ? '#22c55e' : '#334155'};border-radius:6px;padding:8px 10px;font-size:12px">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <b>${ZD.ITEMS[ev.id].icon} ${ZD.ITEMS[ev.id].name}</b>
                    ${badge}
                  </div>
                  <div class="muted" style="font-size:11px;margin-top:3px">📍 경로: ${ev.loc}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `);
      say('아직 수집하거나 복원하지 않은 핵심 단서가 남아 있어! 체크리스트에서 위치를 확인하자.');
      return;
    }

    const canSolve = state.powerRestored && state.snifferDone && state.deepCoreReassembled;
    openModal('🚪 주 출입 보안문 — 최종 탈출 인증', `
      <div class="card-box">
        <div style="display:flex;gap:8px;margin-top:4px">
          <input class="inp mono" id="exitPassInp" placeholder="최종 탈출 패스워드" style="text-transform:uppercase;flex:1" />
          <button class="btn-primary" id="exitPassBtn">비상 탈출구 개방</button>
        </div>
        <div id="exitPassMsg" style="margin-top:8px"></div>
      </div>
    `, (body) => {
      const submit = () => {
        const msg = body.querySelector('#exitPassMsg');
        if (!canSolve) { showMissingClue(msg); return; }
        const v = body.querySelector('#exitPassInp').value.trim().toUpperCase();
        if (ZD.SCENES_DATA.verify(state.seedId, 'passcode', v)) {
          FX.success();
          state.doorOpened = true;
          closeModal();
          say('철커덕— 보안문이 열렸다! 그런데 문 밖 복도에 경찰들이 압수수색 영장을 들고 서 있다…?!');
          setTimeout(() => window.ZDInterrogation.openPoliceInterrogation(), 650);
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 패스워드가 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
      body.querySelector('#exitPassBtn').onclick = submit;
      body.querySelector('#exitPassInp').onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }, '투명 차단기함 전력을 복구한 뒤, 워크스테이션 PC [탈출 코드기] 에서 얻은 최종 오버라이드 패스워드를 입력하세요.', ['clue_final_passcode']);
  }

  function openVaultLocker() {
    const ZD = window.ZD;
    if (ZD.hasEverObtained('encrypted_usb') && ZD.hasEverObtained('contract_copy')) {
      window.ZDUI.say('선반 중앙 보안 보관함은 비어 있다. 이미 [💾 암호화 USB] 와 [📑 기밀 계약서 사본] 을 챙겼다.');
      return;
    }
    window.ZDAudio.FX.success();
    ZD.addItem('encrypted_usb');
    ZD.addItem('contract_copy');
    ZD.addNote('clue_node_region', '노드 판별 조건 ② (계약된 리전 대역)', '기밀 계약서 사본: 정식 계약된 리전은 KR-SEOUL 및 JP-TOKYO 뿐이며, PROXY-ANON 은 위조 우회 패킷이다.');
    ZD.renderHotspots();
    ZD.saveProgress();
    window.ZDUI.say('3단 철제 선반의 보안 상자에서 [💾 암호화 USB 드라이브] 와 [📑 기밀 계약서 사본] 을 획득했다!');
  }

  function takeFilmReel() {
    const ZD = window.ZD;
    if (!ZD.hasEverObtained('film_reel')) {
      window.ZDAudio.FX.success();
      ZD.addItem('film_reel');
      ZD.renderHotspots();
      ZD.saveProgress();
    }
    ZD.openEvidenceDetailModal('film_reel');
    window.ZDUI.say('선반 우측에서 [🎞️ 원형 보안 필름 릴] 을 회수했다!');
  }

  function openVaultBioSafe() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { openModal, closeModal, say, showMissingClue } = window.ZDUI;

    if (state.vaultBioOpened) {
      say('좌측 디지털 금고는 이미 열려 있다. 안에서 [🗝️ 복호화 동글] 을 챙겼다.');
      return;
    }

    const render = (body) => {
      body.innerHTML = `
        <div class="card-box">
          <p>1단계 물리 오버라이드 키: ${state.vaultKeyUsed
            ? '<b style="color:var(--ok)">✅ 인증 완료</b>'
            : (ZD.isEquipped('override_key')
                ? '<button class="btn-ghost" id="insertOverKeyBtn">🔐 손에 든 오버라이드 키 꽂기</button>'
                : (ZD.hasItem('override_key')
                    ? '<span style="color:#fbbf24">인벤토리에서 [🔐 금고 오버라이드 키] 를 클릭해 손에 든 뒤 다시 열어주세요.</span>'
                    : '<span class="muted">미인증 (오버라이드 키 필요)</span>'))}</p>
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
          ZD.cleanupUsedItems();
          ZD.renderInventory();
          ZD.saveProgress();
          render(body);
          say('1차 물리 오버라이드 키가 인식되었다! 이제 2차 4자리 보안 PIN을 입력하자.');
        };
      }

      body.querySelector('#vaultPinBtn').onclick = () => {
        const msg = body.querySelector('#vaultPinMsg');
        if (!state.vaultKeyUsed) { msg.innerHTML = `<div class="err-msg">🔒 먼저 1단계 물리 오버라이드 키를 꽂아야 합니다.</div>`; return; }
        if (!state.financeTraced && !state.notes.some((n) => n.key === 'clue_vault_pin')) { showMissingClue(msg); return; }
        if (ZD.SCENES_DATA.verify(state.seedId, 'vault', body.querySelector('#vaultPinInp').value)) {
          FX.success();
          state.vaultBioOpened = true;
          ZD.addItem('decrypt_dongle');
          ZD.cleanupUsedItems();
          ZD.renderHotspots();
          ZD.renderInventory();
          ZD.saveProgress();
          closeModal();
          say('이중 보안 디지털 금고가 열리며 [🗝️ 복호화 동글] 을 획득했다! 인벤토리에서 암호화 USB와 조합하자!');
        } else {
          FX.error();
          ZD.registerMistake();
          msg.innerHTML = `<div class="err-msg">❌ 2차 보안 PIN이 일치하지 않습니다. (경계 LV.${state.alertLevel}/${ZD.MAX_ALERT_LEVEL})</div>`;
        }
      };
    };
    openModal('🔐 좌측 디지털 금고', '', render, '2F 회로 금고에서 얻은 오버라이드 키를 먼저 꽂은 뒤, 1F PC [네트워크 노드 추적기] 완료 후 추출된 4자리 PIN을 입력하세요.', ['clue_vault_pin']);
  }

  function openVaultHatch() {
    const ZD = window.ZD;
    const state = ZD.state;
    const FX = window.ZDAudio.FX;
    const { say } = window.ZDUI;

    if (state.b1Unlocked) {
      ZD.goScene('b1_back', '사다리를 타고 B1 지하 비밀 서버실 제어실로 내려왔다.');
      return;
    }
    if (!state.hatchBoltLoosened) {
      if (ZD.isEquipped('spanner')) {
        FX.success();
        state.hatchBoltLoosened = true;
        ZD.cleanupUsedItems();
        ZD.renderInventory();
        ZD.saveProgress();
        say('끼이익— 손에 든 [🔧 철제 스패너] 로 해치 쇠고리의 육각 볼트를 풀었다! 이제 마스터 키카드를 손에 들고 태그하자.');
        return;
      }
      say(ZD.hasItem('spanner')
        ? '인벤토리에서 [🔧 철제 스패너] 를 클릭해 손에 든 상태로 해치를 클릭해야 볼트를 풀 수 있어!'
        : '지하 해치 쇠고리가 녹슨 육각 볼트로 단단히 고정되어 있다. 먼저 [🔧 철제 스패너] 로 볼트를 풀어야 해.');
      return;
    }
    if (ZD.isEquipped('b1_keycard')) {
      FX.success();
      state.b1Unlocked = true;
      ZD.cleanupUsedItems();
      ZD.updateStage();
      ZD.renderNavigation();
      ZD.renderHotspots();
      ZD.renderInventory();
      ZD.saveProgress();
      say('삐빅— 손에 든 마스터 키카드가 인식되며 B1 지하 비밀 서버실 해치가 열렸다! 다시 클릭해 내려가자.');
      return;
    }
    say(ZD.hasItem('b1_keycard')
      ? '볼트는 풀렸어! 인벤토리에서 [💳 B1 비밀 서버실 마스터 키카드] 를 선택해 손에 든 상태로 태그하자.'
      : '볼트는 풀렸지만 전자 잠금장치에 전용 [💳 B1 비밀 서버실 마스터 키카드] 를 태그해야 한다.');
  }

  return {
    openChargerAndZero,
    openWorkstationPC,
    openTrashPuzzle,
    openDeskDrawer,
    takeResearchNote,
    openRgbPc,
    openBoardClock,
    openDeskSafe,
    openReceipts,
    takeFloorPapers,
    openMug,
    takeGlasses,
    openWorldMap,
    openPoster,
    takeScrewdriver,
    openBookshelf,
    openSouthShelf,
    openSouthBinder,
    openSouthAtticHatch,
    openSouthSofa,
    openSouthBlueprint,
    openSouthBreaker,
    openSouthExit,
    openVaultLocker,
    takeFilmReel,
    openVaultBioSafe,
    openVaultHatch,
  };
})();